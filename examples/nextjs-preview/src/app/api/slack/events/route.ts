export async function POST(request: Request) {
  if (!process.env.SLACK_SIGNING_SECRET) {
    return new Response("Slack is not configured", { status: 503 });
  }
  const { POST } = await import("@/bolt/app");
  return POST(request);
}
