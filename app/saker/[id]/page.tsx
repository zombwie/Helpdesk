"use client";

import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import Link from "next/link";
import { uid, useTickets, useAssets } from "@/lib/store";
import {
  categoryLabel,
  fmtDate,
  fmtRelative,
  priorityBadge,
  priorityLabel,
  statusBadge,
  statusLabel,
} from "@/lib/format";
import type { Priority, TicketStatus } from "@/lib/types";

export default function SakDetalj() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const [tickets, setTickets] = useTickets();
  const [assets] = useAssets();
  const ticket = useMemo(() => tickets.find((t) => t.id === id), [tickets, id]);

  const [kommentar, setKommentar] = useState("");
  const [forfatter, setForfatter] = useState("IT-drift");

  if (!ticket) {
    return (
      <div className="card">
        <p>Saken finnes ikke. <Link href="/saker" className="text-oslo-700 hover:underline">Tilbake til saker</Link></p>
      </div>
    );
  }

  const update = (patch: Partial<typeof ticket>) => {
    setTickets(tickets.map((t) => (t.id === ticket.id ? { ...t, ...patch, oppdatert: new Date().toISOString() } : t)));
  };

  const addKommentar = () => {
    if (!kommentar.trim()) return;
    update({
      kommentarer: [
        ...ticket.kommentarer,
        { id: uid("c"), forfatter, tekst: kommentar.trim(), tidspunkt: new Date().toISOString() },
      ],
    });
    setKommentar("");
  };

  const linkedAsset = ticket.knyttetRessursId
    ? assets.find((a) => a.id === ticket.knyttetRessursId)
    : undefined;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Link href="/saker" className="btn-ghost">← Saker</Link>
        <h1 className="text-xl font-semibold">
          <span className="font-mono text-slate-500">#{ticket.nummer}</span> {ticket.tittel}
        </h1>
        <span className={priorityBadge(ticket.prioritet)}>{priorityLabel[ticket.prioritet]}</span>
        <span className={statusBadge(ticket.status)}>{statusLabel[ticket.status]}</span>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="card">
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">Beskrivelse</h2>
            <p className="whitespace-pre-wrap text-sm">{ticket.beskrivelse || "—"}</p>
          </div>

          <div className="card">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Kommentarer</h2>
            <ul className="space-y-3">
              {ticket.kommentarer.length === 0 && (
                <li className="text-sm text-slate-500">Ingen kommentarer enda.</li>
              )}
              {ticket.kommentarer.map((k) => (
                <li key={k.id} className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                  <div className="mb-1 flex items-center justify-between text-xs text-slate-500">
                    <span className="font-medium text-slate-700 dark:text-slate-300">{k.forfatter}</span>
                    <span>{fmtRelative(k.tidspunkt)}</span>
                  </div>
                  <p className="whitespace-pre-wrap text-sm">{k.tekst}</p>
                </li>
              ))}
            </ul>

            <div className="mt-4 grid gap-2">
              <div className="grid gap-2 sm:grid-cols-3">
                <input className="input sm:col-span-1" value={forfatter} onChange={(e) => setForfatter(e.target.value)} placeholder="Forfatter" />
                <input className="input sm:col-span-2" value={kommentar} onChange={(e) => setKommentar(e.target.value)} placeholder="Skriv kommentar…" />
              </div>
              <div className="flex justify-end">
                <button className="btn-primary" onClick={addKommentar}>Legg til kommentar</button>
              </div>
            </div>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="card">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Detaljer</h2>
            <dl className="space-y-2 text-sm">
              <Row k="Status">
                <select className="input" value={ticket.status} onChange={(e) => update({ status: e.target.value as TicketStatus })}>
                  {Object.entries(statusLabel).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              </Row>
              <Row k="Prioritet">
                <select className="input" value={ticket.prioritet} onChange={(e) => update({ prioritet: e.target.value as Priority })}>
                  {Object.entries(priorityLabel).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              </Row>
              <Row k="Kategori">{categoryLabel[ticket.kategori]}</Row>
              <Row k="Tildelt">
                <input className="input" value={ticket.tildelt ?? ""} onChange={(e) => update({ tildelt: e.target.value })} />
              </Row>
              <Row k="Rapportert av">{ticket.rapportertAv}</Row>
              <Row k="Enhet">{ticket.enhet ?? "—"}</Row>
              <Row k="Lokasjon">{ticket.lokasjon ?? "—"}</Row>
              <Row k="Opprettet">{fmtDate(ticket.opprettet)}</Row>
              <Row k="Oppdatert">{fmtDate(ticket.oppdatert)}</Row>
              <Row k="SLA">{ticket.sla ? fmtDate(ticket.sla) : "—"}</Row>
              <Row k="Knyttet ressurs">
                <select
                  className="input"
                  value={ticket.knyttetRessursId ?? ""}
                  onChange={(e) => update({ knyttetRessursId: e.target.value || undefined })}
                >
                  <option value="">— Ingen —</option>
                  {assets.map((a) => (
                    <option key={a.id} value={a.id}>{a.strekkode} · {a.navn}</option>
                  ))}
                </select>
                {linkedAsset && (
                  <Link href={`/inventar/${linkedAsset.id}`} className="mt-1 block text-xs text-oslo-700 hover:underline">
                    Åpne inventar →
                  </Link>
                )}
              </Row>
            </dl>
          </div>

          <div className="card">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Handlinger</h2>
            <div className="flex flex-wrap gap-2">
              <button className="btn-secondary" onClick={() => update({ status: "pagar" })}>Sett pågår</button>
              <button className="btn-secondary" onClick={() => update({ status: "venter" })}>Sett venter</button>
              <button className="btn-primary" onClick={() => update({ status: "lost" })}>Marker løst</button>
              <button
                className="btn-danger"
                onClick={() => {
                  if (!confirm("Slett saken permanent?")) return;
                  setTickets(tickets.filter((t) => t.id !== ticket.id));
                  router.push("/saker");
                }}
              >
                Slett
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Row({ k, children }: { k: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-3 items-center gap-2">
      <dt className="col-span-1 text-xs uppercase tracking-wide text-slate-500">{k}</dt>
      <dd className="col-span-2">{children}</dd>
    </div>
  );
}
