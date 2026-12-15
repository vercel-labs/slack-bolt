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
import DynamicLink from "fumadocs-core/dynamic-link";
import type { Metadata } from "next";
import { Fragment, type ReactNode } from "react";
import { FrameworkExamples } from "@/components/framework-examples";
import { config } from "@/lib/geistdocs/config";
import { getLocalizedPath } from "@/lib/geistdocs/public-path";
import { CTA } from "./components/cta";
import { Hero } from "./components/hero";
import { Previews } from "./components/previews";
import { ReplyTimeline } from "./components/reply-timeline";

const title = "Deploy Slack\u00a0Bolt on Vercel";
const lede =
  "runs your Slack Bolt app on Vercel Functions. Deploy from Git and test a branch in Slack before you merge.";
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
const STARTER_PARTS = [
  "slack create my-slack-app",
  "-t vercel-labs/slack-bolt",
  "--subdir examples/nextjs",
];

function Feature({
  id,
  title,
  href,
  action,
  children,
  visual,
  visualSide = "right",
}: {
  id: string;
  title: string;
  href: string;
  action: string;
  children: ReactNode;
  visual: ReactNode;
  visualSide?: "left" | "right";
}) {
  return (
    <section
      aria-labelledby={id}
      className="mx-auto grid w-full max-w-3xl items-center gap-8 lg:max-w-none lg:grid-cols-[9fr_11fr] lg:gap-12 lg:data-[side=left]:grid-cols-[11fr_9fr]"
      data-side={visualSide}
    >
      <div className="grid min-w-0 gap-4">
        <h2
          className="scroll-mt-24 text-balance text-heading-20 min-[360px]:text-heading-24 sm:text-heading-32 xl:text-heading-40"
          id={id}
        >
          {title}
        </h2>
        {children}
        <DynamicLink
          className="group -my-1 inline-flex min-h-9 w-fit items-center rounded-sm text-sm font-medium text-gray-1000 no-underline! focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ds-focus-color)]"
          href={href}
          prefetch={true}
        >
          <span className="inline-flex items-center gap-1.5 border-b border-transparent group-hover:border-current">
            {action}
            <span aria-hidden="true">→</span>
          </span>
        </DynamicLink>
      </div>
      <div
        className={visualSide === "left" ? "min-w-0 lg:order-first" : "min-w-0"}
      >
        {visual}
      </div>
    </section>
  );
}

const HomePage = () => {
  return (
    <div className="mx-auto flex w-full max-w-[1248px] flex-col gap-16 px-4 sm:px-6 lg:gap-24">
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
          <CommandPromptSurface className="max-[800px]:w-full max-[800px]:max-w-lg max-[800px]:rounded-xl max-[800px]:pr-2 max-[800px]:pl-3">
            <CommandPromptPrefix>$</CommandPromptPrefix>
            <CommandPromptViewport className="max-[800px]:w-auto! max-[800px]:flex-1">
              <CommandPromptContent
                className="max-[800px]:whitespace-normal max-[800px]:text-balance max-[800px]:hyphens-none max-[800px]:text-left max-[800px]:text-xs"
                copyValue={COMMAND_INSTALL}
                value="install"
              >
                {COMMAND_INSTALL}
              </CommandPromptContent>
              <CommandPromptContent
                className="max-[800px]:whitespace-normal max-[800px]:text-left max-[800px]:text-xs"
                copyValue={STARTER_PARTS.join(" ")}
                value="starter"
              >
                {STARTER_PARTS.map((part, index) => (
                  <Fragment key={part}>
                    {index > 0 ? " " : null}
                    <span className="whitespace-nowrap">{part}</span>
                  </Fragment>
                ))}
              </CommandPromptContent>
            </CommandPromptViewport>
            <CommandPromptCopy />
          </CommandPromptSurface>
        </CommandPromptRoot>
      </Hero>
      <Feature
        id="frameworks"
        title="Use your framework"
        href="/docs"
        action="Get Started"
        visual={<FrameworkExamples />}
      >
        <p className="text-pretty text-copy-18 text-gray-900">
          Deploy your Slack app alongside your site or API. Keep your existing
          Bolt code without running a separate server.
        </p>
      </Feature>
      <Feature
        id="previews"
        title="Preview deployments in Slack"
        href="/docs/preview-deployments"
        action="Set up preview routing"
        visual={<Previews />}
        visualSide="left"
      >
        <p className="text-pretty text-copy-18 text-gray-900">
          Test your branch in the same Slack channel as your teammates. Your
          requests go to the preview while theirs stay on Production.
        </p>
        <p className="text-pretty text-copy-16 text-gray-900">
          Use the proxy to switch previews by user or workspace without
          reinstalling the app or changing Slack’s URLs.
        </p>
      </Feature>
      <Feature
        id="reply-timeline"
        title="Reply now. Finish later."
        href="/docs/api-reference#initialization-and-acknowledgment"
        action="How acknowledgments work"
        visual={<ReplyTimeline />}
      >
        <p className="text-pretty text-copy-18 text-gray-900">
          Slack gives you three seconds to acknowledge a request.{" "}
          <code
            className="font-mono text-[0.9em] text-gray-1000"
            translate="no"
          >
            VercelReceiver
          </code>{" "}
          uses{" "}
          <code
            className="font-mono text-[0.9em] text-gray-1000"
            translate="no"
          >
            waitUntil()
          </code>{" "}
          to keep your function running after it responds.
        </p>
      </Feature>
      <CTA />
    </div>
  );
};

export default HomePage;
