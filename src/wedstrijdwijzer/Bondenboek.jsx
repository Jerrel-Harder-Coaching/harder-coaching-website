import { useState } from 'react'
import { aanbod, bonden } from './data.js'
import { Badge, BondLink, Chips, Kop, KostenLink, LANDEN, Link, Onderdeel, Show, bond, cat, komend, kortUrl, onderdeelVan, GESLACHTEN } from './ui.jsx'

export default function Bondenboek({ vandaag }) {
  const [id, setId] = useState(bonden[0].id)
  const b = bond(id)
  const shows = komend(id, vandaag)
  return (
    <>
      <Kop eyebrow="Per bond" titel="Bondenboek">Kies een bond en zie alles op een rij.</Kop>
      <Chips label="Bond" opties={bonden.map((x) => [x.id, x.kort])} waarde={id} kies={setId} />
      <section className="card">
        <div className="row"><h2>{b.naam}</h2><Badge tested={b.tested} /></div>
        <BondLink b={b} />
        <dl>
          <dt>Landen</dt><dd>{b.landen.map((l) => LANDEN[l]).join(', ')}</dd>
          <dt>Dopingtesten</dt><dd>{b.testing}</dd>
          <dt>Pro Card</dt><dd>{b.proCard}</dd>
          <dt>Goed om te weten</dt><dd>{b.opmerking}</dd>
        </dl>
      </section>
      <section className="card"><KostenLink b={b} /></section>
      <section className="card">
        <h2>Categorieën</h2>
        {GESLACHTEN.map(([geslacht, naam]) => (
          <div key={geslacht}>
            {GESLACHTEN.length > 1 && <span className="eyebrow">{naam}</span>}
            {aanbod.filter((a) => a.bond === id && cat(a.categorie).geslacht === geslacht).map((a) => (
              <details key={id + a.categorie + a.naamBijBond}>
                <summary>{a.naamBijBond}</summary>
                <p>{cat(a.categorie).uitleg}</p>
                <Onderdeel o={onderdeelVan(a)} />
              </details>
            ))}
          </div>
        ))}
      </section>
      <section className="card">
        <h2>Komende wedstrijden</h2>
        {!shows.length && <p>Nog geen datum bekend, check bij de bond.</p>}
        <div className="cols">{shows.map((w) => <div key={w.datum + w.naam}><Show w={w} vandaag={vandaag} /></div>)}</div>
      </section>
      <section className="card">
        <h2>Bronnen</h2>
        {b.bronnen.map((u) => <Link key={u} href={u}>{kortUrl(u)}</Link>)}
      </section>
    </>
  )
}
