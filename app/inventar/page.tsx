"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useAssets, useEmployees } from "@/lib/store";
import { assetStatusLabel, assetTypeLabel, fmtRelative } from "@/lib/format";
import type { AssetStatus, AssetType } from "@/lib/types";

export default function InventarPage() {
  const [assets] = useAssets();
  const [employees] = useEmployees();
  const [q, setQ] = useState("");
  const [type, setType] = useState<AssetType | "">("");
  const [status, setStatus] = useState<AssetStatus | "">("");

  const empById = useMemo(
    () => Object.fromEntries(employees.map((e) => [e.id, e])),
    [employees]
  );

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return assets
      .filter((a) =>
        s
          ? `${a.strekkode} ${a.navn} ${a.serienummer ?? ""} ${a.mac ?? ""} ${a.ip ?? ""} ${a.lokasjon ?? ""} ${a.modell ?? ""} ${a.produsent ?? ""}`
              .toLowerCase()
              .includes(s)
          : true
      )
      .filter((a) => (type ? a.type === type : true))
      .filter((a) => (status ? a.status === status : true))
      .sort((a, b) => +new Date(b.oppdatert) - +new Date(a.oppdatert));
  }, [assets, q, type, status]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Inventar</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Alle Oslobygg-ressurser med strekkode, status og tildeling.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/skanner" className="btn-secondary">📷 Skann</Link>
          <Link href="/inventar/ny" className="btn-primary">＋ Ny ressurs</Link>
        </div>
      </div>

      <div className="card grid gap-3 md:grid-cols-4">
        <div className="md:col-span-2">
          <label className="label">Søk</label>
          <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Strekkode, navn, S/N, MAC, IP…" />
        </div>
        <div>
          <label className="label">Type</label>
          <select className="input" value={type} onChange={(e) => setType(e.target.value as AssetType | "")}>
            <option value="">Alle</option>
            {Object.entries(assetTypeLabel).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Status</label>
          <select className="input" value={status} onChange={(e) => setStatus(e.target.value as AssetStatus | "")}>
            <option value="">Alle</option>
            {Object.entries(assetStatusLabel).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="card overflow-x-auto p-0">
        <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-800">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-900/50 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3">Strekkode</th>
              <th className="px-4 py-3">Navn</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Tildelt</th>
              <th className="px-4 py-3">Lokasjon</th>
              <th className="px-4 py-3">Oppdatert</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">Ingen ressurser matcher filteret.</td>
              </tr>
            )}
            {filtered.map((a) => (
              <tr key={a.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/50">
                <td className="px-4 py-3 font-mono text-xs">
                  <Link href={`/inventar/${a.id}`} className="hover:underline">{a.strekkode}</Link>
                </td>
                <td className="px-4 py-3">
                  <div className="font-medium">{a.navn}</div>
                  <div className="text-xs text-slate-500">
                    {[a.produsent, a.modell].filter(Boolean).join(" ") || "—"}
                  </div>
                </td>
                <td className="px-4 py-3">{assetTypeLabel[a.type]}</td>
                <td className="px-4 py-3">{assetStatusLabel[a.status]}</td>
                <td className="px-4 py-3">{a.tildeltAnsattId ? empById[a.tildeltAnsattId]?.navn ?? "—" : "—"}</td>
                <td className="px-4 py-3">{a.lokasjon ?? "—"}</td>
                <td className="px-4 py-3 text-xs text-slate-500">{fmtRelative(a.oppdatert)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
