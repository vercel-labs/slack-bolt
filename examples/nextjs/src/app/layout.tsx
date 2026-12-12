import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Slack Bolt with Next.js",
  description:
    "A Slack Bolt app running on Vercel with the Next.js App Router.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
