# Slack Bolt with Next.js

[![Deploy to Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fvercel-labs%2Fslack-bolt%2Ftree%2Fmain%2Fexamples%2Fnextjs&env=SLACK_SIGNING_SECRET,SLACK_BOT_TOKEN&envDescription=Create%20a%20Slack%20app%20and%20install%20it%20to%20get%20both%20values.&envLink=https%3A%2F%2Fgithub.com%2Fvercel-labs%2Fslack-bolt%2Ftree%2Fmain%2Fexamples%2Fnextjs%23create-a-slack-app)

Run a Slack app in one workspace with a bot token and signing secret. The [Next.js route](./src/app/api/slack/events/route.ts) exports `POST` from the [Bolt app](./src/bolt/app.ts). `VercelReceiver` verifies Slack requests and uses `waitUntil` to keep listeners running after `ack()`.

This example uses `@vercel/slack-bolt@2.0.0-rc.1`, a prerelease of v2.

## Create a Slack app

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
slack app link --environment local
```

Enter the **App ID** from the test app’s **Basic Information** page. Set `SLACK_SIGNING_SECRET` in `.env`. Leave `SLACK_BOT_TOKEN` blank. `slack run` supplies it.

### create-next-app

```sh
npx create-next-app@latest my-slack-app \
  --example https://github.com/vercel-labs/slack-bolt/tree/main/examples/nextjs
cd my-slack-app
cp .env.example .env.local
```

Set both values in `.env.local`. If you cloned the example, run `npm install` first. To add Slack CLI support later, run `slack init`.

### Start the server

This example uses HTTP, not Socket Mode. Start `npm run dev` for the initial URL verification, even if you use the CLI. In another terminal, start an HTTPS tunnel to the same port, for example `ngrok http 3000`. Keep both running to [connect Slack](#connect-slack).

## Deploy to Vercel

Click **Deploy to Vercel** above to clone only this example. Enter both values when prompted. Use the public production URL to [connect Slack](#connect-slack).

## Connect Slack

In [manifest.json](./manifest.json), replace all three `https://example.com` origins with your production or tunnel origin, without a trailing slash. Keep `/api/slack/events` on each URL.

- **Slack CLI:** Run `slack manifest sync` for the linked local app and select the project manifest. Stop `npm run dev`, leave the tunnel open and use `slack run` from now on. The [start hook](./.slack/hooks.json) starts Next.js.
- **Vercel or manual setup:** Paste the JSON into Slack’s **App Manifest** and save it.

Under **Event Subscriptions**, confirm Slack verified the request URL. Slack must be able to reach it without signing in to Vercel. Update all three URLs whenever the origin changes.

## Try it in Slack

Invite the app to a channel. Run `/bolt`: Slack shows an immediate acknowledgment, then a **Got it** button about 10 seconds later. Click it to replace the message with a confirmation. Mention the app in the channel to get a greeting.
