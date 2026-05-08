"use client";

import { useEffect, useState, useCallback } from "react";
import type {
  Asset,
  Employee,
  KbArticle,
  Settings,
  Ticket,
} from "./types";

const KEY_PREFIX = "obhd::";

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(KEY_PREFIX + key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY_PREFIX + key, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent("obhd:store", { detail: { key } }));
}

export function uid(prefix = ""): string {
  const r = Math.random().toString(36).slice(2, 10);
  const t = Date.now().toString(36);
  return `${prefix}${prefix ? "-" : ""}${t}${r}`;
}

export function useStore<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(fallback);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setValue(read<T>(key, fallback));
    setHydrated(true);
    const onChange = (e: Event) => {
      const ev = e as CustomEvent<{ key: string }>;
      if (ev.detail?.key === key) setValue(read<T>(key, fallback));
    };
    window.addEventListener("obhd:store", onChange);
    window.addEventListener("storage", () =>
      setValue(read<T>(key, fallback))
    );
    return () => window.removeEventListener("obhd:store", onChange);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const set = useCallback(
    (updater: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const next =
          typeof updater === "function"
            ? (updater as (p: T) => T)(prev)
            : updater;
        write(key, next);
        return next;
      });
    },
    [key]
  );

  return [value, set, hydrated] as const;
}

// --- Seed data + convenience hooks ---

const seedTickets = (): Ticket[] => {
  const now = new Date().toISOString();
  return [
    {
      id: uid("t"),
      nummer: 1042,
      tittel: "Wi-Fi nede i 4. etg, Grenseveien",
      beskrivelse:
        "Trådløst nett 'OB-Ansatt' kobler ut/inn i konferanserom 4-12. Påvirker ca. 8 brukere.",
      status: "pagar",
      prioritet: "hoy",
      kategori: "nettverk",
      rapportertAv: "Marte Johansen",
      tildelt: "IT-drift",
      enhet: "Boligbygg",
      lokasjon: "Grenseveien 99, 4. etg",
      opprettet: now,
      oppdatert: now,
      kommentarer: [
        {
          id: uid("c"),
          forfatter: "Lars (IT)",
          tekst: "Sjekker AP-logg på Unifi-controller. Kanal-hopp mistenkt.",
          tidspunkt: now,
        },
      ],
      sla: new Date(Date.now() + 4 * 3600_000).toISOString(),
    },
    {
      id: uid("t"),
      nummer: 1043,
      tittel: "Vercel deploy feiler — prosjekt 'innsynsportal'",
      beskrivelse:
        "Build error etter merge til main. Trenger rollback til forrige produksjons-deploy.",
      status: "ny",
      prioritet: "kritisk",
      kategori: "deploy",
      rapportertAv: "Hassan Ali",
      enhet: "Digital",
      opprettet: now,
      oppdatert: now,
      kommentarer: [],
    },
    {
      id: uid("t"),
      nummer: 1044,
      tittel: "Ny laptop til prosjektleder",
      beskrivelse:
        "Bestille og klargjøre ny laptop. MDM-enrollment + Office-pakke.",
      status: "venter",
      prioritet: "normal",
      kategori: "maskinvare",
      rapportertAv: "Eira Bakken",
      enhet: "Prosjekt",
      opprettet: now,
      oppdatert: now,
      kommentarer: [],
    },
  ];
};

const seedAssets = (): Asset[] => {
  const now = new Date().toISOString();
  return [
    {
      id: uid("a"),
      strekkode: "OB-LT-000123",
      navn: "ThinkPad X1 Carbon Gen 11",
      type: "laptop",
      produsent: "Lenovo",
      modell: "21HM",
      serienummer: "PC0ABCD1",
      mac: "A4:B1:C2:D3:E4:F5",
      status: "i-bruk",
      lokasjon: "Grenseveien 99",
      innkjopt: "2024-08-12",
      garantiTil: "2027-08-12",
      opprettet: now,
      oppdatert: now,
    },
    {
      id: uid("a"),
      strekkode: "OB-NW-000045",
      navn: "UniFi Switch Pro 24 PoE",
      type: "switch",
      produsent: "Ubiquiti",
      modell: "USW-Pro-24-PoE",
      serienummer: "FCEC1234ABCD",
      ip: "10.20.4.2",
      status: "i-bruk",
      lokasjon: "Grenseveien 99 — Tavle 4",
      opprettet: now,
      oppdatert: now,
    },
    {
      id: uid("a"),
      strekkode: "OB-PH-000311",
      navn: "iPhone 15",
      type: "telefon",
      produsent: "Apple",
      modell: "A3090",
      serienummer: "F2LXYZ123",
      status: "lager",
      lokasjon: "IT-lager",
      opprettet: now,
      oppdatert: now,
    },
  ];
};

const seedEmployees = (): Employee[] => [
  { id: uid("e"), navn: "Marte Johansen", epost: "marte.johansen@oslobygg.no", enhet: "Boligbygg", rolle: "Driftstekniker", ansattnummer: "10245" },
  { id: uid("e"), navn: "Hassan Ali", epost: "hassan.ali@oslobygg.no", enhet: "Digital", rolle: "Utvikler", ansattnummer: "10311" },
  { id: uid("e"), navn: "Eira Bakken", epost: "eira.bakken@oslobygg.no", enhet: "Prosjekt", rolle: "Prosjektleder", ansattnummer: "10402" },
];

const seedKb = (): KbArticle[] => {
  const now = new Date().toISOString();
  return [
    {
      id: uid("k"),
      tittel: "Resette OB-Ansatt Wi-Fi-passord",
      kategori: "Nettverk",
      tags: ["wifi", "passord", "802.1x"],
      oppdatert: now,
      innhold:
        "1. Logg inn i Entra ID → Brukere → finn ansatt.\n2. Resett MFA om nødvendig.\n3. Be brukeren glemme nettverket og koble til på nytt med jobb-konto.\n4. Sjekk at sertifikat er gyldig på enheten via Intune.",
    },
    {
      id: uid("k"),
      tittel: "Rollback av Vercel-produksjonsdeploy",
      kategori: "Deploy",
      tags: ["vercel", "rollback", "produksjon"],
      oppdatert: now,
      innhold:
        "1. Åpne prosjektet i Vercel-dashboard eller Helpdesk → Vercel-deploy.\n2. Finn forrige READY produksjons-deploy.\n3. Velg 'Promote to Production'.\n4. Bekreft at domenet peker riktig og at health-check er grønn.\n5. Opprett sak i kategori 'deploy' med årsak.",
    },
    {
      id: uid("k"),
      tittel: "Klargjøring av ny laptop (Oslobygg-standard)",
      kategori: "Maskinvare",
      tags: ["onboarding", "intune", "autopilot"],
      oppdatert: now,
      innhold:
        "1. Registrer enheten i Autopilot med riktig gruppe.\n2. Skann strekkoden inn i Inventar og knytt til ansatt.\n3. Verifiser BitLocker-nøkkel er sikret i Entra.\n4. Installer standard appgruppe via Intune.\n5. Lever ut med signert kvittering.",
    },
  ];
};

export function useTickets() {
  return useStore<Ticket[]>("tickets", []);
}
export function useAssets() {
  return useStore<Asset[]>("assets", []);
}
export function useEmployees() {
  return useStore<Employee[]>("employees", []);
}
export function useKb() {
  return useStore<KbArticle[]>("kb", []);
}
export function useSettings() {
  return useStore<Settings>("settings", {
    organisasjon: "Oslobygg KF",
  });
}

export function ensureSeed() {
  if (typeof window === "undefined") return;
  if (!window.localStorage.getItem(KEY_PREFIX + "seeded")) {
    write("tickets", seedTickets());
    write("assets", seedAssets());
    write("employees", seedEmployees());
    write("kb", seedKb());
    window.localStorage.setItem(KEY_PREFIX + "seeded", "1");
  }
}

export function exportAll() {
  const data = {
    tickets: read("tickets", []),
    assets: read("assets", []),
    employees: read("employees", []),
    kb: read("kb", []),
    settings: read("settings", {}),
    eksportert: new Date().toISOString(),
  };
  return JSON.stringify(data, null, 2);
}

export function importAll(json: string) {
  const data = JSON.parse(json);
  if (data.tickets) write("tickets", data.tickets);
  if (data.assets) write("assets", data.assets);
  if (data.employees) write("employees", data.employees);
  if (data.kb) write("kb", data.kb);
  if (data.settings) write("settings", data.settings);
}

export function clearAll() {
  if (typeof window === "undefined") return;
  Object.keys(window.localStorage)
    .filter((k) => k.startsWith(KEY_PREFIX))
    .forEach((k) => window.localStorage.removeItem(k));
}
