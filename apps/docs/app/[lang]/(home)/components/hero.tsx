import type { ReactNode } from "react";
import { Badge } from "@vercel/geistdocs/components/badge";

interface HeroProps {
  badge?: string;
  children: ReactNode;
  description: string;
  title: string;
}

export const Hero = ({ badge, title, description, children }: HeroProps) => (
  <section className="mt-(--fd-nav-height) space-y-6 pt-24 pb-32 text-center sm:pt-32">
    <div className="mx-auto w-full max-w-4xl space-y-5">
      {badge ? (
        <Badge className="rounded-full" contrast="low" variant="gray">
          <div className="size-2 rounded-full bg-gray-800" />
          <p>{badge}</p>
        </Badge>
      ) : null}
      <h1 className="text-balance text-center text-heading-40 sm:text-heading-48 xl:text-heading-64">
        {title}
      </h1>
      <p className="mx-auto max-w-3xl text-balance text-copy-18 text-gray-900 leading-relaxed">
        <span className="inline-block rounded-sm border border-gray-alpha-400 bg-gray-100 px-2 py-0 font-mono text-base">
          VercelReceiver
        </span>{" "}
        {description}
      </p>
    </div>
    {children}
  </section>
);
