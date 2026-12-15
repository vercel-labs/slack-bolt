<div align="center">
  <h1>Slack Bolt for Vercel</h1>
  <a href="https://vercel.com"><img alt="Made by Vercel" src="https://img.shields.io/badge/MADE%20BY%20Vercel-000000.svg?style=for-the-badge&logo=Vercel&labelColor=000"></a>
  <a href="https://www.npmjs.com/package/@vercel/slack-bolt"><img alt="npm version" src="https://img.shields.io/npm/v/@vercel/slack-bolt.svg?style=for-the-badge&labelColor=000000"></a>
  <a href="./LICENSE"><img alt="MIT license" src="https://img.shields.io/npm/l/@vercel/slack-bolt.svg?style=for-the-badge&labelColor=000000"></a>
</div>

Run [Slack Bolt for JavaScript](https://docs.slack.dev/tools/bolt-js/) on Vercel Functions. `VercelReceiver` extends Bolt’s [HTTP receiver](https://docs.slack.dev/tools/bolt-js/concepts/receiver/) and uses Bolt’s defaults for acknowledgments and timeout responses. Vercel’s `waitUntil` keeps listeners running after `ack()`.

## Getting started

v2 is a prerelease. Read the [`@vercel/slack-bolt` documentation](./packages/slack-bolt) to install and configure `VercelReceiver`. For stable v1 docs, use the [v1.7.9 tag](https://github.com/vercel-labs/slack-bolt/tree/%40vercel%2Fslack-bolt%401.7.9/packages/slack-bolt). If you’re using v1, follow the [v2 migration guide](./packages/slack-bolt/MIGRATION.md).

Slack’s guides for Bolt for JavaScript:

- [Bolt for JavaScript documentation](https://docs.slack.dev/tools/bolt-js/)
- [Quickstart guide](https://docs.slack.dev/quickstart/)
- [Deploying to Vercel](https://docs.slack.dev/tools/bolt-js/deployments/vercel/)

## Examples

Create a standalone Next.js app with the [Slack CLI](https://docs.slack.dev/tools/slack-cli/):

```sh
slack create my-slack-app -t vercel-labs/slack-bolt --subdir examples/nextjs
```

Each example includes HTTP setup instructions, a `create-next-app` command and a Deploy to Vercel button:

- [Single workspace](./examples/nextjs): Run a Slack app with a bot token and signing secret
- [Multiple workspaces with OAuth](./examples/nextjs-oauth): Store an installation for each workspace in Redis
- [OAuth with preview deployments](./examples/nextjs-preview-deployments): Install in Production, then route Slack events, interactions, and slash commands to trusted previews

## Develop against the local receiver

In a full checkout, pnpm links the examples to `packages/slack-bolt` instead of installing the published receiver. Use Node.js 22.19.0 or later and pnpm 11. From the repository root, run `pnpm install`, then configure `.env.local` in your chosen example as described in its README.

Run these commands for the single-workspace example. Substitute `nextjs-oauth` or `nextjs-preview-deployments` for the other examples. Turbo builds the receiver before starting Next.js.

```sh
cd examples/nextjs
pnpm exec turbo run dev
```
