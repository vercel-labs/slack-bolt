# Upgrade `@vercel/slack-bolt` from v1 to v2

Keep your Bolt app, listeners and Slack URLs. Replace `createHandler()` with `receiver.POST` in your events route.

If you use the **v1 Next.js starter**, also update [both OAuth routes](#keep-your-oauth-urls) and [the build command](#remove-the-preview-build-step). The [v2 single-workspace example](../../examples/nextjs) uses a bot token instead of OAuth.

## Install v2

Use Node.js 22.19.0 or later and `@slack/bolt` `^4.7.3` or `^5.0.0`. Upgrade the receiver:

```bash
pnpm add @vercel/slack-bolt@2
```

Both `import` and `require()` still work. Use the package name instead of paths under `dist/`.

## Update your events route

Replace `createHandler(app, receiver)` or `receiver.toHandler()` with `receiver.POST`. In the v1 starter, edit `src/app/api/slack/events/route.ts`:

```diff
-import { createHandler } from "@vercel/slack-bolt";
-import { app, receiver } from "@/bolt/app";
+import { receiver } from "@/bolt/app";

-export const POST = createHandler(app, receiver);
+export const POST = receiver.POST;
```

Keep your app setup in `@/bolt/app`. Pass the same receiver to `new App()` and register your listeners. Bolt calls `receiver.init(app)` for you. With `deferInitialization: true`, the receiver calls `app.init()` on the first event.

In other frameworks, return `receiver.fetch(request)` with the original unread, unlocked Web `Request`. In a standalone Vercel Function, use `export default { fetch: receiver.fetch };`.

`POST` and `GET` are aliases for `fetch`. Use them only on Slack routes: the receiver treats every `POST` as a Slack request regardless of path.

Check [retry and response changes](#check-request-and-response-assumptions) and [removed types](#replace-removed-types). If you use a bot token without [custom options](#update-custom-receiver-options) or a preview build step, [verify the upgrade](#verify-the-upgrade).

## Keep your OAuth URLs

Only `SLACK_SIGNING_SECRET` still loads automatically. Check your OAuth environment variables and pass them to `VercelReceiver`, not `App`. Keep your custom `installerOptions.stateStore` instead of `stateSecret` if you use one.

Add your existing install and callback paths to `installerOptions` without replacing other settings. In the v1 starter, edit `src/bolt/app.ts`:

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

Replace `receiver.handleInstall` and `receiver.handleCallback` with `receiver.GET`. Both route files now contain:

```typescript
import { receiver } from "@/bolt/app";

export const GET = receiver.GET;
```

If either route returns `404`, check OAuth credentials and exact paths, including trailing slashes. Bolt defaults to `/slack/install` and `/slack/oauth_redirect`. If you set `redirectUri`, Bolt also requires an explicit `installerOptions.redirectUriPath` matching that URL’s path.

Starting in [Bolt 5.2.1](https://github.com/slackapi/bolt-js/releases/tag/v5.2.1), `HTTPReceiver` ends the install response if `beforeRedirection` throws. It returns `500` unless it’s already sent headers. On older versions, catch errors inside the hook, end the response and return `false` to avoid leaving the request open.

Use the same HTTPS host for both routes. Preserve cookies and the callback query string. Let the installer authorize requests without adding `token` or `authorize` to `App`.

Keep your manifest, persistent `installationStore`, records and encryption keys. The [Next.js OAuth example](../../examples/nextjs-oauth) uses different Redis keys and a record format incompatible with the v1 starter.

### Choose scopes per installation

If you passed a function to `scopes`, move it to the install route. Select a receiver with the appropriate `scopes` array and return `receiver.GET(request)`. For a shared callback, keep state verification enabled. Share credentials, state secret or store, cookie settings and installation store across receivers.

Additional scopes require [Slack OAuth approval](https://docs.slack.dev/authentication/installing-with-oauth/#appending_scopes). Removing scopes from the array doesn’t revoke existing permissions.

## Remove the preview build step

Remove `vercel-slack build` and its flags from scripts, build jobs and Vercel’s **Build Command**. Keep the framework build:

```diff
-"build": "vercel-slack build --cleanup && next build"
+"build": "next build"
```

Remove `preview()`, code that uses its result and all `@vercel/slack-bolt/preview` imports, including `PreviewParams` and `PreviewResult`.

V2 no longer creates or deletes Slack apps per branch. Don’t run v1’s `--cleanup` to remove them: the build can still create apps. Instead:

1. Check Slack apps and Vercel branch overrides separately. An app can remain after v1 removes its `SLACK_APP_ID`. Confirm the URLs of the app you’ll keep and replace stale overrides.
2. After [verification](#verify-the-upgrade), retire only unused branch apps, installations and overrides. Revoke only unused tokens and protection bypasses dedicated to the old build.

The [Next.js preview deployments example](../../examples/nextjs-preview-deployments) keeps OAuth, URL verification, `app_uninstalled`, and `tokens_revoked` on Production. Its proxy verifies signatures and routes eligible Events API callbacks, slash commands, and interactions to trusted previews by workspace or user. Set `slackPreviews` to `{}` in Global Config to keep everyone on Production. Restrict config writes to trusted operators.

## Update custom receiver options

`VercelReceiver` now extends Bolt’s `HTTPReceiver`. Check your [receiver options](./README.md#vercelreceiveroptions) and methods:

| v1 | What to change in v2 |
| --- | --- |
| `await receiver.start()` | Use `receiver.fetch` as the handler. `start()` now starts an HTTP server. |
| `receiver.stop()` | Remove it, `app.start()` and `app.stop()` from Vercel Functions. Vercel manages the server. |
| `ackTimeoutMs` | Rename it to `unhandledRequestTimeoutMillis`. This changes the timer, not the [timeout response](#customize-the-acknowledgment-timeout-response). |
| `customPropertiesExtractor(request, body)` | The only argument is a buffered Node.js request. Use `request.headers["x-request-id"]` and `request.rawBody`. Keep the extractor synchronous. [Bolt 5.2.1](https://github.com/slackapi/bolt-js/releases/tag/v5.2.1) and later pass thrown errors to `processEventErrorHandler`. On older versions, catch errors inside the extractor to avoid unhandled rejections. |
| `beforeProcess` | Read `body` in `app.use()` after authorization, then call `await next()`. Bolt acknowledges ordinary Events API requests before middleware runs. To forward or respond earlier, verify Slack’s signature in your route or [proxy](../../examples/nextjs-preview-deployments/src/proxy.ts) first. Forward the original signed body unchanged. |
| `receiver.getLogger()` | Pass your own `logger`, keep a reference and set its level directly. |
| `receiver.handleError()` | Catch route errors locally. Use an async `processEventErrorHandler` for `app.processEvent()` rejections. If `!response.headersSent`, end the Node.js response and return `true` when handled. |

### Customize the acknowledgment timeout response

By default, `ack()` sends the response immediately and Vercel’s `waitUntil` keeps listeners running. To wait for listeners to finish, set `processBeforeResponse: true` on `VercelReceiver`.

Bolt’s timer includes deferred initialization. It defaults to 3001 ms except for `function_executed` events, which use a fixed 5001 ms timer. Changing the timer doesn’t extend Slack’s deadline.

If a listener misses `ack()` and the response hasn’t started, Bolt returns an empty `404`. To keep v1’s `408` status, add this handler:

```typescript
const receiver = new VercelReceiver({
  unhandledRequestHandler({ response }) {
    if (!response.headersSent) response.writeHead(408).end();
  },
});
```

### Check request and response assumptions

Update listeners and tests that depend on v1 defaults:

- **Retries**: Missing retry headers now yield `undefined`. Use `context.retryNum ?? 0` and `context.retryReason ?? ""` for v1 behavior.
- **Forms**: Repeated fields now produce arrays instead of the last value.
- **Acknowledgments**: `ack()` and `ack("ok")` no longer set `Content-Type`. Pass an object for JSON.
- **Errors**: Check status before parsing JSON. Invalid signatures (`401`) and malformed bodies (`400`) return empty responses instead of `{ error, type }`. Before `ack()`, event failures can return `500` or, for authorization errors, `401`.
- **Body size**: Bolt 5.2.0 defaults to 4 MiB and returns `413` for larger requests. Check your Bolt version before setting `bodyLimit`.

## Replace removed types

Keep `VercelReceiver` and `VercelReceiverOptions` imports from `@vercel/slack-bolt`. Replace these types:

| v1 | v2 |
| --- | --- |
| `VercelHandler` | `typeof receiver.fetch` |
| `VercelInstallerOptions` | `NonNullable<VercelReceiverOptions["installerOptions"]>` |
| `BeforeProcessFn` | Let `app.use()` infer the middleware types. |
| `ScopesResolver` | Resolve scopes in the [install route](#choose-scopes-per-installation) and pass a `string[]` to `VercelReceiver`. |

## Verify the upgrade

Typecheck and build your app. Slack’s URL verification doesn’t initialize a deferred app, so test a real listener:

1. **Before reinstalling**, run a command in an existing workspace. The v1 starter’s `/sample-command` should reply “Responding to the sample command!”
2. For OAuth, open the install URL. Expect an **Add to Slack** page or a redirect with `directInstall: true`. Install in a test workspace and run the command there to verify the saved installation.
3. For the preview example, map one user to a trusted preview. Run `/bolt-preview` and confirm another unmapped user still reaches Production.
