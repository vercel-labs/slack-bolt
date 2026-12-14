# Slack OAuth with preview deployments

[![Deploy to Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fvercel-labs%2Fslack-bolt%2Ftree%2Fmain%2Fexamples%2Fnextjs-preview-deployments&env=SLACK_SIGNING_SECRET,SLACK_CLIENT_ID,SLACK_CLIENT_SECRET,SLACK_STATE_SECRET,TOKEN_ENCRYPTION_SECRET,UPSTASH_REDIS_REST_URL,UPSTASH_REDIS_REST_TOKEN&envDescription=Use%20your%20Slack%20app%20credentials%2C%20two%20generated%20secrets%20and%20Upstash%20Redis%20settings.&envLink=https%3A%2F%2Fgithub.com%2Fvercel-labs%2Fslack-bolt%2Ftree%2Fmain%2Fexamples%2Fnextjs-preview-deployments%23configure-slack-and-redis)

Install one Slack app in multiple workspaces. Use [Next.js Proxy](./src/proxy.ts) and [Vercel Global Config](https://vercel.com/docs/global-config) to route commands and button clicks to a preview by workspace or user. Switch deployments without changing Slack’s URLs or reinstalling the app.

This example uses `@vercel/slack-bolt@2.0.0-rc.1`, a prerelease of v2.

## Configure Slack and Redis

1. [Create a Slack app](https://api.slack.com/apps/new) **From scratch**. Use a dedicated test app. Don’t install it yet.
2. From **Basic Information → App Credentials**, copy `SLACK_SIGNING_SECRET`, `SLACK_CLIENT_ID` and `SLACK_CLIENT_SECRET`.
3. Run `openssl rand -hex 32` twice. Use one result for `SLACK_STATE_SECRET` and the other for `TOKEN_ENCRYPTION_SECRET`. Keep both private and stable across instances. Changing the encryption secret makes existing installations unreadable.
4. Create an [Upstash Redis](https://console.upstash.com/) database. Copy its REST URL and **read/write** REST token into `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.

If you connected Upstash through Vercel, `Redis.fromEnv()` also accepts `KV_REST_API_URL` and `KV_REST_API_TOKEN`.

## Run locally

Use Node.js 22.19.0 or later. Choose one setup method.

### Slack CLI

The [Slack CLI](https://docs.slack.dev/tools/slack-cli/) installs dependencies and initializes `.env` from [`.env.example`](./.env.example):

```sh
slack login
slack create my-slack-preview-app -t vercel-labs/slack-bolt \
  --subdir examples/nextjs-preview-deployments
cd my-slack-preview-app
slack env init
```

Set the seven Slack and Redis values in `.env`. Use **Add to Slack** to install the app. Neither `slack run` nor `slack app install` runs the OAuth callback that saves the installation in Redis.

### create-next-app

```sh
npx create-next-app@latest my-slack-preview-app \
  --example https://github.com/vercel-labs/slack-bolt/tree/main/examples/nextjs-preview-deployments
cd my-slack-preview-app
cp .env.example .env.local
```

Set the seven Slack and Redis values in `.env.local`. If you cloned the example, run `npm install` first. To add Slack CLI support later, run `slack init`.

### Start the server

This example uses HTTP, not Socket Mode. Run `npm run dev`. In another terminal, start an HTTPS tunnel to the same port, for example `ngrok http 3000`. Keep both running to [connect Slack](#connect-slack).

Development and Preview handle requests locally. Only Production reads Global Config. Use a separate Slack app for local testing.

## Deploy to Vercel

1. Click **Deploy to Vercel** above to clone only this example. Enter all seven values. Keep system environment variables enabled.
2. Use the same Slack app, Redis database and `TOKEN_ENCRYPTION_SECRET` in Production and Preview. The [installation store](./src/lib/installation-store.ts) encrypts the workspace bot’s credentials and saves updates when Bolt rotates tokens. **Only deploy trusted code**: previews can read and update these test installations.
3. Create a Global Config store with `{"slackPreviews": {}}`. Set its read-only connection string as `GLOBAL_CONFIG` in **Production only**. Restrict write access to trusted operators.
4. For protected previews, open **Settings → Deployment Protection → Trusted Sources → Vercel Projects**. Keep existing self-access rules and add Production → Preview. Enable Secure Backend Access with OIDC Federation and set `SLACK_TRUSTED_SOURCES=1` in Production. See [Trusted Sources](https://vercel.com/docs/deployment-protection/methods-to-bypass-deployment-protection/trusted-sources).
5. Redeploy Production and create a Preview. Use a stable Production origin that Slack can reach to [connect Slack](#connect-slack).

## Connect Slack

1. In [manifest.json](./manifest.json), replace all four `https://example.com` origins with your Production or HTTPS tunnel origin. Keep the `/api/slack/events` and `/api/slack/oauth-redirect` paths.
2. Paste the JSON into Slack’s **App Manifest** and save it. Confirm Slack verifies the events URL. Check **OAuth & Permissions** before installing: this example enables token rotation, which Slack doesn’t let you disable later.
3. Open the same HTTPS origin in your browser. Click **Add to Slack** and approve access. For other workspaces, complete Slack’s **Manage Distribution** requirements and activate distribution.

Start the install on the callback host so Bolt can verify the state cookie. Previews don’t accept OAuth installs or redirects. Slack sends Events API requests to Production, where `app_uninstalled` removes that workspace’s installation. Only signed slash commands and Block Kit actions can route to Preview. [Bolt](./src/bolt/app.ts) verifies the request again on the selected deployment.

After installing, you can link your local test app with `slack app link --environment local`. Review later manifest changes with `slack manifest diff` before running `slack manifest sync`.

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
