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
import { FrameworkExamples } from "@/components/framework-examples";
import { config } from "@/lib/geistdocs/config";
import { getLocalizedPath } from "@/lib/geistdocs/public-path";
import { CTA } from "./components/cta";
import { Hero } from "./components/hero";
import { Previews } from "./components/previews";

const title = "Deploy Slack Bolt on Vercel";
const lede =
  "runs your Slack Bolt app on Vercel Functions. Acknowledge requests immediately and keep working after the response.";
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

const COMMAND_INSTALL = "pnpm add @slack/bolt @vercel/slack-bolt";
const COMMAND_STARTER =
  "slack create my-slack-app -t vercel-labs/slack-bolt --subdir examples/nextjs";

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
              Next.js starter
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
            Use your existing framework
          </h2>
          <p className="text-gray-900 text-lg md:mt-4">
            Pass Slack requests from your route to VercelReceiver instead of
            starting a separate server. Keep your Bolt listeners and middleware.
          </p>
        </div>
        <div className="col-span-12 md:col-span-7">
          <FrameworkExamples />
        </div>
      </section>
      <Previews />
      <CTA />
    </div>
  );
};

export default HomePage;
