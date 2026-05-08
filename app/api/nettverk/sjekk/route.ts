import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isAllowedHost(host: string) {
  if (!host) return false;
  // Tillat IP og DNS-navn, men hindre URL-injeksjon.
  const re = /^[a-zA-Z0-9._-]+$/;
  return re.test(host) && host.length <= 253;
}

export async function POST(req: Request) {
  let body: { host?: string; port?: number; protocol?: "https" | "http" } = {};
  try {
    body = await req.json();
  } catch {
    // ignore
  }
  const host = (body.host ?? "").trim();
  if (!isAllowedHost(host)) {
    return NextResponse.json({ ok: false, error: "Ugyldig vert" }, { status: 400 });
  }
  const proto = body.protocol === "http" ? "http" : "https";
  const port = body.port ?? (proto === "https" ? 443 : 80);
  const url = `${proto}://${host}${port && port !== (proto === "https" ? 443 : 80) ? `:${port}` : ""}/`;

  const start = Date.now();
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 6000);
    const res = await fetch(url, {
      method: "HEAD",
      redirect: "manual",
      signal: ctrl.signal,
      cache: "no-store",
    });
    clearTimeout(t);
    const ms = Date.now() - start;
    return NextResponse.json({
      ok: true,
      url,
      status: res.status,
      ms,
      server: res.headers.get("server"),
      tid: new Date().toISOString(),
    });
  } catch (e) {
    const ms = Date.now() - start;
    const msg = e instanceof Error ? e.message : "Ukjent feil";
    return NextResponse.json({ ok: false, url, error: msg, ms }, { status: 200 });
  }
}
