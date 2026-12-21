# Beslissingen

Keuzes die niet (volledig) in de bouwopdracht stonden, en waarom.

## Opzet
- **Submap `routinebuilder/` als losse Vite-app.** De repo bevat de live Harder Coaching website (root-build, GitHub Pages, CNAME). Een tweede app in de root zou die overschrijven. De app heeft daarom een eigen `package.json`; de bestaande site is niet aangeraakt.
- **`BOUWOPDRACHT.md` en `referentie/` ontbraken in de repo** toen de bouw startte. De huisstijl is daarom gebouwd vanuit de beschrijving in de opdracht (kleuren, Oswald/Manrope, kaarten, knoppen, header). De seed-poses komen uit de lijst in de opdracht. Vergelijk de look en feel nog met Kaizen als de referentie beschikbaar is.
- **Hosting:** `deploy.yml` bouwt en test de Routine Builder mee en zet hem onder `/routinebuilder/`.
- **Testmodus `?memory=1`** gebruikt de in-memory `Storage`, zodat de Playwright-rooktest zonder mappenkiezer kan draaien.

## Data
- `beatOffset` is de tijd van de eerste tel **vanaf het begin van het getrimde stuk**, net als `Item.start`.
- Peaks (1000 waarden) staan in `liedjes.json` bij het liedje.
- Een liedje uit de lijst halen laat het audiobestand in `liedjes/` staan (het origineel wordt nooit aangeraakt). Verwijderen wordt geweigerd zolang een routine het gebruikt.
- Foto's worden altijd als jpg opgeslagen (max 800 px, kwaliteit 0,85).
- Opslaan van een pose kan met naam, tag of foto. Een flow heeft altijd een begin- en een eindpose nodig.
- Flows worden in het zijpaneel van de tijdlijn niet weggefilterd door de core/richting-filters (ze hebben die tags niet).
- Een transitie op zichzelf zegt niets, dus die heet nu een flow: twee poses met een transitie ertussen. Intern blijft het type `transitie` (met `van` en `naar`), zodat bestaande data blijft werken. De naam is standaard "A → B" en volgt hernoemde poses. Eigen aanwijzingen over hoe je een overgang inzet zijn losse opmerkingen op de tijdlijn (toets C), geen flow.
- De standaardduur van een pose is geen invoerveld meer; de lengte van een blok bepaal je op de tijdlijn. Het veld blijft intern als beginlengte.
- Elke routine onthoudt zijn zoom en scrollpositie in de Editor (`weergave`).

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

## Redesign (Material Design 3 op de Harder Coaching huisstijl)
- **Vast gebleven:** alle merkkleuren (`#780000`, `#5a0000`, `#ff8a8a`, `#4a6d3f`, `#f0a92c`, `#111`, `#1c1c1c`, `#f2f2f2`, `#f8e9dc`), Oswald Bold en Manrope 300/800 met dezelfde gebruikswijze (koppen en cijfers in Oswald, eyebrows in Manrope 800 met 2,5 px letterspatiëring, het rode streepje onder de paginatitel), en het logo (het bestaande Harder Coaching-logo uit `public/images/` is als asset meegenomen; een `Logo.png` in de gekozen map blijft voorrang houden).
- **Tokens** staan bovenaan `src/styles.css`: kleurrollen (`--primary`, `--primary-container` = warm accent, `--surface`, `--outline`, `--inverse`, ...), spacing (4 px-raster), vormen (6/10/16/24 px), elevation (3 niveaus), componenthoogtes (40 px, 48 px op touch) en beweging (0,15 en 0,25 s). De extra neutrale tinten (`#f7f7f7`, `#ebebeb`, `#cfcfcf`, `#e4e4e4`) zijn afgeleid van het lichtgrijs en wit voor randen en verdiepte vlakken.
- **Material 3 toegepast zoals gekend uit de richtlijnen (niet live geraadpleegd):** navigation rail op desktop en navigation bar onderaan op mobiel, filled/tonal/outlined/text-knoppen met state layers (8% hover, 14% pressed), segmented buttons voor tempo, filter chips, switches, dialogs met scrim, snackbars. Eigen interpretatie: strakke vormen (knoppen 10 px in plaats van pillen), tonal knoppen in het warme accent, donkere rail in plaats van een gekleurde surface.
- **Iconen:** één eigen set van 40 lijn-iconen in `src/ui/Icon.tsx` (24 px, 2 px lijn, ronde uiteinden). Geen icon-dependency. Dit wijkt bewust af van de oorspronkelijke opdracht ("geen iconen"); de redesign-opdracht vraagt om een consistente icon library.
- **UX:** `alert`, `confirm` en `prompt` zijn vervangen door dialogs en snackbars (`src/ui/Ui.tsx`) met focus-trap en Esc. Routinekaarten tonen duur, voortgang tegenover de maximale duur en een directe Oefenen-knop. Het Poses-scherm scheidt poses en transities. De editor heeft een transportbalk met tempo als segmented control, een statistiekkaart met voortgangsbalk, en een inspector die verschijnt bij een geselecteerd blok. Het uitvoerscherm heeft touch-knoppen (±5 s, vorig/volgend blok, loop A/B) naast de sneltoetsen. Lege schermen hebben een uitleg en een vervolgstap.
- **Responsive:** onder 840 px verdwijnt de rail voor een topbalk en onderbalk. De editor stapelt het poses-paneel onder de tijdlijn. Een Playwright-test controleert dat er op mobiel, tablet en desktop geen horizontale overflow is.
- **Toegankelijkheid:** alle tekst/achtergrond-combinaties zijn gecontroleerd op minimaal 4,5:1 (laagste: placeholdertekst 4,6:1), zichtbare focusring (rood, lichtrood op donker), `prefers-reduced-motion` wordt gerespecteerd.
- **Niet gedaan:** de app is op een telefoon nog niet bruikbaar (de opslag via een lokale map werkt daar niet); het responsive ontwerp is daar wel op voorbereid. Zie `PLAN-DRIVE-EN-MOBIEL.md`.
- **Ongedaan maken (Editor):** per routine, in het geheugen (tot 100 stappen, weg bij het verlaten van de Editor). Wijzigingen vlak na elkaar, zoals slepen of typen, tellen als één stap. Zoom en scrollpositie en wijzigingen aan muziekpunten (die horen bij het liedje) doen niet mee.
- **Meerdere blokken:** Shift/Ctrl+klik of een kader slepen in de blokkenbaan; samen slepen houdt de onderlinge afstand en stopt tegen buren (`moveGroep`).
- **Feedback:** knop of toets F (ook tijdens het oefenen, de muziek loopt door) voegt een notitie toe aan `feedback.md` in de gekozen map, met soort (Lastig, Kapot of Wens), scherm, routine en afspeelpositie.
