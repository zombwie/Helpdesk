"use client";

import Link from "next/link";
import { useState } from "react";
import { useScenara } from "@/lib/store";
import { BACKGROUNDS, CHARACTERS, type StoryStatus } from "@/lib/types";

const STATUS_LABEL: Record<StoryStatus, string> = {
  kladd: "Kladd",
  klar: "Klar",
  publisert: "Publisert",
};

const STATUS_CHIP: Record<StoryStatus, string> = {
  kladd: "chip-slate",
  klar: "chip-brand",
  publisert: "chip-mint",
};

export default function DashboardPage() {
  const { user, stories, deleteStory, duplicateStory } = useScenara();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"alle" | StoryStatus>("alle");

  const filtered = stories
    .filter((s) =>
      filter === "alle" ? true : s.status === filter,
    )
    .filter((s) => {
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.script.topic.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt));

  const counts = {
    alle: stories.length,
    kladd: stories.filter((s) => s.status === "kladd").length,
    klar: stories.filter((s) => s.status === "klar").length,
    publisert: stories.filter((s) => s.status === "publisert").length,
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Hei {user?.name?.split(" ")[0] || "der"} 👋
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Her er historiene dine. Lag en ny eller fortsett å bygge.
          </p>
        </div>
        <Link href="/stories/new" className="btn-primary">
          + Ny historie
        </Link>
      </header>

      <section className="grid gap-3 sm:grid-cols-4">
        <StatCard label="Totalt" value={counts.alle} tone="slate" />
        <StatCard label="Kladder" value={counts.kladd} tone="slate" />
        <StatCard label="Klar" value={counts.klar} tone="brand" />
        <StatCard label="Publisert" value={counts.publisert} tone="mint" />
      </section>

      <section className="surface p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {(["alle", "kladd", "klar", "publisert"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                  filter === s
                    ? "bg-brand-600 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
                }`}
              >
                {s === "alle" ? "Alle" : STATUS_LABEL[s]} ·{" "}
                <span className="opacity-70">{counts[s]}</span>
              </button>
            ))}
          </div>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Søk i tittel, tema…"
            className="input max-w-xs"
          />
        </div>

        {filtered.length === 0 ? (
          <EmptyState hasStories={stories.length > 0} />
        ) : (
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((story) => {
              const character = CHARACTERS.find(
                (c) => c.id === story.scene.characterId,
              );
              const bg = BACKGROUNDS.find(
                (b) => b.id === story.scene.backgroundId,
              );
              return (
                <li key={story.id} className="group">
                  <div className="surface flex h-full flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-md">
                    <Link href={`/stories/${story.id}`} className="block">
                      <div
                        className={`relative h-36 bg-gradient-to-br ${
                          bg?.gradient || "from-slate-200 to-white"
                        }`}
                      >
                        {character && (
                          <div className="absolute inset-0 flex items-center justify-center text-6xl">
                            {character.emoji}
                          </div>
                        )}
                        <div className="absolute left-3 top-3">
                          <span className={STATUS_CHIP[story.status]}>
                            {STATUS_LABEL[story.status]}
                          </span>
                        </div>
                        <div className="absolute right-3 top-3">
                          <span className="chip-slate">
                            {story.locale.toUpperCase()}
                          </span>
                        </div>
                      </div>
                    </Link>
                    <div className="flex flex-1 flex-col p-4">
                      <Link href={`/stories/${story.id}`} className="block">
                        <h3 className="font-semibold text-slate-900 dark:text-white">
                          {story.title || "Uten tittel"}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-sm text-slate-600 dark:text-slate-300">
                          {story.description ||
                            story.script.topic ||
                            "Ingen beskrivelse"}
                        </p>
                      </Link>
                      <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                        <span>
                          {character ? character.name : "Ingen karakter"}
                          {bg ? ` · ${bg.name}` : ""}
                        </span>
                        <span>{relTime(story.updatedAt)}</span>
                      </div>
                      <div className="mt-3 flex gap-1.5 border-t border-slate-100 pt-3 dark:border-slate-800">
                        <Link
                          href={`/stories/${story.id}`}
                          className="btn-ghost flex-1 py-1.5 text-xs"
                        >
                          Åpne
                        </Link>
                        <button
                          onClick={() => duplicateStory(story.id)}
                          className="btn-ghost flex-1 py-1.5 text-xs"
                        >
                          Kopier
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Slette «${story.title}»?`)) {
                              deleteStory(story.id);
                            }
                          }}
                          className="btn-ghost flex-1 py-1.5 text-xs text-rose-600 hover:bg-rose-50 dark:text-rose-300"
                        >
                          Slett
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

function EmptyState({ hasStories }: { hasStories: boolean }) {
  return (
    <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 px-6 py-14 text-center dark:border-slate-700">
      <div className="mb-4 text-5xl">🎬</div>
      <h2 className="text-lg font-semibold">
        {hasStories ? "Ingen treff" : "Ingen historier ennå"}
      </h2>
      <p className="mt-1 max-w-sm text-sm text-slate-600 dark:text-slate-300">
        {hasStories
          ? "Prøv et annet søk eller filter."
          : "Lag den første historien din på under et minutt."}
      </p>
      {!hasStories && (
        <Link href="/stories/new" className="btn-primary mt-5">
          + Ny historie
        </Link>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "slate" | "brand" | "mint";
}) {
  const accent = {
    slate: "from-slate-500/10 to-transparent",
    brand: "from-brand-500/15 to-transparent",
    mint: "from-mint-500/15 to-transparent",
  }[tone];
  return (
    <div className="surface relative overflow-hidden p-4">
      <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${accent}`} />
      <div className="relative">
        <div className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {label}
        </div>
        <div className="mt-1 text-3xl font-semibold">{value}</div>
      </div>
    </div>
  );
}

function relTime(iso: string): string {
  const diff = Date.now() - +new Date(iso);
  const minutes = Math.round(diff / 60000);
  if (minutes < 1) return "nettopp";
  if (minutes < 60) return `${minutes} min siden`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} t siden`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days} d siden`;
  return new Date(iso).toLocaleDateString("nb-NO");
}
