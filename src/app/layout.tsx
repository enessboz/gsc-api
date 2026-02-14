import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GSC Analiz - Search Console Veri Analiz Araci",
  description:
    "Google Search Console verilerinizi analiz edin, yukselen kelimeleri kesfedin, riskleri belirleyin ve stratejik aksiyonlar alin.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
