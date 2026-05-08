"use client";

import { useState } from "react";
import { clearAll, exportAll, importAll, useSettings } from "@/lib/store";

export default function InnstillingerPage() {
  const [settings, setSettings] = useSettings();
  const [vercelToken, setVercelToken] = useState(settings.vercelToken ?? "");
  const [vercelTeamId, setVercelTeamId] = useState(settings.vercelTeamId ?? "");
  const [organisasjon, setOrganisasjon] = useState(settings.organisasjon ?? "Oslobygg KF");
  const [varsleEpost, setVarsleEpost] = useState(settings.varsleEpost ?? "");
  const [importJson, setImportJson] = useState("");
  const [melding, setMelding] = useState<string | null>(null);

  const lagre = () => {
    setSettings({ ...settings, vercelToken, vercelTeamId, organisasjon, varsleEpost });
    setMelding("Innstillinger lagret.");
    setTimeout(() => setMelding(null), 1500);
  };

  const lastNed = () => {
    const blob = new Blob([exportAll()], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `oslobygg-helpdesk-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  };

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-2xl font-semibold">Innstillinger</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Konfigurer integrasjoner og data for Oslobygg-helpdesken.
        </p>
      </header>

      {melding && <div className="card border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">{melding}</div>}

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Organisasjon</h2>
          <div>
            <label className="label">Navn</label>
            <input className="input" value={organisasjon} onChange={(e) => setOrganisasjon(e.target.value)} />
          </div>
          <div>
            <label className="label">Varslings-epost</label>
            <input type="email" className="input" value={varsleEpost} onChange={(e) => setVarsleEpost(e.target.value)} placeholder="it-drift@oslobygg.no" />
          </div>
          <button className="btn-primary" onClick={lagre}>Lagre</button>
        </div>

        <div id="vercel" className="card space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Vercel-integrasjon</h2>
          <div>
            <label className="label">Personlig token</label>
            <input type="password" className="input font-mono" value={vercelToken} onChange={(e) => setVercelToken(e.target.value)} placeholder="vrcl_…" />
            <p className="mt-1 text-xs text-slate-500">
              Genereres i Vercel under Account → Tokens. Lagres lokalt i nettleseren din.
            </p>
          </div>
          <div>
            <label className="label">Team-ID (valgfritt)</label>
            <input className="input font-mono" value={vercelTeamId} onChange={(e) => setVercelTeamId(e.target.value)} placeholder="team_…" />
          </div>
          <button className="btn-primary" onClick={lagre}>Lagre</button>
        </div>

        <div className="card space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Eksport</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">Last ned alle saker, inventar, ansatte og kunnskapsartikler som JSON.</p>
          <button className="btn-secondary" onClick={lastNed}>Last ned eksport</button>
        </div>

        <div className="card space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Import</h2>
          <textarea className="input min-h-[120px] font-mono text-xs" value={importJson} onChange={(e) => setImportJson(e.target.value)} placeholder='{"tickets": [...], "assets": [...]}' />
          <button
            className="btn-secondary"
            onClick={() => {
              try {
                importAll(importJson);
                setMelding("Importert.");
                setImportJson("");
              } catch (e) {
                alert("Ugyldig JSON: " + (e as Error).message);
              }
            }}
          >
            Importer
          </button>
        </div>
      </div>

      <div className="card border-red-300 bg-red-50/40 dark:border-red-900 dark:bg-red-950/20">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-red-700 dark:text-red-300">Faresone</h2>
        <p className="mt-1 text-sm text-red-800/80 dark:text-red-300/80">
          Tøm all lokal data (saker, inventar, ansatte, KB, innstillinger).
        </p>
        <button
          className="btn-danger mt-3"
          onClick={() => {
            if (!confirm("Slett ALL lokal data? Dette kan ikke angres.")) return;
            clearAll();
            location.reload();
          }}
        >
          Tøm all data
        </button>
      </div>
    </div>
  );
}
