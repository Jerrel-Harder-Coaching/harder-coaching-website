import { bonden, categorieen, wedstrijden } from './data.js'
import { deadlineVoorbij, filterWedstrijden, isGeweest } from './match.js'

export const MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december']
export const LANDEN = { NL: 'Nederland', BE: 'België', LU: 'Luxemburg' }

export const bond = (id) => bonden.find((b) => b.id === id)
// een keuze Heren/Dames verschijnt pas weer als beide iets tonen
export const GESLACHTEN = [['m', 'Heren', 'Man'], ['v', 'Dames', 'Vrouw']].filter(([g]) => categorieen.some((c) => c.geslacht === g))
export const cat = (id) => categorieen.find((c) => c.id === id)
export const kortUrl = (u) => u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
export const dag = (iso) => `${Number(iso.slice(8))} ${MAANDEN[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`
export const komend = (id, vandaag) => filterWedstrijden(wedstrijden, bonden, { bond: id }).filter((w) => !isGeweest(w, vandaag))
export const deadline = (w, vandaag) => !w.deadline
  ? 'Deadline niet bekend, check bij de bond'
  : (deadlineVoorbij(w, vandaag) ? 'Inschrijving gesloten op ' : 'Inschrijven t/m ') + dag(w.deadline)
export const periode = (w) => dag(w.datum) + (w.eindDatum ? ` t/m ${dag(w.eindDatum)}` : '')

const nl = (n) => String(n).replace('.', ',')
const bereik = (min, max, eenheid) => min != null && max != null ? `${nl(min)}-${nl(max)} ${eenheid}`
  : min != null ? `vanaf ${nl(min)} ${eenheid}` : max != null ? `tot ${nl(max)} ${eenheid}` : ''
export const klasLabel = (k) => {
  const d = [bereik(k.minLengte, k.maxLengte, 'cm'), bereik(k.minLeeftijd, k.maxLeeftijd, 'jaar'), k.gewicht].filter(Boolean).join('; ')
  return d ? `${k.naam} (${d})` : k.naam
}

export const onderdeelVan = (a) => ({
  naam: a.naamBijBond,
  klassen: a.klassen.length ? a.klassen.map(klasLabel) : ['Check bij de bond'],
  criteria: a.criteria || 'Onbekend, check bij de bond',
  poses: a.poses || ['Onbekend, check bij de bond'],
  kleding: a.kleding || 'Onbekend, check bij de bond',
  bron: a.bron,
})

export function Link({ href, className = 'url', children }) {
  return <a className={className} href={href} target="_blank" rel="noopener noreferrer">{children}</a>
}
export const BondLink = ({ b }) => <Link href={b.website}>{kortUrl(b.website)}</Link>
export const KostenLink = ({ b }) => <Link href={b.kostenUrl}>Kosten: bekijk op de officiële pagina van {b.kort}</Link>

export function Badge({ tested }) {
  const [tekst, soort] = tested === 'ja' ? ['Natural (getest)', 'ok'] : tested === 'deels' ? ['Deels getest', 'mid']
    : tested === 'nee' ? ['Niet getest', ''] : ['Testbeleid onbekend', 'mid']
  return <span className={`badge ${soort}`}>{tekst}</span>
}

export function Chip({ on, onClick, children }) {
  return <button type="button" className="chip" aria-pressed={on} onClick={onClick}>{children}</button>
}

// opties: [[waarde, label]]
export function Chips({ label, opties, waarde, kies }) {
  return (
    <div className="chips" role="group" aria-label={label}>
      {opties.map(([v, tekst]) => <Chip key={String(v)} on={waarde === v} onClick={() => kies(v)}>{tekst}</Chip>)}
    </div>
  )
}

export const Punten = ({ items }) => <ul>{items.map((p, i) => <li key={i}>{p}</li>)}</ul>

export function Kop({ eyebrow, titel, children }) {
  return <header><span className="eyebrow">{eyebrow}</span><h1>{titel}</h1><p className="muted">{children}</p></header>
}

export function Cta({ categorie, zin }) {
  const tekst = `Hoi! Ik wil graag een kennismaking plannen voor posingcoaching. ${zin}`
  return (
    <aside className="card tonal">
      <span className="eyebrow">Posingcoaching</span>
      <h2>Hulp nodig met posen voor {categorie ? categorie.naam : 'jouw categorie'}?</h2>
      <p>Poses verschillen per bond. Wij oefenen met je wat de jury bij jouw keuze wil zien.</p>
      <Link className="btn" href={`https://wa.me/31613281996?text=${encodeURIComponent(tekst)}`}>Plan een kennismaking</Link>
    </aside>
  )
}

export function Show({ w, vandaag }) {
  return (
    <>
      <strong>{w.naam}</strong>
      <div>{periode(w)} · {w.plaats} ({w.land})</div>
      <div>{deadline(w, vandaag)}</div>
      <div className="muted">{w.letOp}</div>
      {w.url && <Link href={w.url}>Info over deze wedstrijd</Link>}
    </>
  )
}

export function Onderdeel({ o }) {
  return (
    <>
      <dl>
        <dt>Klassen</dt><dd><Punten items={o.klassen} /></dd>
        <dt>Jurycriteria</dt><dd>{o.criteria}</dd>
        <dt>Verplichte poses</dt><dd><Punten items={o.poses} /></dd>
        <dt>Kleding</dt><dd>{o.kleding}</dd>
      </dl>
      <Link href={o.bron}>Bron</Link>
    </>
  )
}
