# Slack OAuth with preview deployments

[![Deploy to Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fvercel-labs%2Fslack-bolt%2Ftree%2Fmain%2Fexamples%2Fnextjs-preview-deployments&env=SLACK_SIGNING_SECRET,SLACK_CLIENT_ID,SLACK_CLIENT_SECRET,SLACK_STATE_SECRET,TOKEN_ENCRYPTION_SECRET,UPSTASH_REDIS_REST_URL,UPSTASH_REDIS_REST_TOKEN&envDescription=Use%20your%20Slack%20app%20credentials%2C%20two%20generated%20secrets%20and%20Upstash%20Redis%20settings.&envLink=https%3A%2F%2Fgithub.com%2Fvercel-labs%2Fslack-bolt%2Ftree%2Fmain%2Fexamples%2Fnextjs-preview-deployments%23configure-slack-and-redis)

Install one Slack app in multiple workspaces. Use [Next.js Proxy](./src/proxy.ts) and [Vercel Global Config](https://vercel.com/docs/global-config) to route Events API callbacks, interactions, and slash commands to a preview by workspace or user. Switch deployments without changing Slack’s URLs or reinstalling the app.

This example uses `@vercel/slack-bolt@2.0.0-rc.1`, a prerelease of v2.

## Configure Slack and Redis

The [Slack CLI](#slack-cli) can create your local app. For Vercel or manual setup:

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

Follow steps 3 and 4 in [Configure Slack and Redis](#configure-slack-and-redis) to set the generated secrets and Redis values in `.env`. **The manifest enables token rotation, which Slack doesn’t let you disable later.**

### create-next-app

```sh
npx create-next-app@latest my-slack-preview-app \
  --example https://github.com/vercel-labs/slack-bolt/tree/main/examples/nextjs-preview-deployments
cd my-slack-preview-app
cp .env.example .env.local
```

Set the seven Slack and Redis values in `.env.local`. If you cloned the example, run `npm install` first. To add Slack CLI support later, run `slack init`.

### Start the server

This example uses HTTP, not Socket Mode. Run `ngrok http 3000` in a separate terminal. In [manifest.json](./manifest.json), replace every `https://example.com` with the HTTPS origin ngrok prints. Keep the paths.

- **Slack CLI**: Run `slack run` and select your test workspace. Run `slack app settings` in another terminal. Copy the signing secret, client ID and client secret into `.env`, then restart `slack run`.
- **Manual setup**: Run `npm run dev` and [connect Slack](#connect-slack).

With the CLI, open the ngrok URL and click **Add to Slack**. This runs the OAuth callback that saves the installation in Redis.

[Next.js](./next.config.ts) reads the ngrok hostname from the event subscription URL. If it changes, update the manifest in your project and in Slack, then restart the server.

Development and Preview handle requests locally. Only Production reads Global Config. Use a separate Slack app for local testing.

## Deploy to Vercel

Use a dedicated Slack app and Redis database for preview testing. Keep customer installations in a separate Vercel project.

1. Connect your existing app to Vercel with [Git](https://vercel.com/docs/git) or the [Vercel CLI](https://vercel.com/docs/cli/deploy). To start from this example instead, click **Deploy to Vercel** above. Keep system environment variables enabled.
2. Set all seven Slack and Redis values in Vercel before deploying. Use the same Slack app, Redis database and `TOKEN_ENCRYPTION_SECRET` in Production and Preview. The [installation store](./src/lib/installation-store.ts) encrypts bot credentials and saves updates when Bolt rotates tokens. **Only deploy trusted code**: previews can read and update these test installations.
3. Create a Global Config store with `{"slackPreviews": {}}`. Set its read-only connection string as `GLOBAL_CONFIG` in **Production only**. Restrict write access to trusted operators.
4. For protected previews, open **Settings → Deployment Protection → Trusted Sources → Vercel Projects**. Keep existing self-access rules and add Production → Preview. Enable Secure Backend Access with OIDC Federation and set `SLACK_TRUSTED_SOURCES=1` in Production. See [Trusted Sources](https://vercel.com/docs/deployment-protection/methods-to-bypass-deployment-protection/trusted-sources).
5. Deploy to Production and [connect Slack](#connect-slack) to its stable domain. Push a feature branch to your connected Git repository or run `vercel` to create a Preview. Keep Slack’s URLs pointed at Production.

## Connect Slack

Keep your tunnel URLs in the local manifest. Edit a copy for Production.

1. Use your ngrok or Production domain for all four URLs in [manifest.json](./manifest.json). Keep the `/api/slack/events` and `/api/slack/oauth-redirect` paths.
2. Paste the JSON into Slack’s **App Manifest** and save it. Confirm Slack verifies the events URL. Check **OAuth & Permissions** before installing: this example enables token rotation, which Slack doesn’t let you disable later.
3. Open the same HTTPS origin in your browser. Click **Add to Slack** and approve access. For other workspaces, complete Slack’s **Manage Distribution** requirements and activate distribution.

Start the install on the callback host so Bolt can verify the state cookie. Previews don’t accept OAuth installs or redirects.

### What routes to Preview

Production receives Slack’s HTTP requests, verifies signed deliveries before looking up a route, and forwards the original body and Slack signature to the selected deployment. [Bolt](./src/bolt/app.ts) verifies the request again there.

| Delivery | Route key |
| --- | --- |
| [Events API callbacks](https://docs.slack.dev/apis/events-api), including messages, edits and deletes, reactions, app mentions, user and file changes, and AI assistant threads | The workspace Bolt authorizes for, and the acting user from `event.user` (string or `.id`), `event.user_id`, `event.message.edited.user` or `event.message.user`, `event.previous_message.user`, or `event.assistant_thread.user_id`. The router doesn’t substitute the installer or the author of a reacted-to message. |
| [Interactions](https://docs.slack.dev/reference/interaction-payloads), including Block Kit actions, shortcuts, modal submissions and closes, and external select options | Installation workspace and acting user. If you use an Options Load URL, point it at the same Production `/api/slack/events` endpoint. |
| Slash commands | `team_id` and `user_id` from the command. |
| Events and interactions with a workspace but no user, and `app_rate_limited` notices | Workspace `default` only. |

URL verification, the Slack SSL check, `app_uninstalled`, and `tokens_revoked` stay on Production. The example’s `app_uninstalled` listener deletes the workspace installation. Requests without a workspace route also stay on Production; this example supports workspace installs, not org-wide installs.

The example acknowledges `app_rate_limited` on the selected deployment without passing it to an event listener. Routing doesn’t add Slack scopes, event subscriptions, or Bolt listeners. The sample manifest only subscribes to `app_uninstalled`. To test another event or interaction, configure it in your Slack app and register a matching listener in your preview.

If you installed your local test app manually, link it with `slack app link --environment local`. Review later manifest changes with `slack manifest diff` before running `slack manifest sync`.

## Try it in Slack

Run `/bolt-preview` in Slack. The private reply shows the current deployment, your workspace ID and your user ID. Use those IDs in Global Config. When you click **Check again**, the proxy looks up your current route.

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

Click **Check again** on the original message after the update propagates. Confirm the hostname matches your Preview and **Last checked** updates. Another user in the same channel still gets Production.

### Preview for a workspace

Set `default` to send routable deliveries in `T123` to the preview, including those without a user. Omit `users` if nobody needs an exception. Here, `U123` tests a different preview and `U456` stays on Production.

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

A missing store item, malformed selected route or failed lookup returns `503` instead of silently handling the delivery on Production.

### Return to Production

Merge into your production branch or run `vercel --prod`. Deploying doesn’t change Global Config. Once the change is live, remove your entry from `users` to follow the workspace default. If `default` still points to a preview, set your entry to `"production"` instead.

Click **Check again** on the original message. Confirm it shows `production` and a new **Last checked** time. To send everyone to Production, set `slackPreviews` to `{}`.
