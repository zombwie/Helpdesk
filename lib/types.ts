export type Locale = "nb" | "en";

export type CharacterId =
  | "nora"
  | "aksel"
  | "mira"
  | "leo"
  | "sage";

export type BackgroundId =
  | "kontor"
  | "byggeplass"
  | "klasserom"
  | "butikk"
  | "natur"
  | "studio";

export interface Character {
  id: CharacterId;
  name: string;
  role: string;
  emoji: string;
  accent: string; // tailwind class fragment, e.g. "from-brand-400 to-brand-600"
}

export interface Background {
  id: BackgroundId;
  name: string;
  description: string;
  gradient: string;
}

export type VoiceId = "alva" | "bjorn" | "celina" | "dag";

export interface Voice {
  id: VoiceId;
  label: string;
  description: string;
}

export type StoryStatus = "kladd" | "klar" | "publisert";

export interface SceneConfig {
  characterId: CharacterId | null;
  backgroundId: BackgroundId | null;
  customBackground?: string; // data URL when uploaded (future use)
}

export interface ScriptConfig {
  topic: string;
  learningGoal: string;
  openingLine: string;
  voiceId: VoiceId | null;
}

export interface AnimateConfig {
  gesture: "vink" | "pek" | "nikk" | "tenker" | "ingen";
  expression: "glad" | "noytral" | "bekymret" | "overrasket";
  speed: "rolig" | "normal" | "rask";
}

export interface Story {
  id: string;
  title: string;
  description: string;
  status: StoryStatus;
  locale: Locale;
  createdAt: string; // ISO
  updatedAt: string; // ISO
  scene: SceneConfig;
  script: ScriptConfig;
  animate: AnimateConfig;
}

export interface User {
  id: string;
  email: string;
  name: string;
}

export const CHARACTERS: Character[] = [
  {
    id: "nora",
    name: "Nora",
    role: "Veileder",
    emoji: "🧑‍🏫",
    accent: "from-brand-400 to-brand-600",
  },
  {
    id: "aksel",
    name: "Aksel",
    role: "Verneombud",
    emoji: "👷",
    accent: "from-amber-400 to-orange-500",
  },
  {
    id: "mira",
    name: "Mira",
    role: "Kundebehandler",
    emoji: "🧑‍💼",
    accent: "from-mint-400 to-mint-600",
  },
  {
    id: "leo",
    name: "Leo",
    role: "Lærling",
    emoji: "🧑‍🎓",
    accent: "from-sky-400 to-blue-600",
  },
  {
    id: "sage",
    name: "Sage",
    role: "AI-mentor",
    emoji: "🤖",
    accent: "from-fuchsia-400 to-pink-600",
  },
];

export const BACKGROUNDS: Background[] = [
  {
    id: "kontor",
    name: "Åpent kontorlandskap",
    description: "Moderne kontor med skrivebord og store vinduer",
    gradient: "from-slate-200 via-slate-100 to-white",
  },
  {
    id: "byggeplass",
    name: "Byggeplass",
    description: "Utendørs byggeplass med kraner og containere",
    gradient: "from-amber-200 via-orange-100 to-yellow-50",
  },
  {
    id: "klasserom",
    name: "Klasserom",
    description: "Lyst klasserom med tavle og pulter",
    gradient: "from-emerald-100 via-mint-50 to-white",
  },
  {
    id: "butikk",
    name: "Butikk",
    description: "Servicedisk med kunder i bakgrunnen",
    gradient: "from-rose-100 via-pink-50 to-white",
  },
  {
    id: "natur",
    name: "Natur",
    description: "Skogsti med tre og dempet lys",
    gradient: "from-mint-200 via-mint-50 to-emerald-50",
  },
  {
    id: "studio",
    name: "Nøytralt studio",
    description: "Rent studio uten distraksjoner",
    gradient: "from-brand-100 via-white to-slate-50",
  },
];

export const VOICES: Voice[] = [
  { id: "alva", label: "Alva", description: "Varm, rolig kvinnelig stemme" },
  { id: "bjorn", label: "Bjørn", description: "Trygg, tydelig mannlig stemme" },
  { id: "celina", label: "Celina", description: "Lys, energisk fortellerstemme" },
  { id: "dag", label: "Dag", description: "Dypt og autoritært" },
];
