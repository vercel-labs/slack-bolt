import { Button } from "@vercel/geistdocs/components/button";
import DynamicLink from "fumadocs-core/dynamic-link";

export const CTA = () => (
  <section className="flex flex-col gap-4 py-10 md:flex-row md:items-center md:justify-between">
    <h2 className="text-heading-20 sm:text-heading-24 md:text-heading-32 lg:text-heading-40">
      Run your first Slack command
    </h2>
    <Button
      Component={DynamicLink}
      className="h-10 w-fit rounded-full"
      href="/docs/quickstart"
      size="large"
    >
      Run the starter
    </Button>
  </section>
);
