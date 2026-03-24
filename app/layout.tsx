import type { Metadata } from "next";
import "./globals.css";
import { AppNavigation } from "@/components/app-navigation";
import { ReminderRuntime } from "@/components/reminder-runtime";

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
      <body className="antialiased">
        <ReminderRuntime />
        <div className="mx-auto min-h-screen w-full max-w-[1500px] px-4 py-5 md:px-8 md:py-8">
          <AppNavigation />
          <main className="mt-6">{children}</main>
        </div>
      </body>
    </html>
  );
}
