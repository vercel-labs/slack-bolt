import { setTimeout as delay } from "node:timers/promises";
import { App } from "@slack/bolt";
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

const app = new App({ receiver, deferInitialization: true });

app.command("/bolt-oauth", async ({ ack, respond }) => {
  await ack("Got it! I'll reply in 10 seconds.");
  await delay(10_000);
  await respond("The 10 seconds are up. Your workspace's bot is ready!");
});

app.event("app_uninstalled", async ({ context }) => {
  const { teamId, enterpriseId, isEnterpriseInstall } = context;
  await installationStore.deleteInstallation({
    teamId,
    enterpriseId,
    isEnterpriseInstall,
  });
});

export const { GET, POST } = receiver;
