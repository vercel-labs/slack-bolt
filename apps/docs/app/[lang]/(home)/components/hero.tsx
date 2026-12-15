import { LogoIconVercelSvg } from "@vercel/geistdocs/assets/logos";
import { Badge } from "@vercel/geistdocs/components/badge";
import type { ReactNode } from "react";
import { SlackLogo } from "./slack-logo";

interface HeroProps {
  badge?: string;
  children: ReactNode;
  description: string;
  title: string;
}

export const Hero = ({ badge, title, description, children }: HeroProps) => (
  <section className="mt-(--fd-nav-height) space-y-6 pt-16 pb-8 text-center sm:pt-24">
    <div className="mx-auto w-full max-w-4xl space-y-5">
      <div
        aria-label="Vercel and Slack"
        className="flex items-center justify-center gap-5 pb-3 text-gray-1000"
        role="img"
      >
        <LogoIconVercelSvg aria-hidden="true" size={28} />
        <svg
          aria-hidden="true"
          className="text-gray-900"
          height="14"
          viewBox="0 0 14 14"
          width="14"
        >
          <path d="M7 0v14M0 7h14" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        <SlackLogo className="size-7" monochrome />
      </div>
      {badge ? (
        <Badge className="rounded-full" contrast="low" variant="gray">
          <div className="size-2 rounded-full bg-gray-800" />
          <p>{badge}</p>
        </Badge>
      ) : null}
      <h1 className="text-balance text-heading-32 min-[360px]:text-heading-40 sm:text-heading-48 xl:text-heading-64">
        {title}
      </h1>
      <p className="mx-auto max-w-3xl text-balance text-copy-18 text-gray-900 leading-relaxed">
        <code className="font-mono text-[0.9em] text-gray-1000" translate="no">
          VercelReceiver
        </code>{" "}
        {description}
      </p>
    </div>
    {children}
  </section>
);
