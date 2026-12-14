import assert from "node:assert/strict";
import test from "node:test";
import { nextPrerelease, parseVersions } from "./prerelease.mjs";

test("2.0.0 canary starts at .3 and ignores timestamp/hash canaries", () => {
  assert.equal(
    nextPrerelease("2.0.0", "canary", [
      "2.0.0-canary.20261214060101.gabcdef0",
      "2.0.0-canary.20261214060102.gabcdef1",
    ]),
    "2.0.0-canary.3",
  );
});

test("numbered canary increments from highest numbered match", () => {
  assert.equal(
    nextPrerelease("2.0.0", "canary", [
      "2.0.0-canary.3",
      "2.0.0-canary.9",
      "1.9.9-canary.77",
      "2.0.0-rc.4",
      "2.0.0-canary.20261214060101.gabcdef0",
    ]),
    "2.0.0-canary.10",
  );
});

test("rc numbering is independent and other bases start at .1", () => {
  assert.equal(
    nextPrerelease("2.0.0", "rc", ["2.0.0-canary.99", "2.0.0-rc.7"]),
    "2.0.0-rc.8",
  );
  assert.equal(nextPrerelease("3.0.0", "canary", []), "3.0.0-canary.1");
  assert.equal(nextPrerelease("3.0.0", "rc", []), "3.0.0-rc.1");
});

test("invalid inputs fail closed", () => {
  assert.throws(() => nextPrerelease("2.0.0-beta.1", "canary", []), /semver/);
  assert.throws(() => nextPrerelease("2.0.0", "stable", []), /snapshot/);
  assert.throws(() => parseVersions("{not-json}"));
  assert.throws(() => parseVersions('{"versions":[]}'), /array/);
  assert.throws(() => parseVersions("[1,2,3]"), /array/);
});
