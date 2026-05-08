"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { uid, useAssets, useEmployees } from "@/lib/store";
import { assetStatusLabel, assetTypeLabel } from "@/lib/format";
import type { AssetStatus, AssetType } from "@/lib/types";

const BarcodeScanner = dynamic(() => import("@/components/BarcodeScanner"), { ssr: false });

export default function NyRessurs() {
  const router = useRouter();
  const [assets, setAssets] = useAssets();
  const [employees] = useEmployees();
  const [bruksScan, setBruksScan] = useState(false);

  const [strekkode, setStrekkode] = useState("");
  const [navn, setNavn] = useState("");
  const [type, setType] = useState<AssetType>("laptop");
  const [status, setStatus] = useState<AssetStatus>("lager");
  const [produsent, setProdusent] = useState("");
  const [modell, setModell] = useState("");
  const [serienummer, setSerienummer] = useState("");
  const [mac, setMac] = useState("");
  const [ip, setIp] = useState("");
  const [lokasjon, setLokasjon] = useState("");
  const [innkjopt, setInnkjopt] = useState("");
  const [garantiTil, setGarantiTil] = useState("");
  const [tildeltAnsattId, setTildeltAnsattId] = useState("");
  const [notater, setNotater] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!strekkode.trim() || !navn.trim()) return;
    if (assets.some((a) => a.strekkode === strekkode.trim())) {
      alert("Strekkoden finnes allerede.");
      return;
    }
    const now = new Date().toISOString();
    const ny = {
      id: uid("a"),
      strekkode: strekkode.trim(),
      navn: navn.trim(),
      type,
      status,
      produsent: produsent || undefined,
      modell: modell || undefined,
      serienummer: serienummer || undefined,
      mac: mac || undefined,
      ip: ip || undefined,
      lokasjon: lokasjon || undefined,
      innkjopt: innkjopt || undefined,
      garantiTil: garantiTil || undefined,
      tildeltAnsattId: tildeltAnsattId || undefined,
      notater: notater || undefined,
      opprettet: now,
      oppdatert: now,
    };
    setAssets([ny, ...assets]);
    router.push(`/inventar/${ny.id}`);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-2xl font-semibold">Ny inventar-ressurs</h1>

      <div className="card">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Strekkode</h2>
          <button className="btn-secondary" type="button" onClick={() => setBruksScan((v) => !v)}>
            {bruksScan ? "Skjul kamera" : "📷 Skann kode"}
          </button>
        </div>
        {bruksScan && (
          <div className="mt-3">
            <BarcodeScanner
              onResult={(t) => {
                setStrekkode(t);
                setBruksScan(false);
              }}
            />
          </div>
        )}
        <input
          className="input mt-3 font-mono"
          value={strekkode}
          onChange={(e) => setStrekkode(e.target.value)}
          placeholder="Skann eller skriv inn strekkode (f.eks. OB-LT-000123)"
          required
        />
      </div>

      <form onSubmit={submit} className="card space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label">Navn *</label>
            <input className="input" value={navn} onChange={(e) => setNavn(e.target.value)} required />
          </div>
          <div>
            <label className="label">Type</label>
            <select className="input" value={type} onChange={(e) => setType(e.target.value as AssetType)}>
              {Object.entries(assetTypeLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Status</label>
            <select className="input" value={status} onChange={(e) => setStatus(e.target.value as AssetStatus)}>
              {Object.entries(assetStatusLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Produsent</label>
            <input className="input" value={produsent} onChange={(e) => setProdusent(e.target.value)} />
          </div>
          <div>
            <label className="label">Modell</label>
            <input className="input" value={modell} onChange={(e) => setModell(e.target.value)} />
          </div>
          <div>
            <label className="label">Serienummer</label>
            <input className="input" value={serienummer} onChange={(e) => setSerienummer(e.target.value)} />
          </div>
          <div>
            <label className="label">MAC-adresse</label>
            <input className="input font-mono" value={mac} onChange={(e) => setMac(e.target.value)} placeholder="AA:BB:CC:DD:EE:FF" />
          </div>
          <div>
            <label className="label">IP-adresse</label>
            <input className="input font-mono" value={ip} onChange={(e) => setIp(e.target.value)} placeholder="10.20.x.x" />
          </div>
          <div>
            <label className="label">Lokasjon</label>
            <input className="input" value={lokasjon} onChange={(e) => setLokasjon(e.target.value)} />
          </div>
          <div>
            <label className="label">Innkjøpt</label>
            <input type="date" className="input" value={innkjopt} onChange={(e) => setInnkjopt(e.target.value)} />
          </div>
          <div>
            <label className="label">Garanti til</label>
            <input type="date" className="input" value={garantiTil} onChange={(e) => setGarantiTil(e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Tildelt ansatt</label>
            <select className="input" value={tildeltAnsattId} onChange={(e) => setTildeltAnsattId(e.target.value)}>
              <option value="">— Ingen —</option>
              {employees.map((e) => (
                <option key={e.id} value={e.id}>{e.navn} · {e.enhet ?? ""}</option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="label">Notater</label>
            <textarea className="input min-h-[90px]" value={notater} onChange={(e) => setNotater(e.target.value)} />
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={() => history.back()}>Avbryt</button>
          <button className="btn-primary">Lagre ressurs</button>
        </div>
      </form>
    </div>
  );
}
