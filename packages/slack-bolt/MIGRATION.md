# Upgrade `@vercel/slack-bolt` from v1 to v2

Keep your Bolt listeners and the URLs you registered with Slack. In v2, `VercelReceiver` handles requests directly.

## Install v2

Use Node.js 22.19.0 or later. If you’re on `@slack/bolt` 4.x, use 4.7.3 or later. You can keep Bolt 5 as is.

```bash
pnpm add @vercel/slack-bolt@2
```

## Update your events route

Replace `createHandler(app, receiver)` with `receiver.POST`. For example, in a Next.js route:

```diff
-import { createHandler } from "@vercel/slack-bolt";
-import { app, receiver } from "@/bolt/app";
+import { receiver } from "@/bolt/app";

-export const POST = createHandler(app, receiver);
+export const POST = receiver.POST;
```

`receiver.POST` also replaces `receiver.toHandler()`. With `deferInitialization: true`, the receiver calls `app.init()` on the first event.

For other frameworks, pass the original Web `Request` to `receiver.fetch(request)` before reading the body.

If your app uses a bot token and the [default receiver setup](../../examples/nextjs), the route is the only code change. After deploying, try an existing Slack command and check that you get the same reply.

The remaining changes depend on what your app uses:

- [Preview deployments](#remove-the-preview-build-step)
- [OAuth for multiple workspaces](#keep-your-oauth-urls)
- [Custom receiver options](#update-custom-receiver-options)
- [TypeScript types](#replace-removed-types)

## Remove the preview build step

In v2, the package no longer includes the `vercel-slack` CLI or the `preview()` API. Instead of creating a Slack app per preview branch, you can route requests through a proxy.

Remove `vercel-slack build` and its flags from your build command. For example, in `package.json`:

```diff
-"build": "vercel-slack build --cleanup && next build"
+"build": "next build"
```

If you called `preview()` directly, remove the call and the import from `@vercel/slack-bolt/preview`.

The [Next.js preview example](../../examples/nextjs-preview) uses one Slack app with stable slash command and interactivity URLs on your production domain. Use Vercel Global Config to select a trusted preview for a workspace or an individual user. Next.js Proxy forwards matching requests and keeps the rest on Production. You can switch previews without redeploying or changing Slack’s URLs.

## Keep your OAuth URLs

In v2, `receiver.GET` handles both OAuth routes. Bolt uses the request path to decide whether to start or finish an installation.

Pass your OAuth credentials and route paths to `VercelReceiver`. Only `SLACK_SIGNING_SECRET` still loads automatically. Keep your existing installation store.

```diff
 const receiver = new VercelReceiver({
+  clientId: process.env.SLACK_CLIENT_ID,
+  clientSecret: process.env.SLACK_CLIENT_SECRET,
+  stateSecret: process.env.SLACK_STATE_SECRET,
   scopes: manifest.oauth_config.scopes.bot,
   installationStore,
+  installerOptions: {
+    installPath: "/api/slack/install",
+    redirectUriPath: "/api/slack/oauth-redirect",
+  },
 });
```

Use your existing routes for both paths. For example, if Slack redirects to `https://example.com/api/slack/oauth-redirect`, set `redirectUriPath` to `/api/slack/oauth-redirect`.

Replace `receiver.handleInstall` in the install route and `receiver.handleCallback` in the callback route. For fixed scopes, both route files export the same handler:

```typescript
import { receiver } from "@/bolt/app";

export const GET = receiver.GET;
```

If you passed a function to `scopes`, move it to the install route. For example, use a workspace feature flag to choose between two receivers with different `scopes` arrays. Call `receiver.GET(request)` on the selected receiver. Share the OAuth credentials, state secret and installation store so both can use the same callback with state verification enabled.

Existing installations need [Slack OAuth approval](https://docs.slack.dev/authentication/installing-with-oauth/#appending-scopes) for additional scopes. Turning off the flag doesn’t revoke permissions already granted.

To test the upgrade, open your install URL and install the app in a test workspace. Run a command to confirm the app can read the saved installation. See the [Next.js OAuth example](../../examples/nextjs-oauth).

## Update custom receiver options

In v2, `VercelReceiver` inherits acknowledgment and error handling from Bolt’s `HTTPReceiver`. The default timing hasn’t changed: `ack()` sends the response immediately, and Vercel’s `waitUntil` keeps the listener running.

Check which [receiver options](./README.md#vercelreceiveroptions) and methods your app uses:

| v1 | What to change in v2 |
| --- | --- |
| `await receiver.start()` | Use `receiver.fetch` as the handler. In v2, `start()` starts an HTTP server. |
| `receiver.stop()` | Remove this call from your Vercel Function. Vercel manages the server. |
| `ackTimeoutMs` | Rename it to `unhandledRequestTimeoutMillis`. This option controls how long Bolt waits, not the [timeout response](#customize-the-acknowledgment-timeout-response). |
| `customPropertiesExtractor(request, body)` | The only argument is a Node.js request. Use `request.headers["x-request-id"]` for headers and `request.rawBody` for the original bytes. |
| `beforeProcess` | Use `app.use()` to access the verified, parsed `body` before listeners run. To forward a request or return a custom `Response` before Bolt runs, verify Slack’s signature in your route or [proxy](../../examples/nextjs-preview/src/proxy.ts) first. |
| `receiver.getLogger()` | Pass a `logger` to `VercelReceiver` and use the same logger in your app. |
| `receiver.handleError()` | Use `processEventErrorHandler` for errors from `app.processEvent()`. |

### Customize the acknowledgment timeout response

In v1, the receiver returned HTTP `408` when a listener missed the acknowledgment deadline. In v2, Bolt’s default `unhandledRequestHandler` returns HTTP `404` if the response hasn’t started. This `404` comes from Bolt, not from a missing Vercel route.

If your app relies on the `408` status, override the handler on the receiver:

```typescript
const receiver = new VercelReceiver({
  unhandledRequestHandler({ response }) {
    if (!response.headersSent) response.writeHead(408).end();
  },
});
```

## Replace removed types

If you imported these types from `@vercel/slack-bolt`, update the references in your app:

| v1 | v2 |
| --- | --- |
| `VercelHandler` | `typeof receiver.fetch` |
| `VercelInstallerOptions` | `NonNullable<VercelReceiverOptions["installerOptions"]>` |
| `BeforeProcessFn` | Let `app.use()` infer the types for your function. |
| `ScopesResolver` | Resolve scopes in the [install route](#keep-your-oauth-urls) and pass a `string[]` to `VercelReceiver`. |
