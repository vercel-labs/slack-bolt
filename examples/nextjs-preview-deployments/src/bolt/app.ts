import {
  App,
  type BlockAction,
  type ReceiverEvent,
  type RespondArguments,
} from "@slack/bolt";
import { VercelReceiver } from "@vercel/slack-bolt";
import manifest from "../../manifest.json";
import { createInstallationStore } from "../lib/installation-store";

const clientId = process.env.SLACK_CLIENT_ID;
const clientSecret = process.env.SLACK_CLIENT_SECRET;
const stateSecret = process.env.SLACK_STATE_SECRET;
if (!clientId || !clientSecret || !stateSecret) {
  throw new Error(
    "Set SLACK_CLIENT_ID, SLACK_CLIENT_SECRET and SLACK_STATE_SECRET.",
  );
}

const installationStore = createInstallationStore(clientId);
const receiver = new VercelReceiver({
  clientId,
  clientSecret,
  stateSecret,
  installationStore,
  scopes: manifest.oauth_config.scopes.bot,
  installerOptions: {
    directInstall: true,
    installPath: "/api/slack/install",
    redirectUriPath: "/api/slack/oauth-redirect",
  },
});

class PreviewApp extends App {
  override async processEvent(event: ReceiverEvent): Promise<void> {
    // Slack sends this notice without an inner event. Bolt has already
    // checked the signature, but won't dispatch the notice to a listener.
    if (event.body.type === "app_rate_limited") {
      await event.ack();
      this.logger.warn("Slack reported an Events API rate limit.");
      return;
    }
    await super.processEvent(event);
  }
}

const app = new PreviewApp({ receiver, deferInitialization: true });

function status(teamId: string, userId: string): RespondArguments {
  const environment = process.env.VERCEL_ENV ?? "development";
  const host = process.env.VERCEL_URL ?? "localhost";
  const now = new Date();
  const timestamp = Math.floor(now.getTime() / 1000);
  const lastChecked = `Last checked: <!date^${timestamp}^{time_secs}|${now.toUTCString()}>`;
  return {
    response_type: "ephemeral",
    text: `Handled by ${environment} · ${host}\n${lastChecked}`,
    blocks: [
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: [
            `*${environment}* · ${host}`,
            `Workspace ID: \`${teamId}\``,
            `User ID: \`${userId}\``,
            lastChecked,
          ].join("\n"),
        },
        accessory: {
          type: "button",
          text: { type: "plain_text", text: "Check again" },
          action_id: "check_deployment",
        },
      },
    ],
  };
}

app.command("/bolt-preview", async ({ ack, command }) => {
  await ack(status(command.team_id, command.user_id));
});

app.action<BlockAction>("check_deployment", async ({ ack, body, respond }) => {
  await ack();
  if (!body.team) return; // This example supports workspace installs only.
  await respond({
    ...status(body.team.id, body.user.id),
    replace_original: true,
  });
});

app.event("app_uninstalled", async ({ context }) => {
  const { teamId, enterpriseId, isEnterpriseInstall } = context;
  await installationStore.deleteInstallation({
    teamId,
    enterpriseId,
    isEnterpriseInstall,
  });
});

// Slack redirects to the same host that started the installation.
export function GET(request: Request) {
  if (process.env.VERCEL_ENV === "preview") {
    return new Response("Install the app from Production.", { status: 404 });
  }
  return receiver.GET(request);
}

export const { POST } = receiver;
