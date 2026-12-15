import { createMdxComponents } from "@vercel/geistdocs/mdx";
import type { MDXComponents } from "mdx/types";
import { PreviewRoutingDiagram } from "@/components/preview-routing-diagram";

export const getMDXComponents = (components?: MDXComponents): MDXComponents =>
  createMdxComponents({
    PreviewRoutingDiagram,
    ...components,
  });
