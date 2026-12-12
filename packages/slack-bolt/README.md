# @vercel/slack-bolt

[![npm version](https://img.shields.io/npm/v/%40vercel%2Fslack-bolt)](https://www.npmjs.com/package/@vercel/slack-bolt)
[![npm downloads](https://img.shields.io/npm/dm/%40vercel%2Fslack-bolt?label=downloads)](https://www.npmjs.com/package/@vercel/slack-bolt)

A custom [Slack Bolt](https://slack.dev/bolt-js/) receiver built for Vercel's [Fluid Compute](https://vercel.com/docs/fluid-compute).

## Getting Started

Visit our [template](https://vercel.com/templates/backend/slack-bolt-with-nitro) to get started building a Slack app. If you are building an agent we recommend the [eve](https://eve.dev) framework. You can find the eve template [here](https://github.com/vercel/eve-examples/tree/main/eve-slack-agent-template).

## Installation

```bash
pnpm add @slack/bolt @vercel/slack-bolt
```

Use Node.js 22.19.0 or later and `@slack/bolt` `^4.7.3` or `^5.0.0`. Install Bolt as a peer alongside this package. Don't skip peer dependencies: Bolt 5's Socket Mode package needs `undici` even if you only use HTTP.

## API Reference

### `VercelReceiver`

`VercelReceiver` extends Bolt's `HTTPReceiver`. Your framework serves the route; Bolt verifies Slack's signature, parses the body and sends the acknowledgment. After `ack()`, Vercel's `waitUntil` keeps the function running until your listeners and any custom `processEventErrorHandler` finish, up to the function's duration limit.

For a single workspace, set `SLACK_SIGNING_SECRET` and `SLACK_BOT_TOKEN`. No receiver options, server or `vercel.json` are needed:

```typescript
// api/slack.ts
import { App } from "@slack/bolt";
import { VercelReceiver } from "@vercel/slack-bolt";

const receiver = new VercelReceiver();
const app = new App({
  receiver,
  token: process.env.SLACK_BOT_TOKEN,
  deferInitialization: true,
});

app.command("/hello", async ({ ack, respond }) => {
  await ack();
  await respond("Hello!");
});

export default { fetch: receiver.fetch };
```

For a Next.js App Router route (`app/api/slack/route.ts`), replace the default export with `export const { POST } = receiver`.

Point your Slack event, interaction and command URLs at this route. The path is up to you. In any framework with Web `Request` and `Response` support, you can instead call `receiver.fetch(request)`. Pass the original unread request so Bolt can verify the raw body. Don't call `app.start()` or `receiver.start()`; those start a separate HTTP server.

With `deferInitialization: true`, the receiver calls `app.init()` lazily on the first event, shares the result across concurrent requests and retries on the next event if initialization fails. URL verification doesn't need to initialize the app.

#### Options

`VercelReceiverOptions` derives from Bolt's `HTTPReceiverOptions`. Pass receiver options to `new VercelReceiver()`, not `new App()`.

- `signingSecret` defaults to `process.env.SLACK_SIGNING_SECRET`. Signature verification is on by default.
- Bolt handles `logger`, `logLevel`, `customPropertiesExtractor`, `processEventErrorHandler`, `unhandledRequestHandler` and `unhandledRequestTimeoutMillis` directly. `processBeforeResponse: true` waits for listeners to finish before responding instead of sending the acknowledgment immediately.
- Your framework chooses the event route, so `endpoints`, `port`, `customRoutes` and `dispatchErrorHandler` are omitted. Bolt handles OAuth routing by pathname.

### OAuth (multi-tenant apps)

Use [Bolt's OAuth installer](https://docs.slack.dev/tools/bolt-js/concepts/authenticating-oauth/) instead of a fixed bot token. Provide a persistent installation store because Vercel instances don't share memory.

```typescript
// lib/slack.ts
import { App } from "@slack/bolt";
import { VercelReceiver } from "@vercel/slack-bolt";
import { installationStore } from "./installation-store";

const receiver = new VercelReceiver({
  clientId: process.env.SLACK_CLIENT_ID,
  clientSecret: process.env.SLACK_CLIENT_SECRET,
  stateSecret: process.env.SLACK_STATE_SECRET,
  installationStore,
  scopes: ["chat:write", "commands"],
  installerOptions: {
    installPath: "/api/slack/install",
    redirectUriPath: "/api/slack/oauth-redirect",
  },
});
const app = new App({ receiver });
// Register listeners on app here.
export const { GET, POST } = receiver;
```

Export `GET` from both the install and callback routes, and `POST` from the events route. Register the callback URL in Slack. If you pass `redirectUri`, its path must match `installerOptions.redirectUriPath`. Bolt's default paths are `/slack/install` and `/slack/oauth_redirect`. Unmatched requests return `404`.

`waitUntil` tracks event processing, not the installer. Finish any required work in your OAuth hooks before ending the response.

### Migrating from v1

| v1 | v2 |
| --- | --- |
| `createHandler(app, receiver)` or `receiver.toHandler()` | `receiver.POST` or `receiver.fetch` |
| `receiver.handleInstall` and `receiver.handleCallback` | Export `receiver.GET` at Bolt's two configured OAuth paths. |
| Automatic OAuth environment variables | Pass `clientId`, `clientSecret`, `stateSecret` and `installationStore` explicitly. |
| `ackTimeoutMs` | `unhandledRequestTimeoutMillis`. Bolt's default timeout response is `404`, not `408`. |
| `customPropertiesExtractor(request, body)` | Receives Bolt's buffered Node request, including `request.rawBody`. |
| `beforeProcess` | Use Bolt middleware for verified events. The receiver no longer accepts a response interception hook. |
| Dynamic `scopes` resolver | Supply a static array of scopes. |
| `getLogger()` and `handleError()` | Pass a logger and Bolt's error handlers. Responses now use Bolt's status codes and bodies. |

The `VercelHandler`, `BeforeProcessFn`, `ScopesResolver` and `VercelInstallerOptions` types are removed. Use `typeof receiver.fetch` or `VercelReceiverOptions["installerOptions"]` for the handler or installer options. Don't call `stop()` on a receiver that didn't start a server.

### `preview`

Programmatic API for creating and configuring a Slack app for a Vercel preview deployment. This is the function that powers the `vercel-slack build` CLI. Imported from `@vercel/slack-bolt/preview`.

```typescript
import { preview } from "@vercel/slack-bolt/preview";

const result = await preview({
  branch: "feat/my-feature",
  projectId: "prj_...",
  deploymentUrl: "my-app-abc123.vercel.app",
  manifestPath: "manifest.json",
  slackConfigurationToken: process.env.SLACK_CONFIGURATION_TOKEN,
  vercelApiToken: process.env.VERCEL_API_TOKEN,
});
```

#### Parameters (`PreviewParams`)

| Name                      | Type     | Required | Description                                                      |
| ------------------------- | -------- | -------- | ---------------------------------------------------------------- |
| `branch`                  | `string` | Yes      | Git branch name for the preview deployment.                      |
| `projectId`               | `string` | Yes      | Vercel project ID.                                               |
| `deploymentUrl`           | `string` | Yes      | URL of the current deployment.                                   |
| `manifestPath`            | `string` | Yes      | Path to the Slack app `manifest.json` file.                      |
| `slackConfigurationToken` | `string` | Yes      | Slack app configuration token.                                   |
| `vercelApiToken`          | `string` | Yes      | Vercel API token with write access.                              |
| `branchUrl`               | `string` | No       | Branch-specific URL. Defaults to `deploymentUrl`.                |
| `slackAppId`              | `string` | No       | Existing Slack app ID to update instead of creating a new one.   |
| `slackServiceToken`       | `string` | No       | Service token for auto-installing the app.                       |
| `teamId`                  | `string` | No       | Vercel team ID.                                                  |
| `deploymentId`            | `string` | No       | Current deployment ID (used for cancel-and-redeploy).            |
| `automationBypassSecret`  | `string` | No       | Existing bypass secret. Generated automatically if not provided. |
| `commitSha`               | `string` | No       | Git commit SHA (displayed in the Slack app description).         |
| `commitMessage`           | `string` | No       | Git commit message (displayed in the Slack app description).     |
| `commitAuthor`            | `string` | No       | Git commit author (displayed in the Slack app description).      |

#### Return value (`PreviewResult`)

| Name            | Type      | Description                                                       |
| --------------- | --------- | ----------------------------------------------------------------- |
| `isNew`         | `boolean` | `true` if a new Slack app was created, `false` if updated.        |
| `installStatus` | `string`  | Installation outcome (e.g. `installed`, `missing_service_token`). |
| `app`           | `object`  | Slack API response containing `app_id` and credentials.           |

## Preview Deployments

`@vercel/slack-bolt` can automatically create and manage a dedicated Slack app for each preview branch. On every preview build it will:

1. Create a new Slack app (or update the existing one) from your `manifest.json`
2. Rewrite manifest URLs to point to the preview deployment
3. Store the app credentials (`SLACK_APP_ID`, `SLACK_CLIENT_ID`, `SLACK_CLIENT_SECRET`, `SLACK_SIGNING_SECRET`) as branch-scoped environment variables
4. Optionally auto-install the app and persist `SLACK_BOT_TOKEN`
5. Cancel and redeploy so the new environment variables take effect

On production and local/development builds, the preview step is skipped automatically.

### Setup

#### 1. Add the CLI to your build script

```json
{
  "scripts": {
    "build": "vercel-slack build --cleanup && next build"
  }
}
```

#### 2. Create a `manifest.json`

Place a [Slack app manifest](https://api.slack.com/reference/manifests) in your project root. URLs can use any placeholder domain — they will be rewritten to your preview deployment URL:

> **Note:** The manifest doesn't have to live in the project root. Set the `MANIFEST_PATH` environment variable or pass `--manifest-path <path>` to specify a custom location relative to the working directory.

```json
{
  "display_information": {
    "name": "My Slack App"
  },
  "settings": {
    "event_subscriptions": {
      "request_url": "https://example.com/api/slack/events"
    }
  }
}
```

#### 3. Configure environment variables

Add the following to your Vercel project:

| Variable                     | Required | Description                                                                                                                                            |
| ---------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `SLACK_CONFIGURATION_TOKEN`  | Yes      | App configuration token. Generate at https://api.slack.com/apps. Expires after 12 hours.                                                               |
| `SLACK_CONFIG_REFRESH_TOKEN` | No       | Refresh token for automatic rotation of expired configuration tokens. Provided alongside the configuration token. Strongly recommended.                |
| `VERCEL_API_TOKEN`           | Yes      | Vercel API token with write access. Create at https://vercel.com/account/settings/tokens                                                               |
| `SLACK_SERVICE_TOKEN`        | No       | Service token for auto-installing the app. Without this, the app must be installed manually. See https://docs.slack.dev/authentication/tokens/#service |

You must also enable **Automatically expose System Environment Variables** in your Vercel project settings.

### How it works

```
git push → Vercel preview build
  └─ vercel-slack build --cleanup
       ├─ Skips if production, development, or local
       ├─ Validates Slack and Vercel tokens
       │    └─ If expired and SLACK_CONFIG_REFRESH_TOKEN is set → auto-rotates
       │         and persists new tokens to Vercel env vars
       ├─ Cleans up orphaned preview apps (--cleanup)
       ├─ Reads manifest.json
       ├─ Creates or updates Slack app via apps.manifest API
       ├─ Rewrites manifest URLs → preview deployment URL
       ├─ Stores credentials as branch-scoped env vars
       ├─ Auto-installs app (if SLACK_SERVICE_TOKEN is set)
       └─ Redeploys to pick up new env vars (only needed on first deploy for branch)
```

#### Cleanup

When `--cleanup` is passed, the CLI removes Slack apps and branch-scoped environment variables for preview branches that are no longer active in the Vercel project. This runs before the main provisioning step and failures are non-fatal.

### CLI Reference

```
Usage: vercel-slack <command> [options]

Commands:
  build    Build and configure the Slack app for a Vercel preview deployment

Options:
  --cleanup        Clean up Slack apps and env vars for inactive preview branches
  --help, -h       Show help
  --version, -v    Show version
```

All Vercel and Slack environment variables are read automatically. You can override any of them via CLI flags (e.g. `--vercel-env`, `--slack-app-id`).

## Examples

Starter templates: [Next.js](https://github.com/vercel-labs/slack-bolt/tree/examples/examples/nextjs), [Hono](https://github.com/vercel-labs/slack-bolt/tree/examples/examples/hono), [Nitro](https://github.com/vercel-labs/slack-bolt/tree/examples/examples/nitro).

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Support

For issues and questions:

- Check the [Slack Bolt documentation](https://slack.dev/bolt-js/)
- Review [Vercel Functions documentation](https://vercel.com/docs/functions)
- [Open an issue](https://github.com/vercel-labs/slack-bolt/issues) in this repository
