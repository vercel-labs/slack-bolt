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

function backgroundWork() {
  return Promise.all(vi.mocked(waitUntil).mock.calls.map(([work]) => work));
}

async function expectTrackedUntilOpen(pending: ReturnType<typeof gate>) {
  const work = backgroundWork();
  // Give already-settled work a turn to resolve while the listener is blocked.
  expect(await Promise.race([work, setImmediate("pending")])).toBe("pending");
  pending.open();
  await work;
}

beforeEach(() => {
  vi.stubEnv("SLACK_SIGNING_SECRET", "test-secret");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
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
  expect(response.status).toBe(200);
  expect(await response.text()).toBe("accepted");
  await expectTrackedUntilOpen(listener);
});

it("keeps the async error handler alive when a listener fails after ack", async () => {
  const acknowledged = gate();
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
    await acknowledged.promise;
    throw new Error("listener failed");
  });

  const response = await receiver.POST(command());
  expect(response.status).toBe(200);
  expect(await response.text()).toBe("accepted");
  acknowledged.open();
  await started.promise;
  await expectTrackedUntilOpen(recovery);
});

it.each([
  { status: 500, body: "" },
  { status: 503, body: "unavailable" },
])(
  "completes the response with $status if the custom error handler throws",
  async ({ status, body }) => {
    const receiver = new VercelReceiver({
      async processEventErrorHandler({ response, logger }) {
        vi.spyOn(logger, "error").mockImplementation(() => {});
        if (body) response.writeHead(503).write(body);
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
    expect(response.status).toBe(status);
    expect(await response.text()).toBe(body);
  },
);

it("shares a failed initialization, retries once and reuses the warm app", async () => {
  const bothReceived = gate();
  let received = 0;
  const receiver = new VercelReceiver({
    customPropertiesExtractor() {
      if (++received === 2) bothReceived.open();
      return {};
    },
    async processEventErrorHandler({ error, response }) {
      response.writeHead(503).end(error.message);
      return true;
    },
  });
  const app = new App({ receiver, token: "test", deferInitialization: true });
  const auth = vi
    .spyOn(app.client.auth, "test")
    .mockImplementationOnce(async () => {
      await bothReceived.promise;
      throw new Error("not ready");
    })
    .mockResolvedValue({ ok: true, bot_id: "B1", user_id: "UB" });
  app.command("/hello", async ({ ack }) => {
    await ack("ready");
  });

  const { fetch } = receiver;
  const responses = await Promise.all([fetch(command()), fetch(command())]);
  for (const response of responses) {
    expect(response.status).toBe(503);
    expect(await response.text()).toBe("not ready");
  }
  await backgroundWork(); // Bolt handles the rejection, not Vercel.

  const retry = await fetch(command());
  const warm = await fetch(command());
  for (const response of [retry, warm]) {
    expect(response.status).toBe(200);
    expect(await response.text()).toBe("ready");
  }
  expect(auth).toHaveBeenCalledTimes(2);
});

it("rejects locked or consumed Web request bodies", async () => {
  const { fetch } = new VercelReceiver();
  const req = command();
  const reader = req.body!.getReader();
  await expect(fetch(req)).rejects.toThrow(TypeError);
  await reader.read();
  reader.releaseLock(); // Consumed but no longer locked.
  await expect(fetch(req)).rejects.toThrow(TypeError);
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
});
