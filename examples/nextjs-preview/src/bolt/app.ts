import { App, type BlockAction, type RespondArguments } from "@slack/bolt";
import { VercelReceiver } from "@vercel/slack-bolt";

const receiver = new VercelReceiver();
const app = new App({
  receiver,
  // ack() and respond() use the signed request, not the Slack Web API.
  authorize: async ({ teamId }) => ({ teamId }),
});

function status(teamId: string, userId: string): RespondArguments {
  const environment = process.env.VERCEL_ENV ?? "development";
  const host = process.env.VERCEL_URL ?? "localhost";
  return {
    response_type: "ephemeral",
    text: `Handled by ${environment} · ${host}`,
    blocks: [
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `*${environment}* · ${host}\nWorkspace ID: \`${teamId}\`\nUser ID: \`${userId}\``,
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

export const { POST } = receiver;
