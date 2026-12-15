import { parse } from "node:querystring";

export const slackFormType = "application/x-www-form-urlencoded";

type SlackActor = { teamId: string; userId?: string };

// Inspect only verified bodies. Use the installation workspace, never the
// user's home workspace, and use the workspace default when there's no actor.
export function slackActor(
  body: string,
  contentType: string,
): SlackActor | undefined {
  if (contentType === slackFormType) {
    // Match Bolt's form decoder, including its handling of repeated fields.
    const form = parse(body);
    if (form.ssl_check === "1") return;
    if (form.payload !== undefined) {
      const payload = jsonObject(form.payload);
      if (payload.is_enterprise_install === true) return;
      const view =
        payload.type === "view_submission" || payload.type === "view_closed"
          ? field(payload.view, "app_installed_team_id")
          : undefined;
      return actor(
        view ?? field(payload.team, "id"),
        field(payload.user, "id"),
      );
    }
    if (id(form.command) && form.is_enterprise_install !== "true") {
      return actor(form.team_id, form.user_id);
    }
    return;
  }

  const payload = jsonObject(body);
  if (payload.type === "app_rate_limited") return actor(payload.team_id);
  if (payload.type !== "event_callback") return;
  const event = payload.event;
  if (!isMap(event) || !id(event.type)) throw new Error("Missing Slack event");
  // Keep installation lifecycle handling on Production.
  if (event.type === "app_uninstalled" || event.type === "tokens_revoked")
    return;
  const authorization: unknown = Array.isArray(payload.authorizations)
    ? payload.authorizations[0]
    : undefined;
  if (field(authorization, "is_enterprise_install") === true) return;
  // Match Bolt's workspace selection for workspace installs in Slack Connect.
  return actor(
    field(authorization, "team_id") ?? payload.team_id,
    eventUser(event),
  );
}

function eventUser(event: Record<string, unknown>): string | undefined {
  for (const candidate of [
    event.user,
    field(event.user, "id"),
    event.user_id,
    field(field(event.message, "edited"), "user"),
    field(event.message, "user"),
    field(event.previous_message, "user"),
    field(event.assistant_thread, "user_id"),
  ]) {
    if (id(candidate)) return candidate;
  }
}

function jsonObject(text: unknown): Record<string, unknown> {
  if (typeof text !== "string") throw new Error("Expected one Slack payload");
  const value: unknown = JSON.parse(text);
  if (!isMap(value)) throw new Error("Expected a Slack payload object");
  return value;
}

function field(value: unknown, key: string): unknown {
  return isMap(value) ? value[key] : undefined;
}

function id(value: unknown): value is string {
  return typeof value === "string" && value.length > 0;
}

function actor(teamId: unknown, userId?: unknown): SlackActor | undefined {
  if (!id(teamId)) return;
  return id(userId) ? { teamId, userId } : { teamId };
}

function isMap(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function previewUrl(routes: unknown, { teamId, userId }: SlackActor) {
  if (!isMap(routes)) throw new Error("Invalid slackPreviews mapping");
  if (!Object.hasOwn(routes, teamId)) return;

  const workspace = routes[teamId];
  if (
    !isMap(workspace) ||
    Object.keys(workspace).some((k) => k !== "users" && k !== "default")
  ) {
    throw new Error("Invalid workspace mapping");
  }
  const { users = {} } = workspace;
  if (!isMap(users)) throw new Error("Invalid user mapping");

  // A user can opt out of a workspace preview with an explicit "production".
  const host =
    userId && Object.hasOwn(users, userId) ? users[userId] : workspace.default;
  if (host === undefined || host === "production") return;

  // Global Config is the operator-managed allowlist. Guard against typos
  // before forwarding a signed Slack body or a Trusted Sources credential.
  const current = process.env.VERCEL_URL;
  const suffix = current && deploymentSuffix(current);
  if (
    !suffix ||
    typeof host !== "string" ||
    host === current ||
    deploymentSuffix(host) !== suffix
  ) {
    throw new Error("Expected a different deployment of this project");
  }
  return new URL(`https://${host}/api/slack/events`);
}

function deploymentSuffix(host: string) {
  // The hash immediately follows the project name. The team slug can also
  // contain nine-character segments, so don't search the whole hostname.
  const project = process.env.VERCEL_PROJECT_NAME;
  if (!project || !host.startsWith(`${project}-`)) return;
  const rest = host.slice(project.length + 1);
  return /^[a-z0-9]{9}((?:-[a-z0-9-]+)?\.[a-z0-9.-]+)$/.exec(rest)?.[1];
}
