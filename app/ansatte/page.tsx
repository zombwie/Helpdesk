"use client";

import { useMemo, useState } from "react";
import { uid, useEmployees, useAssets } from "@/lib/store";

export default function AnsattePage() {
  const [employees, setEmployees] = useEmployees();
  const [assets] = useAssets();
  const [q, setQ] = useState("");
  const [navn, setNavn] = useState("");
  const [epost, setEpost] = useState("");
  const [enhet, setEnhet] = useState("");
  const [rolle, setRolle] = useState("");
  const [telefon, setTelefon] = useState("");

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return employees
      .filter((e) =>
        s
          ? `${e.navn} ${e.epost} ${e.enhet ?? ""} ${e.rolle ?? ""} ${e.ansattnummer ?? ""}`.toLowerCase().includes(s)
          : true
      )
      .sort((a, b) => a.navn.localeCompare(b.navn));
  }, [employees, q]);

  const leggTil = (e: React.FormEvent) => {
    e.preventDefault();
    if (!navn.trim() || !epost.trim()) return;
    setEmployees([
      { id: uid("e"), navn: navn.trim(), epost: epost.trim(), enhet: enhet || undefined, rolle: rolle || undefined, telefon: telefon || undefined },
      ...employees,
    ]);
    setNavn(""); setEpost(""); setEnhet(""); setRolle(""); setTelefon("");
  };

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-2xl font-semibold">Ansatte</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Register over Oslobygg-ansatte for tildeling av ressurser og saker.
        </p>
      </header>

      <div className="grid gap-4 lg:grid-cols-3">
        <form onSubmit={leggTil} className="card space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Ny ansatt</h2>
          <input className="input" placeholder="Navn *" value={navn} onChange={(e) => setNavn(e.target.value)} required />
          <input className="input" placeholder="E-post *" type="email" value={epost} onChange={(e) => setEpost(e.target.value)} required />
          <input className="input" placeholder="Telefon" value={telefon} onChange={(e) => setTelefon(e.target.value)} />
          <input className="input" placeholder="Enhet" value={enhet} onChange={(e) => setEnhet(e.target.value)} />
          <input className="input" placeholder="Rolle" value={rolle} onChange={(e) => setRolle(e.target.value)} />
          <button className="btn-primary w-full">Lagre</button>
        </form>

        <div className="card lg:col-span-2 p-0">
          <div className="p-4 pb-2">
            <input className="input" placeholder="Søk ansatte" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-800">
              <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-900/50 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">Navn</th>
                  <th className="px-4 py-3">E-post</th>
                  <th className="px-4 py-3">Enhet</th>
                  <th className="px-4 py-3">Rolle</th>
                  <th className="px-4 py-3">Ressurser</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {filtered.length === 0 && (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-500">Ingen ansatte.</td></tr>
                )}
                {filtered.map((emp) => {
                  const antall = assets.filter((a) => a.tildeltAnsattId === emp.id).length;
                  return (
                    <tr key={emp.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/50">
                      <td className="px-4 py-3">
                        <input className="input" value={emp.navn} onChange={(e) => setEmployees(employees.map((x) => x.id === emp.id ? { ...x, navn: e.target.value } : x))} />
                      </td>
                      <td className="px-4 py-3">
                        <input className="input" value={emp.epost} onChange={(e) => setEmployees(employees.map((x) => x.id === emp.id ? { ...x, epost: e.target.value } : x))} />
                      </td>
                      <td className="px-4 py-3">
                        <input className="input" value={emp.enhet ?? ""} onChange={(e) => setEmployees(employees.map((x) => x.id === emp.id ? { ...x, enhet: e.target.value } : x))} />
                      </td>
                      <td className="px-4 py-3">
                        <input className="input" value={emp.rolle ?? ""} onChange={(e) => setEmployees(employees.map((x) => x.id === emp.id ? { ...x, rolle: e.target.value } : x))} />
                      </td>
                      <td className="px-4 py-3 text-center">{antall}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          className="btn-ghost text-xs text-red-700"
                          onClick={() => {
                            if (!confirm(`Slette ${emp.navn}?`)) return;
                            setEmployees(employees.filter((x) => x.id !== emp.id));
                          }}
                        >
                          Slett
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
