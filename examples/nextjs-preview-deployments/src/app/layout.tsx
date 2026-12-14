import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geist = Geist({ subsets: ["latin"] });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "Slack Bolt | OAuth with preview deployments",
  description:
    "Install a Slack app with OAuth, then route commands to preview deployments with Next.js Proxy.",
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
