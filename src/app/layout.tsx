import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Payom — Мессенджер",
  description: "Современный веб-мессенджер",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/payom-logo.jpg", apple: "/payom-logo.jpg" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
