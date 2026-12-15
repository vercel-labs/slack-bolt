import { createOpenGraphImage } from "@/lib/geistdocs/og";

export const alt = "Slack Bolt on Vercel documentation";
export const contentType = "image/png";
export const size = {
  height: 630,
  width: 1200,
};

const OpenGraphImage = () =>
  createOpenGraphImage(
    "Slack Bolt on Vercel",
    "Acknowledge Slack requests immediately and keep working after the response with VercelReceiver.",
  );

export default OpenGraphImage;
