export type Priority = "lav" | "normal" | "hoy" | "kritisk";
export type TicketStatus = "ny" | "pagar" | "venter" | "lost" | "lukket";
export type TicketCategory =
  | "nettverk"
  | "maskinvare"
  | "programvare"
  | "tilgang"
  | "telefoni"
  | "deploy"
  | "annet";

export interface Ticket {
  id: string;
  nummer: number;
  tittel: string;
  beskrivelse: string;
  status: TicketStatus;
  prioritet: Priority;
  kategori: TicketCategory;
  rapportertAv: string;
  tildelt?: string;
  enhet?: string; // Enhet/avdeling i Oslobygg
  lokasjon?: string;
  opprettet: string; // ISO
  oppdatert: string; // ISO
  kommentarer: TicketComment[];
  knyttetRessursId?: string; // inventarobjekt
  sla?: string; // ISO frist
}

export interface TicketComment {
  id: string;
  forfatter: string;
  tekst: string;
  tidspunkt: string;
}

export type AssetStatus = "i-bruk" | "lager" | "service" | "kassert" | "tapt";
export type AssetType =
  | "laptop"
  | "skjerm"
  | "telefon"
  | "nettbrett"
  | "skriver"
  | "switch"
  | "ruter"
  | "ap"
  | "tilbehor"
  | "annet";

export interface Asset {
  id: string;
  strekkode: string; // EAN/Code128/QR-innhold
  navn: string;
  type: AssetType;
  produsent?: string;
  modell?: string;
  serienummer?: string;
  mac?: string;
  ip?: string;
  status: AssetStatus;
  tildeltAnsattId?: string;
  lokasjon?: string;
  innkjopt?: string;
  garantiTil?: string;
  notater?: string;
  opprettet: string;
  oppdatert: string;
}

export interface Employee {
  id: string;
  navn: string;
  epost: string;
  telefon?: string;
  enhet?: string;
  rolle?: string;
  ansattnummer?: string;
}

export interface KbArticle {
  id: string;
  tittel: string;
  kategori: string;
  innhold: string; // markdown-aktig tekst
  oppdatert: string;
  tags: string[];
}

export interface Settings {
  vercelToken?: string;
  vercelTeamId?: string;
  organisasjon: string;
  varsleEpost?: string;
}
