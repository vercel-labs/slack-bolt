export function getOAuthConfig() {
  const clientId = process.env.SLACK_CLIENT_ID;
  const clientSecret = process.env.SLACK_CLIENT_SECRET;
  const stateSecret = process.env.SLACK_STATE_SECRET;

  if (clientId && clientSecret && stateSecret) {
    return { clientId, clientSecret, stateSecret };
  }
}
