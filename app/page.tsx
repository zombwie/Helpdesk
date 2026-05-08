"use client";

import Link from "next/link";
import SeedBoot from "@/components/SeedBoot";
import { useTickets, useAssets, useEmployees } from "@/lib/store";
import {
  fmtRelative,
  priorityBadge,
  priorityLabel,
  statusBadge,
  statusLabel,
} from "@/lib/format";

export default function DashboardPage() {
  const [tickets] = useTickets();
  const [assets] = useAssets();
  const [employees] = useEmployees();

  const open = tickets.filter((t) => t.status !== "lost" && t.status !== "lukket");
  const critical = open.filter((t) => t.prioritet === "kritisk");
  const inUse = assets.filter((a) => a.status === "i-bruk").length;
  const stock = assets.filter((a) => a.status === "lager").length;
  const service = assets.filter((a) => a.status === "service").length;

  const recent = [...tickets]
    .sort((a, b) => +new Date(b.oppdatert) - +new Date(a.oppdatert))
    .slice(0, 6);

  return (
    <div className="space-y-6">
      <SeedBoot />
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">God dag 👋</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Oversikt over saker, inventar og driftsstatus i Oslobygg KF.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/skanner" className="btn-secondary">📷 Skann</Link>
          <Link href="/saker/ny" className="btn-primary">＋ Ny sak</Link>
        </div>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat title="Åpne saker" value={open.length} sub={`${critical.length} kritisk`} accent="amber" href="/saker" />
        <Stat title="Inventar i bruk" value={inUse} sub={`${stock} på lager · ${service} til service`} accent="blue" href="/inventar" />
        <Stat title="Ansatte" value={employees.length} sub="Registrert i systemet" accent="green" href="/ansatte" />
        <Stat title="Saker totalt" value={tickets.length} sub="Alle tider" accent="gray" href="/saker" />
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="card lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold">Siste aktivitet</h2>
            <Link href="/saker" className="text-sm text-oslo-700 hover:underline dark:text-oslo-300">
              Vis alle →
            </Link>
          </div>
          <ul className="divide-y divide-slate-200 dark:divide-slate-800">
            {recent.length === 0 && (
              <li className="py-3 text-sm text-slate-500">Ingen saker enda.</li>
            )}
            {recent.map((t) => (
              <li key={t.id} className="py-3">
                <Link href={`/saker/${t.id}`} className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-slate-500">#{t.nummer}</span>
                      <span className="truncate text-sm font-medium">{t.tittel}</span>
                    </div>
                    <div className="mt-1 text-xs text-slate-500">
                      {t.rapportertAv} · {fmtRelative(t.oppdatert)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={priorityBadge(t.prioritet)}>{priorityLabel[t.prioritet]}</span>
                    <span className={statusBadge(t.status)}>{statusLabel[t.status]}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="card">
          <h2 className="mb-3 text-base font-semibold">Hurtigvalg</h2>
          <div className="grid grid-cols-2 gap-2">
            <QuickLink href="/skanner" icon="📷" label="Skann strekkode" />
            <QuickLink href="/inventar/ny" icon="➕" label="Nytt inventar" />
            <QuickLink href="/nettverk" icon="🌐" label="Nettverkstest" />
            <QuickLink href="/vercel" icon="▲" label="Deploy-status" />
            <QuickLink href="/kunnskap" icon="📘" label="Kunnskapsbase" />
            <QuickLink href="/innstillinger" icon="⚙️" label="Innstillinger" />
          </div>

          <h3 className="mb-2 mt-5 text-sm font-semibold">SLA-fokus</h3>
          <ul className="space-y-2 text-sm">
            {open
              .filter((t) => t.sla)
              .sort((a, b) => +new Date(a.sla!) - +new Date(b.sla!))
              .slice(0, 4)
              .map((t) => {
                const left = +new Date(t.sla!) - Date.now();
                const minutes = Math.round(left / 60000);
                const tone =
                  left < 0 ? "text-red-600" : minutes < 120 ? "text-amber-600" : "text-emerald-600";
                return (
                  <li key={t.id} className="flex items-center justify-between gap-2">
                    <Link href={`/saker/${t.id}`} className="truncate hover:underline">
                      #{t.nummer} {t.tittel}
                    </Link>
                    <span className={`text-xs font-medium ${tone}`}>
                      {left < 0 ? "Frist passert" : `${minutes} min igjen`}
                    </span>
                  </li>
                );
              })}
            {open.filter((t) => t.sla).length === 0 && (
              <li className="text-xs text-slate-500">Ingen SLA-frister registrert.</li>
            )}
          </ul>
        </div>
      </section>
    </div>
  );
}

function Stat({
  title,
  value,
  sub,
  accent,
  href,
}: {
  title: string;
  value: number | string;
  sub?: string;
  accent: "blue" | "green" | "amber" | "gray";
  href?: string;
}) {
  const accentMap: Record<string, string> = {
    blue: "from-oslo-500/10 to-oslo-500/0 text-oslo-700 dark:text-oslo-300",
    green: "from-emerald-500/10 to-emerald-500/0 text-emerald-700 dark:text-emerald-300",
    amber: "from-amber-500/10 to-amber-500/0 text-amber-700 dark:text-amber-300",
    gray: "from-slate-500/10 to-slate-500/0 text-slate-700 dark:text-slate-300",
  };
  const inner = (
    <div className={`card relative overflow-hidden`}>
      <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${accentMap[accent]}`} />
      <div className="relative">
        <div className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">{title}</div>
        <div className="mt-1 text-3xl font-semibold">{value}</div>
        {sub && <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{sub}</div>}
      </div>
    </div>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
}

function QuickLink({ href, icon, label }: { href: string; icon: string; label: string }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800"
    >
      <span aria-hidden>{icon}</span>
      <span className="truncate">{label}</span>
    </Link>
  );
}
