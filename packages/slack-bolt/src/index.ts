import type { RequestListener, ServerResponse } from "node:http";
import {
  type App,
  AppInitializationError,
  HTTPReceiver,
  type HTTPReceiverOptions,
} from "@slack/bolt";
import { waitUntil } from "@vercel/functions";
import type { ServerRequest } from "srvx";
import { fetchNodeHandler } from "srvx/node";

/** The framework owns the HTTP server and chooses the route, not Bolt. */
export interface VercelReceiverOptions extends Omit<
  HTTPReceiverOptions,
  | "port"
  | "endpoints"
  | "customRoutes"
  | "dispatchErrorHandler"
  | "signingSecret"
  | "installerOptions"
> {
  /** Defaults to `process.env.SLACK_SIGNING_SECRET`. */
  signingSecret?: string;
  installerOptions?: Omit<
    NonNullable<HTTPReceiverOptions["installerOptions"]>,
    "port" | "installPath" | "redirectUriPath"
  >;
}

const eventsPath = "/slack/events";
const extractionError = Symbol("extractionError");

// Bolt still needs the original rejection for its error handler. Vercel only
// needs to know when the work is done, not report the same error twice.
function keepAlive<T>(work: Promise<T>): Promise<T> {
  waitUntil(work.catch(() => {}));
  return work;
}

function endWithError(res: ServerResponse) {
  if (!res.headersSent) res.writeHead(500);
  if (!res.writableEnded) res.end();
}

function receiverOptions({
  signingSecret = process.env.SLACK_SIGNING_SECRET ?? "",
  installerOptions = {},
  customPropertiesExtractor,
  processEventErrorHandler,
  ...options
}: VercelReceiverOptions): HTTPReceiverOptions {
  if (!signingSecret && options.signatureVerification !== false) {
    throw new AppInitializationError(
      "Set SLACK_SIGNING_SECRET or pass signingSecret to VercelReceiver.",
    );
  }
  if (options.clientId !== undefined) {
    if (!options.installationStore) {
      throw new AppInitializationError(
        "OAuth requires a persistent installationStore on Vercel.",
      );
    }
    if (!options.clientId || !options.clientSecret) {
      throw new AppInitializationError(
        "OAuth requires clientId and clientSecret.",
      );
    }
    if (
      installerOptions.stateVerification !== false &&
      !options.stateSecret &&
      !installerOptions.stateStore
    ) {
      throw new AppInitializationError(
        "OAuth requires stateSecret or installerOptions.stateStore.",
      );
    }
  }

  const { redirectUri } = options;
  const redirect =
    redirectUri && URL.canParse(redirectUri) ? new URL(redirectUri) : undefined;
  if (
    redirectUri &&
    (!redirect ||
      !["https:", "http:"].includes(redirect.protocol) ||
      /[?#]/.test(redirectUri))
  ) {
    throw new AppInitializationError(
      "redirectUri must be an absolute HTTP(S) URL without a query string or fragment.",
    );
  }
  return {
    ...options,
    signingSecret,
    endpoints: eventsPath,
    installerOptions: {
      ...installerOptions,
      redirectUriPath: redirect?.pathname,
    },
    // Bolt calls the extractor outside its processEvent try/catch. Defer
    // failures to processEvent so they go through the same error handler.
    customPropertiesExtractor: (req) => {
      try {
        return customPropertiesExtractor?.(req) ?? {};
      } catch (error) {
        return { [extractionError]: error };
      }
    },
    processEventErrorHandler:
      processEventErrorHandler &&
      ((args) => {
        const work = Promise.resolve().then(() =>
          processEventErrorHandler(args),
        );
        return keepAlive(
          work.catch((error) => {
            args.logger.error("Slack event error handler failed", error);
            endWithError(args.response);
            return true;
          }),
        );
      }),
  };
}

// HTTPReceiver detaches the installer's promises. Calling the same installer
// directly lets us track async callbacks and close the response on failure.
function oauthHandler(
  installer: NonNullable<HTTPReceiver["installer"]>,
  {
    installerOptions = {},
    scopes = [],
    redirectUri,
    logger,
  }: VercelReceiverOptions,
): RequestListener {
  const {
    userScopes,
    metadata,
    installPathOptions,
    callbackOptions,
    stateVerification,
  } = installerOptions;
  const options = { scopes, userScopes, metadata, redirectUri };
  // With state verification, the installer reads these from the signed state.
  const callbackDefaults = stateVerification === false ? options : undefined;
  return (req, res) => {
    const { searchParams } = new URL(`http://localhost${req.url}`);
    const callback = ["code", "error", "state"].some((key) =>
      searchParams.has(key),
    );
    const work = callback
      ? installer.handleCallback(req, res, callbackOptions, callbackDefaults)
      : installer.handleInstallPath(req, res, installPathOptions, options);
    waitUntil(
      work.catch((error) => {
        (logger ?? console).error("Slack OAuth failed", error);
        endWithError(res);
      }),
    );
  };
}

/** Serve a Bolt app from a Vercel Function without starting an HTTP server. */
export class VercelReceiver extends HTTPReceiver {
  readonly #oauth?: RequestListener;

  constructor(options: VercelReceiverOptions = {}) {
    super(receiverOptions(options));
    if (this.installer) this.#oauth = oauthHandler(this.installer, options);
  }

  override init(app: App): void {
    // Scope the wrapper to this receiver. Do not replace app.processEvent on
    // the caller's App or change the `this` used by Bolt's listeners.
    const target: App = Object.create(app);
    let initializing: Promise<void> | undefined;
    const processEvent: App["processEvent"] = async (event) => {
      const props = event.customProperties;
      if (props && extractionError in props) {
        const error = props[extractionError];
        throw error instanceof Error ? error : new Error(String(error));
      }
      // Bolt has no public getter for deferInitialization. It flips this flag
      // before init resolves, so concurrent events must share the promise.
      if (!initializing && app["initialized"] === false) {
        initializing = app.init().finally(() => {
          initializing = undefined;
        });
      }
      if (initializing) await initializing;
      return app.processEvent(event);
    };
    target.processEvent = (event) => keepAlive(processEvent(event));
    super.init(target);
  }

  /** Pass the unread Web Request. Slack gets the response as soon as Bolt acknowledges it. */
  readonly fetch = async (request: Request): Promise<Response> => {
    if (request.method === "GET" && this.#oauth) {
      return fetchNodeHandler(this.#oauth, request);
    }
    if (request.method !== "POST") return new Response(null, { status: 404 });

    // Accessing a srvx request's body would itself start reading its Node stream.
    const node = (request as ServerRequest).runtime?.node?.req;
    if (
      request.bodyUsed ||
      (node ? node.readableDidRead : request.body?.locked)
    ) {
      throw new TypeError("Pass the unread request body to VercelReceiver.");
    }
    return fetchNodeHandler(this.#dispatch, request);
  };

  readonly POST = this.fetch;
  readonly GET = this.fetch;

  readonly #dispatch: RequestListener = (req, res) => {
    // Bolt matches the path synchronously. Restore the real URL before
    // asynchronous request parsing finishes and user hooks run.
    const original = req.url;
    try {
      req.url = eventsPath;
      this.requestListener(req, res);
    } finally {
      req.url = original;
    }
  };
}
