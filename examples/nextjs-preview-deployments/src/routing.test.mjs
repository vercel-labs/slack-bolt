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
    "app_home_opened",
    "member_joined_channel",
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

test("routes user object events using event.user.id", () => {
  for (const type of ["team_join", "user_change", "user_status_changed"]) {
    assert.deepEqual(
      event({ type, user: { id: "U123", team_id: "TOTHER" } }),
      actor,
    );
  }
});

test("routes file events using event.user_id", () => {
  for (const type of ["file_shared", "file_created", "file_public"]) {
    assert.deepEqual(event({ type, user_id: "U123", file_id: "F123" }), actor);
  }
});

test("routes message_changed using edited.user or message.user", () => {
  assert.deepEqual(
    event({
      type: "message",
      subtype: "message_changed",
      message: {
        type: "message",
        user: "UOTHER",
        edited: { user: "U123", ts: "1700000000.000100" },
      },
    }),
    actor,
  );
  assert.deepEqual(
    event({
      type: "message",
      subtype: "message_changed",
      message: { type: "message", user: "U123" },
    }),
    actor,
  );
});

test("routes message_deleted using previous_message.user or workspace default", () => {
  assert.deepEqual(
    event({
      type: "message",
      subtype: "message_deleted",
      deleted_ts: "1700000000.000100",
      previous_message: { type: "message", user: "U123" },
    }),
    actor,
  );
  assert.deepEqual(
    event({
      type: "message",
      subtype: "message_deleted",
      deleted_ts: "1700000000.000100",
    }),
    workspace,
  );
});

test("routes AI assistant events using assistant_thread.user_id", () => {
  for (const type of [
    "assistant_thread_started",
    "assistant_thread_context_changed",
  ]) {
    assert.deepEqual(
      event({
        type,
        assistant_thread: {
          user_id: "U123",
          channel_id: "D123",
          thread_ts: "1700000000.000100",
        },
      }),
      actor,
    );
  }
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
  for (const nestedEvent of [
    { type: "team_join", user: { id: "U123" } },
    { type: "file_shared", user_id: "U123" },
    {
      type: "message",
      subtype: "message_changed",
      message: { user: "UOTHER", edited: { user: "U123" } },
    },
    {
      type: "message",
      subtype: "message_deleted",
      previous_message: { user: "U123" },
    },
    {
      type: "assistant_thread_started",
      assistant_thread: { user_id: "U123" },
    },
  ]) {
    const resolved = event(nestedEvent);
    assert.ok(resolved);
    assert.equal(
      previewUrl(routes, resolved)?.href,
      `https://${userHost}/api/slack/events`,
    );
  }
  const unmapped = event({ type: "team_join", user: { id: "U999" } });
  assert.ok(unmapped);
  assert.equal(previewUrl(routes, unmapped)?.hostname, workspaceHost);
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
