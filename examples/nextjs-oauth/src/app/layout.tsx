import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geist = Geist({ subsets: ["latin"] });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono" });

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
    <html lang="en" className={`${geist.className} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
