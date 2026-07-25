import type { Metadata } from "next";
import "./globals.css";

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
    <html lang="en" className="min-h-full">
      <body className="min-h-full font-body antialiased">
        <div className="min-h-screen">{children}</div>
      </body>
    </html>
  );
}
