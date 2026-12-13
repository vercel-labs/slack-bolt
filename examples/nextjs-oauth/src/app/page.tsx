export default function Home() {
  return (
    <main>
      <header>
        <strong>Slack Bolt with Next.js</strong>
        <span>Multi-workspace OAuth</span>
      </header>

      <h1>/bolt-oauth</h1>
      <p>
        Add the app to your workspace, then run this command in a Slack channel.
      </p>
      {/* oxlint-disable-next-line nextjs/no-html-link-for-pages -- Never prefetch the OAuth endpoint. */}
      <a href="/api/slack/install">
        Add to Slack <span aria-hidden="true">↗</span>
      </a>

      <dl>
        <dt>Now</dt>
        <dd>Bolt acknowledges the command immediately.</dd>
        <dt>After 10s</dt>
        <dd>The app sends a follow-up message in Slack.</dd>
      </dl>
    </main>
  );
}
