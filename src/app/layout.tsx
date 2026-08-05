import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AuraBreath - Mindful Breathing & Sleep PWA",
  description: "Transform your stress into serenity with guided breathing exercises, animated visualizers, ambient soundscapes, and mindfulness streak tracking.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "AuraBreath",
  },
  icons: {
    icon: [
      { url: "/icons/icon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192.jpg", sizes: "192x192", type: "image/jpeg" }
    ],
    apple: "/icons/icon-512.jpg",
  },
  keywords: ["breathing exercise", "PWA", "4-7-8 technique", "box breathing", "mindfulness", "meditation timer", "stress relief", "vagus nerve"],
  authors: [{ name: "AuraBreath Health" }],
};

export const viewport: Viewport = {
  themeColor: "#0b0f19",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="icon" href="/icons/icon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/icons/icon-512.jpg" />
        <meta name="mobile-web-app-capable" content="yes" />
      </head>
      <body className="bg-slate-950 text-slate-100 antialiased selection:bg-teal-500 selection:text-white">
        <div className="aurora-bg" />
        {children}
      </body>
    </html>
  );
}
