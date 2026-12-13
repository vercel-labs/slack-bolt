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
  const host = Object.hasOwn(users, userId) ? users[userId] : workspace.default;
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
