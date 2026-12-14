import assert from "node:assert/strict";
import test from "node:test";
import { mergedVersionPr, plan, releaseTag } from "./release-helper.mjs";

const push = {
  event: "push",
  ref: "refs/heads/main",
};
const manual = {
  event: "workflow_dispatch",
  ref: "refs/heads/main",
  channel: "canary",
  dryRun: "true",
  rawDryRun: "true",
  actor: "release-owner",
  triggeringActor: "release-owner",
  releaseOwner: "release-owner",
  merged: false,
};
const publish = {
  ...manual,
  dryRun: "false",
  rawDryRun: "false",
};
const goodPr = {
  merged_at: "2026-12-14T00:00:00Z",
  merge_commit_sha: "abc",
  base: { ref: "main" },
  head: {
    ref: "changeset-release/main",
    repo: { full_name: "vercel-labs/slack-bolt" },
  },
};

test("stable gate requires same-repo merged Changesets PR into main at the exact SHA", () => {
  assert.equal(
    mergedVersionPr([goodPr], "abc", "vercel-labs/slack-bolt"),
    true,
  );
  for (const pr of [
    { ...goodPr, merged_at: null },
    { ...goodPr, merge_commit_sha: "def" },
    { ...goodPr, base: { ref: "master" } },
    { ...goodPr, head: { ...goodPr.head, ref: "feature" } },
    {
      ...goodPr,
      head: { ...goodPr.head, repo: { full_name: "fork/slack-bolt" } },
    },
  ]) {
    assert.equal(mergedVersionPr([pr], "abc", "vercel-labs/slack-bolt"), false);
  }
});

test("pushes only maintain the version PR and never publish", () => {
  assert.deepEqual(plan(push), {
    channel: "",
    snapshot: "",
    "version-pr": true,
    publish: false,
  });
  assert.equal(plan({ ...push, merged: true }).publish, false);
  assert.equal(
    plan({ ...push, channel: "stable", dryRun: "false" }).publish,
    false,
  );
});

test("manual dry run is the default for every channel", () => {
  assert.deepEqual(plan(manual), {
    channel: "canary",
    snapshot: "canary",
    "version-pr": false,
    publish: false,
  });
  assert.deepEqual(plan({ ...manual, channel: "rc" }), {
    channel: "rc",
    snapshot: "rc",
    "version-pr": false,
    publish: false,
  });
  assert.deepEqual(plan({ ...manual, channel: "stable" }), {
    channel: "stable",
    snapshot: "stable",
    "version-pr": false,
    publish: false,
  });
  assert.deepEqual(plan({ ...manual, channel: "stable", merged: true }), {
    channel: "stable",
    snapshot: "",
    "version-pr": false,
    publish: false,
  });
});

test("manual publishes require explicit false in typed and raw inputs", () => {
  assert.throws(
    () => plan({ ...manual, dryRun: "false", rawDryRun: "true" }),
    /typed and raw/,
  );
  assert.throws(
    () => plan({ ...manual, dryRun: "true", rawDryRun: "false" }),
    /typed and raw/,
  );
  assert.equal(plan(publish).publish, true);
});

test("manual publishes require main and the approved owner for actor and rerun actor", () => {
  assert.throws(() => plan({ ...publish, ref: "refs/heads/feature" }), /main/);
  assert.throws(() => plan({ ...publish, releaseOwner: "" }), /RELEASE_OWNER/);
  assert.throws(() => plan({ ...publish, actor: "other" }), /RELEASE_OWNER/);
  assert.throws(
    () => plan({ ...publish, triggeringActor: "other" }),
    /RELEASE_OWNER/,
  );
  assert.equal(plan({ ...publish, channel: "rc" }).publish, true);
});

test("stable publish additionally requires the exact version PR merge SHA", () => {
  assert.throws(
    () => plan({ ...publish, channel: "stable", merged: false }),
    /version PR/,
  );
  assert.deepEqual(plan({ ...publish, channel: "stable", merged: true }), {
    channel: "stable",
    snapshot: "",
    "version-pr": false,
    publish: true,
  });
});

test("release tags accept stable and numeric canary/rc suffixes only", () => {
  assert.equal(releaseTag("stable", "2.0.0"), "latest");
  assert.equal(releaseTag("canary", "2.0.0-canary.1"), "canary");
  assert.equal(releaseTag("rc", "2.0.0-rc.12"), "rc");
  assert.throws(() => releaseTag("canary", "2.0.0-canary.0"), /Unexpected/);
  assert.throws(() => releaseTag("rc", "2.0.0-rc.01"), /Unexpected/);
  assert.throws(
    () => releaseTag("canary", "2.0.0-canary.20261214181255.gabcdef0"),
    /Unexpected/,
  );
  assert.throws(() => releaseTag("stable", "2.0.0-rc.1"), /Unexpected/);
});
