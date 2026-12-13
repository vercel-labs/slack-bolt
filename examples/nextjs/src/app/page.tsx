export default function Home() {
  return (
    <main>
      <header>
        <strong>Slack Bolt with Next.js</strong>
        <span>Single workspace</span>
      </header>

      <h1>/bolt</h1>
      <p>
        Run this command in the Slack workspace where you installed the app.
      </p>

      <dl>
        <dt>Now</dt>
        <dd>Bolt acknowledges the command immediately.</dd>
        <dt>After 10s</dt>
        <dd>
          The app sends a message with a button. Click it to test the action
          handler.
        </dd>
      </dl>

      <p>
        Invite the app to a channel and <strong>@mention</strong> it to get a
        reply.
      </p>
    </main>
  );
}
