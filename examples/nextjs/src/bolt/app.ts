import { setTimeout as delay } from "node:timers/promises";
import { App } from "@slack/bolt";
import { VercelReceiver } from "@vercel/slack-bolt";

const receiver = new VercelReceiver();
const app = new App({
  receiver,
  token: process.env.SLACK_BOT_TOKEN,
  deferInitialization: true,
});

app.command("/bolt", async ({ ack, respond }) => {
  await ack("I'll send you a button in 10 seconds.");

  // The receiver uses waitUntil to keep this listener running after ack().
  await delay(10_000);
  await respond({
    text: "Ten seconds have passed. Click Got it to confirm.",
    blocks: [
      {
        type: "section",
        text: { type: "plain_text", text: "Ten seconds have passed." },
        accessory: {
          type: "button",
          text: { type: "plain_text", text: "Got it" },
          action_id: "bolt_confirm",
        },
      },
    ],
  });
});

app.action("bolt_confirm", async ({ ack, respond }) => {
  await ack();
  await respond({ replace_original: true, text: "Thanks for confirming!" });
});

app.event("app_mention", async ({ say }) => {
  await say("Hello! Try `/bolt` to get a button in 10 seconds.");
});

export const { POST } = receiver;
