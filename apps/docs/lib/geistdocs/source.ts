import { createSource } from "@vercel/geistdocs/source";
import { docs } from "@/.source/server";
import { frameworkSnippets } from "@/lib/framework-snippets";
import { config } from "./config";

export const geistdocsSource = createSource({
  docs,
  config,
  markdown: {
    components: {
      PreviewRoutingDiagram: () =>
        "The proxy checks for a user route first, then a workspace default. If neither exists, Production handles the request.",
      FrameworkExamples: () =>
        frameworkSnippets
          .map(
            ({ label, title, code }) =>
              `${label} (\`${title}\`):\n\n\`\`\`typescript\n${code}\n\`\`\``,
          )
          .join("\n\n"),
    },
  },
});

export const source = geistdocsSource.source;
export const getPageImage = geistdocsSource.getPageImage;
export const getLLMText = geistdocsSource.getPageMarkdown;
