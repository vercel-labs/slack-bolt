# Slack Bolt preview deployments

Test a preview yourself or send an entire Slack workspace to it without changing your Slack app's URLs. [Next.js Proxy](./src/proxy.ts) verifies the incoming request on Production and reads `slackPreviews` from [Vercel Global Config](https://vercel.com/docs/global-config). A user override wins over the workspace default. Unmatched requests stay on Production.

The [Bolt app](./src/bolt/app.ts) verifies the original Slack signature on the selected deployment. It uses `ack()` and `respond()` rather than the Slack Web API, so you don't need a bot token.

## Deploy

1. Import this repository into a dedicated Vercel project. Set **Root Directory** to `examples/nextjs-preview`, include source files outside the root directory, and expose system environment variables. Use this **Build Command**:

   ```sh
   cd ../.. && pnpm --filter @vercel/slack-bolt build && pnpm --filter slack-bolt-with-next-preview build
   ```

2. Create a Global Config store with `{"slackPreviews": {}}`. Set its read-only connection string as `GLOBAL_CONFIG` in **Production only**. Limit write access to trusted operators: this store determines where signed Slack requests go.
3. For protected previews, open **Settings → Deployment Protection → Trusted Sources → Vercel Projects**. Customize this project's self-access, keep the existing rules and add Production → Preview. Enable Secure Backend Access with OIDC Federation and set `SLACK_TRUSTED_SOURCES=1` in Production. Leave the production domain reachable by Slack. See [Trusted Sources](https://vercel.com/docs/deployment-protection/methods-to-bypass-deployment-protection/trusted-sources).
4. Replace both `https://example.com` origins in [manifest.json](./manifest.json) with your stable production origin. [Create a Slack app](https://api.slack.com/apps/new) from that manifest and install it in a test workspace. Set **Basic Information → Signing Secret** as `SLACK_SIGNING_SECRET` in both Production and Preview. Only deploy trusted code: every preview with this secret can sign requests for this Slack app.
5. Deploy Production and a Preview. Redeploy both after changing the secret. Switching routes doesn't require a redeploy.

## Try it in Slack

Run `/bolt-preview` in Slack. The private reply shows the current deployment, your workspace ID and your user ID. Use those IDs in Global Config. Copy the unique hostname of a trusted preview in this project, without `https://` or a path. The [hostname check](./src/routing.ts) expects the nine-character deployment hash, not a branch alias.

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

## Local development

From the repository root with Node.js 22.19+ and pnpm 11:

```sh
pnpm install
pnpm --filter @vercel/slack-bolt build
pnpm --filter slack-bolt-with-next-preview test
pnpm --filter slack-bolt-with-next-preview dev
```

Set `SLACK_SIGNING_SECRET` in `examples/nextjs-preview/.env.local` to handle signed requests locally. Development and Preview handle requests directly; only Production reads Global Config.

## Test without Slack

Use an isolated fixture project with a random **test** signing secret in `.env.local` and both Vercel environments. Do not use an installed app's signing secret. In the first configuration above, substitute `TDEMO` and `UTEST` for the IDs and use your preview hostname. From this directory, run:

```sh
node --env-file=.env.local tests/smoke.mjs https://your-production-domain
```

The script sends three signed commands to Production. It checks that only the targeted user in `TDEMO` reaches Preview, not a second user or the same user ID in another workspace. It doesn't post to Slack.
