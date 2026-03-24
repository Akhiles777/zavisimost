"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigationItems = [
  { href: "/", label: "Чат" },
  { href: "/profile", label: "Профиль" },
  { href: "/settings", label: "Настройки" },
];

export function AppNavigation() {
  const pathname = usePathname();

  return (
    <header className="rounded-[24px] border border-white/10 bg-[linear-gradient(135deg,rgba(8,10,14,0.94),rgba(15,16,22,0.8))] px-4 py-4 shadow-[0_18px_50px_rgba(0,0,0,0.28)] md:px-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.32em] text-zinc-500">
            Сабр
          </p>
          <div className="mt-2 font-[family-name:var(--font-heading)] text-2xl text-zinc-50">
            Личный ассистент
          </div>
        </div>

        <nav className="flex flex-wrap gap-2">
          {navigationItems.map((item) => {
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-4 py-2 text-sm transition ${
                  isActive
                    ? "bg-[#d2b884] text-[#17130a]"
                    : "border border-white/10 bg-white/[0.04] text-zinc-200 hover:border-[#d2b884]/40 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
