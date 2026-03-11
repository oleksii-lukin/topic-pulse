import { Suspense } from "react";
import type { Metadata } from "next";
import { Geist, Geist_Mono, Nunito_Sans } from "next/font/google";

import { PHProvider, PostHogPageView } from "@/lib/posthog";
import { Navbar } from "@/components/Navbar";

import { ConvexClientProvider } from "./ConvexClientProvider";

import "./globals.css";

const nunitoSans = Nunito_Sans({ variable: '--font-sans' });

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
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <PHProvider>
          <Suspense>
            <PostHogPageView />
          </Suspense>
          <ConvexClientProvider>
            <Navbar />
            <main>{children}</main>
          </ConvexClientProvider>
        </PHProvider>
      </body>
    </html>
  );
}
