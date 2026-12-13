# Slack Bolt with Next.js

Run a Slack app in one workspace with a bot token and signing secret. The [Next.js route](./src/app/api/slack/events/route.ts) exports `POST` from the [Bolt app](./src/bolt/app.ts). `VercelReceiver` verifies Slack requests and uses `waitUntil` to keep listeners running after `ack()`.

## Set up locally

Use Node.js 22.19 or newer, pnpm 11 and a Slack workspace where you can install apps. Start from the **repository root** on the `v2` branch. This example uses the [local receiver package](../../packages/slack-bolt) through `workspace:*`, so keep the full repository.

```sh
git clone --branch v2 https://github.com/vercel-labs/slack-bolt.git
cd slack-bolt
pnpm install
pnpm --filter @vercel/slack-bolt build
cp examples/nextjs/.env.example examples/nextjs/.env.local
```

1. Start a public HTTPS tunnel to `localhost:3000` (for example, `ngrok http 3000`). Keep it running.
2. In a copy of [manifest.json](./manifest.json), replace all three `https://example.com` origins with the tunnel origin. Keep `/api/slack/events` on each URL.
3. [Create a Slack app](https://api.slack.com/apps/new) **From an app manifest**. Choose your workspace, paste the JSON and create the app. If Slack asks to verify the event URL before creation, omit `settings.event_subscriptions` for now.
4. Open **Install App**, install the app to your workspace and approve the permissions. Fill in `examples/nextjs/.env.local` using **Basic Information → Signing Secret** for `SLACK_SIGNING_SECRET` and **OAuth & Permissions → Bot User OAuth Token** for `SLACK_BOT_TOKEN`.
5. Run `pnpm --filter slack-bolt-with-next dev` from the repository root. In Slack's **App Manifest**, save the full manifest with your tunnel URLs and confirm the request URL is verified under **Event Subscriptions**. Update all three URLs whenever the tunnel origin changes.

## Try it in Slack

Invite the app to a channel. Run `/bolt`: Slack shows an immediate acknowledgment, then a **Got it** button about 10 seconds later. Click it to replace the message with a confirmation. Mention the app in the channel to get a greeting.

## Deploy to Vercel

[Import the repository](https://vercel.com/new) from the same branch. Set **Root Directory** to `examples/nextjs`, include files outside the root directory, and set **Build Command** to `pnpm --filter @vercel/slack-bolt build && pnpm build`. Add both variables from [`.env.example`](./.env.example) with their Slack values and deploy.

In Slack's **App Manifest**, replace the tunnel origin in all three URLs with the public production origin and verify the event URL again. Slack must be able to reach `/api/slack/events` without signing in to Vercel.
