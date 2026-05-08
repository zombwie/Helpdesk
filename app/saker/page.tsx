"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useTickets } from "@/lib/store";
import {
  categoryLabel,
  fmtRelative,
  priorityBadge,
  priorityLabel,
  statusBadge,
  statusLabel,
} from "@/lib/format";
import type { Priority, TicketCategory, TicketStatus } from "@/lib/types";

export default function SakerPage() {
  const [tickets] = useTickets();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<TicketStatus | "">("");
  const [prioritet, setPrioritet] = useState<Priority | "">("");
  const [kategori, setKategori] = useState<TicketCategory | "">("");

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return tickets
      .filter((t) =>
        s
          ? `${t.nummer} ${t.tittel} ${t.beskrivelse} ${t.rapportertAv} ${t.tildelt ?? ""} ${t.lokasjon ?? ""}`
              .toLowerCase()
              .includes(s)
          : true
      )
      .filter((t) => (status ? t.status === status : true))
      .filter((t) => (prioritet ? t.prioritet === prioritet : true))
      .filter((t) => (kategori ? t.kategori === kategori : true))
      .sort((a, b) => +new Date(b.oppdatert) - +new Date(a.oppdatert));
  }, [tickets, q, status, prioritet, kategori]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Saker</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Helpdesk-saker for IT-drift, nettverk og deploy.
          </p>
        </div>
        <Link href="/saker/ny" className="btn-primary">＋ Ny sak</Link>
      </div>

      <div className="card grid gap-3 md:grid-cols-5">
        <div className="md:col-span-2">
          <label className="label">Søk</label>
          <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tittel, ID, person…" />
        </div>
        <div>
          <label className="label">Status</label>
          <select className="input" value={status} onChange={(e) => setStatus(e.target.value as TicketStatus | "")}>
            <option value="">Alle</option>
            {Object.entries(statusLabel).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Prioritet</label>
          <select className="input" value={prioritet} onChange={(e) => setPrioritet(e.target.value as Priority | "")}>
            <option value="">Alle</option>
            {Object.entries(priorityLabel).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Kategori</label>
          <select className="input" value={kategori} onChange={(e) => setKategori(e.target.value as TicketCategory | "")}>
            <option value="">Alle</option>
            {Object.entries(categoryLabel).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="card overflow-x-auto p-0">
        <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-800">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-900/50 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3">Tittel</th>
              <th className="px-4 py-3">Kategori</th>
              <th className="px-4 py-3">Prioritet</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Rapportert av</th>
              <th className="px-4 py-3">Oppdatert</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">Ingen saker matcher filteret.</td>
              </tr>
            )}
            {filtered.map((t) => (
              <tr key={t.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/50">
                <td className="px-4 py-3 font-mono text-xs">#{t.nummer}</td>
                <td className="px-4 py-3">
                  <Link href={`/saker/${t.id}`} className="font-medium hover:underline">{t.tittel}</Link>
                  <div className="text-xs text-slate-500">{t.lokasjon ?? "—"}</div>
                </td>
                <td className="px-4 py-3">{categoryLabel[t.kategori]}</td>
                <td className="px-4 py-3"><span className={priorityBadge(t.prioritet)}>{priorityLabel[t.prioritet]}</span></td>
                <td className="px-4 py-3"><span className={statusBadge(t.status)}>{statusLabel[t.status]}</span></td>
                <td className="px-4 py-3">{t.rapportertAv}</td>
                <td className="px-4 py-3 text-xs text-slate-500">{fmtRelative(t.oppdatert)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
