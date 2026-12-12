import { createHmac } from "node:crypto";
import { once } from "node:events";
import { createServer } from "node:http";
import {
  App,
  AppInitializationError,
  HTTPReceiver,
  MemoryInstallationStore,
} from "@slack/bolt";
import { waitUntil } from "@vercel/functions";
import { toNodeHandler } from "srvx/node";
import { afterEach, describe, expect, it, vi } from "vitest";
import { VercelReceiver, type VercelReceiverOptions } from "./index";

vi.mock("@vercel/functions", () => ({ waitUntil: vi.fn() }));

const signingSecret = "test-secret";
const url = "https://example.com/api/team/slack";
const command = "command=%2Fhello&team_id=T1&user_id=U1&text=hello+world";
const challenge = JSON.stringify({
  type: "url_verification",
  challenge: "hello",
});
const logger = {
  debug: vi.fn(),
  info: vi.fn(),
  warn: vi.fn(),
  error: vi.fn(),
  setLevel: vi.fn(),
  getLevel: vi.fn(),
  setName: vi.fn(),
};

function post(body = command) {
  const timestamp = String(Math.floor(Date.now() / 1000));
  const signature = createHmac("sha256", signingSecret)
    .update(`v0:${timestamp}:${body}`)
    .digest("hex");
  return new Request(`${url}?team=T1`, {
    method: "POST",
    body,
    headers: {
      "content-type": body.startsWith("{")
        ? "application/json"
        : "application/x-www-form-urlencoded",
      "x-slack-request-timestamp": timestamp,
      "x-slack-signature": `v0=${signature}`,
    },
  });
}

function setup(
  options: VercelReceiverOptions = {},
  deferInitialization = false,
) {
  const receiver = new VercelReceiver({ signingSecret, logger, ...options });
  const authorize = vi.fn(async () => ({
    botToken: "test-token",
    botId: "B1",
    botUserId: "UB",
  }));
  const app = new App({ receiver, authorize, logger, deferInitialization });
  return { receiver, app, authorize };
}

function deferred() {
  let resolve!: () => void;
  const promise = new Promise<void>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

function backgroundWork() {
  return Promise.all(vi.mocked(waitUntil).mock.calls.map(([work]) => work));
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe("VercelReceiver", () => {
  it("uses Bolt's HTTPReceiver and the signing secret from the environment", async () => {
    vi.stubEnv("SLACK_SIGNING_SECRET", signingSecret);
    const receiver = new VercelReceiver();
    expect(receiver).toBeInstanceOf(HTTPReceiver);
    const { fetch } = receiver;
    const response = await fetch(post(challenge));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ challenge: "hello" });
    expect(waitUntil).not.toHaveBeenCalled();
  });

  it("requires a signing secret by default", () => {
    vi.stubEnv("SLACK_SIGNING_SECRET", undefined);
    expect(() => new VercelReceiver()).toThrow(AppInitializationError);
    expect(
      () => new VercelReceiver({ signatureVerification: false }),
    ).not.toThrow();
  });

  it("lets Bolt reject invalid signatures and malformed JSON before initializing the app", async () => {
    const { receiver, app } = setup({}, true);
    const init = vi.spyOn(app, "init");
    const unsigned = post();
    unsigned.headers.delete("x-slack-signature");
    expect((await receiver.POST(unsigned)).status).toBe(401);
    expect((await receiver.POST(post("{"))).status).toBe(400);
    expect((await receiver.POST(post(challenge))).status).toBe(200);
    expect(init).not.toHaveBeenCalled();
  });

  it("handles SSL checks without invoking listeners", async () => {
    const { receiver, authorize } = setup();
    const req = post("ssl_check=1");
    req.headers.delete("x-slack-signature");
    expect((await receiver.POST(req)).status).toBe(200);
    expect(authorize).not.toHaveBeenCalled();
  });

  it("returns 404 for unsupported methods and GET without OAuth", async () => {
    const { receiver } = setup();
    expect((await receiver.GET(new Request(url))).status).toBe(404);
    expect(
      (await receiver.fetch(new Request(url, { method: "PUT" }))).status,
    ).toBe(404);
  });

  it("rejects consumed and locked request bodies", async () => {
    const { receiver } = setup();
    const req = post();
    const reader = req.body!.getReader();
    await expect(receiver.fetch(req)).rejects.toThrow(/unread/);
    reader.releaseLock();
    await req.text();
    await expect(receiver.fetch(req)).rejects.toThrow(/unread/);
  });

  it("preserves the original path, body and retry headers for Bolt hooks", async () => {
    const {
      receiver: { POST },
      app,
    } = setup({
      customPropertiesExtractor: (req) => ({
        path: req.url,
        raw: req.rawBody.toString(),
      }),
    });
    const received = vi.fn();
    app.command("/hello", async ({ ack, context, command }) => {
      received(context);
      await ack({ text: command.text });
    });
    const req = post();
    req.headers.set("x-slack-retry-num", "2");
    req.headers.set("x-slack-retry-reason", "http_timeout");
    const response = await POST(req);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ text: "hello world" });
    expect(received).toHaveBeenCalledWith(
      expect.objectContaining({
        path: "/api/team/slack?team=T1",
        raw: command,
        retryNum: 2,
        retryReason: "http_timeout",
      }),
    );
  });

  it("handles a form-encoded interaction", async () => {
    const { receiver, app } = setup();
    const payload = {
      type: "shortcut",
      callback_id: "sample",
      user: { id: "U1" },
      team: { id: "T1" },
    };
    const handled = vi.fn();
    app.shortcut("sample", async ({ ack, body }) => {
      handled(body);
      await ack();
    });
    const response = await receiver.POST(
      post(
        new URLSearchParams({ payload: JSON.stringify(payload) }).toString(),
      ),
    );
    expect(response.status).toBe(200);
    expect(handled).toHaveBeenCalledWith(payload);
  });

  it("returns the acknowledgment while waitUntil tracks the rest of the listener", async () => {
    const { receiver, app } = setup();
    const pending = deferred();
    app.command("/hello", async ({ ack }) => {
      await ack("accepted");
      await pending.promise;
    });
    const response = await receiver.fetch(post());
    expect(await response.text()).toBe("accepted");
    expect(waitUntil).toHaveBeenCalledTimes(1);
    const done = vi.fn();
    const work = backgroundWork().then(done);
    await new Promise((resolve) => setImmediate(resolve));
    expect(done).not.toHaveBeenCalled();
    pending.resolve();
    await work;
    expect(done).toHaveBeenCalledOnce();
  });

  it("respects processBeforeResponse", async () => {
    const { receiver, app } = setup({ processBeforeResponse: true });
    const order: string[] = [];
    app.command("/hello", async ({ ack }) => {
      await ack("accepted");
      await new Promise((resolve) => setImmediate(resolve));
      order.push("listener");
    });
    const response = await receiver.POST(post());
    order.push("response");
    expect(await response.text()).toBe("accepted");
    expect(order).toEqual(["listener", "response"]);
  });

  it("shares deferred initialization across concurrent events and retries after failure", async () => {
    const { receiver, app, authorize } = setup({}, true);
    app.command("/hello", async ({ ack }) => {
      await ack();
    });
    const init = vi
      .spyOn(app, "init")
      .mockRejectedValueOnce(new Error("not ready"));
    expect((await receiver.POST(post())).status).toBe(500);
    const ready = deferred();
    const realInit = App.prototype.init.bind(app);
    init.mockImplementationOnce(async () => {
      await realInit();
      await ready.promise;
    });
    const requests = [receiver.POST(post()), receiver.POST(post())];
    await vi.waitFor(() => expect(waitUntil).toHaveBeenCalledTimes(3));
    expect(authorize).not.toHaveBeenCalled();
    ready.resolve();
    const responses = await Promise.all(requests);
    expect(responses.map((res) => res.status)).toEqual([200, 200]);
    expect(init).toHaveBeenCalledTimes(2);
    expect(authorize).toHaveBeenCalledTimes(2);
  });

  it("reports extractor failures through Bolt's error handler without dispatching the event", async () => {
    const failure = new Error("extract failed");
    const handled = vi.fn();
    const { receiver, authorize } = setup({
      customPropertiesExtractor() {
        throw failure;
      },
      async processEventErrorHandler({ error, response }) {
        handled(error);
        response.writeHead(422).end();
        return true;
      },
    });
    expect((await receiver.POST(post())).status).toBe(422);
    expect(handled).toHaveBeenCalledWith(failure);
    expect(authorize).not.toHaveBeenCalled();
    await backgroundWork();
  });

  it("lets Bolt handle a listener failure without rejecting waitUntil", async () => {
    const { receiver, app } = setup();
    app.command("/hello", async () => {
      throw new Error("failed");
    });
    expect((await receiver.POST(post())).status).toBe(500);
    await backgroundWork();
  });

  it("preserves an acknowledgment if a listener and its error handler both fail", async () => {
    const { receiver, app } = setup({
      async processEventErrorHandler() {
        throw new Error("failed handler");
      },
    });
    app.command("/hello", async ({ ack }) => {
      await ack("accepted");
      throw new Error("failed listener");
    });
    const response = await receiver.POST(post());
    expect(await response.text()).toBe("accepted");
    await vi.waitFor(() => expect(waitUntil).toHaveBeenCalledTimes(2));
    await backgroundWork();
    expect(logger.error).toHaveBeenCalledWith(
      "Slack event error handler failed",
      expect.any(Error),
    );
  });

  it("uses Bolt's timeout when the listener never acknowledges", async () => {
    const { receiver } = setup({ unhandledRequestTimeoutMillis: 5 });
    expect((await receiver.POST(post())).status).toBe(404);
  });

  it("supports an existing Node request stream without draining it or changing its URL", async () => {
    const { receiver, app } = setup();
    const event = {
      type: "app_mention",
      user: "U1",
      channel: "C1",
      text: "hello",
    };
    const received = vi.fn();
    app.event("app_mention", async ({ event }) => {
      received(event);
    });
    const urls: (string | undefined)[] = [];
    const serve = toNodeHandler(receiver.fetch);
    const server = createServer((req, res) => {
      res.once("finish", () => urls.push(req.url));
      return serve(req, res);
    }).listen(0, "127.0.0.1");
    try {
      await once(server, "listening");
      const address = server.address();
      if (!address || typeof address === "string")
        throw new Error("Missing TCP address");
      const req = post(
        JSON.stringify({ type: "event_callback", team_id: "T1", event }),
      );
      const response = await fetch(`http://127.0.0.1:${address.port}/custom`, {
        method: "POST",
        headers: req.headers,
        body: await req.text(),
      });
      expect(response.status).toBe(200);
      await backgroundWork();
      expect(received).toHaveBeenCalledWith(event);
      expect(urls).toEqual(["/custom"]);
    } finally {
      server.close();
    }
  });
});

describe("Bolt OAuth", () => {
  const oauth = {
    signingSecret,
    logger,
    clientId: "client",
    clientSecret: "secret",
    stateSecret: "state",
    installationStore: new MemoryInstallationStore(),
    scopes: ["chat:write"],
    redirectUri: url,
  };

  it("requires OAuth credentials and a store instead of silently enabling in-memory storage", () => {
    expect(
      () => new VercelReceiver({ ...oauth, installationStore: undefined }),
    ).toThrow(/installationStore/);
    expect(
      () => new VercelReceiver({ ...oauth, clientSecret: undefined }),
    ).toThrow(/clientSecret/);
    expect(
      () => new VercelReceiver({ ...oauth, stateSecret: undefined }),
    ).toThrow(/stateSecret/);
  });

  it.each([
    "/relative",
    "ftp://example.com/slack",
    `${url}?code=foo`,
    `${url}#fragment`,
  ])("rejects an invalid redirect URI: %s", (redirectUri) => {
    expect(() => new VercelReceiver({ ...oauth, redirectUri })).toThrow(
      AppInitializationError,
    );
  });

  it("serves install and callback on one route, preserving the state cookie and callback URL", async () => {
    const { GET } = new VercelReceiver({
      ...oauth,
      installerOptions: {
        directInstall: true,
        callbackOptions: {
          async beforeInstallation(options, req, res) {
            res.end(JSON.stringify({ scopes: options.scopes, url: req.url }));
            return false;
          },
          failure(_error, _options, _req, res) {
            res.writeHead(403).end();
          },
        },
      },
    });
    const install = await GET(new Request(url));
    expect(install.status).toBe(302);
    const redirect = new URL(install.headers.get("location")!);
    expect(redirect.searchParams.get("redirect_uri")).toBe(url);
    expect(redirect.searchParams.get("scope")).toBe("chat:write");
    const state = redirect.searchParams.get("state");
    expect(state).toBeTruthy();
    const cookie = install.headers.get("set-cookie")!.split(";")[0];
    const callback = `${url}?code=test&state=${state}`;
    const rejected = await GET(new Request(callback));
    expect(rejected.status).toBe(403);
    const response = await GET(new Request(callback, { headers: { cookie } }));
    expect(await response.json()).toEqual({
      scopes: oauth.scopes,
      url: `/api/team/slack?code=test&state=${state}`,
    });
  });

  it("routes an OAuth denial to the failure callback and tracks its work after the response", async () => {
    const pending = deferred();
    const { GET } = new VercelReceiver({
      ...oauth,
      installerOptions: {
        callbackOptions: {
          async failureAsync(_error, _options, _req, res) {
            res.writeHead(403).end();
            await pending.promise;
          },
        },
      },
    });
    const response = await GET(new Request(`${url}?error=access_denied`));
    expect(response.status).toBe(403);
    expect(waitUntil).toHaveBeenCalledOnce();
    pending.resolve();
    await backgroundWork();
  });

  it("ends failed installs rather than leaving the function open", async () => {
    const { GET } = new VercelReceiver({
      ...oauth,
      installerOptions: {
        installPathOptions: {
          async beforeRedirection() {
            throw new Error("failed");
          },
        },
      },
    });
    expect((await GET(new Request(url))).status).toBe(500);
    await backgroundWork();
  });
});
