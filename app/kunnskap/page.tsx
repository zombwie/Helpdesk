"use client";

import { useMemo, useState } from "react";
import { uid, useKb } from "@/lib/store";
import { fmtRelative } from "@/lib/format";

export default function KunnskapsbasePage() {
  const [kb, setKb] = useKb();
  const [q, setQ] = useState("");
  const [valgt, setValgt] = useState<string | null>(null);
  const [redigerer, setRedigerer] = useState(false);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return [...kb]
      .filter((a) =>
        s
          ? `${a.tittel} ${a.kategori} ${a.tags.join(" ")} ${a.innhold}`.toLowerCase().includes(s)
          : true
      )
      .sort((a, b) => +new Date(b.oppdatert) - +new Date(a.oppdatert));
  }, [kb, q]);

  const aktiv = filtered.find((a) => a.id === valgt) ?? filtered[0];

  const ny = () => {
    const now = new Date().toISOString();
    const a = {
      id: uid("k"),
      tittel: "Ny artikkel",
      kategori: "Generelt",
      tags: [],
      innhold: "",
      oppdatert: now,
    };
    setKb([a, ...kb]);
    setValgt(a.id);
    setRedigerer(true);
  };

  const oppdater = (patch: Partial<typeof aktiv>) => {
    if (!aktiv) return;
    setKb(kb.map((a) => (a.id === aktiv.id ? { ...a, ...patch, oppdatert: new Date().toISOString() } : a)));
  };

  const slett = () => {
    if (!aktiv) return;
    if (!confirm("Slette artikkelen?")) return;
    setKb(kb.filter((a) => a.id !== aktiv.id));
    setValgt(null);
    setRedigerer(false);
  };

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Kunnskapsbase</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Rutiner, fremgangsmåter og SOP-er for Oslobygg IT-drift.
          </p>
        </div>
        <button className="btn-primary" onClick={ny}>＋ Ny artikkel</button>
      </header>

      <div className="grid gap-4 lg:grid-cols-[20rem_1fr]">
        <div className="card space-y-2">
          <input className="input" placeholder="Søk…" value={q} onChange={(e) => setQ(e.target.value)} />
          <ul className="max-h-[60vh] divide-y divide-slate-200 overflow-y-auto dark:divide-slate-800">
            {filtered.length === 0 && <li className="py-3 text-sm text-slate-500">Ingen artikler.</li>}
            {filtered.map((a) => (
              <li key={a.id}>
                <button
                  onClick={() => { setValgt(a.id); setRedigerer(false); }}
                  className={`w-full px-2 py-2 text-left text-sm rounded-md ${
                    aktiv?.id === a.id ? "bg-oslo-50 dark:bg-oslo-900/30" : "hover:bg-slate-50 dark:hover:bg-slate-800"
                  }`}
                >
                  <div className="font-medium">{a.tittel}</div>
                  <div className="text-xs text-slate-500">{a.kategori} · {fmtRelative(a.oppdatert)}</div>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="card">
          {!aktiv ? (
            <p className="text-sm text-slate-500">Velg eller opprett en artikkel.</p>
          ) : redigerer ? (
            <div className="space-y-3">
              <input className="input text-lg font-semibold" value={aktiv.tittel} onChange={(e) => oppdater({ tittel: e.target.value })} />
              <div className="grid gap-2 sm:grid-cols-2">
                <input className="input" value={aktiv.kategori} onChange={(e) => oppdater({ kategori: e.target.value })} placeholder="Kategori" />
                <input className="input" value={aktiv.tags.join(", ")} onChange={(e) => oppdater({ tags: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })} placeholder="Tags, kommaseparert" />
              </div>
              <textarea className="input min-h-[400px] font-mono text-sm" value={aktiv.innhold} onChange={(e) => oppdater({ innhold: e.target.value })} />
              <div className="flex justify-end gap-2">
                <button className="btn-danger" onClick={slett}>Slett</button>
                <button className="btn-primary" onClick={() => setRedigerer(false)}>Ferdig</button>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-xl font-semibold">{aktiv.tittel}</h2>
                  <div className="text-xs text-slate-500">{aktiv.kategori} · oppdatert {fmtRelative(aktiv.oppdatert)}</div>
                </div>
                <div className="flex gap-2">
                  <button className="btn-secondary" onClick={() => setRedigerer(true)}>Rediger</button>
                </div>
              </div>
              {aktiv.tags.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {aktiv.tags.map((t) => (
                    <span key={t} className="badge-blue">#{t}</span>
                  ))}
                </div>
              )}
              <pre className="mt-4 whitespace-pre-wrap font-sans text-sm leading-6">{aktiv.innhold}</pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
