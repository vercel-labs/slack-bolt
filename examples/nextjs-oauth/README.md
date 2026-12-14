# Slack OAuth with Next.js

Install the same app in multiple Slack workspaces. Run `/bolt-oauth` to get an immediate acknowledgment and a second reply 10 seconds later. Bolt uses the command's response URL, so the only bot scope is `commands`.

## Run locally

Use Node.js 22.19.0 or later and pnpm 11. Clone the full repository to build the [local receiver](../../packages/slack-bolt). Run the remaining commands from the repository root.

```sh
git clone https://github.com/vercel-labs/slack-bolt.git
cd slack-bolt
pnpm install
pnpm --filter @vercel/slack-bolt build
cp examples/nextjs-oauth/.env.example examples/nextjs-oauth/.env.local
```

1. In [Slack app settings](https://api.slack.com/apps), choose **Create New App → From scratch**. Create a separate app from the single-workspace example. Don't install it yet.
2. Fill in `examples/nextjs-oauth/.env.local`:
   - From **Basic Information → App Credentials**, copy `SLACK_SIGNING_SECRET`, `SLACK_CLIENT_ID` and `SLACK_CLIENT_SECRET`.
   - Run `openssl rand -hex 32` twice. Use one result for `SLACK_STATE_SECRET` and the other for `TOKEN_ENCRYPTION_SECRET`. Keep both private and stable across instances. Changing the encryption secret makes existing installations unreadable.
   - Create an [Upstash Redis](https://console.upstash.com/) database. Copy its REST URL and **read/write** REST token into `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.
3. Run `pnpm --filter slack-bolt-with-next-oauth dev`. In another terminal, expose port 3000 through a public HTTPS tunnel, for example `ngrok http 3000`. Keep both running.
4. In a copy of [manifest.json](./manifest.json), replace all three `https://example.com` origins with the tunnel origin, without a trailing slash. Keep the original `/api/slack/events` and `/api/slack/oauth-redirect` paths. Paste the updated JSON into Slack’s **App Manifest**, save it and check that Slack verifies `POST /api/slack/events`. Under **OAuth & Permissions**, confirm token rotation is enabled before installing. Slack doesn't let you disable it later.
5. Open the tunnel URL in your browser and click **Add to Slack**. Approve access. To install outside the development workspace, complete Slack's **Manage Distribution** requirements and activate distribution before repeating the install for another workspace.

## Try it in Slack

Run `/bolt-oauth`. You should see an immediate acknowledgment and a second reply about 10 seconds later.

## Deploy to Vercel

[Import the repository](https://vercel.com/new). Set **Root Directory** to `examples/nextjs-oauth`, include files outside the root directory, and set **Build Command** to `pnpm --filter @vercel/slack-bolt build && pnpm build`. Set all seven variables listed in [`.env.example`](./.env.example) and deploy.

In Slack’s **App Manifest**, replace the tunnel origin in all three URLs with your public production origin. Verify the events URL again, then click **Add to Slack** on the deployed home page. Use a separate Slack app if you need the tunnel and deployment active at the same time.

## How it works

- `GET /api/slack/install` starts Bolt's OAuth flow. Bolt validates the state cookie on `GET /api/slack/oauth-redirect` and exchanges the code. Start on the same HTTPS host as the configured redirect URL, not `localhost` or a different deployment.
- The [installation store](./src/lib/installation-store.ts) encrypts one record per Slack client and workspace with AES-256-GCM. It keeps the bot's access token, refresh token and expiry, not user credentials. On authorization, Bolt refreshes expiring tokens and writes the updated installation back to the same key. No scheduled job or fixed bot token is needed.
- `POST /api/slack/events` passes the unread request to [Bolt](./src/bolt/app.ts). The receiver verifies Slack's signature and keeps the listener running after `ack()` on Vercel. Removing the app sends `app_uninstalled`, which deletes only that workspace's record. Organization-wide installs are disabled.
