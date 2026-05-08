"use client";

import { useEffect, useState } from "react";

type SjekkResultat = {
  ok: boolean;
  url?: string;
  status?: number;
  ms?: number;
  server?: string | null;
  tid?: string;
  error?: string;
};

type DnsResultat = {
  ok: boolean;
  host?: string;
  type?: string;
  data?: any;
  error?: string;
};

const STANDARD_VERTER = [
  "oslobygg.no",
  "kf.oslobygg.no",
  "innsynsportal.oslobygg.no",
  "vercel.com",
  "1.1.1.1",
  "8.8.8.8",
];

export default function NettverkPage() {
  const [host, setHost] = useState("oslobygg.no");
  const [protocol, setProtocol] = useState<"https" | "http">("https");
  const [port, setPort] = useState<number | "">("");
  const [resultater, setResultater] = useState<SjekkResultat[]>([]);
  const [dns, setDns] = useState<DnsResultat | null>(null);
  const [dnsType, setDnsType] = useState("A");
  const [meg, setMeg] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const [busyDns, setBusyDns] = useState(false);

  useEffect(() => {
    fetch("/api/nettverk/ip").then((r) => r.json()).then(setMeg).catch(() => {});
  }, []);

  const sjekk = async (h?: string) => {
    const target = (h ?? host).trim();
    if (!target) return;
    setBusy(true);
    try {
      const r = await fetch("/api/nettverk/sjekk", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ host: target, protocol, port: port || undefined }),
      });
      const data: SjekkResultat = await r.json();
      setResultater((s) => [data, ...s].slice(0, 12));
    } catch (e) {
      setResultater((s) => [{ ok: false, error: (e as Error).message }, ...s].slice(0, 12));
    } finally {
      setBusy(false);
    }
  };

  const slaaOpp = async () => {
    const target = host.trim();
    if (!target) return;
    setBusyDns(true);
    try {
      const r = await fetch("/api/nettverk/dns", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ host: target, type: dnsType }),
      });
      setDns(await r.json());
    } catch (e) {
      setDns({ ok: false, error: (e as Error).message });
    } finally {
      setBusyDns(false);
    }
  };

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-2xl font-semibold">Nettverk</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Rask diagnostikk for IT-drift: tilgjengelighet, DNS-oppslag og hva nettleseren ser om klienten.
        </p>
      </header>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card lg:col-span-2 space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Tilgjengelighet (HEAD)</h2>
          <div className="grid gap-2 sm:grid-cols-[1fr_auto_auto_auto]">
            <input className="input" value={host} onChange={(e) => setHost(e.target.value)} placeholder="vert eller IP" />
            <select className="input" value={protocol} onChange={(e) => setProtocol(e.target.value as "https" | "http")}>
              <option value="https">https</option>
              <option value="http">http</option>
            </select>
            <input className="input w-24" value={port} onChange={(e) => setPort(e.target.value ? Number(e.target.value) : "")} placeholder="port" />
            <button className="btn-primary" onClick={() => sjekk()} disabled={busy}>
              {busy ? "Sjekker…" : "Sjekk"}
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {STANDARD_VERTER.map((v) => (
              <button key={v} className="btn-ghost text-xs" onClick={() => { setHost(v); sjekk(v); }}>
                {v}
              </button>
            ))}
          </div>
          <ul className="divide-y divide-slate-200 dark:divide-slate-800">
            {resultater.length === 0 && <li className="py-3 text-sm text-slate-500">Ingen sjekker enda.</li>}
            {resultater.map((r, i) => (
              <li key={i} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                <div className="min-w-0">
                  <div className="font-mono text-xs text-slate-500">{r.url}</div>
                  <div className="text-xs text-slate-500">{r.tid && new Date(r.tid).toLocaleTimeString("nb-NO")}</div>
                </div>
                <div className="flex items-center gap-2">
                  {r.ok ? (
                    <span className="badge-green">{r.status} OK</span>
                  ) : (
                    <span className="badge-red">{r.error}</span>
                  )}
                  {typeof r.ms === "number" && <span className="badge-gray">{r.ms} ms</span>}
                  {r.server && <span className="badge-blue">{r.server}</span>}
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="card space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">DNS-oppslag</h2>
          <div className="grid gap-2 sm:grid-cols-[1fr_auto_auto]">
            <input className="input" value={host} onChange={(e) => setHost(e.target.value)} placeholder="domene" />
            <select className="input" value={dnsType} onChange={(e) => setDnsType(e.target.value)}>
              {["A", "AAAA", "CNAME", "MX", "TXT", "NS", "SRV"].map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            <button className="btn-primary" onClick={slaaOpp} disabled={busyDns}>{busyDns ? "Slår opp…" : "Slå opp"}</button>
          </div>
          {dns && (
            <pre className="max-h-80 overflow-auto rounded-lg bg-slate-900 p-3 text-xs text-emerald-300">
{JSON.stringify(dns.data ?? dns.error, null, 2)}
            </pre>
          )}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Klient-info</h2>
          {!meg ? (
            <p className="mt-2 text-sm text-slate-500">Henter…</p>
          ) : (
            <dl className="mt-2 grid grid-cols-3 gap-y-1 text-sm">
              <dt className="col-span-1 text-slate-500">IP</dt><dd className="col-span-2 font-mono">{meg.ip}</dd>
              <dt className="col-span-1 text-slate-500">Region</dt><dd className="col-span-2">{meg.region ?? "—"} {meg.by ? `· ${meg.by}` : ""}</dd>
              <dt className="col-span-1 text-slate-500">Språk</dt><dd className="col-span-2">{meg.sprak ?? "—"}</dd>
              <dt className="col-span-1 text-slate-500">Browser</dt><dd className="col-span-2 break-all text-xs">{meg.ua ?? "—"}</dd>
            </dl>
          )}
        </div>
        <div className="card">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Hurtigtester</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Vanlige Oslobygg-tjenester:</p>
          <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
            {[
              "oslobygg.no",
              "vercel.com",
              "login.microsoftonline.com",
              "graph.microsoft.com",
              "intune.microsoft.com",
              "github.com",
            ].map((v) => (
              <button key={v} className="btn-secondary justify-between" onClick={() => sjekk(v)}>
                <span className="truncate">{v}</span>
                <span aria-hidden>→</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
