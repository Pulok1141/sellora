import type { Metadata, Viewport } from "next";
import { Providers } from "@/components/providers";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#EEF6FF",
};

export const metadata: Metadata = {
  title: "Mahmudul Hasan Pulok — AI Commerce OS",
  description:
    "Personal AI Social-Commerce Operating System by Mahmudul Hasan Pulok — turn WhatsApp, Instagram, Messenger & TikTok DMs into structured orders, synced inventory, branded invoices, live parcel tracking, and real net profit.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/images/app-icon.jpg",
    apple: "/images/app-icon.jpg",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Mahmudul Hasan Pulok",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-palette="light" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen antialiased selection:bg-jade/25 selection:text-ink">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
