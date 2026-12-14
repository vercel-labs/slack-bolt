# Slack OAuth with Next.js

[![Deploy to Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fvercel-labs%2Fslack-bolt%2Ftree%2Fmain%2Fexamples%2Fnextjs-oauth&env=SLACK_SIGNING_SECRET,SLACK_CLIENT_ID,SLACK_CLIENT_SECRET,SLACK_STATE_SECRET,TOKEN_ENCRYPTION_SECRET,UPSTASH_REDIS_REST_URL,UPSTASH_REDIS_REST_TOKEN&envDescription=Use%20your%20Slack%20app%20credentials%2C%20two%20generated%20secrets%20and%20Upstash%20Redis%20settings.&envLink=https%3A%2F%2Fgithub.com%2Fvercel-labs%2Fslack-bolt%2Ftree%2Fmain%2Fexamples%2Fnextjs-oauth%23configure-slack-and-redis)

Install the same app in multiple Slack workspaces. Run `/bolt-oauth` to get an immediate acknowledgment and a second reply 10 seconds later. Bolt uses the command's response URL, so the only bot scope is `commands`.

This example uses `@vercel/slack-bolt@2.0.0-rc.1`, a prerelease of v2.

## Configure Slack and Redis

The [Slack CLI](#slack-cli) can create your local app. For Vercel or manual setup:

1. [Create a Slack app](https://api.slack.com/apps/new) **From scratch**. Use a separate app from the single-workspace example. Don’t install it yet.
2. From **Basic Information → App Credentials**, copy `SLACK_SIGNING_SECRET`, `SLACK_CLIENT_ID` and `SLACK_CLIENT_SECRET`.
3. Run `openssl rand -hex 32` twice. Use one result for `SLACK_STATE_SECRET` and the other for `TOKEN_ENCRYPTION_SECRET`. Keep both private and stable across instances. Changing the encryption secret makes existing installations unreadable.
4. Create an [Upstash Redis](https://console.upstash.com/) database. Copy its REST URL and **read/write** REST token into `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.

## Run locally

Use Node.js 22.19.0 or later. Choose one setup method.

### Slack CLI

The [Slack CLI](https://docs.slack.dev/tools/slack-cli/) installs dependencies and initializes `.env` from [`.env.example`](./.env.example):

```sh
slack login
slack create my-slack-oauth-app -t vercel-labs/slack-bolt \
  --subdir examples/nextjs-oauth
cd my-slack-oauth-app
slack env init
```

Follow steps 3 and 4 in [Configure Slack and Redis](#configure-slack-and-redis) to set the generated secrets and Redis values in `.env`. **The manifest enables token rotation, which Slack doesn’t let you disable later.**

### create-next-app

```sh
npx create-next-app@latest my-slack-oauth-app \
  --example https://github.com/vercel-labs/slack-bolt/tree/main/examples/nextjs-oauth
cd my-slack-oauth-app
cp .env.example .env.local
```

Set the seven Slack and Redis values in `.env.local`. If you cloned the example, run `npm install` first. To add Slack CLI support later, run `slack init`.

### Start the server

This example uses HTTP, not Socket Mode. Run `ngrok http 3000` in a separate terminal. In [manifest.json](./manifest.json), replace every `https://example.com` with the HTTPS origin ngrok prints. Keep the paths.

- **Slack CLI**: Run `slack run` and select your test workspace. Run `slack app settings` in another terminal. Copy the signing secret, client ID and client secret into `.env`, then restart `slack run`.
- **Manual setup**: Run `npm run dev` and [connect Slack](#connect-slack).

With the CLI, open the ngrok URL and click **Add to Slack**. This runs the OAuth callback that saves the installation in Redis.

[Next.js](./next.config.ts) reads the ngrok hostname from the event subscription URL. If it changes, update the manifest in your project and in Slack, then restart the server.

## Deploy to Vercel

Deploy your existing app with [Git](https://vercel.com/docs/git) or the [Vercel CLI](https://vercel.com/docs/cli/deploy). To start from this example instead, click **Deploy to Vercel** above. Set all seven Slack and Redis values in Vercel before deploying.

Use a separate Slack app for Production. [Connect it](#connect-slack) to your stable domain, not a tunnel or Preview URL.

## Connect Slack

Keep your tunnel URLs in the local manifest. Edit a copy for Production.

1. Use your ngrok or Production domain for all three URLs in [manifest.json](./manifest.json). Keep the `/api/slack/events` and `/api/slack/oauth-redirect` paths.
2. Paste the JSON into Slack’s **App Manifest** and save it. Check that Slack verifies `POST /api/slack/events`. Under **OAuth & Permissions**, confirm token rotation is enabled before installing. Slack doesn’t let you disable it later.
3. Open the same public HTTPS URL in your browser, click **Add to Slack** and approve access. Don’t start the install from `localhost`.

If you installed your local test app manually, link it with `slack app link --environment local`. Review later manifest changes with `slack manifest diff` before running `slack manifest sync`.

## Try it in Slack

Run `/bolt-oauth`. You should see an immediate acknowledgment and a second reply about 10 seconds later.

To install outside the development workspace, complete Slack’s **Manage Distribution** requirements and activate distribution before repeating the install.

## How it works

- `GET /api/slack/install` starts Bolt's OAuth flow. Bolt validates the state cookie on `GET /api/slack/oauth-redirect` and exchanges the code. Start on the same HTTPS host as the configured redirect URL, not `localhost` or a different deployment.
- The [installation store](./src/lib/installation-store.ts) encrypts one record per Slack client and workspace with AES-256-GCM. It keeps the bot's access token, refresh token and expiry, not user credentials. On authorization, Bolt refreshes expiring tokens and writes the updated installation back to the same key. No scheduled job or fixed bot token is needed.
- `POST /api/slack/events` passes the unread request to [Bolt](./src/bolt/app.ts). The receiver verifies Slack's signature and keeps the listener running after `ack()` on Vercel. Removing the app sends `app_uninstalled`, which deletes only that workspace's record. Organization-wide installs are disabled.
