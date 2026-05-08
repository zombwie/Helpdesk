"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSettings } from "@/lib/store";
import { fmtRelative } from "@/lib/format";

type Deployment = {
  uid: string;
  url: string;
  name: string;
  state: string;
  readyState?: string;
  createdAt: number;
  target?: string | null;
  meta?: Record<string, string>;
  inspectorUrl?: string;
};

type Project = {
  id: string;
  name: string;
  framework?: string;
  updatedAt: number;
};

export default function VercelPage() {
  const [settings] = useSettings();
  const [token, setToken] = useState("");
  const [team, setTeam] = useState("");
  const [projects, setProjects] = useState<Project[]>([]);
  const [deployments, setDeployments] = useState<Deployment[]>([]);
  const [user, setUser] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const [feil, setFeil] = useState<string | null>(null);
  const [valgtProsjekt, setValgtProsjekt] = useState<string>("");

  useEffect(() => {
    setToken(settings.vercelToken ?? "");
    setTeam(settings.vercelTeamId ?? "");
  }, [settings.vercelToken, settings.vercelTeamId]);

  const last = async () => {
    if (!token) {
      setFeil("Legg inn Vercel-token i Innstillinger først.");
      return;
    }
    setBusy(true);
    setFeil(null);
    try {
      const [u, p, d] = await Promise.all([
        fetch("/api/vercel", { method: "POST", body: JSON.stringify({ token, teamId: team || undefined, resource: "user" }) }).then((r) => r.json()),
        fetch("/api/vercel", { method: "POST", body: JSON.stringify({ token, teamId: team || undefined, resource: "projects", limit: 50 }) }).then((r) => r.json()),
        fetch("/api/vercel", { method: "POST", body: JSON.stringify({ token, teamId: team || undefined, resource: "deployments", limit: 30, projectId: valgtProsjekt || undefined }) }).then((r) => r.json()),
      ]);
      if (!u.ok) throw new Error(u.error);
      if (!p.ok) throw new Error(p.error);
      if (!d.ok) throw new Error(d.error);
      setUser(u.user);
      setProjects(p.projects);
      setDeployments(d.deployments);
    } catch (e) {
      setFeil(e instanceof Error ? e.message : "Ukjent feil");
    } finally {
      setBusy(false);
    }
  };

  const stateBadge = (s: string) => {
    switch (s) {
      case "READY": return "badge-green";
      case "ERROR":
      case "CANCELED": return "badge-red";
      case "BUILDING":
      case "QUEUED":
      case "INITIALIZING": return "badge-amber";
      default: return "badge-gray";
    }
  };

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Vercel-deploy</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Status for produksjons- og preview-deploys i Oslobygg-prosjekter.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/innstillinger#vercel" className="btn-secondary">⚙️ Innstillinger</Link>
          <button className="btn-primary" onClick={last} disabled={busy}>
            {busy ? "Henter…" : "Oppdater"}
          </button>
        </div>
      </header>

      {!settings.vercelToken && (
        <div className="card border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
          For å koble til Vercel, legg inn et personlig token under{" "}
          <Link href="/innstillinger#vercel" className="font-semibold underline">Innstillinger</Link>{" "}
          (Account → Tokens i Vercel). Tokenet lagres lokalt i nettleseren din.
        </div>
      )}

      {feil && (
        <div className="card border-red-300 bg-red-50 text-red-900 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
          {feil}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Konto</h2>
          {user ? (
            <dl className="mt-2 space-y-1 text-sm">
              <div className="flex justify-between"><dt className="text-slate-500">Bruker</dt><dd>{user.username ?? user.name}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">E-post</dt><dd className="truncate">{user.email}</dd></div>
              {team && <div className="flex justify-between"><dt className="text-slate-500">Team</dt><dd className="font-mono text-xs">{team}</dd></div>}
            </dl>
          ) : (
            <p className="mt-2 text-sm text-slate-500">Trykk «Oppdater» for å hente data.</p>
          )}
        </div>

        <div className="card lg:col-span-2">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Prosjekter ({projects.length})</h2>
            <select
              className="input max-w-xs"
              value={valgtProsjekt}
              onChange={(e) => setValgtProsjekt(e.target.value)}
            >
              <option value="">Alle prosjekter</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {projects.slice(0, 12).map((p) => (
              <li key={p.id} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-800">
                <div className="min-w-0">
                  <div className="truncate font-medium">{p.name}</div>
                  <div className="text-xs text-slate-500">{p.framework ?? "—"} · oppdatert {fmtRelative(new Date(p.updatedAt).toISOString())}</div>
                </div>
                <button className="btn-ghost text-xs" onClick={() => { setValgtProsjekt(p.id); last(); }}>
                  Filtrer
                </button>
              </li>
            ))}
            {projects.length === 0 && <li className="text-sm text-slate-500">Ingen data.</li>}
          </ul>
        </div>
      </div>

      <div className="card overflow-x-auto p-0">
        <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-800">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-900/50 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3">Prosjekt</th>
              <th className="px-4 py-3">URL</th>
              <th className="px-4 py-3">Mål</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Når</th>
              <th className="px-4 py-3">Branch / commit</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {deployments.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                Ingen deploys å vise. Trykk «Oppdater».
              </td></tr>
            )}
            {deployments.map((d) => (
              <tr key={d.uid} className="hover:bg-slate-50 dark:hover:bg-slate-900/50">
                <td className="px-4 py-3 font-medium">{d.name}</td>
                <td className="px-4 py-3">
                  <a className="text-oslo-700 hover:underline" href={`https://${d.url}`} target="_blank" rel="noreferrer">
                    {d.url}
                  </a>
                </td>
                <td className="px-4 py-3">{d.target ?? "preview"}</td>
                <td className="px-4 py-3"><span className={stateBadge(d.readyState ?? d.state)}>{d.readyState ?? d.state}</span></td>
                <td className="px-4 py-3 text-xs text-slate-500">{fmtRelative(new Date(d.createdAt).toISOString())}</td>
                <td className="px-4 py-3 text-xs">
                  <div>{d.meta?.githubCommitRef ?? d.meta?.gitlabCommitRef ?? "—"}</div>
                  <div className="font-mono text-slate-500">{(d.meta?.githubCommitSha ?? d.meta?.gitlabCommitSha ?? "").slice(0, 7)}</div>
                </td>
                <td className="px-4 py-3 text-right">
                  {d.inspectorUrl && (
                    <a className="btn-ghost text-xs" href={d.inspectorUrl} target="_blank" rel="noreferrer">Inspeksjon ↗</a>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
