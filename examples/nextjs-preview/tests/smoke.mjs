// Run only with a dedicated fixture secret, not a Slack installation secret.
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";

const secret = process.env.SLACK_SIGNING_SECRET;
if (!secret)
  throw new Error("Set SLACK_SIGNING_SECRET for the test deployments.");
const url = new URL("/api/slack/events", process.argv[2]);
if (url.protocol !== "https:" && url.hostname !== "localhost") {
  throw new Error("Use an HTTPS production origin or localhost.");
}

for (const [team, user, expected] of [
  ["TDEMO", "UTEST", "preview"],
  ["TDEMO", "UCONTROL", "production"],
  ["TOTHER", "UTEST", "production"],
]) {
  const body = new URLSearchParams({
    command: "/bolt-preview",
    team_id: team,
    channel_id: "CDEMO",
    user_id: user,
  }).toString();
  const timestamp = String(Math.floor(Date.now() / 1000));
  const signature = createHmac("sha256", secret)
    .update(`v0:${timestamp}:${body}`)
    .digest("hex");
  const start = performance.now();
  const response = await fetch(url, {
    method: "POST",
    redirect: "manual",
    headers: {
      "content-type": "application/x-www-form-urlencoded",
      "x-slack-request-timestamp": timestamp,
      "x-slack-signature": `v0=${signature}`,
    },
    body,
  });
  assert.equal(
    response.status,
    200,
    `${team}:${user}: HTTP ${response.status}`,
  );
  const result = await response.json();
  assert.ok(result.blocks[0].text.text.includes(`Workspace ID: \`${team}\``));
  assert.ok(result.blocks[0].text.text.includes(`User ID: \`${user}\``));
  console.log(
    `${team}:${user}`,
    result.text,
    `${Math.round(performance.now() - start)}ms`,
  );
  assert.ok(
    result.text.startsWith(`Handled by ${expected} · `),
    `Expected ${expected}`,
  );
}
