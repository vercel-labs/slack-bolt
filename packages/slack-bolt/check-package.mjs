import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { HTTPReceiver } from "@slack/bolt";
import * as esm from "@vercel/slack-bolt";
import pkg from "./package.json" with { type: "json" };

assert.deepEqual(Object.keys(pkg.exports), ["."]);
assert.deepEqual(Object.keys(pkg.dependencies), ["@vercel/functions"]);
assert.deepEqual(Object.keys(pkg.peerDependencies), ["@slack/bolt"]);
assert.equal(pkg.bin, undefined);

// Resolve the same public entry by name through both module systems.
const require = createRequire(import.meta.url);
for (const entry of [esm, require("@vercel/slack-bolt")]) {
  assert.deepEqual(Object.keys(entry), ["VercelReceiver"]);
  assert.ok(entry.VercelReceiver.prototype instanceof HTTPReceiver);
}

// A stale dist directory must not silently put removed features back in npm.
const { files } = JSON.parse(
  execFileSync("pnpm", ["pack", "--dry-run", "--json"], { encoding: "utf8" }),
);
const dist = files
  .map(({ path }) => path)
  .filter((path) => path.startsWith("dist/"));
assert.deepEqual(dist.sort(), [
  "dist/index.cjs",
  "dist/index.cjs.map",
  "dist/index.d.cts",
  "dist/index.d.ts",
  "dist/index.js",
  "dist/index.js.map",
  "dist/licenses/srvx/LICENSE",
]);
