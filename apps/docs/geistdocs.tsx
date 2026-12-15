import type {
  GeistdocsAgentReadinessConfig,
  GeistdocsAIConfig,
  GeistdocsNavbarBrand,
} from "@vercel/geistdocs/config";

export const navbarBrand: GeistdocsNavbarBrand = "vercel";

export const Logo = () => (
  <span className="font-semibold text-gray-1000 text-lg leading-none tracking-[-3%]">
    Slack Bolt
  </span>
);

export const logoHref = "/docs";

export const github = {
  branch: "main",
  editPath: "apps/docs/content/docs/{path}",
  owner: "vercel-labs",
  repo: "slack-bolt",
};

export const nav = [
  {
    label: "Docs",
    href: "/docs",
  },
  {
    label: "Changelog",
    href: "/changelog",
  },
  {
    external: true,
    label: "Examples",
    href: `https://github.com/${github.owner}/${github.repo}/tree/main/examples`,
  },
];

export const suggestions = [
  "How does VercelReceiver use waitUntil after ack()?",
  "How do I run a Next.js Slack Bolt app with the Slack CLI?",
  "How do I route Slack events and commands to a Preview Deployment?",
  "How do I wire OAuth routes with receiver.GET in Next.js?",
];

export const title = "Slack Bolt on Vercel";

export const prompt =
  "You are a technical documentation assistant for @vercel/slack-bolt, Vercel's receiver and deployment guides for running Slack Bolt apps on Vercel Functions. Answer questions about VercelReceiver, local development with the Slack CLI, preview deployments, and production hosting on Vercel. For Bolt listener APIs, Block Kit, or Slack platform behavior, direct users to Slack's Bolt for JavaScript documentation at https://docs.slack.dev/tools/bolt-js/.";

export const ai = {} satisfies GeistdocsAIConfig;

export const agent = {
  product: {
    name: "@vercel/slack-bolt",
    description:
      "A Slack Bolt receiver and deployment toolkit for running Bolt for JavaScript apps on Vercel Functions with waitUntil lifecycle tracking, Slack CLI support, preview deployments, and production hosting.",
    category: "Developer Tools",
    audience: ["TypeScript developers", "Slack app developers", "Vercel teams"],
    useCases: [
      "Run Slack Bolt HTTPReceiver apps on Vercel Functions using VercelReceiver and waitUntil",
      "Develop Next.js Slack Bolt apps locally with the Slack CLI and ngrok",
      "Route Slack events, interactions, and slash commands from Production to Vercel Preview Deployments",
      "Deploy single-workspace and multi-workspace OAuth Slack Bolt apps to Vercel Production",
    ],
  },
  links: [
    {
      label: "GitHub repository",
      href: `https://github.com/${github.owner}/${github.repo}`,
      description:
        "Source code for @vercel/slack-bolt and Next.js starter examples",
    },
    {
      label: "Slack Bolt for JavaScript docs",
      href: "https://docs.slack.dev/tools/bolt-js/",
      description:
        "Official Slack documentation for Bolt listeners, middleware, OAuth, and Block Kit",
    },
  ],
} satisfies GeistdocsAgentReadinessConfig;

export const translations = {
  en: {
    displayName: "English",
  },
};

export const basePath: string | undefined = undefined;

export const siteId: string | undefined = "slack-bolt-docs";
