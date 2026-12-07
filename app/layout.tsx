import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense, type ReactNode } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader, SiteHeaderFallback } from "@/components/site-header";
import {
  appleTouchIconPath,
  brandFaviconPath,
  businessName,
  favicon16Path,
  favicon32Path,
  siteDescription,
  siteTitle,
  webManifestPath,
} from "@/lib/site-config";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: {
    default: siteTitle,
    template: `%s | ${businessName}`,
  },
  description: siteDescription,
  applicationName: businessName,
  icons: {
    icon: [
      { url: brandFaviconPath, type: "image/x-icon" },
      { url: favicon32Path, sizes: "32x32", type: "image/png" },
      { url: favicon16Path, sizes: "16x16", type: "image/png" },
    ],
    shortcut: brandFaviconPath,
    apple: appleTouchIconPath,
  },
  manifest: webManifestPath,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    siteName: businessName,
    title: siteTitle,
    description: siteDescription,
    url: "/",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: siteTitle }],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: ["/opengraph-image"],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <Suspense fallback={<SiteHeaderFallback />}>
          <SiteHeader />
        </Suspense>
        <div className="site-content">{children}</div>
        <SiteFooter />
      </body>
    </html>
  );
}
