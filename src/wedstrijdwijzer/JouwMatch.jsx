import { useState } from 'react'
import { aanbod, bonden, categorieen } from './data.js'
import { zoekBonden } from './match.js'
import { Badge, BondLink, Chips, Cta, Kop, KostenLink, Onderdeel, Punten, Show, cat, klasLabel, komend, onderdeelVan, GESLACHTEN } from './ui.jsx'

// buiten dit bereik (bijv. half getypt) telt een getal als niet ingevuld
const getal = (tekst, min, max) => {
  const n = Number(tekst)
  return tekst !== '' && n >= min && n <= max ? n : null
}

function Resultaat({ r: { bond: b, items, onbekendAanbod }, onzeker, vandaag }) {
  const volgende = komend(b.id, vandaag)[0]
  return (
    <article className="card">
      <div className="row"><h3>{b.naam}</h3><Badge tested={b.tested} /></div>
      <BondLink b={b} />
      {onzeker && <p className="muted">Niet (volledig) als natural bevestigd. Controleer dit bij de bond.</p>}
      <div className="cols">
        <div>
          <span className="eyebrow">Jouw klassen</span>
          {items.map(({ aanbod: a, klassen }) => (
            <div key={a.categorie + a.naamBijBond}>
              <p><strong>{a.naamBijBond}</strong></p>
              <Punten items={klassen.length ? klassen.map(klasLabel) : ['Check bij de bond']} />
            </div>
          ))}
          {onbekendAanbod && <p>Aanbod onbekend, check bij de bond.</p>}
        </div>
        <div>
          <span className="eyebrow">Eerstvolgende show</span>
          {volgende ? <Show w={volgende} vandaag={vandaag} /> : <p>Nog geen datum bekend, check bij de bond.</p>}
        </div>
        <div><span className="eyebrow">Kosten</span><KostenLink b={b} /></div>
      </div>
      <details>
        <summary>Regels, poses en kleding</summary>
        {items.map(({ aanbod: a }) => (
          <div key={a.categorie + a.naamBijBond}><h3>{a.naamBijBond}</h3><Onderdeel o={onderdeelVan(a)} /></div>
        ))}
      </details>
    </article>
  )
}

export default function JouwMatch({ vandaag }) {
  const [s, setS] = useState({ geslacht: 'm', categorie: 'classic-physique', natural: false, leeftijd: '', lengte: '', eerste: null })
  const set = (patch) => setS((oud) => ({ ...oud, ...patch }))
  const gekozen = s.categorie ? cat(s.categorie) : null
  const res = zoekBonden({ bonden, categorieen, aanbod }, {
    geslacht: s.geslacht,
    categorie: s.categorie || null,
    natural: s.natural,
    leeftijd: getal(s.leeftijd, 10, 99),
    lengte: getal(s.lengte, 100, 250),
    eersteWedstrijd: s.eerste,
  })
  const aantal = res.passend.length + res.onzeker.length

  return (
    <>
      <Kop eyebrow="Keuzehulp 2027" titel="Jouw match">Beantwoord wat je weet. Het resultaat past zich direct aan.</Kop>
      <div className="match">
        <section className="card" aria-label="Vragen">
          {GESLACHTEN.length > 1 && (
            <fieldset>
              <legend>Geslacht</legend>
              <Chips label="Geslacht" opties={GESLACHTEN.map(([g, , enkel]) => [g, enkel])} waarde={s.geslacht} kies={(geslacht) => set({ geslacht, categorie: '' })} />
            </fieldset>
          )}
          <fieldset>
            <legend>Categorie</legend>
            <Chips label="Categorie" waarde={s.categorie} kies={(categorie) => set({ categorie })}
              opties={[['', 'Weet ik niet'], ...categorieen.filter((c) => c.geslacht === s.geslacht).map((c) => [c.id, c.naam])]} />
            <p className="muted">{gekozen ? `${gekozen.uitleg} ${gekozen.voorWie}` : 'Kies een categorie voor uitleg, of laat open om alles te zien.'}</p>
          </fieldset>
          <fieldset>
            <legend>Alleen natural?</legend>
            <Chips label="Natural" opties={[[true, 'Ja'], [false, 'Maakt niet uit']]} waarde={s.natural} kies={(natural) => set({ natural })} />
          </fieldset>
          <div className="row boven">
            <label className="field">Leeftijd<input type="number" min="10" max="99" value={s.leeftijd} onChange={(e) => set({ leeftijd: e.target.value })} /></label>
            <label className="field">Lengte (cm)<input type="number" min="100" max="250" value={s.lengte} onChange={(e) => set({ lengte: e.target.value })} /></label>
          </div>
          <fieldset>
            <legend>Eerste wedstrijd?</legend>
            <Chips label="Eerste wedstrijd" opties={[[true, 'Ja'], [false, 'Nee'], [null, 'Sla over']]} waarde={s.eerste} kies={(eerste) => set({ eerste })} />
          </fieldset>
        </section>
        <div className="stack">
          <h2 role="status">{aantal} {aantal === 1 ? 'bond past' : 'bonden passen'} bij je antwoorden</h2>
          {res.passend.map((r) => <Resultaat key={r.bond.id} r={r} vandaag={vandaag} />)}
          {res.onzeker.map((r) => <Resultaat key={r.bond.id} r={r} onzeker vandaag={vandaag} />)}
          <Cta categorie={gekozen} zin={gekozen ? `Mijn categorie: ${gekozen.naam}.` : 'Ik weet nog niet welke categorie bij mij past.'} />
        </div>
      </div>
    </>
  )
}
