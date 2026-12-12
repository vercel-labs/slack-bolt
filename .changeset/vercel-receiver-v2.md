---
"@vercel/slack-bolt": major
---

`VercelReceiver` now extends Bolt's `HTTPReceiver`. Export `receiver.POST` instead of `createHandler(app, receiver)`, or pass an unread Web request to `receiver.fetch`. Bolt handles signatures, parsing, acknowledgments and error responses; `waitUntil` keeps listeners running after the response.

The `vercel-slack` CLI and `@vercel/slack-bolt/preview` export are removed. Remove `vercel-slack build` (including `--cleanup`) from build scripts. The package no longer provisions or cleans up Slack apps for preview branches.

Bolt routes OAuth by pathname. Export `receiver.GET` at the install and callback paths configured in `installerOptions.installPath` and `installerOptions.redirectUriPath`. Pass OAuth credentials and a persistent `installationStore` explicitly. Only the signing secret still defaults from the environment.

Requires Node.js 22.19.0 or newer and `@slack/bolt` `^4.7.3` or `^5.0.0`. The Node.js minimum accounts for `undici` 8, which fresh Bolt 5 installations can resolve. See [Migrating from v1](https://github.com/vercel-labs/slack-bolt/tree/master/packages/slack-bolt#migrating-from-v1) for removed helpers, types, and changes to hooks and timeout behavior.
