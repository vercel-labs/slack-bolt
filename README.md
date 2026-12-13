<div align="center">
  <h1>Slack Bolt for Vercel</h1>
  <a href="https://vercel.com"><img alt="Made by Vercel" src="https://img.shields.io/badge/MADE%20BY%20Vercel-000000.svg?style=for-the-badge&logo=Vercel&labelColor=000"></a>
  <a href="https://www.npmjs.com/package/@vercel/slack-bolt"><img alt="npm version" src="https://img.shields.io/npm/v/@vercel/slack-bolt.svg?style=for-the-badge&labelColor=000000"></a>
  <a href="./LICENSE"><img alt="MIT license" src="https://img.shields.io/npm/l/@vercel/slack-bolt.svg?style=for-the-badge&labelColor=000000"></a>
</div>

[`@vercel/slack-bolt`](./packages/slack-bolt) is a custom [receiver](https://docs.slack.dev/tools/bolt-js/concepts/receiver/) for running [Bolt for JavaScript](https://docs.slack.dev/tools/bolt-js/) apps on Vercel.

## Getting started

Read the [`@vercel/slack-bolt` documentation](./packages/slack-bolt) to install and configure `VercelReceiver`, or explore Slack’s guides for Bolt for JavaScript:

- [Bolt for JavaScript documentation](https://docs.slack.dev/tools/bolt-js/)
- [Quickstart guide](https://docs.slack.dev/quickstart/)
- [Deploying to Vercel](https://docs.slack.dev/tools/bolt-js/deployments/vercel/)

## Examples

Start from a Next.js example in this repository:

- [Single workspace](./examples/nextjs): Bot token and signing secret setup
- [Multiple workspaces](./examples/nextjs-oauth): OAuth setup for installing across workspaces
