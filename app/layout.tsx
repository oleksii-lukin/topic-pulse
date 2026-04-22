import { Suspense } from "react";
import type { Metadata } from "next";
import { Geist, Geist_Mono, Nunito_Sans } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { ConvexQueryCacheProvider } from "convex-helpers/react/cache/provider";
import Script from "next/script";

import { PHProvider, PostHogPageView } from "@/lib/posthog";
import { Navbar } from "@/components/Navbar";
import { Toaster } from "@/components/ui/sonner";
import { OngoingSessionBannerWrapper } from "@/components/OngoingSessionBannerWrapper";

import ConvexClientProvider from "@/components/ConvexClientProvider";

import "./globals.css";

const nunitoSans = Nunito_Sans({ variable: '--font-sans', subsets: ['latin'] });

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Topic-Pulse",
  description: "AI-enhanced language exchange platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={nunitoSans.variable}>
      <head>
        {/* <Script
          src="//unpkg.com/react-scan/dist/auto.global.js"
          crossOrigin="anonymous"
          strategy="beforeInteractive"
        /> */}
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <PHProvider>
          <Suspense>
            <PostHogPageView />
          </Suspense>
          <ClerkProvider dynamic>
            <ConvexClientProvider>
              <Navbar />
              <main>
                <ConvexQueryCacheProvider>
                  {children}
                </ConvexQueryCacheProvider>
              </main>
            </ConvexClientProvider>
          </ClerkProvider>
          <Toaster />
          <OngoingSessionBannerWrapper />
        </PHProvider>
      </body>
    </html>
  );
}
