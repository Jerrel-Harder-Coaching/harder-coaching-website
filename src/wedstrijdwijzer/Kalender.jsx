import { useState } from 'react'
import { bonden, wedstrijden } from './data.js'
import { filterWedstrijden, isGeweest, perMaand } from './match.js'
import { BondLink, Chip, Chips, Kop, LANDEN, Link, MAANDEN, bond, deadline, periode } from './ui.jsx'

const DAGEN = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za']

export default function Kalender({ vandaag }) {
  const [f, setF] = useState({ bond: '', land: '', natural: false })
  const set = (patch) => setF((oud) => ({ ...oud, ...patch }))
  const lijst = filterWedstrijden(wedstrijden, bonden, f).filter((w) => !isGeweest(w, vandaag))
  return (
    <>
      <Kop eyebrow="Seizoen 2027" titel="Kalender">Data kunnen wijzigen; controleer altijd bij de bond.</Kop>
      <section className="card">
        <Chips label="Bond" opties={[['', 'Alle bonden'], ...bonden.map((b) => [b.id, b.kort])]} waarde={f.bond} kies={(v) => set({ bond: v })} />
        <Chips label="Land" opties={[['', 'Alle landen'], ...Object.entries(LANDEN)]} waarde={f.land} kies={(land) => set({ land })} />
        <div className="chips"><Chip on={f.natural} onClick={() => set({ natural: !f.natural })}>Alleen natural</Chip></div>
      </section>
      <p role="status">{lijst.length} {lijst.length === 1 ? 'wedstrijd' : 'wedstrijden'}</p>
      {perMaand(lijst).map(([maand, shows]) => (
        <section className="stack maand" key={maand}>
          <h2>{MAANDEN[Number(maand.slice(5)) - 1]} {maand.slice(0, 4)}</h2>
          {shows.map((w) => (
            <details className="card" key={w.bond + w.datum + w.naam}>
              <summary>
                <span className="dagnr">{DAGEN[new Date(`${w.datum}T12:00:00`).getDay()]} {Number(w.datum.slice(8))}</span> {w.naam}{' '}
                <span className="muted">· {w.plaats} ({w.land}) · {bond(w.bond).kort}</span>{' '}
                <span className="muted">{w.letOp?.includes('voorbehoud') && 'onder voorbehoud'}</span>
              </summary>
              <div className="detail">
                <div>{periode(w)} · {w.type}</div>
                <div>{deadline(w, vandaag)}</div>
                <div className="muted">{w.letOp}</div>
                {w.url && <div><Link href={w.url}>Info over deze wedstrijd</Link></div>}
                <BondLink b={bond(w.bond)} />
              </div>
            </details>
          ))}
        </section>
      ))}
    </>
  )
}
