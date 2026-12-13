import assert from "node:assert/strict";
import { test } from "node:test";
import { previewUrl, slackActor } from "../src/routing.ts";

const actor = { teamId: "T1", userId: "U1" };
const production = "my-bot-123456789-team.vercel.app";
const preview = "my-bot-987654321-team.vercel.app";
const other = "my-bot-abcdef123-team.vercel.app";

function button(user, team = { id: "T1" }) {
  return new URLSearchParams({
    payload: JSON.stringify({
      type: "block_actions",
      team,
      user,
      message: { user: "UOTHER" },
    }),
  }).toString();
}

test("commands and buttons use the acting user, regardless of channel", () => {
  const command = "team_id=T1&user_id=U1&command=%2Fbolt-preview";
  assert.deepEqual(slackActor(`${command}&channel_id=C1`), actor);
  assert.deepEqual(slackActor(`${command}&channel_id=C2`), actor);
  assert.deepEqual(slackActor(button({ id: "U1" })), actor);
  assert.equal(slackActor("ssl_check=1"), undefined);
});

test("missing identity cannot silently select a workspace default", () => {
  assert.throws(() => slackActor("payload=malformed"));
  assert.throws(() => slackActor("command=%2Fbolt-preview&team_id=T1"));
  assert.throws(() => slackActor(button({ id: "U1" }, null)));
  assert.throws(() => slackActor(button({})));
});

test("user routes are scoped to a workspace and other users stay on production", () => {
  const routes = { T1: { users: { U1: preview } } };
  assert.equal(
    previewUrl(routes, actor, production).href,
    `https://${preview}/api/slack/events`,
  );
  assert.equal(
    previewUrl(routes, { ...actor, teamId: "T2" }, production),
    undefined,
  );
  assert.equal(
    previewUrl(routes, { ...actor, userId: "U2" }, production),
    undefined,
  );
  assert.equal(previewUrl({}, actor, production), undefined);
});

test("workspace defaults allow both preview and production overrides", () => {
  const routes = {
    T1: { default: preview, users: { U1: other, U2: "production" } },
  };
  assert.equal(previewUrl(routes, actor, production).hostname, other);
  assert.equal(
    previewUrl(routes, slackActor(button({ id: "U2" })), production),
    undefined,
  );
  assert.equal(
    previewUrl(routes, slackActor(button({ id: "U3" })), production).hostname,
    preview,
  );
});

test("a workspace can route everyone to a preview with a custom domain suffix", () => {
  const host = "my-bot-a1234567b.example.org";
  assert.equal(
    previewUrl({ T1: { default: host } }, actor, "my-bot-123456789.example.org")
      .hostname,
    host,
  );
});

test("invalid routes never fall back to another deployment", () => {
  for (const value of [
    undefined,
    [],
    { T1: null },
    { T1: { user: { U1: preview } } },
    { T1: { users: [] } },
    { T1: { default: preview, users: { U1: null } } },
  ]) {
    assert.throws(() => previewUrl(value, actor, production));
  }
  for (const host of [
    production,
    "other-bot-987654321-team.vercel.app",
    "my-bot-987654321-other.vercel.app",
    `${preview}.example.org`,
    `${preview}/path`,
    `https://${preview}`,
    null,
  ]) {
    assert.throws(() =>
      previewUrl({ T1: { default: host } }, actor, production),
    );
  }
});
