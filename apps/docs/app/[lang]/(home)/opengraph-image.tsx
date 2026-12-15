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
    "Run Slack Bolt apps on Vercel Functions with local CLI support, preview deployments, and production hosting"
  );

export default OpenGraphImage;
