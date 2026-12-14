# Release `@vercel/slack-bolt`

Merge feature PRs into `main` when they’re ready. Changesets updates the version PR as changes accumulate. Leave that PR open until you’re ready to publish to npm.

## Try a canary or release candidate

1. Open **Actions → Release → Run workflow** on `main`. Choose `canary` or `rc`.
2. Leave **Verify the release without publishing** checked to preview the version and run the compatibility matrix.
3. To publish, run the workflow again on the same commit with that box unchecked. Approve the `canary` environment when prompted.

The workflow applies pending changesets in CI and numbers each channel independently. The first numbered v2 builds are `2.0.0-canary.3` and `2.0.0-rc.1`. Neither updates `latest`. RCs also get a GitHub prerelease.

Install the exact version from the workflow summary to test it. Older timestamped canaries sort above `.3` in SemVer, so avoid caret ranges. Package managers may delay newly published versions.

## Publish stable

Review the version and changelog in `changeset-release/main`. If the receiver changed since the last RC, test another candidate. You can preview the stable build with a `stable` dry run.

**Merging the version PR triggers publication.** GitHub Actions tests the packed tarball, publishes it to `latest` if the checks pass, then creates the GitHub release. No second dispatch is required.

For the v2 launch:

- Before merging the version PR, remove the prerelease notice from the package README and restore the stable install commands there and in `MIGRATION.md`.
- After `npm view @vercel/slack-bolt dist-tags --json` confirms `latest` is `2.0.0`, replace the examples’ pinned release candidate with `latest` and remove the root and example prerelease notices.
