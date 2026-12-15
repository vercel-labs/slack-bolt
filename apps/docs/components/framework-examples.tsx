import { CodeBlock } from "@vercel/geistdocs/components/code-block";
import {
  CodeBlockTab,
  CodeBlockTabs,
  CodeBlockTabsList,
  CodeBlockTabsTrigger,
} from "@vercel/geistdocs/components/code-block-tabs";
import { cn } from "@/lib/utils";

const APP_SETUP = `import { App } from "@slack/bolt";
import { VercelReceiver } from "@vercel/slack-bolt";

const receiver = new VercelReceiver();
const app = new App({
  receiver,
  token: process.env.SLACK_BOT_TOKEN,
});

app.command("/hello", async ({ ack, respond }) => {
  await ack("Working on it...");
  await respond("Hello from Vercel Functions.");
});

`;

const FRAMEWORKS = [
  {
    value: "next",
    label: "Next.js",
    title: "src/app/api/slack/events/route.ts",
    code: `${APP_SETUP}export const { POST } = receiver;
`,
  },
  {
    value: "hono",
    label: "Hono",
    title: "src/index.ts",
    code: `import { Hono } from "hono";
${APP_SETUP}const api = new Hono();

api.post("/api/slack/events", (c) => receiver.fetch(c.req.raw));

export default api;
`,
  },
  {
    value: "sveltekit",
    label: "SvelteKit",
    title: "src/routes/api/slack/events/+server.ts",
    code: `${APP_SETUP}export const POST = ({ request }) => receiver.fetch(request);
`,
  },
  {
    value: "express",
    label: "Express",
    title: "src/routes/slack.ts",
    code: `import { app } from "../app";
import { receiver } from "./lib/bolt";
import { toWebRequest } from "./lib/http";

app.post("/api/slack/events", async (req, res, next) => {
  try {
    const response = await receiver.fetch(toWebRequest(req));
    res.status(response.status).send(await response.text());
  } catch (error) {
    next(error);
  }
});
`,
  },
  {
    value: "nuxt",
    label: "Nuxt",
    title: "server/api/slack/events.ts",
    code: `import { defineEventHandler, toWebRequest } from "h3";
${APP_SETUP}export default defineEventHandler((event) =>
  receiver.fetch(toWebRequest(event)),
);
`,
  },
  {
    value: "other",
    label: "Other",
    title: "api/slack/events.ts",
    code: `${APP_SETUP}export default { fetch: receiver.fetch };
`,
  },
];

const FrameworkSnippet = async ({
  code,
  title,
}: {
  code: string;
  title: string;
}) => {
  "use cache";

  return (
    <CodeBlock className="my-0" language="typescript" title={title}>
      {code}
    </CodeBlock>
  );
};

export const FrameworkExamples = ({ className }: { className?: string }) => (
  <CodeBlockTabs className={cn(className)} defaultValue="next">
    <CodeBlockTabsList>
      {FRAMEWORKS.map((framework) => (
        <CodeBlockTabsTrigger key={framework.value} value={framework.value}>
          {framework.label}
        </CodeBlockTabsTrigger>
      ))}
    </CodeBlockTabsList>
    {FRAMEWORKS.map((framework) => (
      <CodeBlockTab key={framework.value} value={framework.value}>
        <FrameworkSnippet code={framework.code} title={framework.title} />
      </CodeBlockTab>
    ))}
  </CodeBlockTabs>
);
