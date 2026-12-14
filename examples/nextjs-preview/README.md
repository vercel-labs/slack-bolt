# Slack Bolt preview deployments

Test a preview yourself or send an entire Slack workspace to it without changing your Slack app's URLs. [Next.js Proxy](./src/proxy.ts) verifies the incoming request on Production and reads `slackPreviews` from [Vercel Global Config](https://vercel.com/docs/global-config). A user override wins over the workspace default. Unmatched requests stay on Production.

The [Bolt app](./src/bolt/app.ts) verifies the original Slack signature on the selected deployment. It uses `ack()` and `respond()` rather than the Slack Web API, so you don't need a bot token.

## Deploy to Vercel

1. [Import the repository](https://vercel.com/new) into a dedicated Vercel project. Set **Root Directory** to `examples/nextjs-preview`, include files outside the root directory, expose system environment variables, and set **Build Command** to `pnpm --filter @vercel/slack-bolt build && pnpm build`. See [`.env.example`](./.env.example) for the variable names.
2. Create a Global Config store with `{"slackPreviews": {}}`. Set its read-only connection string as `GLOBAL_CONFIG` in **Production only**. Limit write access to trusted operators: this store determines where signed Slack requests go.
3. For protected previews, open **Settings → Deployment Protection → Trusted Sources → Vercel Projects**. Customize this project's self-access, keep the existing rules and add Production → Preview. Enable Secure Backend Access with OIDC Federation and set `SLACK_TRUSTED_SOURCES=1` in Production. Leave the production domain reachable by Slack. See [Trusted Sources](https://vercel.com/docs/deployment-protection/methods-to-bypass-deployment-protection/trusted-sources).
4. In a copy of [manifest.json](./manifest.json), replace both `https://example.com` origins with your stable production origin, without a trailing slash. Keep both `/api/slack/events` paths. [Create a Slack app](https://api.slack.com/apps/new) from that manifest and install it in a test workspace. Set **Basic Information → Signing Secret** as `SLACK_SIGNING_SECRET` in both Production and Preview. Only deploy trusted code: every preview with this secret can sign requests for this Slack app.
5. Deploy Production and a Preview. Redeploy both after changing the secret. Switching routes doesn't require a redeploy.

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

Use Node.js 22.19.0 or later and pnpm 11. Clone the full repository to build the [local receiver](../../packages/slack-bolt). Run the remaining commands from the repository root.

```sh
git clone https://github.com/vercel-labs/slack-bolt.git
cd slack-bolt
pnpm install
pnpm --filter @vercel/slack-bolt build
cp examples/nextjs-preview/.env.example examples/nextjs-preview/.env.local
```

Set `SLACK_SIGNING_SECRET` in `examples/nextjs-preview/.env.local` before running `pnpm --filter slack-bolt-with-next-preview dev`. Development and Preview handle requests directly; only Production reads Global Config.
