import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://seatsview.com"),
  title: {
    default: "SeatsView Real Seat Views and Reviews for Live Events",
    template: "%s | SeatsView",
  },
  description:
    "See the real view from every seat before you buy. Read honest seat reviews, photos and videos from real fans at stadiums, arenas and cinemas.",
  keywords: [
    "seat reviews",
    "seat view",
    "stadium seat views",
    "arena seat reviews",
    "concert seat view",
    "sports stadium seating",
    "real seat photos",
    "cinema seat reviews",
  ],
  authors: [{ name: "SeatsView" }],
  creator: "SeatsView",
  publisher: "SeatsView",
  applicationName: "SeatsView",
  icons: {
    icon: [
      { url: "/images/branding/Uncle SV with hat.png", type: "image/png" },
    ],
    apple: [
      { url: "/images/branding/Uncle SV with hat.png", type: "image/png" },
    ],
    shortcut: "/images/branding/Uncle SV with hat.png",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://seatsview.com",
    siteName: "SeatsView",
    title: "SeatsView Real Seat Views and Reviews for Live Events",
    description:
      "See the real view from every seat before you buy. Read honest seat reviews, photos and videos from real fans at stadiums, arenas and cinemas.",
    images: [
      {
        url: "/images/branding/Uncle SV.png",
        width: 1200,
        height: 630,
        alt: "SeatsView",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SeatsView Real Seat Views and Reviews for Live Events",
    description:
      "See the real view from every seat before you buy. Read honest seat reviews, photos and videos from real fans.",
    images: ["/images/branding/Uncle SV.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: "https://seatsview.com",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-[#0f0f0f] text-white`}>
        {children}
      </body>
    </html>
  );
}