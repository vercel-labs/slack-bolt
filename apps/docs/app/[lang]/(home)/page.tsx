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
import { OneTwoSection } from "./components/one-two-section";
import { TextGridSection } from "./components/text-grid-section";

const title = "Slack Bolt on Vercel";
const description =
  "Run Slack Bolt apps on Vercel Functions with waitUntil lifecycle tracking, Slack CLI support, preview deployments, and production hosting.";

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

const capabilities = [
  {
    id: "receiver",
    title: "VercelReceiver for Bolt",
    description:
      "Extend Bolt's HTTPReceiver on Vercel Functions, export POST and GET handlers, and keep processEvent work running after ack() with waitUntil.",
  },
  {
    id: "local",
    title: "Local Slack CLI workflow",
    description:
      "Start Next.js through .slack/hooks.json with slack run while ngrok and allowedDevOrigins forward HTTPS requests from Slack.",
  },
  {
    id: "preview",
    title: "Preview deployment routing",
    description:
      "Route signed slash commands and block actions from Production to a Vercel Preview Deployment using Global Config and OIDC Trusted Sources.",
  },
  {
    id: "production",
    title: "Production hosting and OAuth",
    description:
      "Deploy single-workspace or multi-workspace OAuth apps with encrypted Redis installation storage and Deployment Protection configured for Slack.",
  },
];

const COMMAND_INSTALL =
  "pnpm add --save-exact @slack/bolt @vercel/slack-bolt@2.0.0-rc.1";
const COMMAND_STARTER =
  "slack create my-slack-app -t vercel-labs/slack-bolt --subdir examples/nextjs";

const HomePage = async ({ params }: PageProps<"/[lang]">) => {
  const { lang } = await params;

  return (
    <div className="mx-auto w-full max-w-[1448px] px-4 sm:px-6">
      <Hero description={description} title={title}>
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
      <div className="flex flex-col">
        <TextGridSection
          className="@min-[640px]:mt-16 mt-12"
          data={capabilities}
          description="@vercel/slack-bolt handles the receiver and Vercel lifecycle while Slack's Bolt SDK handles listeners, middleware, and Block Kit."
          title="Focused on the Vercel layer"
        />
        <OneTwoSection
          className="@min-[640px]:mt-16 mt-12"
          description="Read the full documentation or fetch Markdown endpoints directly from a coding agent."
          title="Built for developers and coding agents"
        >
          <ul className="grid w-full max-w-3xl gap-4 justify-self-end rounded-lg border bg-background-100 p-6 text-gray-900">
            <li>
              <a
                className="underline"
                href={getLocalizedPath(lang, "/docs/receiver")}
              >
                /docs/receiver
              </a>{" "}
              documents VercelReceiver, VercelReceiverOptions, and request mapping.
            </li>
            <li>
              <a
                className="underline"
                href={getLocalizedPath(lang, "/docs/preview-deployments")}
              >
                /docs/preview-deployments
              </a>{" "}
              covers Production-to-Preview routing with Global Config.
            </li>
            <li>
              <a
                className="underline"
                href={getLocalizedPath(lang, "/llms.txt")}
              >
                /llms.txt
              </a>{" "}
              serves the complete documentation corpus as Markdown.
            </li>
          </ul>
        </OneTwoSection>
        <CTA cta="Read the docs" href="/docs" title="Start with @vercel/slack-bolt" />
      </div>
    </div>
  );
};

export default HomePage;
