import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function vercel(path: string, token: string, teamId?: string) {
  const sep = path.includes("?") ? "&" : "?";
  const url = `https://api.vercel.com${path}${teamId ? `${sep}teamId=${teamId}` : ""}`;
  const r = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) {
    const message = data?.error?.message ?? `Vercel API ${r.status}`;
    throw new Error(message);
  }
  return data;
}

export async function POST(req: Request) {
  let body: { token?: string; teamId?: string; resource?: string; projectId?: string; limit?: number } = {};
  try { body = await req.json(); } catch {}
  const token = body.token ?? process.env.VERCEL_TOKEN;
  if (!token) {
    return NextResponse.json({ ok: false, error: "Mangler Vercel-token. Legg det inn i Innstillinger." }, { status: 400 });
  }
  const teamId = body.teamId ?? process.env.VERCEL_TEAM_ID;
  const resource = body.resource ?? "deployments";
  const limit = Math.min(Math.max(body.limit ?? 20, 1), 100);

  try {
    if (resource === "projects") {
      const data = await vercel(`/v9/projects?limit=${limit}`, token, teamId);
      return NextResponse.json({ ok: true, projects: data.projects ?? [] });
    }
    if (resource === "deployments") {
      const q = body.projectId ? `&projectId=${body.projectId}` : "";
      const data = await vercel(`/v6/deployments?limit=${limit}${q}`, token, teamId);
      return NextResponse.json({ ok: true, deployments: data.deployments ?? [] });
    }
    if (resource === "user") {
      const data = await vercel(`/v2/user`, token, teamId);
      return NextResponse.json({ ok: true, user: data.user ?? data });
    }
    return NextResponse.json({ ok: false, error: "Ukjent ressurs" }, { status: 400 });
  } catch (e) {
    return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : "Ukjent feil" }, { status: 200 });
  }
}
