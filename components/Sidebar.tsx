"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const nav = [
  { href: "/", label: "Dashboard", icon: "🏠" },
  { href: "/saker", label: "Saker", icon: "🎫" },
  { href: "/inventar", label: "Inventar", icon: "📦" },
  { href: "/skanner", label: "Strekkode-skanner", icon: "📷" },
  { href: "/nettverk", label: "Nettverk", icon: "🌐" },
  { href: "/vercel", label: "Vercel-deploy", icon: "▲" },
  { href: "/kunnskap", label: "Kunnskapsbase", icon: "📘" },
  { href: "/ansatte", label: "Ansatte", icon: "👥" },
  { href: "/innstillinger", label: "Innstillinger", icon: "⚙️" },
];

export default function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950 lg:border-b-0 lg:border-r">
      <div className="flex items-center gap-3 px-5 py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-oslo-600 text-white font-bold">
          OB
        </div>
        <div className="leading-tight">
          <div className="text-sm font-semibold">Oslobygg KF</div>
          <div className="text-xs text-slate-500 dark:text-slate-400">Helpdesk</div>
        </div>
      </div>
      <nav className="px-2 pb-4 lg:pb-6">
        <ul className="grid grid-cols-3 gap-1 sm:grid-cols-5 lg:grid-cols-1">
          {nav.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname?.startsWith(item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex flex-col items-center gap-1 rounded-lg px-2 py-2 text-xs font-medium transition lg:flex-row lg:gap-3 lg:px-3 lg:py-2 lg:text-sm ${
                    active
                      ? "bg-oslo-50 text-oslo-700 dark:bg-oslo-900/30 dark:text-oslo-200"
                      : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  }`}
                >
                  <span className="text-lg" aria-hidden>{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
