import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pehla Ghanta",
  description: "Bolo, kya hua. Baaki hum likh denge.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="hi">
      <body className="min-h-screen bg-white text-navy antialiased">{children}</body>
    </html>
  );
}
