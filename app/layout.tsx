import type { Metadata } from "next";
import {
  Geist,
  Geist_Mono,
  Anton,
  Marcellus,
  Instrument_Serif,
  Martian_Mono,
  Mrs_Saint_Delafield,
  Montserrat,
  Playfair_Display,
} from "next/font/google";
import "./globals.css";
import { WRAPPED_YEAR } from "@/wrapped.config";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const anton = Anton({
  variable: "--font-anton",
  weight: "400",
  subsets: ["latin"],
});

const marcellus = Marcellus({
  variable: "--font-marcellus",
  weight: "400",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  weight: "400",
  subsets: ["latin"],
});

// Hail Mary poster face: a monospace with a width axis (widest set via CSS).
const martianMono = Martian_Mono({
  subsets: ["latin"],
  variable: "--font-martian-mono",
  weight: "variable",
  axes: ["wdth"],
});

// Michael poster face: a free signature-style script (use for short headline words only).
const mrsSaintDelafield = Mrs_Saint_Delafield({
  subsets: ["latin"],
  variable: "--font-mrs-saint-delafield",
  weight: "400",
});

// Odyssey poster face: Gotham-style stand-in (swap via font token if a licensed face is bought).
const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  weight: ["600", "700"],
});

// Michael stat font: a high-contrast serif (script numerals are unreadable).
const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair-display",
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://git-wrapped.vercel.app"),
  title: `Git Wrapped ${WRAPPED_YEAR} - Your Year in Code`,
  description: `See your GitHub activity in a beautiful wrapped presentation. Spotify Wrapped, but for your ${WRAPPED_YEAR} code.`,
  openGraph: {
    title: `Git Wrapped ${WRAPPED_YEAR} - Your Year in Code`,
    description: `Spotify Wrapped, but for your code. See your ${WRAPPED_YEAR} GitHub activity as an animated slideshow.`,
    type: "website",
    siteName: "Git Wrapped",
    images: [
      {
        url: "/og.svg",
        width: 1200,
        height: 630,
        alt: `Git Wrapped ${WRAPPED_YEAR}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `Git Wrapped ${WRAPPED_YEAR} - Your Year in Code`,
    description: `Spotify Wrapped, but for your code. See your ${WRAPPED_YEAR} GitHub activity as an animated slideshow.`,
    images: ["/og.svg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${anton.variable} ${marcellus.variable} ${instrumentSerif.variable} ${martianMono.variable} ${mrsSaintDelafield.variable} ${montserrat.variable} ${playfairDisplay.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
