# @vercel/slack-bolt

[![npm version](https://img.shields.io/npm/v/%40vercel%2Fslack-bolt)](https://www.npmjs.com/package/@vercel/slack-bolt)
[![npm downloads](https://img.shields.io/npm/dm/%40vercel%2Fslack-bolt?label=downloads)](https://www.npmjs.com/package/@vercel/slack-bolt)

Run a [Slack Bolt](https://docs.slack.dev/tools/bolt-js/) app on [Vercel Functions](https://vercel.com/docs/functions). `VercelReceiver` uses [`waitUntil`](https://vercel.com/docs/functions/functions-api-reference/vercel-functions-package#waituntil) to keep your listeners running after `ack()`, up to the function’s duration limit.

## Installation

`@vercel/slack-bolt` requires Node.js 22.19.0 or later and `@slack/bolt` `^4.7.3` or `^5.0.0`.

```bash
pnpm add @slack/bolt @vercel/slack-bolt
```

## API reference

### `VercelReceiver`

`VercelReceiver` extends Bolt’s `HTTPReceiver`. Your framework serves the route, so don’t call `app.start()`.

For a single workspace, set `SLACK_SIGNING_SECRET` and `SLACK_BOT_TOKEN`. This Next.js route acknowledges the `/hello` command immediately, then sends a reply:

```typescript
// app/api/slack/events/route.ts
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

export const { POST } = receiver;
```

In your [Slack app settings](https://api.slack.com/apps), create the `/hello` command. Set its **Request URL** to `https://example.com/api/slack/events`, replacing `example.com` with your domain. You can use the same URL for event subscriptions and interactions.

With `deferInitialization: true`, the receiver calls `app.init()` on the first event. Bolt handles URL verification for **Event Subscriptions** without initializing the app.

### Request handlers

Each handler takes a Web `Request` and returns a `Promise<Response>`. Pass the request without reading its body so Bolt can verify Slack’s signature.

| Handler | When to use it |
| --- | --- |
| `receiver.POST` | Handle Slack events, slash commands, and interactions on a route of your choice. |
| `receiver.GET` | Handle OAuth installation and callback requests at the paths you configure in Bolt. |
| `receiver.fetch` | Handle both methods in a Vercel Function or any framework that uses Web requests and responses. |

`POST` and `GET` are aliases for `fetch`. For a standalone Vercel Function in `api/slack/events.ts`, replace the Next.js export with:

```typescript
export default { fetch: receiver.fetch };
```

### `VercelReceiverOptions`

Pass these options to `new VercelReceiver(options)`, not to `new App()`. If you set `SLACK_SIGNING_SECRET`, you can omit the options entirely for a single workspace.

| Option | Description |
| --- | --- |
| `signingSecret` | Secret Bolt uses to verify Slack requests. Defaults to `process.env.SLACK_SIGNING_SECRET`. |
| `signatureVerification` | Verify incoming request signatures. Defaults to `true`. |
| `processBeforeResponse` | Set to `true` to wait for listeners to finish before responding. By default, Bolt responds when you call `ack()`. |
| `bodyLimit` | Maximum request body size, in bytes or as a string such as `"1mb"`. |
| `logger`, `logLevel` | Set the receiver’s logger and minimum log level. |
| `customPropertiesExtractor` | Return properties from the buffered Node.js request to add to Bolt’s listener context. |
| `processEventErrorHandler` | Handle errors from `app.processEvent()`. The receiver uses `waitUntil` to let this handler finish after `ack()`. |
| `unhandledRequestTimeoutMillis` | Time in milliseconds before Bolt calls `unhandledRequestHandler`. Defaults to `3001`. |
| `unhandledRequestHandler` | Handle requests that your app doesn’t acknowledge in time. |

`VercelReceiverOptions` inherits Bolt’s `HTTPReceiverOptions` except for `port`, `endpoints`, `customRoutes`, and `dispatchErrorHandler`. Your framework handles routing.

### OAuth for multiple workspaces

Use [Bolt’s OAuth installer](https://docs.slack.dev/tools/bolt-js/concepts/authenticating-oauth/) instead of passing a bot token to `App`. Pass OAuth options directly to `VercelReceiver`. Only `signingSecret` defaults to an environment variable.

| Option | Description |
| --- | --- |
| `clientId`, `clientSecret` | Required credentials from your Slack app’s **Basic Information** page. |
| `stateSecret` | Generate a secret to sign the OAuth `state` parameter. Required with Bolt’s default state store. |
| `scopes` | Bot permissions to request during installation, such as `["commands"]`. |
| `installationStore` | Store and retrieve each workspace’s installation. Use persistent storage because Vercel Functions don’t share memory. |
| `installerOptions` | Configure the installer, including `installPath` (default `/slack/install`) and `redirectUriPath` (default `/slack/oauth_redirect`). |
| `redirectUri` | Optional callback URL. If you set it, also set `installerOptions.redirectUriPath` to the matching path. |

Define the app and receiver in a shared module. Export `receiver.POST` from the events route and `receiver.GET` from both OAuth routes. Bolt returns `404` for `GET` requests that don’t match the install or callback path.

Register the full callback URL in Slack under **OAuth & Permissions**.

## Examples

Try the Next.js examples for [one workspace](https://github.com/vercel-labs/slack-bolt/tree/v2/examples/nextjs) or [multiple workspaces with OAuth](https://github.com/vercel-labs/slack-bolt/tree/v2/examples/nextjs-oauth).
