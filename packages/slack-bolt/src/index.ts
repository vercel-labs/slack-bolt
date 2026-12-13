import type { RequestListener } from "node:http";
import {
  type App,
  HTTPModuleFunctions,
  HTTPReceiver,
  HTTPReceiverDeferredRequestError,
  type HTTPReceiverOptions,
} from "@slack/bolt";
import { waitUntil } from "@vercel/functions";
import type { ServerRequest } from "srvx";
import { fetchNodeHandler } from "srvx/node";

export interface VercelReceiverOptions extends Omit<
  HTTPReceiverOptions,
  | "signingSecret"
  | "port"
  | "endpoints"
  | "customRoutes"
  | "dispatchErrorHandler"
> {
  /** Defaults to `process.env.SLACK_SIGNING_SECRET`. */
  signingSecret?: string;
}

const eventsPath = "/slack/events";

/** Serve a Bolt app from a Vercel Function without starting an HTTP server. */
export class VercelReceiver extends HTTPReceiver {
  constructor({
    signingSecret = process.env.SLACK_SIGNING_SECRET ?? "",
    ...options
  }: VercelReceiverOptions = {}) {
    // Bolt runs this hook after processEvent has already rejected, so its
    // work needs a separate waitUntil registration.
    const handler = options.processEventErrorHandler;
    if (handler) {
      options.processEventErrorHandler = (args) => {
        const work = Promise.resolve()
          .then(() => handler(args))
          .catch((error) => {
            args.logger.error("Slack error handler failed", error);
            // Bolt's fallback skips any response with headers, even if the
            // handler failed halfway through writing its body.
            if (args.response.headersSent) {
              if (!args.response.writableEnded) args.response.end();
              return true;
            }
            return HTTPModuleFunctions.defaultProcessEventErrorHandler(args);
          });
        waitUntil(work);
        return work;
      };
    }
    super({ ...options, signingSecret, endpoints: eventsPath });
  }

  override init(app: App): void {
    // Bolt's requestListener doesn't return the event promise. Track it at
    // the receiver boundary without changing the caller's App instance.
    const target: App = Object.create(app);
    let initializing: Promise<void> | undefined;
    const processEvent: App["processEvent"] = async (event) => {
      // With deferInitialization, share the first init across requests. Bolt
      // sets initialized before init resolves and resets it on failure.
      // `initialized` is private to Bolt's App. If Bolt renames it, deferred
      // apps stop initializing here: the consumer fixture in tests/consumer
      // defers initialization so the compatibility matrix catches that.
      if (!initializing && app["initialized"] === false) {
        initializing = app.init().finally(() => {
          initializing = undefined;
        });
      }
      if (initializing) await initializing;
      return app.processEvent(event);
    };
    target.processEvent = (event) => {
      const work = processEvent(event);
      // Bolt handles the rejection. Vercel only needs to track completion.
      waitUntil(work.catch(() => {}));
      return work;
    };
    super.init(target);
  }

  /** Pass an unread Web Request. Bolt sends the response when the event is acknowledged. */
  readonly fetch = async (request: Request): Promise<Response> => {
    // Reading a srvx request's body would itself start draining the Node stream.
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
    const original = req.url;
    try {
      // The framework already routed POST. Bolt matches synchronously, so
      // restore the URL for user hooks. GET paths belong entirely to Bolt.
      if (req.method === "POST") req.url = eventsPath;
      this.requestListener(req, res);
    } catch (error) {
      if (!(error instanceof HTTPReceiverDeferredRequestError)) throw error;
      res.writeHead(404).end();
    } finally {
      req.url = original;
    }
  };
}
