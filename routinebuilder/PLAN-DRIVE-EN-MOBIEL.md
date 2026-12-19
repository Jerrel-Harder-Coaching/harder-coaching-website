# Plan: Google Drive-opslag en telefoongebruik

Status: **nog niet gebouwd**, bewaard om later op te pakken.

## Aanleiding en uitgangspunten
De app gebruikt nu een lokale map via `showDirectoryPicker`. Die API bestaat niet in mobiele browsers, dus op een telefoon werkt de app niet. De `Storage`-interface is bedoeld om dit op te vangen: er komt een tweede implementatie bij, de rest van de app blijft gelijk.

Gekozen richting (optie A, zonder backend), op basis van deze antwoorden:
- Gebruik: voor nu alleen de eigenaar, later mogelijk openbaar.
- Telefoon: oefenen en terugkijken, plus kleine aanpassingen. Bewerken op de tijdlijn hoeft niet.
- Geen delen of meekijken door een coach.

Uitgangspunten:
- **Twee opslagmodi, één app:** "Op deze computer" (zoals nu) en "Google Drive". Op een telefoon is alleen Drive mogelijk. Daarmee vervalt de "alleen Chrome/Edge"-melding, want met Drive werkt de app ook in Safari, Chrome Android en Firefox.
- **Tijdens het oefenen is geen netwerk nodig.** Liedjes en foto's staan eerst in een lokale cache.
- **Op de telefoon geen slepen op de tijdlijn.** Daar komt een compacte weergave voor kleine aanpassingen.

## Wat de eigenaar zelf moet regelen: Google Cloud (ongeveer 15 minuten)
1. Maak een project aan in Google Cloud Console en zet de Drive API aan.
2. Stel het OAuth-consent-scherm in als "External" met alleen de scope `drive.file`. Die ziet alleen bestanden die de app zelf aanmaakt, niet de rest van de Drive.
3. Maak een OAuth Client ID (type Web) met als toegestane origins `https://harder-coaching.nl` en `http://localhost:5173`.
4. Het Client ID is een publieke waarde en mag in de code.
5. Zolang de app op "Testing" staat, werkt hij voor aangewezen testgebruikers en moet de toestemming mogelijk wekelijks worden vernieuwd. Bij openbaar maken: zet hem op "Production" en zorg voor een privacypagina. Bij deze scope is waarschijnlijk geen zware Google-verificatie nodig; dat moet bij het instellen worden gecontroleerd.

## Bouwfases

### Fase 1 - Inloggen en `DriveStorage`
- Nieuwe `DriveStorage` achter de bestaande `Storage`-interface, met dezelfde mapstructuur in een map "Routine Builder" in de Drive.
- Inloggen via Google Identity Services. Dat script komt van Google en is het enige externe script; het laadt alleen in Drive-modus.
- Modus kiezen bij het opstarten en onthouden. `?memory=1` blijft bestaan voor tests.
- De bestaande opslagtests draaien op beide implementaties (met een nagebootste Drive).

### Fase 2 - Cache, offline en conflicten
- Lokale cache (IndexedDB) tussen app en Drive: snel lezen, en offline werken. De Saver wacht langer voor het schrijven (ongeveer 1,5 s) en zet wijzigingen in een wachtrij. De statusindicator krijgt "Offline, wacht op verbinding".
- Per routine een knop "Offline beschikbaar maken" die liedje en foto's vooraf ophaalt.
- Conflict (laptop en telefoon wijzigden dezelfde routine): de gebruiker kiest tussen de eigen versie en de Drive-versie. Het oefenlog wordt samengevoegd op run-id, want dat bestand wordt alleen aangevuld.

### Fase 3 - Migratie en grote bestanden
- De bestaande lokale map is voor de app onzichtbaar, want met `drive.file` ziet hij alleen eigen bestanden. Daarom komt er op de laptop een knop "Lokale map naar Drive kopiëren".
- Uploads van liedjes en foto's. Opnames gaan in stukken naar Drive via een resumable upload, zodat ze niet in het geheugen blijven staan.
- Opnames: voorkeur voor mp4 boven webm (iPhones spelen webm niet altijd af), met een lagere bitrate (ongeveer 20 MB per minuut). Terugkijken downloadt de opname eerst, met voortgang.

### Fase 4 - Telefoon: PWA en touch
- Installeerbaar op het beginscherm, met een service worker zodat de app ook offline opent. Moet blijven werken onder `/routinebuilder/`.
- Responsive layout met een onderbalk met tabs.
- Uitvoerscherm met touchknoppen: pauze, plus/min 5 s, vorig/volgend blok, loop A/B/aan/uit, tempo, geluidjes aan/uit. Daarbij een Wake Lock zodat het scherm aan blijft, en een liggende weergave.
- Compacte editor: tijdlijn alleen-lezen (de `readOnly`-modus bestaat al) en een cue-lijst met bewerkbare notitie, start en duur (met +/- knoppen). Verder van versie wisselen en de maximale duur aanpassen. Blokken toevoegen en slepen blijft laptop-only.
- Terugkijken: video en tijdlijn onder elkaar.
- Audiofix voor iPhone: de player zet het volume nu via `audio.volume`. iOS negeert dat volgens de huidige kennis, waardoor fades en liedvolume op iPhone niet zouden werken. Daarom het volume sturen via een `GainNode` (maakt de fades ook preciezer). Verifiëren op een echt toestel.

### Fase 5 - Testen en documentatie
- Vitest-contracttests voor beide opslagimplementaties, plus een Playwright-rooktest met een nagebootste Drive.
- Echte test op de telefoon: inloggen, offline oefenen, opnemen, terugkijken.
- README, BESLISSINGEN.md en een korte privacytekst bijwerken. De belofte "geen externe requests" geldt dan alleen nog voor de lokale modus.

## Risico's
- **Inlog op iPhone:** een access token duurt ongeveer een uur. Stil verlengen werkt in Safari soms niet zonder tik. Aanpak: bij elke tik op "Oefenen" de token controleren en verversen. Tijdens de run is geen netwerk nodig en het oefenlog wordt daarna weggeschreven.
- **Als dat toch irriteert:** een kleine proxy (bijvoorbeeld een Cloudflare Worker) die de refresh-token vasthoudt. Dat is het enige backend-onderdeel in dit plan, en alleen als nodig.
- **Schermvergrendeling** stopt audio in de browser. Wake Lock vangt dat grotendeels op; op iPhone kan het gedrag tegenvallen.
- **Grote opnames** zijn traag over mobiel. Kort houden, of alleen op de laptop opnemen.

## Inschatting
Ongeveer 5 tot 7 werkdagen in totaal. Fase 1 en 2 zijn samen ongeveer de helft en geven al werkende Drive-opslag op de laptop.

## Openstaande vragen voor de start
1. iPhone of Android? Dat bepaalt of de iOS-specifieke audiofixes nodig zijn en op welk toestel de test gebeurt.
2. Akkoord met mp4 als voorkeursformaat voor opnames?
3. Is "alleen Drive" op de telefoon goed, en op de laptop kiezen tussen lokaal en Drive?

## Alternatieven die zijn afgewogen
- **Echte backend (Supabase of Firebase):** alleen nodig bij accounts, delen of meekijken door een coach. Brengt AVG-verplichtingen (verwerker van beelden), opslagkosten en muziek met auteursrecht op eigen infrastructuur met zich mee. GitHub Pages is alleen statisch: een backend is altijd een apart extern onderdeel, met beveiliging server-side (login plus Row-Level Security) en data die nooit in de repo staat.
- **Eigen server (VPS, Cloudflare Workers, Azure):** volledige controle, maar veel meer werk en onderhoud.
- **Zonder bouwen:** de mp3 met fades en de PDF exporteren naar Drive en op de telefoon openen. Dan alleen afspelen en lezen, zonder tonen of loop.
