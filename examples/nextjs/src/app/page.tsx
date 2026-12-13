import Link from "next/link";
import { connection } from "next/server";
import { getOAuthConfig } from "@/bolt/oauth";

export default async function Home() {
  await connection();
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3">
      <h1>Slack Bolt with Next.js</h1>
      {getOAuthConfig() ? (
        <Link
          prefetch={false}
          href="/api/slack/install"
          className="text-blue-500 underline"
        >
          Install in Slack
        </Link>
      ) : (
        <p>
          Try <code>/sample-command</code> in Slack.
        </p>
      )}
    </main>
  );
}
