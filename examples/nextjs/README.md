# Slack Bolt with Next.js

[![Deploy to Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fvercel-labs%2Fslack-bolt%2Ftree%2Fmain%2Fexamples%2Fnextjs&env=SLACK_SIGNING_SECRET,SLACK_BOT_TOKEN&envDescription=Create%20a%20Slack%20app%20and%20install%20it%20to%20get%20both%20values.&envLink=https%3A%2F%2Fgithub.com%2Fvercel-labs%2Fslack-bolt%2Ftree%2Fmain%2Fexamples%2Fnextjs%23create-a-slack-app)

Run a Slack app in one workspace with a bot token and signing secret. The [Next.js route](./src/app/api/slack/events/route.ts) exports `POST` from the [Bolt app](./src/bolt/app.ts). `VercelReceiver` verifies Slack requests and uses `waitUntil` to keep listeners running after `ack()`.

This example uses `@vercel/slack-bolt@2.0.0-rc.1`, a prerelease of v2.

## Create a Slack app

The [Slack CLI](#slack-cli) can create your local app. For Vercel or manual setup:

1. [Create a Slack app](https://api.slack.com/apps/new) **From scratch** in a test workspace.
2. Under **OAuth & Permissions → Bot Token Scopes**, add `app_mentions:read`, `chat:write` and `commands`. Install the app to your workspace.
3. Use the signing secret from **Basic Information** for `SLACK_SIGNING_SECRET`. For Vercel or local development without the Slack CLI, also set `SLACK_BOT_TOKEN` to the bot user OAuth token from **OAuth & Permissions**.

## Run locally

Use Node.js 22.19.0 or later. Choose one setup method.

### Slack CLI

The [Slack CLI](https://docs.slack.dev/tools/slack-cli/) installs dependencies and initializes `.env` from [`.env.example`](./.env.example):

```sh
slack login
slack create my-slack-app -t vercel-labs/slack-bolt \
  --subdir examples/nextjs
cd my-slack-app
slack env init
```

If you already installed a test app, link it with `slack app link --environment local` before starting the server.

### create-next-app

```sh
npx create-next-app@latest my-slack-app \
  --example https://github.com/vercel-labs/slack-bolt/tree/main/examples/nextjs
cd my-slack-app
cp .env.example .env.local
```

Set both values in `.env.local`. If you cloned the example, run `npm install` first. To add Slack CLI support later, run `slack init`.

### Start the server

This example uses HTTP, not Socket Mode. Run `ngrok http 3000` in a separate terminal. In [manifest.json](./manifest.json), replace every `https://example.com` with the HTTPS origin ngrok prints. Keep the paths.

- **Slack CLI**: Run `slack run` and select your test workspace. Run `slack app settings` in another terminal. Copy the signing secret from **Basic Information** into `SLACK_SIGNING_SECRET` in `.env`, then restart `slack run`. Leave `SLACK_BOT_TOKEN` blank. The CLI supplies it.
- **Manual setup**: Run `npm run dev` and [connect Slack](#connect-slack).

[Next.js](./next.config.ts) reads the ngrok hostname from the event subscription URL. If it changes, update the manifest in your project and in Slack, then restart the server.

## Deploy to Vercel

Deploy your existing app with [Git](https://vercel.com/docs/git) or the [Vercel CLI](https://vercel.com/docs/cli/deploy). To start from this example instead, click **Deploy to Vercel** above. Set `SLACK_SIGNING_SECRET` and `SLACK_BOT_TOKEN` in Vercel before deploying.

Use a separate Slack app for Production. [Connect it](#connect-slack) to your stable domain, not a tunnel or Preview URL.

## Connect Slack

Keep your tunnel URLs in the local manifest. Edit a copy for Production.

Use your ngrok or Production domain for all three URLs in [manifest.json](./manifest.json). Keep `/api/slack/events` on each URL.

For Vercel or manual setup, paste the JSON into Slack’s **App Manifest** and save it. For a linked local app, use `slack manifest sync` and select the project manifest.

Under **Event Subscriptions**, confirm Slack verified the request URL. Slack must be able to reach it without signing in to Vercel. Update all three URLs whenever the origin changes.

## Try it in Slack

Invite the app to a channel. Run `/bolt`: Slack shows an immediate acknowledgment, then a **Got it** button about 10 seconds later. Click it to replace the message with a confirmation. Mention the app in the channel to get a greeting.
