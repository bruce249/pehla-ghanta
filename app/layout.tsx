import type { Metadata } from "next";
import OfflineBanner from "@/components/OfflineBanner";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pehla Ghanta",
  description: "Bolo, kya hua. Baaki hum likh denge.",
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="hi">
      <body className="min-h-screen bg-white text-navy antialiased">
        <OfflineBanner />
        {children}
      </body>
    </html>
  );
}
