import type { Metadata } from "next";
import { Geist, Geist_Mono, Press_Start_2P, VT323 } from "next/font/google";
import "./globals.css";

// Body / UI — clean geometric sans keeps paragraphs readable against the
// chunky pixel display type (contrast pairing, not two similar sans).
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Arcade display — headings, logo, buttons, retro chrome. Used at readable
// sizes only; Press Start 2P is unreadable as body copy.
const pressStart = Press_Start_2P({
  variable: "--font-press",
  weight: "400",
  subsets: ["latin"],
});

// Terminal — the live inventory database console. Readable pixel mono.
const vt323 = VT323({
  variable: "--font-terminal",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Wayforé Arcade — Ecommerce Automation You Can Play",
  description:
    "A playable demo of Wayforé Studio's ecommerce automation: buy a potion, watch the order flow through database, spreadsheet, and inbox in real time.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`dark ${geistSans.variable} ${geistMono.variable} ${pressStart.variable} ${vt323.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
