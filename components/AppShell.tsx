"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useScenara } from "@/lib/store";
import Logo from "./Logo";

const PUBLIC_PATHS = ["/", "/login"];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, hydrated, locale, setLocale } = useScenara();

  const isPublic = PUBLIC_PATHS.includes(pathname);

  useEffect(() => {
    if (!hydrated) return;
    if (!user && !isPublic) {
      router.replace("/login");
    }
    if (user && pathname === "/login") {
      router.replace("/dashboard");
    }
  }, [hydrated, user, pathname, isPublic, router]);

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-slate-500">
          <span className="h-2 w-2 animate-pulse rounded-full bg-brand-500" />
          Laster Scenara…
        </div>
      </div>
    );
  }

  // Unauthenticated / landing screens get a minimal shell (no sidebar)
  if (isPublic || !user) {
    return (
      <div className="hero-bg min-h-screen">
        <header className="flex items-center justify-between px-6 py-5 sm:px-10">
          <Logo />
          <div className="flex items-center gap-2">
            <LocaleToggle locale={locale} onChange={setLocale} />
            {!user ? (
              <Link href="/login" className="btn-primary">
                Logg inn
              </Link>
            ) : (
              <Link href="/dashboard" className="btn-primary">
                Til oversikt
              </Link>
            )}
          </div>
        </header>
        <main className="px-6 pb-16 sm:px-10">{children}</main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <aside className="hidden w-60 shrink-0 border-r border-slate-200 bg-white/70 px-4 py-6 backdrop-blur lg:flex lg:flex-col dark:border-slate-800 dark:bg-slate-950/60">
        <Logo />
        <nav className="mt-8 flex flex-col gap-1">
          <NavLink href="/dashboard" label="Oversikt" />
          <NavLink href="/stories/new" label="Ny historie" />
        </nav>
        <div className="mt-auto rounded-xl bg-slate-100 p-3 text-xs dark:bg-slate-800/60">
          <div className="font-medium text-slate-700 dark:text-slate-200">
            {user.name}
          </div>
          <div className="truncate text-slate-500">{user.email}</div>
          <button
            onClick={() => {
              logout();
              router.replace("/login");
            }}
            className="mt-2 text-xs font-medium text-brand-600 hover:underline"
          >
            Logg ut
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-3 border-b border-slate-200 bg-white/70 px-4 py-3 backdrop-blur lg:px-8 dark:border-slate-800 dark:bg-slate-950/50">
          <div className="lg:hidden">
            <Logo size="sm" href="/dashboard" />
          </div>
          <div className="flex items-center gap-2">
            <LocaleToggle locale={locale} onChange={setLocale} />
            <Link href="/stories/new" className="btn-primary hidden sm:inline-flex">
              + Ny historie
            </Link>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>

        <nav className="sticky bottom-0 flex items-center justify-around border-t border-slate-200 bg-white/90 px-2 py-2 backdrop-blur lg:hidden dark:border-slate-800 dark:bg-slate-950/80">
          <MobileLink href="/dashboard" label="Oversikt" icon="grid" />
          <MobileLink href="/stories/new" label="Ny" icon="plus" />
          <button
            onClick={() => {
              logout();
              router.replace("/login");
            }}
            className="flex flex-col items-center gap-0.5 px-3 py-1 text-xs text-slate-500"
          >
            <span aria-hidden>⏻</span>
            Logg ut
          </button>
        </nav>
      </div>
    </div>
  );
}

function NavLink({ href, label }: { href: string; label: string }) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(href + "/");
  return (
    <Link
      href={href}
      className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
        active
          ? "bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200"
          : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
      }`}
    >
      {label}
    </Link>
  );
}

function MobileLink({
  href,
  label,
  icon,
}: {
  href: string;
  label: string;
  icon: "grid" | "plus";
}) {
  const pathname = usePathname();
  const active = pathname === href;
  return (
    <Link
      href={href}
      className={`flex flex-col items-center gap-0.5 px-3 py-1 text-xs ${
        active ? "text-brand-600" : "text-slate-500"
      }`}
    >
      <span aria-hidden>{icon === "grid" ? "▦" : "＋"}</span>
      {label}
    </Link>
  );
}

function LocaleToggle({
  locale,
  onChange,
}: {
  locale: "nb" | "en";
  onChange: (l: "nb" | "en") => void;
}) {
  return (
    <div className="inline-flex overflow-hidden rounded-lg border border-slate-200 text-xs dark:border-slate-700">
      <button
        onClick={() => onChange("nb")}
        className={`px-2.5 py-1.5 font-medium ${
          locale === "nb"
            ? "bg-brand-600 text-white"
            : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
        }`}
      >
        NO
      </button>
      <button
        onClick={() => onChange("en")}
        className={`px-2.5 py-1.5 font-medium ${
          locale === "en"
            ? "bg-brand-600 text-white"
            : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
        }`}
      >
        EN
      </button>
    </div>
  );
}
