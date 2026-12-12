import { createHmac } from "node:crypto";
import { once } from "node:events";
import { createServer } from "node:http";
import { setImmediate } from "node:timers/promises";
import { App } from "@slack/bolt";
import { waitUntil } from "@vercel/functions";
import { toNodeHandler } from "srvx/node";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { VercelReceiver } from "./index";

vi.mock("@vercel/functions", () => ({ waitUntil: vi.fn() }));

// Bolt tests the Slack protocol. Exercise only what changes at the Vercel boundary.
const url = "https://example.com/api/team/slack";
const authorize = async () => ({
  botToken: "test",
  botId: "B1",
  botUserId: "UB",
});

function command() {
  const body = "command=%2Fhello&team_id=T1&user_id=U1";
  const timestamp = String(Math.floor(Date.now() / 1000));
  const signature = createHmac("sha256", "test-secret")
    .update(`v0:${timestamp}:${body}`)
    .digest("hex");
  return new Request(url, {
    method: "POST",
    body,
    headers: {
      "content-type": "application/x-www-form-urlencoded",
      "x-slack-request-timestamp": timestamp,
      "x-slack-signature": `v0=${signature}`,
    },
  });
}

function gate() {
  let open!: () => void;
  const promise = new Promise<void>((resolve) => {
    open = resolve;
  });
  return { promise, open };
}

async function expectTrackedUntilOpen(pending: ReturnType<typeof gate>) {
  const done = vi.fn();
  const tasks = vi.mocked(waitUntil).mock.calls.map(([task]) => task);
  const work = Promise.all(tasks).then(done);
  await setImmediate();
  expect(done).not.toHaveBeenCalled();
  pending.open();
  await work;
  expect(done).toHaveBeenCalledOnce();
}

beforeEach(() => {
  vi.stubEnv("SLACK_SIGNING_SECRET", "test-secret");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

it("serves a signed POST with no receiver options and keeps work alive after ack", async () => {
  const receiver = new VercelReceiver();
  const app = new App({ receiver, authorize });
  const listener = gate();
  app.command("/hello", async ({ ack }) => {
    await ack("accepted");
    await listener.promise;
  });

  const { POST } = receiver;
  const response = await POST(command());
  expect(await response.text()).toBe("accepted");
  expect(waitUntil).toHaveBeenCalledOnce();
  await expectTrackedUntilOpen(listener);
});

it("keeps the async error handler alive when a listener fails after ack", async () => {
  const started = gate();
  const recovery = gate();
  const receiver = new VercelReceiver({
    async processEventErrorHandler() {
      started.open();
      await recovery.promise;
      return false;
    },
  });
  const app = new App({ receiver, authorize });
  app.error(async (error) => {
    throw error;
  });
  app.command("/hello", async ({ ack }) => {
    await ack("accepted");
    throw new Error("listener failed");
  });

  const response = await receiver.POST(command());
  expect(await response.text()).toBe("accepted");
  await started.promise;
  await expectTrackedUntilOpen(recovery);
});

it("finishes a partial response if the custom error handler throws", async () => {
  const receiver = new VercelReceiver({
    async processEventErrorHandler({ response, logger }) {
      vi.spyOn(logger, "error").mockImplementation(() => {});
      response.writeHead(503);
      response.write("unavailable");
      throw new Error("reporting failed");
    },
  });
  const app = new App({ receiver, authorize });
  app.error(async (error) => {
    throw error;
  });
  app.command("/hello", async () => {
    throw new Error("listener failed");
  });

  const response = await receiver.POST(command());
  expect(response.status).toBe(503);
  expect(await response.text()).toBe("unavailable");
});

it("reports failed initialization to Bolt, then shares a retry across concurrent requests", async () => {
  const failure = new Error("not ready");
  const handled = vi.fn();
  const receiver = new VercelReceiver({
    async processEventErrorHandler({ error, response }) {
      handled(error);
      response.writeHead(503).end();
      return true;
    },
  });
  const app = new App({ receiver, token: "test", deferInitialization: true });
  expect(app.init).toBe(App.prototype.init);
  const ready = gate();
  const auth = vi
    .spyOn(app.client.auth, "test")
    .mockRejectedValueOnce(failure)
    .mockImplementation(async () => {
      await ready.promise;
      return { ok: true, bot_id: "B1", user_id: "UB" };
    });
  const processEvent = vi.spyOn(app, "processEvent");
  app.command("/hello", async ({ ack }) => {
    await ack();
  });

  const { fetch } = receiver;
  expect((await fetch(command())).status).toBe(503);
  expect(handled).toHaveBeenCalledWith(failure);
  await expect(vi.mocked(waitUntil).mock.calls[0][0]).resolves.toBeUndefined();

  vi.mocked(waitUntil).mockClear();
  const requests = [fetch(command()), fetch(command())];
  await vi.waitFor(() => expect(waitUntil).toHaveBeenCalledTimes(2));
  expect(processEvent).not.toHaveBeenCalled();
  ready.open();
  const responses = await Promise.all(requests);
  expect(responses.map((res) => res.status)).toEqual([200, 200]);
  expect(auth).toHaveBeenCalledTimes(2);
});

it("rejects locked or consumed Web request bodies", async () => {
  const { fetch } = new VercelReceiver();
  const req = command();
  const reader = req.body!.getReader();
  await expect(fetch(req)).rejects.toThrow(/unread/);
  reader.releaseLock();
  await req.text();
  await expect(fetch(req)).rejects.toThrow(/unread/);
});

it("preserves the original Node stream and URL when adapting a framework POST", async () => {
  const receiver = new VercelReceiver({
    customPropertiesExtractor: (req) => ({ path: req.url }),
  });
  const app = new App({ receiver, authorize });
  app.command("/hello", async ({ ack, context }) => {
    await ack(String(context.path));
  });
  const server = createServer(toNodeHandler(receiver.fetch)).listen(
    0,
    "127.0.0.1",
  );
  try {
    await once(server, "listening");
    const address = server.address();
    if (!address || typeof address === "string")
      throw new Error("Missing TCP address");
    const req = command();
    const response = await fetch(
      `http://127.0.0.1:${address.port}/custom?team=T1`,
      {
        method: "POST",
        headers: req.headers,
        body: await req.text(),
      },
    );
    expect(await response.text()).toBe("/custom?team=T1");
  } finally {
    server.close();
  }
});

it("translates Bolt's unmatched request error to a Web 404", async () => {
  const { GET } = new VercelReceiver();
  expect((await GET(new Request(url))).status).toBe(404);
});

it("passes OAuth paths, redirects, cookies and callback query through the Web adapter", async () => {
  const { GET } = new VercelReceiver({
    clientId: "client",
    clientSecret: "secret",
    stateSecret: "state",
    installerOptions: {
      installPath: "/api/team/slack/install",
      redirectUriPath: "/api/team/slack/callback",
      directInstall: true,
      callbackOptions: {
        async beforeInstallation(_options, req, res) {
          res.end(req.url);
          return false; // Stop before calling Slack.
        },
      },
    },
  });
  const install = await GET(new Request(`${url}/install`));
  expect(install.status).toBe(302);
  const state = new URL(install.headers.get("location")!).searchParams.get(
    "state",
  );
  const cookie = install.headers.get("set-cookie")!.split(";")[0];
  const callback = new URL(`${url}/callback?code=test&state=${state}`);
  const response = await GET(new Request(callback, { headers: { cookie } }));
  expect(await response.text()).toBe(callback.pathname + callback.search);
  expect(waitUntil).not.toHaveBeenCalled();
});
