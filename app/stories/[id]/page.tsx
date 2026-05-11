"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useScenara } from "@/lib/store";
import {
  BACKGROUNDS,
  CHARACTERS,
  VOICES,
  type StoryStatus,
} from "@/lib/types";

const STATUS_LABEL: Record<StoryStatus, string> = {
  kladd: "Kladd",
  klar: "Klar",
  publisert: "Publisert",
};

const NEXT_STATUS: Record<StoryStatus, StoryStatus> = {
  kladd: "klar",
  klar: "publisert",
  publisert: "kladd",
};

export default function StoryDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const { id } = params;
  const router = useRouter();
  const { stories, setStatus, deleteStory, updateStory } = useScenara();
  const story = stories.find((s) => s.id === id);

  if (!story) {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <div className="mb-3 text-5xl">🔎</div>
        <h1 className="text-xl font-semibold">Fant ikke historien</h1>
        <p className="mt-1 text-sm text-slate-500">
          Den kan være slettet eller lagret på en annen enhet.
        </p>
        <Link href="/dashboard" className="btn-primary mt-5 inline-flex">
          Til oversikt
        </Link>
      </div>
    );
  }

  const character = CHARACTERS.find((c) => c.id === story.scene.characterId);
  const bg = BACKGROUNDS.find((b) => b.id === story.scene.backgroundId);
  const voice = VOICES.find((v) => v.id === story.script.voiceId);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <button
            onClick={() => router.push("/dashboard")}
            className="text-sm text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          >
            ← Tilbake til oversikt
          </button>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">
            {story.title}
          </h1>
          {story.description && (
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {story.description}
            </p>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span
              className={
                story.status === "publisert"
                  ? "chip-mint"
                  : story.status === "klar"
                    ? "chip-brand"
                    : "chip-slate"
              }
            >
              {STATUS_LABEL[story.status]}
            </span>
            <span className="chip-slate">{story.locale.toUpperCase()}</span>
            <span className="text-xs text-slate-500">
              Opprettet{" "}
              {new Date(story.createdAt).toLocaleDateString("nb-NO")}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setStatus(story.id, NEXT_STATUS[story.status])}
            className="btn-outline"
          >
            Sett til {STATUS_LABEL[NEXT_STATUS[story.status]]}
          </button>
          <button
            onClick={() => {
              if (confirm(`Slette «${story.title}»?`)) {
                deleteStory(story.id);
                router.push("/dashboard");
              }
            }}
            className="btn-ghost text-rose-600 hover:bg-rose-50 dark:text-rose-300"
          >
            Slett
          </button>
        </div>
      </header>

      <section className="grid gap-5 lg:grid-cols-[1fr,1fr]">
        <div
          className={`surface relative overflow-hidden aspect-[5/4] bg-gradient-to-br ${
            bg?.gradient || "from-slate-200 to-white"
          }`}
        >
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6">
            <div className="text-[7rem] leading-none">
              {character?.emoji || "🎭"}
            </div>
            <div className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-200">
              {character?.name || "Ingen karakter"}
              {character ? ` · ${character.role}` : ""}
            </div>
            <div className="mt-4 w-full max-w-md rounded-xl bg-white/85 p-3 text-sm shadow-sm dark:bg-slate-900/80">
              <div className="text-xs font-medium uppercase tracking-wide text-brand-600">
                Replikk
              </div>
              <div className="mt-1 text-slate-700 dark:text-slate-200">
                {story.script.openingLine ||
                  `«Hei! La oss snakke om ${story.script.topic || "temaet"}…»`}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <InfoCard
            title="Scene"
            rows={[
              ["Karakter", character ? `${character.name} (${character.role})` : "—"],
              ["Bakgrunn", bg?.name || "—"],
            ]}
            editHref={`/stories/${story.id}#scene`}
          />
          <InfoCard
            title="Manus"
            rows={[
              ["Tema", story.script.topic || "—"],
              ["Læringsmål", story.script.learningGoal || "—"],
              ["Stemme", voice ? `${voice.label} — ${voice.description}` : "—"],
            ]}
          />
          <InfoCard
            title="Animasjon"
            rows={[
              ["Gest", story.animate.gesture],
              ["Uttrykk", story.animate.expression],
              ["Hastighet", story.animate.speed],
            ]}
          />
        </div>
      </section>

      <section className="surface p-5">
        <h2 className="text-base font-semibold">Neste skritt</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Du bygde en grunnscene. Den interaktive node-editoren (dialog,
          forgreninger, hotspots) og spilleren kommer i Fase 2 og 4.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <Placeholder title="Node-editor" phase="Fase 2" />
          <Placeholder title="AI-copilot" phase="Fase 3" />
          <Placeholder title="Spiller & SCORM" phase="Fase 4" />
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <button
            onClick={() => {
              const newTitle = prompt("Ny tittel?", story.title);
              if (newTitle && newTitle.trim()) {
                updateStory(story.id, { title: newTitle.trim() });
              }
            }}
            className="btn-secondary"
          >
            Endre tittel
          </button>
          <Link href="/stories/new" className="btn-ghost">
            + Lag en ny
          </Link>
        </div>
      </section>
    </div>
  );
}

function InfoCard({
  title,
  rows,
  editHref,
}: {
  title: string;
  rows: [string, string][];
  editHref?: string;
}) {
  return (
    <div className="surface p-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">{title}</h3>
        {editHref && (
          <Link
            href={editHref}
            className="text-xs text-brand-600 hover:underline"
          >
            Endre
          </Link>
        )}
      </div>
      <dl className="mt-3 space-y-2 text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-3">
            <dt className="text-slate-500">{k}</dt>
            <dd className="text-right text-slate-800 dark:text-slate-100">
              {v}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Placeholder({ title, phase }: { title: string; phase: string }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 p-4 text-sm dark:border-slate-700">
      <div className="text-xs font-medium uppercase tracking-wide text-slate-500">
        {phase}
      </div>
      <div className="mt-1 font-medium">{title}</div>
      <div className="mt-1 text-xs text-slate-500">Kommer snart</div>
    </div>
  );
}
