import { createMdxComponents } from "@vercel/geistdocs/mdx";
import type { MDXComponents } from "mdx/types";
import { FrameworkExamples } from "@/components/framework-examples";
import { PreviewRoutingDiagram } from "@/components/preview-routing-diagram";

export const getMDXComponents = (components?: MDXComponents): MDXComponents =>
  createMdxComponents({
    FrameworkExamples,
    PreviewRoutingDiagram,
    ...components,
  });
