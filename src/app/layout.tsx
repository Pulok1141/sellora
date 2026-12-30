import type { Metadata, Viewport } from "next";
import { Providers } from "@/components/providers";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#9333EA",
};

export const metadata: Metadata = {
  title: "Nuvio OS — Mahmudul Hasan Pulok AI Commerce Platform",
  description:
    "Turn chaotic WhatsApp, Instagram, Messenger & TikTok DMs into structured orders, synced inventory, branded invoices, live parcel tracking, and real net profit.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/images/app-icon.jpg",
    apple: "/images/app-icon.jpg",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Nuvio OS",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" data-palette="imperial" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen antialiased selection:bg-jade/30 selection:text-jade">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
