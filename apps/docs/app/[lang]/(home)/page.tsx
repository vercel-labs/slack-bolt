import { CodeBlock } from "@vercel/geistdocs/components/code-block";
import {
  CodeBlockTab,
  CodeBlockTabs,
  CodeBlockTabsList,
  CodeBlockTabsTrigger,
} from "@vercel/geistdocs/components/code-block-tabs";
import {
  CommandPromptContent,
  CommandPromptCopy,
  CommandPromptList,
  CommandPromptPrefix,
  CommandPromptRoot,
  CommandPromptSurface,
  CommandPromptTrigger,
  CommandPromptTriggerDivider,
  CommandPromptViewport,
} from "@vercel/geistdocs/components/command-prompt";
import type { GeistdocsAgentReadinessConfig } from "@vercel/geistdocs/config";
import type { Metadata } from "next";
import { config } from "@/lib/geistdocs/config";
import { getLocalizedPath } from "@/lib/geistdocs/public-path";
import { CTA } from "./components/cta";
import { Hero } from "./components/hero";
import { Previews } from "./components/previews";

const title = "Deploy Slack Bolt on Vercel";
const lede =
  "brings immediate replies, work that finishes after the answer, and previews to Bolt for JavaScript. Build Slack apps that can answer right away, finish after the reply, and be tested in Slack before they go live.";
const description = `VercelReceiver ${lede}`;

export const generateMetadata = async ({
  params,
}: PageProps<"/[lang]">): Promise<Metadata> => {
  const { lang } = await params;
  const agentConfig = config.agent as GeistdocsAgentReadinessConfig | undefined;

  return {
    title,
    description,
    alternates: {
      ...(config.siteUrl
        ? {
            canonical: getLocalizedPath(lang, "/"),
            ...(agentConfig && agentConfig.enabled !== false
              ? {
                  types: {
                    "text/markdown": getLocalizedPath(lang, "/agents.md"),
                  },
                }
              : {}),
          }
        : {}),
    },
    openGraph: {
      title,
      description,
      type: "website",
      ...(config.siteUrl ? { url: getLocalizedPath(lang, "/") } : {}),
    },
  };
};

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
];

const COMMAND_INSTALL = "pnpm add @slack/bolt @vercel/slack-bolt";
const COMMAND_STARTER =
  "slack create my-slack-app -t vercel-labs/slack-bolt --subdir examples/nextjs";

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

const HomePage = async () => {
  return (
    <div className="mx-auto w-full max-w-[1448px] px-4 sm:px-6">
      <Hero description={lede} title={title}>
        <CommandPromptRoot defaultValue="install">
          <CommandPromptList>
            <CommandPromptTrigger className="min-w-[96px]" value="install">
              Install package
            </CommandPromptTrigger>
            <CommandPromptTriggerDivider />
            <CommandPromptTrigger className="min-w-[96px]" value="starter">
              Slack CLI starter
            </CommandPromptTrigger>
          </CommandPromptList>
          <CommandPromptSurface>
            <CommandPromptPrefix>$</CommandPromptPrefix>
            <CommandPromptViewport>
              <CommandPromptContent
                copyValue={COMMAND_INSTALL}
                value="install"
              >
                {COMMAND_INSTALL}
              </CommandPromptContent>
              <CommandPromptContent
                copyValue={COMMAND_STARTER}
                value="starter"
              >
                {COMMAND_STARTER}
              </CommandPromptContent>
            </CommandPromptViewport>
            <CommandPromptCopy />
          </CommandPromptSurface>
        </CommandPromptRoot>
      </Hero>
      <section className="grid grid-cols-12 gap-y-12 py-8 sm:py-12 md:gap-x-8">
        <div className="col-span-12 flex flex-col gap-2 md:col-span-5">
          <h2 className="text-heading-20 sm:text-heading-24 md:text-heading-32 lg:text-heading-40">
            Universally Compatible
          </h2>
          <p className="text-gray-900 text-lg md:mt-4">
            Pass{" "}
            <code className="rounded-md bg-background-200 px-1 py-px font-mono text-[0.875em] text-gray-1000">
              VercelReceiver
            </code>{" "}
            to your Bolt App. It handles the Vercel lifecycle. Slack's Bolt
            SDK handles listeners, middleware, and Block Kit.
          </p>
        </div>
        <div className="col-span-12 md:col-span-7">
          <CodeBlockTabs defaultValue="next">
            <CodeBlockTabsList>
              {FRAMEWORKS.map((framework) => (
                <CodeBlockTabsTrigger
                  key={framework.value}
                  value={framework.value}
                >
                  {framework.label}
                </CodeBlockTabsTrigger>
              ))}
            </CodeBlockTabsList>
            {FRAMEWORKS.map((framework) => (
              <CodeBlockTab key={framework.value} value={framework.value}>
                <FrameworkSnippet
                  code={framework.code}
                  title={framework.title}
                />
              </CodeBlockTab>
            ))}
          </CodeBlockTabs>
        </div>
      </section>
      <Previews />
      <CTA />
    </div>
  );
};

export default HomePage;
