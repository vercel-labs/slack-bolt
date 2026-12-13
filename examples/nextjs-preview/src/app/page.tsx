import Image from "next/image";
import { connection } from "next/server";
import { CopyCommand } from "./copy-command";

const command = "/bolt-preview";

export default async function Home() {
  await connection();
  return (
    <main>
      <Image
        src="/vercel.svg"
        alt="Vercel"
        width={100}
        height={20}
        loading="eager"
      />
      <h1>Slack Bolt previews</h1>
      <p>
        Run <code translate="no">{command}</code> in Slack to see your
        deployment, workspace ID and user ID. After updating Global Config,
        click <strong>Check again</strong> in Slack.
      </p>
      <div className="actions">
        <CopyCommand command={command} />
        <a href="https://vercel.com/docs/global-config">
          Global Config <span aria-hidden="true">↗</span>
        </a>
      </div>
      <footer>
        <strong>{process.env.VERCEL_ENV ?? "development"}</strong>
        <span>{process.env.VERCEL_URL ?? "localhost"}</span>
      </footer>
    </main>
  );
}
