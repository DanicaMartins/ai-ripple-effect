import type { Metadata } from "next";
import { instrumentSerif, manrope } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "The AI Ripple Effect",
  description:
    "Tracking AI capability, labor markets, and media narratives from 2020–2026.",
  metadataBase: new URL("https://ai-ripple-effect.vercel.app"),
  openGraph: {
    title: "The AI Ripple Effect",
    description:
      "Tracking AI capability, labor markets, and media narratives from 2020–2026.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${manrope.variable} h-full antialiased`}
    >
      <body className="min-h-full font-sans">{children}</body>
    </html>
  );
}
