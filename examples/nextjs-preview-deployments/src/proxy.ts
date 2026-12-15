import { isValidSlackRequest } from "@slack/bolt";
import { get } from "@vercel/global-config";
import { getVercelOidcToken } from "@vercel/oidc";
import { NextResponse } from "next/server";
import { previewUrl, slackActor, slackFormType } from "./routing";

export const config = { matcher: "/api/slack/events" };

export async function proxy(request: Request) {
  // Preview handles the request locally and never rewrites a second time.
  if (process.env.VERCEL_ENV !== "production" || request.method !== "POST") {
    return NextResponse.next();
  }

  // Bolt verifies requests that stay local, including Slack's SSL check.
  const contentType = request.headers.get("content-type");
  if (
    !request.headers.has("x-slack-signature") ||
    !contentType ||
    (contentType !== slackFormType &&
      contentType.split(";", 1)[0].trim().toLowerCase() !== "application/json")
  ) {
    return NextResponse.next();
  }

  const signingSecret = process.env.SLACK_SIGNING_SECRET;
  if (!signingSecret)
    return new Response("Slack is not configured", { status: 503 });

  // Next.js buffers the body for the rewrite. Bolt verifies the original
  // signed bytes again at the destination, including on the local path.
  const body = await request.text();
  const valid = isValidSlackRequest({
    signingSecret,
    body,
    headers: {
      "x-slack-signature": request.headers.get("x-slack-signature") ?? "",
      "x-slack-request-timestamp": Number(
        request.headers.get("x-slack-request-timestamp"),
      ),
    },
  });
  if (!valid) return new Response("Invalid Slack signature", { status: 401 });

  let actor;
  try {
    actor = slackActor(body, contentType);
  } catch {
    return new Response("Invalid Slack payload", { status: 400 });
  }
  if (!actor) return NextResponse.next();

  try {
    const routes = await get("slackPreviews");
    const url = previewUrl(routes, actor);
    if (!url) return NextResponse.next();

    const headers = new Headers();
    for (const name of [
      "content-type",
      "x-slack-signature",
      "x-slack-request-timestamp",
      "x-slack-retry-num",
      "x-slack-retry-reason",
    ]) {
      const value = request.headers.get(name);
      if (value) headers.set(name, value);
    }
    if (process.env.SLACK_TRUSTED_SOURCES === "1") {
      headers.set(
        "x-vercel-trusted-oidc-idp-token",
        await getVercelOidcToken(),
      );
    }
    return NextResponse.rewrite(url, { request: { headers } });
  } catch {
    // Don't run a delivery intended for Preview in Production on a config error.
    return new Response("Preview routing unavailable", { status: 503 });
  }
}
