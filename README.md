# Oslobygg KF · Helpdesk

Internt helpdesk- og driftsverktøy bygget for Oslobygg KF — én app for IT-drift, nettverk, deploy og inventar.

## Funksjoner

- **Dashboard** — siste aktivitet, åpne saker, SLA-frister og hurtigvalg.
- **Saker (helpdesk)** — kategoriserte saker med prioritet, status, SLA, kommentarer og kobling til ressurser.
- **Inventar** — fullt CMDB-lite: laptops, telefoner, switcher, AP-er m.m. med S/N, MAC, IP, lokasjon, garanti og tildeling til ansatt.
- **Strekkode-skanner** — skann med kamera (mobil/PC) eller USB-skanner. Støtter QR, Code 128/39, EAN, UPC, Data Matrix, PDF417. Slå opp eller registrer ressurser direkte.
- **Nettverk** — HEAD-tilgjengelighet, DNS-oppslag (A/AAAA/CNAME/MX/TXT/NS/SRV) og info om klienten. Hurtigtester for vanlige Oslobygg-tjenester.
- **Vercel-deploy** — oversikt over prosjekter og siste deploys (produksjon/preview), status og commit-info via Vercel API.
- **Kunnskapsbase** — SOP-er og rutiner med kategori, tags og søk.
- **Ansatte** — register med tildelte ressurser.
- **Innstillinger** — Vercel-token, varslingsadresse, eksport/import av all data.

## Komme i gang

```bash
npm install
npm run dev
```

Åpne <http://localhost:3000>. Første gang lastes det inn demo-data (saker, inventar, ansatte, KB-artikler).

## Vercel-deploy

Appen er klargjort for Vercel:

```bash
vercel deploy
```

Eller koble GitHub-repo til Vercel — `next build` brukes automatisk. Sett valgfritt `VERCEL_TOKEN` og `VERCEL_TEAM_ID` som miljøvariabler om du vil at deploy-panelet skal fungere uten å lagre token i nettleseren.

## Strekkode-skanner

- Kameratilgang krever HTTPS (eller `localhost`).
- På mobil velger appen automatisk bakkamera om mulig.
- USB-skannere fungerer rett i tekstfeltet i `/skanner` — koden sendes som tastetrykk + Enter.

## Datamodell

All data lagres lokalt i nettleserens `localStorage` under `obhd::*`. Bruk Innstillinger → Eksport for å sikkerhetskopiere, eller Import for å gjenopprette.

## Stack

- Next.js 14 (App Router)
- React 18 + TypeScript
- Tailwind CSS
- @zxing/browser for strekkode-skanning
- Vercel REST API for deploy-oversikt
- Google DNS-over-HTTPS for DNS-oppslag

## Branch

Utvikles på `claude/oslobygg-helpdesk-tool-Jkv7C`.
