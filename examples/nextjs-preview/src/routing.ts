type SlackActor = { teamId: string; userId: string };

// Read only verified payloads. A button routes by the person who clicked it,
// not by the channel or the person who created the original message.
export function slackActor(body: string): SlackActor | undefined {
  const form = new URLSearchParams(body);
  const payload = form.get("payload");
  if (payload !== null) {
    const action = JSON.parse(payload);
    if (action?.type !== "block_actions") return;
    return actor(action.team?.id, action.user?.id);
  }
  if (form.has("command"))
    return actor(form.get("team_id"), form.get("user_id"));
}

function actor(teamId: unknown, userId: unknown): SlackActor {
  if (
    typeof teamId !== "string" ||
    !teamId ||
    typeof userId !== "string" ||
    !userId
  ) {
    throw new Error("Missing Slack workspace or user");
  }
  return { teamId, userId };
}

function isMap(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function previewUrl(
  routes: unknown,
  { teamId, userId }: SlackActor,
  current: string,
) {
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
  const host = Object.hasOwn(users, userId) ? users[userId] : workspace.default;
  if (host === undefined || host === "production") return;

  // Global Config is the operator-managed allowlist. Only the deployment hash
  // may differ from VERCEL_URL, not the project prefix or the domain suffix.
  const generated = /^([a-z0-9-]+)-[a-z0-9]{9}((?:-[a-z0-9-]+)?\.[a-z0-9.-]+)$/;
  const source = generated.exec(current);
  const target = typeof host === "string" && generated.exec(host);
  if (
    !source ||
    !target ||
    host === current ||
    source[1] !== target[1] ||
    source[2] !== target[2]
  ) {
    throw new Error("Expected a different deployment of this project");
  }
  return new URL(`https://${host}/api/slack/events`);
}
