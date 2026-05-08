export function fmtDate(iso?: string) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("nb-NO", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function fmtRelative(iso?: string) {
  if (!iso) return "—";
  const d = new Date(iso).getTime();
  const diff = Date.now() - d;
  const min = Math.round(diff / 60000);
  if (Math.abs(min) < 1) return "nå";
  if (Math.abs(min) < 60) return `${min} min siden`;
  const h = Math.round(min / 60);
  if (Math.abs(h) < 48) return `${h} t siden`;
  const dgr = Math.round(h / 24);
  return `${dgr} dgr siden`;
}

export const priorityLabel: Record<string, string> = {
  lav: "Lav",
  normal: "Normal",
  hoy: "Høy",
  kritisk: "Kritisk",
};

export const statusLabel: Record<string, string> = {
  ny: "Ny",
  pagar: "Pågår",
  venter: "Venter",
  lost: "Løst",
  lukket: "Lukket",
};

export const categoryLabel: Record<string, string> = {
  nettverk: "Nettverk",
  maskinvare: "Maskinvare",
  programvare: "Programvare",
  tilgang: "Tilgang/konto",
  telefoni: "Telefoni",
  deploy: "Deploy",
  annet: "Annet",
};

export const assetTypeLabel: Record<string, string> = {
  laptop: "Laptop",
  skjerm: "Skjerm",
  telefon: "Telefon",
  nettbrett: "Nettbrett",
  skriver: "Skriver",
  switch: "Switch",
  ruter: "Ruter",
  ap: "Aksesspunkt",
  tilbehor: "Tilbehør",
  annet: "Annet",
};

export const assetStatusLabel: Record<string, string> = {
  "i-bruk": "I bruk",
  lager: "På lager",
  service: "Til service",
  kassert: "Kassert",
  tapt: "Tapt",
};

export function priorityBadge(p: string) {
  switch (p) {
    case "kritisk":
      return "badge-red";
    case "hoy":
      return "badge-amber";
    case "normal":
      return "badge-blue";
    default:
      return "badge-gray";
  }
}

export function statusBadge(s: string) {
  switch (s) {
    case "ny":
      return "badge-blue";
    case "pagar":
      return "badge-amber";
    case "venter":
      return "badge-gray";
    case "lost":
      return "badge-green";
    case "lukket":
      return "badge-gray";
    default:
      return "badge-gray";
  }
}
