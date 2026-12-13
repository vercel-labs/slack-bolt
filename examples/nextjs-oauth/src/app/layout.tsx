import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Slack Bolt with Next.js | Multi-workspace OAuth",
  description:
    "Install a Slack app with OAuth and try a slash command with Next.js on Vercel.",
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
