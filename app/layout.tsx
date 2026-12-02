import type { Metadata, Viewport } from "next";
import { Geist, Instrument_Serif, JetBrains_Mono } from "next/font/google";
import Grain from "@/components/Grain";
import Nav from "@/components/Nav";
import SmoothScroll from "@/components/SmoothScroll";
import "lenis/dist/lenis.css";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
  display: "swap",
});

// Accent words in headings only.
const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  weight: "400",
  style: "italic",
  subsets: ["latin"],
  display: "swap",
});

// Small labels only. Not on the critical path, so no preload.
const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  weight: ["400"],
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: "Nahin Bin Monir — Developer",
  description: "Nahin Bin Monir, developer and CS student in Cyberjaya, Malaysia.",
};

export const viewport: Viewport = {
  themeColor: "#0A0B10",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-svh">
        <noscript>
          <style>{`[data-hero-headline],[data-focus-in],[data-reveal],[data-nav-logo]{visibility:visible!important}`}</style>
        </noscript>
        <SmoothScroll />
        <Nav />
        {children}
        <Grain />
      </body>
    </html>
  );
}
