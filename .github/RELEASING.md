# Releasing `@vercel/slack-bolt`

`main` is trunk. Pushes and merges only keep the Changesets version PR current. They do not publish.

## Manual release runs

Run **Actions → Release** on `main`.

| Channel | Dry run (safe) | Publish (manual) | npm tag |
| --- | --- | --- | --- |
| canary | `channel=canary`, `dryRun=true` | `channel=canary`, `dryRun=false` | `canary` |
| rc | `channel=rc`, `dryRun=true` | `channel=rc`, `dryRun=false` | `rc` |
| stable | `channel=stable`, `dryRun=true` | `channel=stable`, `dryRun=false` on the merged version-PR SHA | `latest` |

A dry run never publishes. `dryRun` defaults to `true`, so the release owner must uncheck it (set `dryRun=false`) to publish.

Canary and RC numbers are automatic. You do not enter a number. For `2.0.0`, canary advances from `.3` to `.4`; RC starts at `.1` and increments independently.

## Cutover and safety checks

- Set repository variable `RELEASE_OWNER=malewis5`
- Allow branch `main` in the `release` environment only after the manual-only workflow is live
- Do not move `main` between merging `changeset-release/main` and stable dispatch

Stable publish must target the exact merge commit of `changeset-release/main`.

Timestamped legacy canaries sort higher than low numeric canaries. For prerelease installs, use `@canary` or an exact version with `--save-exact`.

## Before stable

- Update install docs:
  - `packages/slack-bolt/README.md`: `pnpm add @slack/bolt @vercel/slack-bolt`
  - `packages/slack-bolt/MIGRATION.md`: `pnpm add @vercel/slack-bolt@2`
- Remove the prerelease notice from `packages/slack-bolt/README.md`
- If receiver inputs changed since the approved RC, cut and test a new RC first

## After stable confirms

- Remove prerelease notices in `README.md` and `examples/*/README.md`
- Switch `examples/*/package.json` from `"@vercel/slack-bolt": "canary"` to `"latest"`

## Verify what users resolve

Package-age policies can delay tag visibility. Compare the installed version with the intended release.

```bash
npm view @vercel/slack-bolt dist-tags --json
tmp=$(mktemp -d)
npm install --prefix "$tmp" --ignore-scripts --save-exact @vercel/slack-bolt@canary
npm ls --prefix "$tmp" @vercel/slack-bolt
```
