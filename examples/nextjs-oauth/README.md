# Slack OAuth with Next.js

[![Deploy to Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fvercel-labs%2Fslack-bolt%2Ftree%2Fmain%2Fexamples%2Fnextjs-oauth&env=SLACK_SIGNING_SECRET,SLACK_CLIENT_ID,SLACK_CLIENT_SECRET,SLACK_STATE_SECRET,TOKEN_ENCRYPTION_SECRET,UPSTASH_REDIS_REST_URL,UPSTASH_REDIS_REST_TOKEN&envDescription=Use%20your%20Slack%20app%20credentials%2C%20two%20generated%20secrets%20and%20Upstash%20Redis%20settings.&envLink=https%3A%2F%2Fgithub.com%2Fvercel-labs%2Fslack-bolt%2Ftree%2Fmain%2Fexamples%2Fnextjs-oauth%23configure-slack-and-redis)

Install the same app in multiple Slack workspaces. Run `/bolt-oauth` to get an immediate acknowledgment and a second reply 10 seconds later. Bolt uses the command's response URL, so the only bot scope is `commands`.

This example tracks the published `@canary` release and may change before stable.

## Configure Slack and Redis

1. [Create a Slack app](https://api.slack.com/apps/new) **From scratch**. Use a separate app from the single-workspace example. Don’t install it yet.
2. From **Basic Information → App Credentials**, copy `SLACK_SIGNING_SECRET`, `SLACK_CLIENT_ID` and `SLACK_CLIENT_SECRET`.
3. Run `openssl rand -hex 32` twice. Use one result for `SLACK_STATE_SECRET` and the other for `TOKEN_ENCRYPTION_SECRET`. Keep both private and stable across instances. Changing the encryption secret makes existing installations unreadable.
4. Create an [Upstash Redis](https://console.upstash.com/) database. Copy its REST URL and **read/write** REST token into `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.

## Deploy to Vercel

Click **Deploy to Vercel** above to clone only this example. Enter all seven values when prompted. Use the public production URL to [connect Slack](#connect-slack).

## Run locally

Use Node.js 22.19.0 or later. Create a standalone app with `create-next-app`:

```sh
npx create-next-app@latest my-slack-oauth-app \
  --example https://github.com/vercel-labs/slack-bolt/tree/main/examples/nextjs-oauth
cd my-slack-oauth-app
```

If you cloned the project instead, run `npm install` in its directory. Copy [`.env.example`](./.env.example) to `.env.local`:

```sh
cp .env.example .env.local
```

Set all seven values in `.env.local` and run `npm run dev`. In another terminal, start a public HTTPS tunnel to port 3000, for example `ngrok http 3000`. Keep both running.

## Connect Slack

1. In a copy of [manifest.json](./manifest.json), replace all three `https://example.com` origins with your production or tunnel origin, without a trailing slash. Keep the original `/api/slack/events` and `/api/slack/oauth-redirect` paths.
2. Paste the JSON into Slack’s **App Manifest** and save it. Check that Slack verifies `POST /api/slack/events`. Under **OAuth & Permissions**, confirm token rotation is enabled before installing. Slack doesn’t let you disable it later.
3. Open the same public HTTPS URL in your browser, click **Add to Slack** and approve access. Don’t start the install from `localhost`. Use separate Slack apps if you need the tunnel and deployment active at the same time.

## Try it in Slack

Run `/bolt-oauth`. You should see an immediate acknowledgment and a second reply about 10 seconds later.

To install outside the development workspace, complete Slack’s **Manage Distribution** requirements and activate distribution before repeating the install.

## How it works

- `GET /api/slack/install` starts Bolt's OAuth flow. Bolt validates the state cookie on `GET /api/slack/oauth-redirect` and exchanges the code. Start on the same HTTPS host as the configured redirect URL, not `localhost` or a different deployment.
- The [installation store](./src/lib/installation-store.ts) encrypts one record per Slack client and workspace with AES-256-GCM. It keeps the bot's access token, refresh token and expiry, not user credentials. On authorization, Bolt refreshes expiring tokens and writes the updated installation back to the same key. No scheduled job or fixed bot token is needed.
- `POST /api/slack/events` passes the unread request to [Bolt](./src/bolt/app.ts). The receiver verifies Slack's signature and keeps the listener running after `ack()` on Vercel. Removing the app sends `app_uninstalled`, which deletes only that workspace's record. Organization-wide installs are disabled.
