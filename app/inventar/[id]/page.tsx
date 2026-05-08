"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMemo } from "react";
import { useAssets, useEmployees, useTickets } from "@/lib/store";
import { assetStatusLabel, assetTypeLabel, fmtDate } from "@/lib/format";
import type { AssetStatus, AssetType } from "@/lib/types";

export default function RessursDetalj() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const [assets, setAssets] = useAssets();
  const [employees] = useEmployees();
  const [tickets] = useTickets();

  const asset = useMemo(() => assets.find((a) => a.id === id), [assets, id]);
  const knyttede = useMemo(
    () => (asset ? tickets.filter((t) => t.knyttetRessursId === asset.id) : []),
    [tickets, asset]
  );

  if (!asset) {
    return (
      <div className="card">
        <p>Ressursen finnes ikke. <Link href="/inventar" className="text-oslo-700 hover:underline">Tilbake til inventar</Link></p>
      </div>
    );
  }

  const update = (patch: Partial<typeof asset>) => {
    setAssets(assets.map((a) => (a.id === asset.id ? { ...a, ...patch, oppdatert: new Date().toISOString() } : a)));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Link href="/inventar" className="btn-ghost">← Inventar</Link>
        <h1 className="text-xl font-semibold">{asset.navn}</h1>
        <span className="badge-blue font-mono">{asset.strekkode}</span>
        <span className="badge-gray">{assetStatusLabel[asset.status]}</span>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card lg:col-span-2 space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Navn">
              <input className="input" value={asset.navn} onChange={(e) => update({ navn: e.target.value })} />
            </Field>
            <Field label="Strekkode">
              <input className="input font-mono" value={asset.strekkode} onChange={(e) => update({ strekkode: e.target.value })} />
            </Field>
            <Field label="Type">
              <select className="input" value={asset.type} onChange={(e) => update({ type: e.target.value as AssetType })}>
                {Object.entries(assetTypeLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </Field>
            <Field label="Status">
              <select className="input" value={asset.status} onChange={(e) => update({ status: e.target.value as AssetStatus })}>
                {Object.entries(assetStatusLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </Field>
            <Field label="Produsent">
              <input className="input" value={asset.produsent ?? ""} onChange={(e) => update({ produsent: e.target.value })} />
            </Field>
            <Field label="Modell">
              <input className="input" value={asset.modell ?? ""} onChange={(e) => update({ modell: e.target.value })} />
            </Field>
            <Field label="Serienummer">
              <input className="input" value={asset.serienummer ?? ""} onChange={(e) => update({ serienummer: e.target.value })} />
            </Field>
            <Field label="MAC">
              <input className="input font-mono" value={asset.mac ?? ""} onChange={(e) => update({ mac: e.target.value })} />
            </Field>
            <Field label="IP">
              <input className="input font-mono" value={asset.ip ?? ""} onChange={(e) => update({ ip: e.target.value })} />
            </Field>
            <Field label="Lokasjon">
              <input className="input" value={asset.lokasjon ?? ""} onChange={(e) => update({ lokasjon: e.target.value })} />
            </Field>
            <Field label="Innkjøpt">
              <input type="date" className="input" value={asset.innkjopt ?? ""} onChange={(e) => update({ innkjopt: e.target.value })} />
            </Field>
            <Field label="Garanti til">
              <input type="date" className="input" value={asset.garantiTil ?? ""} onChange={(e) => update({ garantiTil: e.target.value })} />
            </Field>
            <Field label="Tildelt ansatt">
              <select className="input" value={asset.tildeltAnsattId ?? ""} onChange={(e) => update({ tildeltAnsattId: e.target.value || undefined })}>
                <option value="">— Ingen —</option>
                {employees.map((emp) => <option key={emp.id} value={emp.id}>{emp.navn}</option>)}
              </select>
            </Field>
          </div>
          <Field label="Notater">
            <textarea className="input min-h-[90px]" value={asset.notater ?? ""} onChange={(e) => update({ notater: e.target.value })} />
          </Field>
        </div>

        <aside className="space-y-4">
          <div className="card">
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">Metadata</h2>
            <dl className="space-y-1 text-sm">
              <div className="flex justify-between"><dt className="text-slate-500">Opprettet</dt><dd>{fmtDate(asset.opprettet)}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Oppdatert</dt><dd>{fmtDate(asset.oppdatert)}</dd></div>
            </dl>
          </div>
          <div className="card">
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">Saker knyttet til ressurs</h2>
            <ul className="space-y-1 text-sm">
              {knyttede.length === 0 && <li className="text-slate-500">Ingen saker.</li>}
              {knyttede.map((t) => (
                <li key={t.id}>
                  <Link href={`/saker/${t.id}`} className="text-oslo-700 hover:underline">
                    #{t.nummer} {t.tittel}
                  </Link>
                </li>
              ))}
            </ul>
            <Link href={`/saker/ny`} className="mt-3 btn-secondary inline-flex">＋ Ny sak</Link>
          </div>
          <div className="card">
            <button
              className="btn-danger w-full"
              onClick={() => {
                if (!confirm("Slett ressursen permanent?")) return;
                setAssets(assets.filter((a) => a.id !== asset.id));
                router.push("/inventar");
              }}
            >
              Slett ressurs
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="label">{label}</div>
      {children}
    </div>
  );
}
