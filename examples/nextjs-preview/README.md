# Slack Bolt preview deployments

[![Deploy to Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fvercel-labs%2Fslack-bolt%2Ftree%2Fmain%2Fexamples%2Fnextjs-preview&env=SLACK_SIGNING_SECRET&envDescription=Use%20the%20signing%20secret%20from%20a%20dedicated%20Slack%20test%20app.%20Configure%20Global%20Config%20in%20Production%20after%20deployment.&envLink=https%3A%2F%2Fgithub.com%2Fvercel-labs%2Fslack-bolt%2Ftree%2Fmain%2Fexamples%2Fnextjs-preview%23deploy-to-vercel)

Test a preview yourself or send an entire Slack workspace to it without changing your Slack app's URLs. [Next.js Proxy](./src/proxy.ts) verifies the incoming request on Production and reads `slackPreviews` from [Vercel Global Config](https://vercel.com/docs/global-config). A user override wins over the workspace default. Unmatched requests stay on Production.

This example tracks the published `@canary` release and may change before stable.

The [Bolt app](./src/bolt/app.ts) verifies the original Slack signature on the selected deployment. It uses `ack()` and `respond()` rather than the Slack Web API, so you don't need a bot token.

## Deploy to Vercel

1. [Create a Slack app](https://api.slack.com/apps/new) **From scratch** in a test workspace. Copy **Basic Information → Signing Secret**.
2. Click **Deploy to Vercel** above to clone only this example. Enter the signing secret as `SLACK_SIGNING_SECRET`. Check that it’s available in Production and Preview and that system environment variables are exposed. Only deploy trusted code: every preview with this secret can sign requests for this Slack app.
3. Create a Global Config store with `{"slackPreviews": {}}`. Set its read-only connection string as `GLOBAL_CONFIG` in **Production only**. Limit write access to trusted operators: this store determines where signed Slack requests go.
4. For protected previews, open **Settings → Deployment Protection → Trusted Sources → Vercel Projects**. Customize this project's self-access, keep the existing rules and add Production → Preview. Enable Secure Backend Access with OIDC Federation and set `SLACK_TRUSTED_SOURCES=1` in Production. Leave the production domain reachable by Slack. See [Trusted Sources](https://vercel.com/docs/deployment-protection/methods-to-bypass-deployment-protection/trusted-sources).
5. Redeploy Production to pick up the new settings, then create a Preview. Redeploy both after changing the signing secret. Switching routes doesn’t require a redeploy.
6. In a copy of [manifest.json](./manifest.json), replace both `https://example.com` origins with your stable public production origin, without a trailing slash. Keep both `/api/slack/events` paths. Paste the JSON into Slack’s **App Manifest**, save it and install the app in your test workspace.

## Try it in Slack

Run `/bolt-preview` in Slack. The private reply shows the current deployment, your workspace ID and your user ID. Use those IDs in Global Config.

Before adding a destination, run [`vercel inspect <deployment-id> --scope <team>`](https://vercel.com/docs/cli/inspect). Check that the project is yours, the target is Preview and the status is Ready. Copy the unique deployment hostname from the URL, without `https://` or a path. Don't use a branch alias.

Global Config is the trusted list of destinations. The [hostname check](./src/routing.ts) catches mistakes, not deployment ownership. It uses [`VERCEL_PROJECT_NAME` and `VERCEL_URL`](https://vercel.com/docs/environment-variables/system-environment-variables) to allow only a different nine-character hash with the same project prefix and suffix. [Shortened URLs](https://vercel.com/docs/deployments/generated-urls#truncation) that omit part of the project name aren't supported.

### Preview for one user

Replace the sample IDs and hostname below. This is the full store; if you're editing only the `slackPreviews` item, use the object inside it.

```json
{
  "slackPreviews": {
    "T123": {
      "users": { "U123": "my-bot-a1b2c3d4e-my-team.vercel.app" }
    }
  }
}
```

After the update propagates, click **Check again**. Try the command in another channel: the preview follows you. Another user in the same channel still gets Production.

### Preview for a workspace

Set `default` to send everyone in `T123` to the preview. Omit `users` if nobody needs an exception. Here, `U123` tests a different preview and `U456` stays on Production.

```json
{
  "slackPreviews": {
    "T123": {
      "default": "my-bot-a1b2c3d4e-my-team.vercel.app",
      "users": {
        "U123": "my-bot-f5g6h7i8j-my-team.vercel.app",
        "U456": "production"
      }
    }
  }
}
```

Each button click uses the current route for the person clicking. Restore `{"slackPreviews": {}}` to send everyone to Production. A missing store item, malformed selected route or failed lookup returns `503` instead of silently running the command on Production.

This example routes slash commands and Block Kit buttons for workspace installations, not organization-wide installs. For reusable tester groups or staged rollouts, you could instead evaluate [Vercel Flags](https://vercel.com/docs/flags/vercel-flags/dashboard/entities) in the production proxy with `team.id` and `user.id` from the verified payload. Keep the destination checks before forwarding.

## Run locally

Use Node.js 22.19.0 or later. Create a standalone app with `create-next-app`:

```sh
npx create-next-app@latest my-slack-preview-app \
  --example https://github.com/vercel-labs/slack-bolt/tree/main/examples/nextjs-preview
cd my-slack-preview-app
```

If you cloned the project instead, run `npm install` in its directory. Copy [`.env.example`](./.env.example) to `.env.local`:

```sh
cp .env.example .env.local
```

Set `SLACK_SIGNING_SECRET` in `.env.local` and run `npm run dev`. Development and Preview handle requests directly. Only Production reads Global Config. To try the command locally, use a separate Slack test app and point both manifest URLs at an HTTPS tunnel to port 3000.
