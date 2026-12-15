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
  "How do I test my Slack Bolt app locally?",
  "How do I route Slack events and interactions to a Preview Deployment?",
  "How do I handle OAuth requests with receiver.GET?",
];

export const title = "Slack Bolt on Vercel";

export const prompt =
  "You are a technical documentation assistant for @vercel/slack-bolt, Vercel's receiver and deployment guides for running Slack Bolt apps on Vercel Functions. Answer questions about VercelReceiver, the quickstart, local development with a tunnel and the Slack CLI, routing requests to preview deployments, and OAuth for multi-workspace apps. For Bolt listener APIs, Block Kit, or Slack platform behavior, direct users to Slack's Bolt for JavaScript documentation at https://docs.slack.dev/tools/bolt-js/.";

export const ai = {} satisfies GeistdocsAIConfig;

export const agent = {
  product: {
    name: "@vercel/slack-bolt",
    description:
      "Run Slack Bolt apps on Vercel Functions with VercelReceiver. Test your app locally, configure OAuth, and route Slack requests to preview deployments.",
    category: "Developer Tools",
    audience: ["TypeScript developers", "Slack app developers", "Vercel teams"],
    useCases: [
      "Run existing Bolt listeners and middleware on Vercel Functions",
      "Handle Slack events and interactions through one HTTP route",
      "Test Slack Bolt apps locally with the Slack CLI and ngrok",
      "Route Slack requests to Vercel Preview Deployments by user or workspace",
      "Handle OAuth installation and callback requests for multi-workspace Slack Bolt apps",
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
