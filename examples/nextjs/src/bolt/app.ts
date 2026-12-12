import { App } from "@slack/bolt";
import { VercelReceiver } from "@vercel/slack-bolt";
import manifest from "../../manifest.json";
import { installationStore } from "../lib/installation-store";
import registerListeners from "./listeners";

const receiver = new VercelReceiver({
  clientId: process.env.SLACK_CLIENT_ID,
  clientSecret: process.env.SLACK_CLIENT_SECRET,
  stateSecret: process.env.SLACK_STATE_SECRET,
  scopes: manifest.oauth_config.scopes.bot,
  installationStore,
  installerOptions: {
    installPath: "/api/slack/install",
    redirectUriPath: "/api/slack/oauth-redirect",
  },
});

const app = new App({
  receiver,
  token: receiver.installer ? undefined : process.env.SLACK_BOT_TOKEN,
  deferInitialization: true,
});

registerListeners(app);

export { app, receiver };
