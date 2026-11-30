import type { Metadata } from "next";
import OfflineBanner from "@/components/OfflineBanner";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pehla Ghanta",
  description: "पैसे कट गए? बोलिए। हम 1930 के लिए लिख देंगे।",
  manifest: "/manifest.json",
  icons: { icon: "/icons/icon-192.png", apple: "/icons/icon-192.png" },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="hi">
      <body>
        <OfflineBanner />
        {children}
      </body>
    </html>
  );
}
