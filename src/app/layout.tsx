import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

export const metadata: Metadata = {
  title: "Poseidon Baits — Nadă profesională pentru pescuit",
  description:
    "SRL Poseidon Baits — magazin online de nadă profesională pentru carp fishing. Testate în regim de competiție. Cantemir, Moldova.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ro" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-[var(--color-primary)] text-white">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
