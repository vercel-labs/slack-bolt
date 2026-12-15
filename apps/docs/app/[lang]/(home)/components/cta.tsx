import { Button } from "@vercel/geistdocs/components/button";
import DynamicLink from "fumadocs-core/dynamic-link";

export const CTA = () => (
  <section className="mx-auto flex w-full max-w-3xl flex-col items-start gap-5 pb-16 md:flex-row md:items-center md:justify-between lg:max-w-none lg:pb-24">
    <h2 className="text-balance text-heading-20 min-[360px]:text-heading-24 sm:text-heading-32 xl:text-heading-40">
      Run Slack&nbsp;Bolt on Vercel
    </h2>
    <Button
      Component={DynamicLink}
      className="h-10 w-fit rounded-full"
      href="/docs/quickstart"
      size="large"
    >
      Open quickstart
    </Button>
  </section>
);
