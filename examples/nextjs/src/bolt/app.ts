import { App } from "@slack/bolt";
import { VercelReceiver } from "@vercel/slack-bolt";
import manifest from "../../manifest.json";
import { installationStore } from "../lib/installation-store";
import registerListeners from "./listeners";
import { getOAuthConfig } from "./oauth";

const oauth = getOAuthConfig();
const receiver = new VercelReceiver(
  oauth && {
    ...oauth,
    scopes: manifest.oauth_config.scopes.bot,
    installationStore,
    installerOptions: {
      installPath: "/api/slack/install",
      redirectUriPath: "/api/slack/oauth-redirect",
    },
  },
);

const app = new App({
  receiver,
  token: oauth ? undefined : process.env.SLACK_BOT_TOKEN,
  deferInitialization: true,
});

registerListeners(app);

export const { GET, POST } = receiver;
