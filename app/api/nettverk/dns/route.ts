import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TYPES = ["A", "AAAA", "CNAME", "MX", "TXT", "NS", "SRV"] as const;

export async function POST(req: Request) {
  const { host, type } = (await req.json().catch(() => ({}))) as {
    host?: string;
    type?: string;
  };
  if (!host || !/^[a-zA-Z0-9._-]+$/.test(host)) {
    return NextResponse.json({ ok: false, error: "Ugyldig vert" }, { status: 400 });
  }
  const t = (TYPES as readonly string[]).includes(type ?? "") ? type! : "A";
  try {
    const r = await fetch(
      `https://dns.google/resolve?name=${encodeURIComponent(host)}&type=${t}`,
      { cache: "no-store" }
    );
    if (!r.ok) {
      return NextResponse.json({ ok: false, error: `DNS-tjeneste svarte ${r.status}` });
    }
    const data = await r.json();
    return NextResponse.json({ ok: true, host, type: t, data });
  } catch (e) {
    return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : "Ukjent feil" });
  }
}
