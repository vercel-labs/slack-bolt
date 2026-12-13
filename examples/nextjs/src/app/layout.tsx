import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Slack Bolt with Next.js | Single workspace",
  description:
    "Try a Slack slash command, button, and app mention with Next.js on Vercel.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
