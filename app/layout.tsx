import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Сабр | Личный ассистент",
  description:
    "Личный AI-ассистент по дисциплине, восстановлению, ежедневным планам и поддержке.",
  manifest: "/manifest.webmanifest",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body className="antialiased">{children}</body>
    </html>
  );
}
