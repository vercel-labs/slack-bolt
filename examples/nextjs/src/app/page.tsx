import Image from "next/image";
import { CopyCommand } from "./copy-command";

const command = "/bolt";

export default function Home() {
  return (
    <main>
      <Image
        src="/vercel.svg"
        alt="Vercel"
        width={100}
        height={20}
        loading="eager"
      />
      <h1>Slack Bolt with Next.js</h1>
      <p>
        Run <code translate="no">{command}</code> in Slack. Click{" "}
        <strong>Got&nbsp;it</strong> when the button appears 10&nbsp;seconds
        later.
      </p>
      <div className="actions">
        <CopyCommand command={command} />
        <a href="https://github.com/vercel-labs/slack-bolt/tree/master/examples/nextjs">
          View source <span aria-hidden="true">↗</span>
        </a>
      </div>
    </main>
  );
}
