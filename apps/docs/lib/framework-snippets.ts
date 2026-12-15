const appSetup = `import { App } from "@slack/bolt";
import { VercelReceiver } from "@vercel/slack-bolt";

const receiver = new VercelReceiver();
const app = new App({
  receiver,
  token: process.env.SLACK_BOT_TOKEN,
  deferInitialization: true,
});

app.command("/hello", async ({ ack, respond }) => {
  await ack("Working on it…");
  await respond("Hello from Vercel Functions.");
});

`;

export const frameworkSnippets = [
  {
    value: "next",
    label: "Next.js",
    title: "src/app/api/slack/events/route.ts",
    code: `${appSetup}export const { POST } = receiver;`,
  },
  {
    value: "hono",
    label: "Hono",
    title: "src/index.ts",
    code: `import { Hono } from "hono";
${appSetup}const api = new Hono();

api.post("/api/slack/events", (c) => receiver.fetch(c.req.raw));

export default api;`,
  },
  {
    value: "sveltekit",
    label: "SvelteKit",
    title: "src/routes/api/slack/events/+server.ts",
    code: `import type { RequestHandler } from "./$types";
${appSetup}export const POST: RequestHandler = ({ request }) => receiver.fetch(request);`,
  },
  {
    value: "express",
    label: "Express",
    title: "src/index.ts",
    code: `import express from "express";
import { toNodeHandler } from "srvx/node"; // npm install srvx
${appSetup}const server = express();

server.post("/api/slack/events", toNodeHandler(receiver.fetch));

export default server;`,
  },
  {
    value: "nuxt",
    label: "Nuxt",
    title: "server/api/slack/events.post.ts",
    code: `import { defineEventHandler, toWebRequest } from "h3";
${appSetup}export default defineEventHandler((event) =>
  receiver.fetch(toWebRequest(event)),
);`,
  },
  {
    value: "other",
    label: "Other",
    title: "api/slack/events.ts",
    code: `${appSetup}export default { fetch: receiver.fetch };`,
  },
];
