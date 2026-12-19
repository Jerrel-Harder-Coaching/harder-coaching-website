# Plan: UI opschonen volgens KISS

Uitgangspunt: alles wat blijft moet ergens aan bijdragen. Decoratie die geen informatie of actie toevoegt, gaat eruit. Merkkleuren, lettertypen en het logo blijven.

**Status: uitgevoerd.** (De voor/na-screenshots zijn niet bewaard.)

## Wat eruit gaat

| # | Element | Waarom weg | Wat blijft |
|---|---|---|---|
| 1 | Rode streep onder paginatitels (`.title-bar`) | Puur decoratie | De titel zelf |
| 2 | Eyebrow boven titels ("BIBLIOTHEEK", "SHOWTIME", "STAP 1") | De rail toont al waar je bent | In de Editor de liedjesnaam als gewone grijze regel |
| 3 | Icon badges in kaartkoppen (Liedjes, Instellingen, Editor, Oefenlog) | De kop zegt het al | Kopteksten |
| 4 | Woordmerk onder het logo in de rail | Het logo volstaat | Logo; naam blijft in de mobiele topbar |
| 5 | Dunne lijn na sectietitels ("POSES · 14") | Decoratie | Titel met aantal |
| 6 | Grijs fotoblok bij poses zonder foto | Neemt de helft van de kaart in voor niets | Compacte tekstkaart; met foto blijft de foto |
| 7 | Badge "Transitie" op de afbeelding | Transities staan al in een eigen sectie | Sectie "Transities" |
| 8 | Metric "Versies" op routinekaart | Meestal 1, geen waarde | Duur en aantal poses |
| 9 | Sneltoetsenrij in de Editor | Ruis bij elk bezoek | Sneltoetsen blijven werken; uitleg in tooltips (`title`) |
| 10 | Hint "Klik op een blok…" | Vanzelfsprekend | n.v.t. |
| 11 | Sluitknop (X) in inspector | Dubbel met Esc/klikken buiten blok | Esc en klik buiten het blok |
| 12 | Tempo- en Loop-pills in Uitvoeren | Staan al in de besturing eronder | Besturing |
| 13 | Sneltoetsregel in Uitvoeren | Zelfde als 9 | Tooltips |
| 14 | Drie metric-tegels in Oefenlog | Zwakke blokken-kaart en runlijst geven het inzicht | Zwakke blokken en runlijst |
| 15 | Tagline in het merkpaneel van de Gate | Geen functie | Logo en "Kies map" |
| 16 | (Optioneel) statuschip "Opgeslagen" | Pas relevant bij opslaan of fout | Alleen zichtbaar tijdens opslaan, bij fout of kort na opslaan |

## Bewust behouden

- Cue-lijst (eis uit de specificatie)
- Versie-select, filters, loop/snap/zoom
- Hoofdletter-labels bij velden (merkstijl)
- Tempo-segmented control
- Uitleg in empty states
- Voortgangsbalk t.o.v. max duur

## Uitvoering

1. `PageHead`: eyebrow en `.title-bar` weg. Editor krijgt een `subtitle`-prop.
2. Icon badges en hairlines uit `styles.css` en de schermen.
3. Poses: kaart zonder foto compact; transitiebadge weg.
4. Editor, Uitvoeren en Oefenlog: elementen 9 t/m 14 verwijderen, tooltips toevoegen.
5. Gate, rail en routinekaart opschonen.
6. `tsc`, Vitest en Playwright draaien; e2e-selectors aanpassen waar nodig.
