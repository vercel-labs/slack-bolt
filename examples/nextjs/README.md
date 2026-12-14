# Slack Bolt with Next.js

[![Deploy to Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fvercel-labs%2Fslack-bolt%2Ftree%2Fmain%2Fexamples%2Fnextjs&env=SLACK_SIGNING_SECRET,SLACK_BOT_TOKEN&envDescription=Create%20a%20Slack%20app%20and%20install%20it%20to%20get%20both%20values.&envLink=https%3A%2F%2Fgithub.com%2Fvercel-labs%2Fslack-bolt%2Ftree%2Fmain%2Fexamples%2Fnextjs%23create-a-slack-app)

Run a Slack app in one workspace with a bot token and signing secret. The [Next.js route](./src/app/api/slack/events/route.ts) exports `POST` from the [Bolt app](./src/bolt/app.ts). `VercelReceiver` verifies Slack requests and uses `waitUntil` to keep listeners running after `ack()`.

This example tracks the published `@canary` release and may change before stable.

## Create a Slack app

1. [Create a Slack app](https://api.slack.com/apps/new) **From scratch** and select your workspace.
2. Under **OAuth & Permissions → Bot Token Scopes**, add `app_mentions:read`, `chat:write` and `commands`. Install the app to your workspace.
3. Copy the signing secret from **Basic Information** and the bot user OAuth token from **OAuth & Permissions**. Use them for `SLACK_SIGNING_SECRET` and `SLACK_BOT_TOKEN`.

## Deploy to Vercel

Click **Deploy to Vercel** above to clone only this example. Enter both values when prompted. Use the public production URL to [connect Slack](#connect-slack).

## Run locally

Use Node.js 22.19.0 or later. Create a standalone app with `create-next-app`:

```sh
npx create-next-app@latest my-slack-app \
  --example https://github.com/vercel-labs/slack-bolt/tree/main/examples/nextjs
cd my-slack-app
```

If you cloned the project instead, run `npm install` in its directory. Copy [`.env.example`](./.env.example) to `.env.local`:

```sh
cp .env.example .env.local
```

Set both values in `.env.local` and run `npm run dev`. In another terminal, start a public HTTPS tunnel to port 3000, for example `ngrok http 3000`. Keep both running.

## Connect Slack

In a copy of [manifest.json](./manifest.json), replace all three `https://example.com` origins with your production or tunnel origin, without a trailing slash. Keep `/api/slack/events` on each URL.

Paste the JSON into Slack’s **App Manifest** and save it. Confirm the request URL is verified under **Event Subscriptions**. Slack must be able to reach it without signing in to Vercel. Update all three URLs whenever the origin changes.

## Try it in Slack

Invite the app to a channel. Run `/bolt`: Slack shows an immediate acknowledgment, then a **Got it** button about 10 seconds later. Click it to replace the message with a confirmation. Mention the app in the channel to get a greeting.
