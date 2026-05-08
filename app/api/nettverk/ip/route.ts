import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const xff = req.headers.get("x-forwarded-for") ?? "";
  const ip = xff.split(",")[0].trim() || req.headers.get("x-real-ip") || "ukjent";
  return NextResponse.json({
    ip,
    ua: req.headers.get("user-agent"),
    sprak: req.headers.get("accept-language"),
    region: req.headers.get("x-vercel-ip-country") ?? null,
    by: req.headers.get("x-vercel-ip-city") ?? null,
    tid: new Date().toISOString(),
  });
}
