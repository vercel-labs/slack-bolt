import Image from "next/image";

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
      <h1>Slack Bolt with OAuth</h1>
      <p>
        Run <code translate="no">/bolt-oauth</code> in Slack to get two replies,
        10&nbsp;seconds apart.
      </p>
      <div className="actions">
        {/* oxlint-disable-next-line nextjs/no-html-link-for-pages -- Never prefetch the OAuth endpoint. */}
        <a className="primary" href="/api/slack/install">
          Add to Slack <span aria-hidden="true">↗</span>
        </a>
        <a href="https://github.com/vercel-labs/slack-bolt/tree/master/examples/nextjs-oauth">
          View source <span aria-hidden="true">↗</span>
        </a>
      </div>
    </main>
  );
}
