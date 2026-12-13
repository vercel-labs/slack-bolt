import { strict as assert } from "node:assert";
import { createHmac } from "node:crypto";
import { test } from "node:test";
import { setImmediate } from "node:timers/promises";
import { App } from "@slack/bolt";
import { VercelReceiver } from "@vercel/slack-bolt";

test(
  "acknowledges before background work finishes",
  { timeout: 5000 },
  async () => {
    // Supply the request context that @vercel/functions reads on Vercel.
    const tasks: Promise<unknown>[] = [];
    Object.assign(globalThis, {
      [Symbol.for("@vercel/request-context")]: {
        get: () => ({
          waitUntil: (task: Promise<unknown>) => tasks.push(task),
        }),
      },
    });

    process.env.SLACK_SIGNING_SECRET = "fixture";
    const receiver = new VercelReceiver();
    const app = new App({
      receiver,
      deferInitialization: true,
      authorize: async () => ({
        botToken: "test",
        botId: "B1",
        botUserId: "UB",
      }),
    });
    const pending = Promise.withResolvers<void>();
    app.command("/hello", async ({ ack }) => {
      await ack("accepted");
      await pending.promise;
    });

    const body = "command=%2Fhello&team_id=T1&user_id=U1";
    const timestamp = String(Math.floor(Date.now() / 1000));
    const signature = createHmac("sha256", process.env.SLACK_SIGNING_SECRET)
      .update(`v0:${timestamp}:${body}`)
      .digest("hex");
    const { POST } = receiver;
    const response = await POST(
      new Request("https://example.com/api/slack", {
        method: "POST",
        body,
        headers: {
          "content-type": "application/x-www-form-urlencoded",
          "x-slack-request-timestamp": timestamp,
          "x-slack-signature": `v0=${signature}`,
        },
      }),
    );
    assert.equal(response.status, 200);
    assert.equal(await response.text(), "accepted");

    const work = Promise.all(tasks);
    assert.equal(
      await Promise.race([work, setImmediate("pending")]),
      "pending",
    );
    pending.resolve();
    await work;
  },
);
