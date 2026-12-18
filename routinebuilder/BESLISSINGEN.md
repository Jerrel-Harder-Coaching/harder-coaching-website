# Beslissingen

Keuzes die niet (volledig) in de bouwopdracht stonden, en waarom.

## Opzet
- **Submap `routinebuilder/` als losse Vite-app.** De repo bevat de live Harder Coaching website (root-build, GitHub Pages, CNAME). Een tweede app in de root zou die overschrijven. De app heeft daarom een eigen `package.json`; de bestaande site is niet aangeraakt.
- **`BOUWOPDRACHT.md` en `referentie/` ontbraken in de repo** toen de bouw startte. De huisstijl is daarom gebouwd vanuit de beschrijving in de opdracht (kleuren, Oswald/Manrope, kaarten, knoppen, header). De seed-poses komen uit de lijst in de opdracht. Vergelijk de look en feel nog met Kaizen als de referentie beschikbaar is.
- **Hosting:** geen aanpassing van de bestaande `deploy.yml`. Wel een aparte workflow die alleen bouwt en `dist/` als artifact aanbiedt. De README beschrijft hoe je `dist/` onder `/routinebuilder/` publiceert.
- **Testmodus `?memory=1`** gebruikt de in-memory `Storage`, zodat de Playwright-rooktest zonder mappenkiezer kan draaien.

## Data
- `beatOffset` is de tijd van de eerste tel **vanaf het begin van het getrimde stuk**, net als `Item.start`.
- Peaks (1000 waarden) staan in `liedjes.json` bij het liedje.
- Een liedje uit de lijst halen laat het audiobestand in `liedjes/` staan (het origineel wordt nooit aangeraakt). Verwijderen wordt geweigerd zolang een routine het gebruikt.
- Foto's worden altijd als jpg opgeslagen (max 800 px, kwaliteit 0,85).
- Opslaan van een pose kan met naam, tag of foto. Voor transities telt ook de beschrijving.
- Transities worden in het zijpaneel van de tijdlijn niet weggefilterd door de core/richting-filters (ze hebben die tags niet).

## Tijdlijn
- Blokken die niet passen op de gewenste plek schuiven naar de dichtstbijzijnde vrije plek; een nieuw blok wordt korter gemaakt als er te weinig ruimte is. Er is geen undo.
- **Maximale duur** telt vanaf het eerste blok (zelfde definitie als de teller: eerste tot laatste blok). Blokken die voorbij `eerste start + maximale duur` eindigen worden rood.
- De notitie van een blok valt terug op de notitie van de pose als er geen eigen notitie is ingevuld.
- Een klik op de liniaal springt, slepen op de liniaal kiest een loopbereik.
- Fades zijn lineair, in de preview en in de export.

## Afspelen en oefenen
- Tempo met behoud van toonhoogte gaat via een `HTMLAudioElement` (`preservesPitch`); fades worden daar via de elementvolume toegepast (25 ms-stappen).
- Geluidjes worden gepland met Web Audio: elke 25 ms wordt 150 ms (in echte tijd) vooruit gekeken en wordt liedtijd omgerekend naar AudioContext-tijd met het huidige tempo. Daardoor stapelt een afwijking zich niet op. De nauwkeurigheid wordt begrensd door de resolutie van `currentTime` van het audio-element (enkele tot tientallen ms).
- Transitietoon (660 Hz) klinkt bij het begin van een transitie, posetoon (880 Hz) bij het begin van een pose, dus op het moment dat je erin moet staan. Pieptonen (1040 Hz) voor de aftelling en loop-pauze klinken altijd, op het geluidjesvolume.
- Staat de loop tot het einde van het liedje, dan volgt ook daar de pauze en herstart.
- Esc sluit eerst het browser-fullscreen; Stoppen kan ook met de knop.

## Opnemen
- `liedStartOffset` is de tijd tussen het begin van de opname en de **eerste** start van het liedje. Bij een run met loop loopt terugkijken daarom alleen voor de eerste doorgang exact synchroon.
- De opname gaat zonder microfoon tenzij je die aanzet (de microfoon neemt anders de muziek op).
- "Niet bewaren" in het oefenlog verwijdert de bijbehorende opname.

## Export
- Audio wordt gerenderd met `OfflineAudioContext`; mp3 is 192 kbps. Er is alleen tijdens het coderen een voortgangsbalk, het renderen zelf heeft geen voortgang in de browser-API.
- `lamejs` heeft geen bruikbare ES-export; het wordt als gebundelde tekst geladen en lokaal geëvalueerd (geen netwerk). Het zit in een apart, lui geladen bestand.
- De PDF gebruikt Helvetica (Oswald/Manrope inbedden in jsPDF is onevenredig veel werk); kleuren volgen de huisstijl.

## Tests
- Vitest draait met `pool: 'forks'` omdat Vitest anders niet netjes afsluit onder Windows/Node 24.
- De Playwright-rooktest gebruikt Microsoft Edge (`channel: 'msedge'`).
