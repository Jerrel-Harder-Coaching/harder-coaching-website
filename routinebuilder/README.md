# Routine Builder

Webapp voor bodybuilders om posing-routines op muziek te plannen, te oefenen en terug te kijken. Onderdeel van de Harder Coaching website (`harder-coaching.nl/routinebuilder`).

- **Geen backend, geen account, geen tracking.** Een statische site. Er gaat niets naar een server en er zijn geen externe requests (fonts en libraries zitten in de bundel).
- **Alle data staat in een map op je eigen computer** die je zelf kiest (File System Access API). De app leest en schrijft daar gewone, leesbare bestanden.
- **Alleen Chrome en Edge op een computer.** In andere browsers toont de app een melding.
- Delen met anderen gaat via de PDF-export.

## Functies

Liedjes (bijsnijden, fades, BPM, export als wav/mp3) · poses en flows (core 1 t/m 5, richting, foto; een flow is pose A naar pose B met de beweging ertussen) · routines met versies en maximale duur · tijdlijn met slepen, snap (ook op de tel) en loop · uitvoerscherm met startaftelling, loop met pauze en pieptoon, tempo 50-100% en geluidjes · oefenlog · opnemen en synchroon terugkijken · PDF-export.

## Lokaal draaien

```bash
cd routinebuilder
npm install
npm run dev        # http://localhost:5173
```

Andere scripts:

```bash
npm run build      # typecheck + productiebuild naar dist/
npm test           # Vitest (pure logica)
npm run test:e2e   # Playwright-rooktest (gebruikt Microsoft Edge en een tijdelijke opslag in het geheugen)
```

De rooktest start de app met `?memory=1`: dan wordt een tijdelijke opslag in het geheugen gebruikt in plaats van een map. Dat is alleen bedoeld voor tests.

## Bouwen en publiceren op `harder-coaching.nl/routinebuilder`

```bash
cd routinebuilder
npm run build
```

Dit levert `routinebuilder/dist/`. Die map is volledig statisch en werkt zowel op een root als onder een subpad (`base: './'`, geen client-side router). Zet de inhoud van `dist/` op de website onder het pad `/routinebuilder/`.

Dit gebeurt automatisch: de workflow `.github/workflows/deploy.yml` test en bouwt de Routine Builder bij elke push naar `main` en zet het resultaat onder `/routinebuilder/` van de hoofdsite. Slagen de tests niet, dan wordt er niet gepubliceerd.

Handmatig kan ook: bouw de app en kopieer `routinebuilder/dist/` naar `dist/routinebuilder/` van de hoofdsite.

## Mapstructuur van de gebruiker

```
<gekozen map>/
  config.json        instellingen en schema-versie
  poses.json         bibliotheek met poses en flows
  liedjes.json       metadata van liedjes (naam, bestand, bpm, trim, fades, peaks)
  routines/<id>.json één bestand per routine, inclusief versies
  oefenlog.json      alle oefenruns
  liedjes/           originele audiobestanden (worden nooit aangepast)
  foto/              foto's bij poses (verkleind tot max 800 px)
  opnames/           video-opnames van oefenruns
  exports/           geëxporteerde audio (wav/mp3) en PDF's
  Logo.png           optioneel: wordt in de header getoond
```

Alle JSON bevat `schemaVersion`. Bij een toekomstige migratie wordt eerst een kopie `<naam>.bak-<datum>.json` gemaakt. Is een bestand beschadigd, dan toont de app een foutmelding en wordt er niets overschreven.

## Browsers

Chrome en Edge (computer). Safari, Firefox en mobiele browsers hebben geen `showDirectoryPicker` en worden niet ondersteund.

## Structuur van de code

```
src/
  storage/   Storage-interface, File System Access- en in-memory-implementatie, laden/opslaan/migraties
  model/     types, seed-poses, poselabel, filters, migraties
  lib/       pure logica: tijdlijn (fit/resize/snap), planning van geluidjes, pdf, oefenlog
  audio/     trim/fades, peaks, player, oefenmotor, wav- en mp3-encoding, export
  components/ screens/   de interface
tests/       Vitest      e2e/   Playwright
```

Zie ook `BESLISSINGEN.md` voor de keuzes die tijdens het bouwen zijn gemaakt.
