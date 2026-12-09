import type { Metadata } from "next";
import { manrope, cormorantGaramond } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Corail City, promoteur immobilier · Résidence El Bahdja, Alger",
    template: "%s — Corail City",
  },
  description:
    "Corail City, promoteur immobilier basé à Tébessa. Notre première résidence, El Bahdja, se construit à Saïd Hamdine (Alger) : du F3 au duplex avec piscine privée.",
  icons: {
    icon: "/brand/mark.svg",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${manrope.variable} ${cormorantGaramond.variable}`}>
      <body className="flex min-h-screen flex-col bg-paper text-ink antialiased">{children}</body>
    </html>
  );
}
