"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { uid, useTickets } from "@/lib/store";
import { categoryLabel, priorityLabel } from "@/lib/format";
import type { Priority, TicketCategory } from "@/lib/types";

export default function NySakPage() {
  const [tickets, setTickets] = useTickets();
  const router = useRouter();
  const [tittel, setTittel] = useState("");
  const [beskrivelse, setBeskrivelse] = useState("");
  const [kategori, setKategori] = useState<TicketCategory>("nettverk");
  const [prioritet, setPrioritet] = useState<Priority>("normal");
  const [rapportertAv, setRapportertAv] = useState("");
  const [enhet, setEnhet] = useState("");
  const [lokasjon, setLokasjon] = useState("");
  const [tildelt, setTildelt] = useState("IT-drift");
  const [sla, setSla] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tittel.trim() || !rapportertAv.trim()) return;
    const nummer = (tickets.reduce((m, t) => Math.max(m, t.nummer), 1000) + 1);
    const now = new Date().toISOString();
    const t = {
      id: uid("t"),
      nummer,
      tittel: tittel.trim(),
      beskrivelse: beskrivelse.trim(),
      status: "ny" as const,
      prioritet,
      kategori,
      rapportertAv,
      tildelt,
      enhet: enhet || undefined,
      lokasjon: lokasjon || undefined,
      opprettet: now,
      oppdatert: now,
      kommentarer: [],
      sla: sla ? new Date(sla).toISOString() : undefined,
    };
    setTickets([t, ...tickets]);
    router.push(`/saker/${t.id}`);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-semibold">Ny sak</h1>
      <form onSubmit={submit} className="card space-y-4">
        <div>
          <label className="label">Tittel *</label>
          <input className="input" value={tittel} onChange={(e) => setTittel(e.target.value)} required />
        </div>
        <div>
          <label className="label">Beskrivelse</label>
          <textarea className="input min-h-[120px]" value={beskrivelse} onChange={(e) => setBeskrivelse(e.target.value)} />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="label">Kategori</label>
            <select className="input" value={kategori} onChange={(e) => setKategori(e.target.value as TicketCategory)}>
              {Object.entries(categoryLabel).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Prioritet</label>
            <select className="input" value={prioritet} onChange={(e) => setPrioritet(e.target.value as Priority)}>
              {Object.entries(priorityLabel).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Rapportert av *</label>
            <input className="input" value={rapportertAv} onChange={(e) => setRapportertAv(e.target.value)} required />
          </div>
          <div>
            <label className="label">Tildelt</label>
            <input className="input" value={tildelt} onChange={(e) => setTildelt(e.target.value)} />
          </div>
          <div>
            <label className="label">Enhet/avdeling</label>
            <input className="input" value={enhet} onChange={(e) => setEnhet(e.target.value)} placeholder="F.eks. Boligbygg, Digital" />
          </div>
          <div>
            <label className="label">Lokasjon</label>
            <input className="input" value={lokasjon} onChange={(e) => setLokasjon(e.target.value)} placeholder="Adresse, etasje, rom" />
          </div>
          <div className="sm:col-span-2">
            <label className="label">SLA-frist</label>
            <input type="datetime-local" className="input" value={sla} onChange={(e) => setSla(e.target.value)} />
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={() => history.back()}>Avbryt</button>
          <button className="btn-primary">Opprett sak</button>
        </div>
      </form>
    </div>
  );
}
