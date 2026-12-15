# @vercel/slack-bolt

[![npm version](https://img.shields.io/npm/v/%40vercel%2Fslack-bolt)](https://www.npmjs.com/package/@vercel/slack-bolt)
[![npm downloads](https://img.shields.io/npm/dm/%40vercel%2Fslack-bolt?label=downloads)](https://www.npmjs.com/package/@vercel/slack-bolt)

A [Slack Bolt](https://docs.slack.dev/tools/bolt-js/) receiver for [Vercel Functions](https://vercel.com/docs/functions).

v2 is a prerelease. If you need stable v1 docs, use the [v1.7.9 tag](https://github.com/vercel-labs/slack-bolt/tree/%40vercel%2Fslack-bolt%401.7.9/packages/slack-bolt). If you’re upgrading from v1, follow the [v2 migration guide](https://github.com/vercel-labs/slack-bolt/blob/main/packages/slack-bolt/MIGRATION.md).

## Installation

`@vercel/slack-bolt` requires Node.js 22.19.0 or later and `@slack/bolt` `^4.7.3` or `^5.0.0`.

Install the v2 release candidate:

```bash
pnpm add --save-exact @slack/bolt @vercel/slack-bolt@2.0.0-rc.1
```

## API reference

### `VercelReceiver`

`VercelReceiver` extends Bolt’s `HTTPReceiver`. Bolt verifies Slack requests, parses their bodies and handles acknowledgments and errors. `VercelReceiver` adapts Web requests to Bolt and uses Vercel’s [`waitUntil`](https://vercel.com/docs/functions/functions-api-reference/vercel-functions-package#waituntil) to keep listeners running after `ack()`, up to the function’s duration limit.

This Next.js route acknowledges the `/hello` command, then sends a reply:

```typescript
// src/app/api/slack/events/route.ts
import { App } from "@slack/bolt";
import { VercelReceiver } from "@vercel/slack-bolt";

const receiver = new VercelReceiver();
const app = new App({
  receiver,
  token: process.env.SLACK_BOT_TOKEN,
  deferInitialization: true,
});

app.command("/hello", async ({ ack, respond }) => {
  await ack("Working on it…");
  await respond("Hello from Vercel Functions.");
});

export const { POST } = receiver;
```

With `deferInitialization: true`, the receiver calls `app.init()` on the first event.

### Request handlers

Each handler accepts a Web `Request` with an unread body and returns a `Promise<Response>`.

| Handler | Description |
| --- | --- |
| `receiver.fetch(request)` | Handles both `POST` and `GET` requests. |
| `receiver.POST` | Alias for `fetch` on routes for Slack events, slash commands, and interactions. |
| `receiver.GET` | Alias for `fetch` on the OAuth install and callback routes. |

In a standalone Vercel Function, `receiver.fetch` handles incoming requests:

```typescript
export default { fetch: receiver.fetch };
```

### `VercelReceiverOptions`

Pass these options to `new VercelReceiver()`, not `new App()`. Bolt’s `HTTPReceiver` sets the acknowledgment and timeout defaults. Its acknowledgment timer is separate from the Vercel Function’s duration limit.

| Option | Description |
| --- | --- |
| `signingSecret` | Slack signing secret. Defaults to `process.env.SLACK_SIGNING_SECRET`. |
| `signatureVerification` | Whether Bolt verifies request signatures. Defaults to `true`. |
| `processBeforeResponse` | Bolt defaults to `false` and responds on `ack()`. Set it to `true` to wait for listeners to finish before responding. |
| `bodyLimit` | Maximum request body size in bytes or as a string such as `"1mb"`. Support depends on your Bolt version. Bolt 5.2.0 defaults to 4 MiB. |
| `logger` | Logger for receiver diagnostics. |
| `logLevel` | Minimum log level for the built-in logger. |
| `customPropertiesExtractor` | Function that reads the buffered Node.js request and returns properties for the listener’s `context`. |
| `processEventErrorHandler` | Handles errors from `app.processEvent()`. The receiver tracks this handler with `waitUntil`. |
| `unhandledRequestTimeoutMillis` | Bolt waits `3001` ms by default for an acknowledgment. It uses a separate `5001` ms timer for `function_executed` events. |
| `unhandledRequestHandler` | If the request remains unacknowledged and no response has started, Bolt’s default handler logs an error and returns HTTP `404`. Supply your own handler to change the response. |

### OAuth options

For apps that support multiple workspaces, these receiver options configure [Bolt’s OAuth installer](https://docs.slack.dev/tools/bolt-js/concepts/authenticating-oauth/).

| Option | Description |
| --- | --- |
| `clientId` | Identifies your Slack app during OAuth authorization. |
| `clientSecret` | Authenticates your Slack app when Bolt exchanges the authorization code for an access token. |
| `stateSecret` | Secret that Bolt’s default state store uses to sign the OAuth `state` parameter. |
| `scopes` | Bot permissions the app requests during installation, such as `["commands"]`. |
| `installationStore` | Persistent storage for each workspace’s installation and tokens. |
| `installerOptions` | Configuration object for Bolt’s OAuth installer. |
| `installerOptions.installPath` | Path where installation starts. Defaults to `/slack/install`. |
| `installerOptions.redirectUriPath` | Path that handles the OAuth callback. Defaults to `/slack/oauth_redirect`. |
| `redirectUri` | Optional callback URL. Its path must match an explicit `installerOptions.redirectUriPath`. |

## Examples

Create a standalone Next.js app with the [Slack CLI](https://docs.slack.dev/tools/slack-cli/):

```sh
slack create my-slack-app -t vercel-labs/slack-bolt --subdir examples/nextjs
```

Each example includes HTTP setup instructions, a `create-next-app` command and a Deploy to Vercel button:

- [Single workspace](https://github.com/vercel-labs/slack-bolt/tree/main/examples/nextjs): Run a Slack app with a bot token and signing secret
- [Multiple workspaces with OAuth](https://github.com/vercel-labs/slack-bolt/tree/main/examples/nextjs-oauth): Store an installation for each workspace in Redis
- [OAuth with preview deployments](https://github.com/vercel-labs/slack-bolt/tree/main/examples/nextjs-preview-deployments): Install in Production, then route Slack events, interactions, and slash commands to trusted previews
