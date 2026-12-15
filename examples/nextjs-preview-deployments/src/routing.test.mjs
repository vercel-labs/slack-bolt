import assert from "node:assert/strict";
import { test } from "node:test";
import { previewUrl, slackActor, slackFormType } from "./routing.ts";

const actor = { teamId: "T123", userId: "U123" };
const workspace = { teamId: "T123" };
const encode = (fields) => new URLSearchParams(fields).toString();
const interaction = (payload) =>
  slackActor(encode({ payload: JSON.stringify(payload) }), slackFormType);
const json = (payload) =>
  slackActor(JSON.stringify(payload), "application/json");
const event = (event, envelope = {}) =>
  json({ type: "event_callback", team_id: "T123", event, ...envelope });

test("routes slash commands by workspace and invoking user", () => {
  assert.deepEqual(
    slackActor(
      encode({ command: "/bolt-preview", team_id: "T123", user_id: "U123" }),
      slackFormType,
    ),
    actor,
  );
});

for (const type of [
  "block_actions",
  "block_suggestion",
  "shortcut",
  "message_action",
  "view_submission",
  "view_closed",
  "interactive_message",
  "dialog_submission",
  "dialog_suggestion",
  "future_interaction",
]) {
  test(`routes ${type} using its workspace and acting user`, () => {
    assert.deepEqual(
      interaction({ type, team: { id: "T123" }, user: { id: "U123" } }),
      actor,
    );
  });
}

test("uses the modal's installation workspace in Slack Connect", () => {
  assert.deepEqual(
    interaction({
      type: "view_submission",
      view: { app_installed_team_id: "T123" },
      team: { id: "TOTHER" },
      user: { id: "U123" },
    }),
    actor,
  );
});

test("routes JSON event callbacks without an event type allowlist", () => {
  for (const type of [
    "message",
    "reaction_added",
    "app_mention",
    "future_event",
  ]) {
    assert.deepEqual(event({ type, user: "U123" }), actor);
  }
  assert.deepEqual(
    event(
      { type: "reaction_added", user: "U123", item_user: "UOTHER" },
      {
        team_id: "TOTHER",
        authorizations: [{ team_id: "T123", user_id: "UINSTALLER" }],
      },
    ),
    actor,
  );
});

test("routes deliveries without a user by workspace, not by installer", () => {
  assert.deepEqual(
    event(
      { type: "channel_created" },
      { authorizations: [{ team_id: "T123", user_id: "UINSTALLER" }] },
    ),
    workspace,
  );
  assert.deepEqual(
    json({ type: "app_rate_limited", team_id: "T123" }),
    workspace,
  );
  assert.deepEqual(
    interaction({ type: "future_interaction", team: { id: "T123" } }),
    workspace,
  );
});

test("keeps endpoint verification, install lifecycle, and org installs local", () => {
  assert.equal(
    slackActor(
      "ssl_check=1&command=%2Fbolt-preview&team_id=T123",
      slackFormType,
    ),
    undefined,
  );
  assert.equal(
    json({ type: "url_verification", challenge: "test" }),
    undefined,
  );
  assert.equal(event({ type: "app_uninstalled" }), undefined);
  assert.equal(event({ type: "tokens_revoked" }), undefined);
  assert.equal(
    event(
      { type: "message", user: "U123" },
      { authorizations: [{ team_id: null, is_enterprise_install: true }] },
    ),
    undefined,
  );
  assert.equal(
    interaction({
      type: "shortcut",
      team: null,
      user: { id: "U123", team_id: "T123" },
    }),
    undefined,
  );
});

test("rejects malformed or repeated payloads", () => {
  assert.throws(() => slackActor("{", "application/json"), SyntaxError);
  assert.throws(
    () => json({ type: "event_callback", event: null }),
    /Missing Slack event/,
  );
  assert.throws(
    () => slackActor("payload=null", slackFormType),
    /payload object/,
  );
  assert.throws(
    () => slackActor("payload=1&payload=2", slackFormType),
    /one Slack payload/,
  );
});

test("selects the user override or workspace default without fanning out", (t) => {
  const vars = {
    VERCEL_PROJECT_NAME: "my-bot",
    VERCEL_URL: "my-bot-p0r0o0d0a-team.vercel.app",
  };
  for (const [key, value] of Object.entries(vars)) {
    const previous = process.env[key];
    process.env[key] = value;
    t.after(() => {
      if (previous === undefined) delete process.env[key];
      else process.env[key] = previous;
    });
  }
  const workspaceHost = "my-bot-a1b2c3d4e-team.vercel.app";
  const userHost = "my-bot-f5g6h7i8j-team.vercel.app";
  const routes = {
    T123: {
      default: workspaceHost,
      users: { U123: userHost, U456: "production", undefined: userHost },
    },
  };
  assert.equal(
    previewUrl(routes, actor)?.href,
    `https://${userHost}/api/slack/events`,
  );
  assert.equal(previewUrl(routes, workspace)?.hostname, workspaceHost);
  assert.equal(previewUrl(routes, { ...workspace, userId: "U456" }), undefined);
  assert.equal(
    previewUrl({ T123: { users: { U123: userHost } } }, workspace),
    undefined,
  );
  assert.equal(previewUrl(routes, { teamId: "TOTHER" }), undefined);
  assert.throws(
    () => previewUrl({ T123: { default: "example.com" } }, workspace),
    /different deployment of this project/,
  );
});
