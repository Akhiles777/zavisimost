import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Путь чистоты | Личная дисциплина",
  description:
    "Личный сайт-напоминание: дисциплина, духовная опора, протокол действий и путь к чистоте.",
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
