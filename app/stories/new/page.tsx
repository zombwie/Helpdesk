"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useScenara, emptyAnimate, emptyScene, emptyScript } from "@/lib/store";
import {
  BACKGROUNDS,
  CHARACTERS,
  VOICES,
  type AnimateConfig,
  type BackgroundId,
  type CharacterId,
  type SceneConfig,
  type ScriptConfig,
  type VoiceId,
} from "@/lib/types";

type Step = 0 | 1 | 2;

const STEPS = [
  { key: "scene", title: "Scene", description: "Karakter og bakgrunn" },
  { key: "script", title: "Manus", description: "Tema, mål og stemme" },
  { key: "animate", title: "Animer", description: "Gester og uttrykk" },
] as const;

export default function NewStoryPage() {
  const router = useRouter();
  const createStory = useScenara((s) => s.createStory);

  const [step, setStep] = useState<Step>(0);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [scene, setScene] = useState<SceneConfig>(emptyScene);
  const [script, setScript] = useState<ScriptConfig>(emptyScript);
  const [animate, setAnimate] = useState<AnimateConfig>(emptyAnimate);

  const canNext =
    step === 0
      ? scene.characterId && scene.backgroundId && title.trim().length > 0
      : step === 1
        ? script.topic.trim().length > 0 && script.voiceId
        : true;

  const finish = () => {
    const story = createStory({
      title: title.trim() || "Uten tittel",
      description: description.trim(),
      scene,
      script,
      animate,
    });
    router.push(`/stories/${story.id}`);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header>
        <button
          onClick={() => router.push("/dashboard")}
          className="text-sm text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
        >
          ← Tilbake til oversikt
        </button>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">
          Lag en ny historie
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Tre raske steg: velg scene, skriv manus, og animér karakteren.
        </p>
      </header>

      <Stepper current={step} />

      <section className="surface p-5 sm:p-7">
        {step === 0 && (
          <SceneStep
            title={title}
            description={description}
            scene={scene}
            onTitle={setTitle}
            onDescription={setDescription}
            onScene={setScene}
          />
        )}
        {step === 1 && (
          <ScriptStep
            script={script}
            onScript={setScript}
            sceneCharacter={scene.characterId}
          />
        )}
        {step === 2 && (
          <AnimateStep
            animate={animate}
            onAnimate={setAnimate}
            scene={scene}
            script={script}
          />
        )}
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => (step === 0 ? router.push("/dashboard") : setStep((step - 1) as Step))}
          className="btn-ghost"
        >
          ← {step === 0 ? "Avbryt" : "Tilbake"}
        </button>
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-500">
            Steg {step + 1} av {STEPS.length}
          </span>
          {step < 2 ? (
            <button
              onClick={() => setStep((step + 1) as Step)}
              disabled={!canNext}
              className="btn-primary"
            >
              Neste →
            </button>
          ) : (
            <button onClick={finish} className="btn-primary">
              Opprett historie ✨
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}

/* ---------- Stepper ---------- */

function Stepper({ current }: { current: Step }) {
  return (
    <ol className="flex items-center gap-3">
      {STEPS.map((s, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={s.key} className="flex flex-1 items-center gap-3">
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-medium ${
                done
                  ? "bg-mint-500 text-white"
                  : active
                    ? "bg-brand-600 text-white"
                    : "bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              {done ? "✓" : i + 1}
            </div>
            <div className="hidden flex-col sm:flex">
              <span className="text-sm font-medium">{s.title}</span>
              <span className="text-xs text-slate-500">{s.description}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div className="ml-1 h-px flex-1 bg-slate-200 dark:bg-slate-800" />
            )}
          </li>
        );
      })}
    </ol>
  );
}

/* ---------- Step 1: Scene ---------- */

function SceneStep({
  title,
  description,
  scene,
  onTitle,
  onDescription,
  onScene,
}: {
  title: string;
  description: string;
  scene: SceneConfig;
  onTitle: (v: string) => void;
  onDescription: (v: string) => void;
  onScene: (s: SceneConfig) => void;
}) {
  return (
    <div className="space-y-7">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Tittel</label>
          <input
            className="input"
            value={title}
            onChange={(e) => onTitle(e.target.value)}
            placeholder="F.eks. Vanskelig samtale med kollega"
          />
        </div>
        <div>
          <label className="label">Kort beskrivelse</label>
          <input
            className="input"
            value={description}
            onChange={(e) => onDescription(e.target.value)}
            placeholder="Én setning som forklarer scenarioet"
          />
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-baseline justify-between">
          <h3 className="text-sm font-semibold">Velg karakter</h3>
          <span className="text-xs text-slate-500">
            {scene.characterId ? "Valgt" : "Påkrevd"}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {CHARACTERS.map((c) => {
            const active = c.id === scene.characterId;
            return (
              <button
                key={c.id}
                onClick={() => onScene({ ...scene, characterId: c.id as CharacterId })}
                className={`group relative overflow-hidden rounded-2xl border p-4 text-left transition ${
                  active
                    ? "border-brand-500 ring-2 ring-brand-500/30"
                    : "border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700"
                }`}
              >
                <div
                  className={`flex h-20 w-full items-center justify-center rounded-xl bg-gradient-to-br ${c.accent} text-4xl`}
                >
                  {c.emoji}
                </div>
                <div className="mt-3 font-medium">{c.name}</div>
                <div className="text-xs text-slate-500">{c.role}</div>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-baseline justify-between">
          <h3 className="text-sm font-semibold">Velg bakgrunn</h3>
          <span className="text-xs text-slate-500">
            {scene.backgroundId ? "Valgt" : "Påkrevd"}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {BACKGROUNDS.map((b) => {
            const active = b.id === scene.backgroundId;
            return (
              <button
                key={b.id}
                onClick={() => onScene({ ...scene, backgroundId: b.id as BackgroundId })}
                className={`overflow-hidden rounded-2xl border text-left transition ${
                  active
                    ? "border-brand-500 ring-2 ring-brand-500/30"
                    : "border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700"
                }`}
              >
                <div className={`h-20 bg-gradient-to-br ${b.gradient}`} />
                <div className="p-3">
                  <div className="text-sm font-medium">{b.name}</div>
                  <div className="text-xs text-slate-500">{b.description}</div>
                </div>
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-xs text-slate-500">
          Tips: Opplasting av egen bakgrunn kommer i Fase 2.
        </p>
      </div>
    </div>
  );
}

/* ---------- Step 2: Script ---------- */

function ScriptStep({
  script,
  onScript,
  sceneCharacter,
}: {
  script: ScriptConfig;
  onScript: (s: ScriptConfig) => void;
  sceneCharacter: CharacterId | null;
}) {
  const characterName =
    CHARACTERS.find((c) => c.id === sceneCharacter)?.name || "karakteren";

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Tema</label>
          <input
            className="input"
            value={script.topic}
            onChange={(e) => onScript({ ...script, topic: e.target.value })}
            placeholder="F.eks. konflikthåndtering på arbeidsplassen"
          />
        </div>
        <div>
          <label className="label">Læringsmål</label>
          <input
            className="input"
            value={script.learningGoal}
            onChange={(e) =>
              onScript({ ...script, learningGoal: e.target.value })
            }
            placeholder="Hva skal lærlingen kunne etterpå?"
          />
        </div>
      </div>

      <div>
        <label className="label">Åpningsreplikk fra {characterName}</label>
        <textarea
          className="textarea"
          value={script.openingLine}
          onChange={(e) =>
            onScript({ ...script, openingLine: e.target.value })
          }
          placeholder={`«Hei! La oss snakke om ${script.topic || "temaet"}…»`}
        />
        <p className="mt-1 text-xs text-slate-500">
          AI-copilot for å foreslå replikker og forgreninger kommer i Fase 3.
        </p>
      </div>

      <div>
        <div className="mb-2 flex items-baseline justify-between">
          <h3 className="text-sm font-semibold">Stemme</h3>
          <span className="text-xs text-slate-500">
            {script.voiceId ? "Valgt" : "Påkrevd"}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {VOICES.map((v) => {
            const active = v.id === script.voiceId;
            return (
              <button
                key={v.id}
                onClick={() => onScript({ ...script, voiceId: v.id as VoiceId })}
                className={`rounded-xl border p-3 text-left transition ${
                  active
                    ? "border-brand-500 ring-2 ring-brand-500/30"
                    : "border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200">
                    ♪
                  </span>
                  <span className="text-sm font-medium">{v.label}</span>
                </div>
                <p className="mt-1 text-xs text-slate-500">{v.description}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ---------- Step 3: Animate ---------- */

const GESTURES: { id: AnimateConfig["gesture"]; label: string; icon: string }[] = [
  { id: "ingen", label: "Ingen", icon: "·" },
  { id: "vink", label: "Vink", icon: "👋" },
  { id: "pek", label: "Peke", icon: "👉" },
  { id: "nikk", label: "Nikke", icon: "🙂" },
  { id: "tenker", label: "Tenker", icon: "🤔" },
];

const EXPRESSIONS: {
  id: AnimateConfig["expression"];
  label: string;
  icon: string;
}[] = [
  { id: "noytral", label: "Nøytral", icon: "😐" },
  { id: "glad", label: "Glad", icon: "😊" },
  { id: "bekymret", label: "Bekymret", icon: "😟" },
  { id: "overrasket", label: "Overrasket", icon: "😯" },
];

const SPEEDS: { id: AnimateConfig["speed"]; label: string }[] = [
  { id: "rolig", label: "Rolig" },
  { id: "normal", label: "Normal" },
  { id: "rask", label: "Rask" },
];

function AnimateStep({
  animate,
  onAnimate,
  scene,
  script,
}: {
  animate: AnimateConfig;
  onAnimate: (a: AnimateConfig) => void;
  scene: SceneConfig;
  script: ScriptConfig;
}) {
  const character = CHARACTERS.find((c) => c.id === scene.characterId);
  const bg = BACKGROUNDS.find((b) => b.id === scene.backgroundId);
  const expression =
    EXPRESSIONS.find((e) => e.id === animate.expression)?.icon || "😐";
  const gesture =
    GESTURES.find((g) => g.id === animate.gesture && g.id !== "ingen")?.icon || "";

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr,1fr]">
      <div className="space-y-6">
        <div>
          <h3 className="text-sm font-semibold">Gest</h3>
          <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
            {GESTURES.map((g) => {
              const active = g.id === animate.gesture;
              return (
                <button
                  key={g.id}
                  onClick={() => onAnimate({ ...animate, gesture: g.id })}
                  className={`rounded-xl border px-2 py-3 text-center text-sm transition ${
                    active
                      ? "border-brand-500 bg-brand-50 dark:bg-brand-900/30"
                      : "border-slate-200 hover:border-slate-300 dark:border-slate-800"
                  }`}
                >
                  <div className="text-xl">{g.icon}</div>
                  <div className="mt-1 text-xs">{g.label}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold">Ansiktsuttrykk</h3>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {EXPRESSIONS.map((e) => {
              const active = e.id === animate.expression;
              return (
                <button
                  key={e.id}
                  onClick={() => onAnimate({ ...animate, expression: e.id })}
                  className={`rounded-xl border px-2 py-3 text-center text-sm transition ${
                    active
                      ? "border-brand-500 bg-brand-50 dark:bg-brand-900/30"
                      : "border-slate-200 hover:border-slate-300 dark:border-slate-800"
                  }`}
                >
                  <div className="text-xl">{e.icon}</div>
                  <div className="mt-1 text-xs">{e.label}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold">Talehastighet</h3>
          <div className="mt-2 inline-flex overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
            {SPEEDS.map((s) => {
              const active = s.id === animate.speed;
              return (
                <button
                  key={s.id}
                  onClick={() => onAnimate({ ...animate, speed: s.id })}
                  className={`px-4 py-2 text-sm ${
                    active
                      ? "bg-brand-600 text-white"
                      : "bg-white text-slate-700 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                  }`}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold">Forhåndsvisning</h3>
        <div
          className={`relative mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br ${
            bg?.gradient || "from-slate-200 to-white"
          } aspect-[4/5] dark:border-slate-800`}
        >
          <div className="absolute inset-0 flex flex-col items-center justify-end p-6">
            <div className="relative">
              <div className="text-[7rem] leading-none">{expression}</div>
              {gesture && (
                <div className="absolute -right-4 bottom-4 text-4xl">
                  {gesture}
                </div>
              )}
            </div>
            <div className="mt-4 w-full max-w-md rounded-xl bg-white/85 p-3 text-sm shadow-sm dark:bg-slate-900/80">
              <div className="text-xs font-medium uppercase tracking-wide text-brand-600">
                {character?.name || "Karakter"} sier
              </div>
              <div className="mt-1 text-slate-700 dark:text-slate-200">
                {script.openingLine ||
                  `«Hei! La oss snakke om ${script.topic || "temaet"}…»`}
              </div>
            </div>
          </div>
        </div>
        <p className="mt-2 text-xs text-slate-500">
          Full 3D-forhåndsvisning med stemme kommer i Fase 3.
        </p>
      </div>
    </div>
  );
}
