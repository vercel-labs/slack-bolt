import type { NextConfig } from "next";
import manifest from "./manifest.json" with { type: "json" };

// Allow the specific tunnel in the local Slack manifest, not every ngrok user.
const url = URL.parse(manifest.settings.event_subscriptions?.request_url);

const nextConfig: NextConfig = {
  allowedDevOrigins:
    url?.protocol === "https:" &&
    url.hostname !== "example.com" &&
    !url.hostname.includes("*")
      ? [url.hostname]
      : [],
};

export default nextConfig;
