import { CodeBlock } from "@vercel/geistdocs/components/code-block";
import {
  CodeBlockTab,
  CodeBlockTabs,
  CodeBlockTabsList,
  CodeBlockTabsTrigger,
} from "@vercel/geistdocs/components/code-block-tabs";
import { frameworkSnippets } from "@/lib/framework-snippets";
import { cn } from "@/lib/utils";

const FrameworkSnippet = async ({
  code,
  title,
}: {
  code: string;
  title: string;
}) => {
  "use cache";

  return (
    <CodeBlock className="my-0" language="typescript" title={title}>
      {code}
    </CodeBlock>
  );
};

export const FrameworkExamples = ({ className }: { className?: string }) => (
  <CodeBlockTabs className={cn(className)} defaultValue="next">
    <CodeBlockTabsList>
      {frameworkSnippets.map((framework) => (
        <CodeBlockTabsTrigger key={framework.value} value={framework.value}>
          {framework.label}
        </CodeBlockTabsTrigger>
      ))}
    </CodeBlockTabsList>
    {frameworkSnippets.map((framework) => (
      <CodeBlockTab key={framework.value} value={framework.value}>
        <FrameworkSnippet code={framework.code} title={framework.title} />
      </CodeBlockTab>
    ))}
  </CodeBlockTabs>
);
