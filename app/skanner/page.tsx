"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useState } from "react";
import { uid, useAssets } from "@/lib/store";
import { assetStatusLabel, assetTypeLabel } from "@/lib/format";
import type { AssetType } from "@/lib/types";

const BarcodeScanner = dynamic(() => import("@/components/BarcodeScanner"), { ssr: false });

export default function SkannerPage() {
  const [assets, setAssets] = useAssets();
  const [code, setCode] = useState<string>("");
  const [active, setActive] = useState(true);
  const [historikk, setHistorikk] = useState<{ kode: string; tid: string; navn?: string }[]>([]);
  const [manuell, setManuell] = useState("");

  const found = code ? assets.find((a) => a.strekkode === code) : undefined;

  const handle = useCallback(
    (text: string) => {
      setCode(text);
      const match = assets.find((a) => a.strekkode === text);
      setHistorikk((h) => [{ kode: text, tid: new Date().toISOString(), navn: match?.navn }, ...h].slice(0, 20));
      // pause to avoid re-fire
      setActive(false);
      setTimeout(() => setActive(true), 1200);
    },
    [assets]
  );

  const opprett = () => {
    if (!code) return;
    const now = new Date().toISOString();
    const nytt = {
      id: uid("a"),
      strekkode: code,
      navn: "Ny ressurs",
      type: "annet" as AssetType,
      status: "lager" as const,
      opprettet: now,
      oppdatert: now,
    };
    setAssets([nytt, ...assets]);
    window.location.href = `/inventar/${nytt.id}`;
  };

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-2xl font-semibold">Strekkode-skanner</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Skann ressurser i felt med kamera, USB-skanner eller manuell inntasting.
          Fungerer på telefon og PC.
        </p>
      </header>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card">
          <BarcodeScanner active={active} onResult={handle} />
          <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto]">
            <input
              className="input"
              placeholder="Eller tast inn / lim inn fra USB-skanner"
              value={manuell}
              onChange={(e) => setManuell(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && manuell.trim()) {
                  handle(manuell.trim());
                  setManuell("");
                }
              }}
            />
            <button
              className="btn-secondary"
              onClick={() => {
                if (manuell.trim()) {
                  handle(manuell.trim());
                  setManuell("");
                }
              }}
            >
              Bruk kode
            </button>
          </div>
        </div>

        <div className="card">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Resultat</h2>
          {!code && <p className="mt-2 text-sm text-slate-500">Skann eller tast inn en strekkode.</p>}
          {code && (
            <div className="mt-3 space-y-3">
              <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                <div className="text-xs uppercase tracking-wide text-slate-500">Lest kode</div>
                <div className="mt-1 break-all font-mono text-base">{code}</div>
              </div>
              {found ? (
                <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-3 dark:border-emerald-900 dark:bg-emerald-950/40">
                  <div className="text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
                    Treff i inventar
                  </div>
                  <div className="mt-1 text-base font-medium">{found.navn}</div>
                  <div className="text-xs text-slate-600 dark:text-slate-400">
                    {assetTypeLabel[found.type]} · {assetStatusLabel[found.status]}
                    {found.lokasjon ? ` · ${found.lokasjon}` : ""}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link href={`/inventar/${found.id}`} className="btn-primary">Åpne ressurs</Link>
                    <Link href={`/saker/ny?ressurs=${found.id}`} className="btn-secondary">Opprett sak</Link>
                  </div>
                </div>
              ) : (
                <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 dark:border-amber-900 dark:bg-amber-950/40">
                  <div className="text-xs font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-300">
                    Ikke funnet
                  </div>
                  <div className="mt-1 text-sm">
                    Koden finnes ikke i inventar. Vil du registrere den?
                  </div>
                  <div className="mt-3">
                    <button className="btn-primary" onClick={opprett}>＋ Opprett ny ressurs</button>
                  </div>
                </div>
              )}
            </div>
          )}

          <h3 className="mt-5 text-sm font-semibold uppercase tracking-wide text-slate-500">Historikk</h3>
          <ul className="mt-2 max-h-48 space-y-1 overflow-y-auto text-sm">
            {historikk.length === 0 && <li className="text-slate-500">Ingen skanninger enda.</li>}
            {historikk.map((h, i) => (
              <li key={i} className="flex items-center justify-between gap-2 rounded border border-slate-200 px-2 py-1 dark:border-slate-800">
                <span className="font-mono text-xs">{h.kode}</span>
                <span className="text-xs text-slate-500">{h.navn ?? "ukjent"}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
