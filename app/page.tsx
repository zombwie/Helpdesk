"use client";

import Link from "next/link";
import { useScenara } from "@/lib/store";

export default function LandingPage() {
  const { user } = useScenara();
  const ctaHref = user ? "/dashboard" : "/login";
  const ctaLabel = user ? "Til oversikt" : "Kom i gang";

  return (
    <div className="mx-auto max-w-6xl pt-12 sm:pt-20">
      <section className="grid items-center gap-12 lg:grid-cols-2">
        <div>
          <span className="chip-brand">Scenara · AI-drevet kursforfatting</span>
          <h1 className="mt-5 text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
            Skap interaktive kurs <br />
            som <span className="bg-gradient-to-r from-brand-600 to-mint-500 bg-clip-text text-transparent">historier</span>.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-slate-600 dark:text-slate-300">
            Velg karakter og scene, skriv et manus med hjelp fra AI, og legg
            til forgrenede valg — alt på minutter. Publisér som SCORM, embed
            eller delbar lenke.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href={ctaHref} className="btn-primary px-5 py-3 text-base">
              {ctaLabel} →
            </Link>
            <a
              href="#funksjoner"
              className="btn-outline px-5 py-3 text-base"
            >
              Se hva som er med
            </a>
          </div>
          <div className="mt-6 flex items-center gap-3 text-xs text-slate-500">
            <span className="inline-flex h-2 w-2 rounded-full bg-mint-500" />
            MVP · Fase 1 av 5
          </div>
        </div>

        <div className="relative">
          <div className="surface relative aspect-[5/4] overflow-hidden p-6">
            <div className="absolute inset-0 bg-gradient-to-br from-brand-100 via-white to-mint-50 dark:from-brand-900/30 dark:via-slate-900 dark:to-mint-900/20" />
            <div className="relative grid h-full grid-rows-[auto,1fr,auto] gap-4">
              <div className="flex items-center justify-between">
                <span className="chip-slate">Scene · Klasserom</span>
                <span className="chip-mint">Stemme: Alva</span>
              </div>
              <div className="flex items-center justify-center">
                <div className="text-center">
                  <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-brand-400 to-brand-600 text-5xl shadow-lg shadow-brand-600/30">
                    🧑‍🏫
                  </div>
                  <div className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-200">
                    Nora · Veileder
                  </div>
                </div>
              </div>
              <div className="rounded-xl bg-white/80 p-3 text-sm shadow-sm dark:bg-slate-900/70">
                <div className="text-xs font-medium uppercase tracking-wide text-brand-600">
                  Replikk
                </div>
                <div className="mt-1 text-slate-700 dark:text-slate-200">
                  «Velkommen! I dag skal vi øve på å håndtere en vanskelig
                  samtale med en kollega.»
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="funksjoner" className="mt-24 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Feature
          title="Scene-velger"
          body="Bygg historien med ferdige karakterer og bakgrunner — eller last opp din egen."
        />
        <Feature
          title="AI-copilot"
          body="La AI foreslå dialog, læringsmål og forgreninger basert på temaet ditt."
        />
        <Feature
          title="Forgrenet manus"
          body="Node-basert editor med dialog, valg, hotspots og infoplakater."
        />
        <Feature
          title="Stemme og gester"
          body="Generér tale eller spill inn selv. Velg gest og uttrykk per replikk."
        />
        <Feature
          title="Spilleavspiller"
          body="Standalone /play/[id]-side. Embed via iframe eller eksportér SCORM."
        />
        <Feature
          title="Auto-oversettelse"
          body="Oversett hele historien med ett klikk og publisér flerspråklig."
        />
      </section>
    </div>
  );
}

function Feature({ title, body }: { title: string; body: string }) {
  return (
    <div className="surface p-5">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-200">
        ✦
      </div>
      <h3 className="mt-3 font-semibold text-slate-900 dark:text-white">
        {title}
      </h3>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{body}</p>
    </div>
  );
}
