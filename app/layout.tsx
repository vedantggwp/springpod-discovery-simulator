import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { SpaceBackground } from "@/components/SpaceBackground";

export const metadata: Metadata = {
  title: "Discovery Interview Simulator",
  description:
    "Practise uncovering the problem behind a fictional client brief, then inspect the guardrails behind the simulation.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`min-h-full ${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="font-body antialiased text-white min-h-full">
        <SpaceBackground />
        <div className="relative z-10 min-h-screen">{children}</div>
      </body>
    </html>
  );
}
