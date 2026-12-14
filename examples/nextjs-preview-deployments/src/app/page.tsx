import Image from "next/image";
import { connection } from "next/server";
import { CopyCommand } from "./copy-command";

const command = "/bolt-preview";

export default async function Home() {
  await connection();
  const isPreview = process.env.VERCEL_ENV === "preview";

  return (
    <main>
      <Image
        src="/vercel.svg"
        alt="Vercel"
        width={100}
        height={20}
        loading="eager"
      />
      <h1>OAuth with preview deployments</h1>
      <p>
        Install the app from your production URL, then route{" "}
        <code translate="no">{command}</code> to a preview. After you update
        Global Config, click <strong>Check again</strong> in Slack.
      </p>
      <div className="actions">
        {!isPreview && (
          // oxlint-disable-next-line nextjs/no-html-link-for-pages -- Never prefetch the OAuth endpoint.
          <a className="primary" href="/api/slack/install">
            Add to Slack <span aria-hidden="true">↗</span>
          </a>
        )}
        <CopyCommand command={command} />
      </div>
      <footer>
        <strong>{process.env.VERCEL_ENV ?? "development"}</strong>
        <span>{process.env.VERCEL_URL ?? "localhost"}</span>
      </footer>
    </main>
  );
}
