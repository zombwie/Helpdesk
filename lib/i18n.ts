import type { Locale } from "./types";

type Dict = Record<string, { nb: string; en: string }>;

export const t: Dict = {
  appName: { nb: "Scenara", en: "Scenara" },
  tagline: {
    nb: "Skap interaktive kurs som historier",
    en: "Build interactive courses as stories",
  },
  dashboard: { nb: "Oversikt", en: "Dashboard" },
  myStories: { nb: "Mine historier", en: "My stories" },
  newStory: { nb: "Ny historie", en: "New story" },
  signIn: { nb: "Logg inn", en: "Sign in" },
  signOut: { nb: "Logg ut", en: "Sign out" },
  email: { nb: "E-post", en: "Email" },
  name: { nb: "Navn", en: "Name" },
  scene: { nb: "Scene", en: "Scene" },
  script: { nb: "Manus", en: "Script" },
  animate: { nb: "Animer", en: "Animate" },
  next: { nb: "Neste", en: "Next" },
  back: { nb: "Tilbake", en: "Back" },
  save: { nb: "Lagre", en: "Save" },
  cancel: { nb: "Avbryt", en: "Cancel" },
  status: { nb: "Status", en: "Status" },
  updated: { nb: "Oppdatert", en: "Updated" },
  noStories: {
    nb: "Du har ingen historier ennå.",
    en: "You don't have any stories yet.",
  },
  createFirst: {
    nb: "Lag den første nå",
    en: "Create your first one",
  },
};

export function tr(key: keyof typeof t, locale: Locale = "nb"): string {
  return t[key]?.[locale] ?? key;
}
