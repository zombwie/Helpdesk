# Scenara

**Scenara** er en AI-drevet plattform for å lage interaktive læringshistorier.
Velg karakter og scene, skriv et manus med hjelp fra AI, og bygg forgrenede
dialoger — alt på minutter. Publisér som SCORM, embed eller delbar lenke.

> Dette er en MVP under utvikling. Funksjoner rulles ut i faser; se status
> nederst.

## Komme i gang

```bash
npm install
npm run dev
```

Åpne <http://localhost:3000>. Første gang blir du sendt til `/login` — bruk
hvilken som helst e-postadresse. Profilen og historiene dine lagres lokalt i
nettleserens `localStorage` under nøkkelen `scenara::v1`.

## Tech stack

- **Next.js 14** (App Router) + **TypeScript**
- **Tailwind CSS** + egne komponentklasser (shadcn/ui klargjøres i Fase 2)
- **Zustand** med `persist`-middleware for state og lokal lagring
- **React Flow** — node-basert manus-editor (Fase 2)
- **React Three Fiber / Three.js** — 3D-karakterer (Fase 3)
- **Web Speech API + OpenAI TTS** — stemmegenerering (Fase 3)
- **Prisma + SQLite** og **NextAuth** — vedvarende lagring og innlogging
  (planlagt for Fase 2/4)

## Faser

### ✅ Fase 1 — Fundament (denne utgaven)

- Innlogging og brukerkonto (lokal MVP-auth, klargjort for NextAuth)
- Dashboard med historieoversikt, filter, søk, kopier/slett
- Tre-stegs forfattingsflyt: **Scene → Manus → Animer** med forhåndsvisning
- Norsk som standardspråk, engelsk tilgjengelig fra topplinjen
- Mobilresponsivt layout, lys/mørk modus

### ⏳ Fase 2 — Story Builder

- Egen bakgrunnsopplasting, utvidet karakterbibliotek
- OpenAI TTS + mikrofonopptak
- Node-basert editor (Dialogue / Response / Hotspot / Poster)

### ⏳ Fase 3 — AI og animasjon

- AI-copilot for dialogforslag
- Gester og uttrykk per node
- Forhåndsvisning med 3D-karakter og stemme

### ⏳ Fase 4 — Spiller og deling

- Standalone spiller på `/play/[id]`
- Offentlig URL, iframe-embed, SCORM-eksport
- Auto-oversettelse

### ⏳ Fase 5 — Bonus

- Analytics, xAPI, scenario-maler

## Visuell identitet

- **Navn:** Scenara
- **Palett:** brand-violet (`#7c3aed`) som primær, mint (`#10b981`) som aksent,
  slate som nøytral
- **Tone:** rolig, profesjonell, vennlig — myke kort, gradienter og runde
  hjørner

## Datamodell (MVP)

Alt lagres i `localStorage`:

- `user` — `{ id, email, name }`
- `stories[]` — `{ id, title, description, status, locale, scene, script,
  animate, createdAt, updatedAt }`
- `locale` — `"nb" | "en"`

Se `lib/types.ts` for fullstendige typer.

## Branch

Utvikles på `claude/ai-course-platform-mvp-nfMQY`.
