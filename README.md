<div align="center">
  <h1>Slack Bolt for Vercel</h1>
  <a href="https://vercel.com"><img alt="Made by Vercel" src="https://img.shields.io/badge/MADE%20BY%20Vercel-000000.svg?style=for-the-badge&logo=Vercel&labelColor=000"></a>
  <a href="https://www.npmjs.com/package/@vercel/slack-bolt"><img alt="npm version" src="https://img.shields.io/npm/v/@vercel/slack-bolt.svg?style=for-the-badge&labelColor=000000"></a>
  <a href="./LICENSE"><img alt="MIT license" src="https://img.shields.io/npm/l/@vercel/slack-bolt.svg?style=for-the-badge&labelColor=000000"></a>
</div>

Use [`@vercel/slack-bolt`](./packages/slack-bolt) to run [Slack Bolt](https://docs.slack.dev/tools/bolt-js/) apps on Vercel.

## Getting started

Follow [Slack’s quickstart](https://docs.slack.dev/quickstart/) to run your first Bolt for JavaScript app locally. For Vercel, switch from Socket Mode to HTTP with [`VercelReceiver`](./packages/slack-bolt#vercelreceiver).

## Next.js examples

Choose an example based on where you’ll install your app:

- [Single workspace](./examples/nextjs): Use a bot token and signing secret.
- [Multiple workspaces](./examples/nextjs-oauth): Let each workspace install your app with OAuth.
