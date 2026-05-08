"use client";

import { useEffect, useState } from "react";

export default function TopBar() {
  const [now, setNow] = useState<string>("");
  const [q, setQ] = useState("");

  useEffect(() => {
    const tick = () => {
      const d = new Date();
      setNow(
        d.toLocaleString("nb-NO", {
          weekday: "long",
          day: "2-digit",
          month: "long",
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    };
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200 bg-white/80 px-4 py-3 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80 sm:px-6">
      <div className="min-w-0">
        <div className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Oslobygg KF · IT-drift
        </div>
        <div className="truncate text-sm font-medium capitalize">{now}</div>
      </div>
      <div className="hidden flex-1 max-w-md md:block">
        <label className="sr-only">Søk</label>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Søk etter sak, ressurs, IP, ansatt…"
          className="input"
          onKeyDown={(e) => {
            if (e.key === "Enter" && q.trim()) {
              window.location.href = `/saker?q=${encodeURIComponent(q.trim())}`;
            }
          }}
        />
      </div>
      <div className="flex items-center gap-2">
        <a href="/saker/ny" className="btn-primary">
          <span aria-hidden>＋</span>
          <span className="hidden sm:inline">Ny sak</span>
        </a>
      </div>
    </header>
  );
}
