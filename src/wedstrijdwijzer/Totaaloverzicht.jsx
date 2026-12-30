import { Fragment, useState } from 'react'
import { aanbod, bonden, categorieen } from './data.js'
import { ORDE, UITLEG, poseCellen } from './poses.js'
import { Badge, BondLink, Chip, Chips, Cta, Kop, KostenLink, Punten, bond, cat, komend, onderdeelVan } from './ui.jsx'

const AANBOD = aanbod.map((a, i) => ({ ...a, i, cellen: poseCellen(a) }))
const NIET_NATURAL = bonden.filter((b) => b.tested !== 'ja').map((b) => b.id)
const wissel = (lijst, x) => (lijst.includes(x) ? lijst.filter((y) => y !== x) : [...lijst, x])
const metDames = (a) => a.naamBijBond + (cat(a.categorie).geslacht === 'v' ? ' (dames)' : '')

const ONBEKEND = { mark: '?', alt: 'onbekend, check bij de bond' }
function poseCel(a, pose) {
  const c = a.cellen[pose]
  if (c) return c.opt ? { mark: '○', alt: 'optioneel', noot: c.noot } : { mark: '✓', alt: 'verplicht', noot: c.noot }
  return a.poses ? { mark: '–', alt: 'niet in de poselijst' } : ONBEKEND
}

function Cel({ mark, alt, noot, children }) {
  return (
    <div className="mc" role="cell">
      {mark && <><span className="mark" aria-hidden="true">{mark}</span><span className="sr">{alt}</span></>}
      {noot && <small>{noot}</small>}
      {children}
    </div>
  )
}

function Rij({ label, children }) {
  return <div className="mr" role="row"><div className="mh" role="rowheader">{label}</div>{children}</div>
}

function Matrix({ label, eerste, koppen, children }) {
  return (
    <div className="scroll" role="table" aria-label={label} tabIndex={0}>
      <div className="mr mkop" role="row">
        <div className="mh" role="columnheader">{eerste}</div>
        {koppen.map(({ b, sub, key }) => (
          <div className="mc" role="columnheader" key={key}><strong>{b.kort}</strong><span>{sub}</span><BondLink b={b} /></div>
        ))}
      </div>
      {children}
    </div>
  )
}

export default function Totaaloverzicht({ vandaag }) {
  const [s, setS] = useState({
    view: 'over', geslacht: 'm', categorie: '', uit: [], bondId: bonden[0].id, sel: null, verschil: false, openPose: '',
    open: { crit: true, pose: true, klas: false, kled: false, feit: false },
  })
  const set = (patch) => setS((oud) => ({ ...oud, ...patch }))

  const over = s.view === 'over'
  const vanGeslacht = categorieen.filter((c) => c.geslacht === s.geslacht)
  const biedt = (b) => AANBOD.some((a) => a.bond === b.id && (s.categorie ? a.categorie === s.categorie : cat(a.categorie).geslacht === s.geslacht))
  const actief = bonden.filter((b) => biedt(b) && !s.uit.includes(b.id))
  const vanBond = AANBOD.filter((a) => a.bond === s.bondId && cat(a.categorie).geslacht === s.geslacht)
  const sel = s.sel || vanBond.slice(0, 3).map((a) => a.i)
  const alle = over && !s.categorie
  const cols = !over ? vanBond.filter((a) => sel.includes(a.i))
    : alle ? [] : AANBOD.filter((a) => a.categorie === s.categorie && !s.uit.includes(a.bond))
  const gekozen = over ? (s.categorie ? cat(s.categorie) : null)
    : new Set(cols.map((a) => a.categorie)).size === 1 ? cat(cols[0].categorie) : null

  let leeg = '', leegKnop = '', herstel = () => set({ uit: [] })
  if (over && !actief.length) {
    leeg = bonden.some(biedt) && s.uit.length < bonden.length
      ? `Geen van de gekozen bonden biedt ${gekozen ? gekozen.naam : 'dit'} aan.` : 'Alle bonden staan uit.'
    leegKnop = 'Alle bonden aanzetten'
  } else if (!over && !cols.length) {
    leeg = 'Er staat geen categorie aan.'
    leegKnop = `Toon alle categorieën van ${bond(s.bondId).kort}`
    herstel = () => set({ sel: vanBond.map((a) => a.i) })
  }

  const aantal = alle ? actief.length : cols.length
  const hint = aantal > 5 ? 'hint' : aantal > 1 ? 'hint smal' : 'weg'
  const koppen = alle ? actief.map((b) => ({ b, key: b.id })) : cols.map((a) => ({ b: bond(a.bond), sub: a.naamBijBond, key: a.i }))

  const sectie = (id, titel, inhoud) => (
    <>
      <div className="mr sec">
        <div className="balk">
          <button type="button" className="secbtn" aria-expanded={s.open[id]} onClick={() => set({ open: { ...s.open, [id]: !s.open[id] } })}>
            <span aria-hidden="true">{s.open[id] ? '▾' : '▸'}</span> {titel}
          </button>
        </div>
      </div>
      {s.open[id] && inhoud}
    </>
  )
  const tekstRij = (label, veld) => (
    <Rij label={label}>
      {cols.map((a) => {
        const v = onderdeelVan(a)[veld]
        return <Cel key={a.i}>{Array.isArray(v) ? <Punten items={v} /> : <span>{v}</span>}</Cel>
      })}
    </Rij>
  )
  const feitRij = (label, inhoud) => <Rij label={label}>{actief.map((b) => <Cel key={b.id}>{inhoud(b)}</Cel>)}</Rij>

  // posetabel: een rij per pose die bij minstens een kolom voorkomt
  const namen = ORDE.filter((p) => cols.some((a) => a.cellen[p]))
  const filteren = s.verschil && cols.length > 1
  const rijen = namen
    .map((p) => ({ pose: p, cellen: cols.map((a) => poseCel(a, p)) }))
    .filter((r) => !filteren || new Set(r.cellen.map((c) => c.mark + (c.noot || ''))).size > 1)
  const poseLeeg = filteren && !rijen.length ? 'Geen verschillen: de gekozen kolommen vragen dezelfde poses.'
    : !namen.length ? 'Van deze keuze zijn geen verplichte poses gepubliceerd, check bij de bond.'
      : s.verschil && cols.length < 2 ? 'Kies minstens twee kolommen om verschillen te zien.' : ''
  const zonderPoses = bonden.filter((b) => AANBOD.some((a) => a.bond === b.id && !a.poses))

  const poseRij = ({ pose, cellen }) => {
    const open = s.openPose === pose
    const waar = open ? bonden
      .map((b) => ({ b, lijst: AANBOD.filter((a) => a.bond === b.id && a.cellen[pose] && !a.cellen[pose].opt).map(metDames) }))
      .filter((x) => x.lijst.length) : []
    return (
      <Fragment key={pose}>
        <Rij label={
          <button type="button" className="pose" aria-expanded={open} onClick={() => set({ openPose: open ? '' : pose })}>
            <span aria-hidden="true">{open ? '▾' : '▸'}</span> {pose}
          </button>
        }>
          {cellen.map((c, i) => <Cel key={cols[i].i} {...c} />)}
        </Rij>
        {open && (
          <div className="mr" role="row">
            <div className="uit" role="cell">
              <p>{UITLEG[pose] || 'Geen beschrijving beschikbaar; vraag je bond of coach hoe deze pose moet.'}</p>
              {UITLEG[pose] && <p className="muted">Beschrijving van PNBA; de uitvoering kan per bond verschillen.</p>}
              <span className="eyebrow">Verplicht bij</span>
              {waar.map(({ b, lijst }) => <div key={b.id}><strong>{b.kort}</strong><Punten items={lijst} /><BondLink b={b} /></div>)}
              <p className="muted">Niet alle bonden publiceren hun poses:</p>
              {zonderPoses.map((b) => <div className="muted" key={b.id}>{b.kort}: check bij de bond <BondLink b={b} /></div>)}
            </div>
          </div>
        )}
      </Fragment>
    )
  }

  return (
    <>
      <Kop eyebrow="Vergelijk" titel="Totaaloverzicht">Kies heren of dames en een categorie, en zet bonden aan of uit.</Kop>
      <section className="card">
        <div className="row">
          <Chips label="Weergave" opties={[['over', 'Over bonden'], ['binnen', 'Binnen één bond']]} waarde={s.view} kies={(view) => set({ view })} />
          <Chips label="Heren of dames" opties={[['m', 'Heren'], ['v', 'Dames']]} waarde={s.geslacht} kies={(geslacht) => set({ geslacht, categorie: '', sel: null })} />
        </div>
        {over ? (
          <div className="stack">
            <fieldset>
              <legend>Categorie</legend>
              <Chips label="Categorie" opties={[['', 'Alle categorieën'], ...vanGeslacht.map((c) => [c.id, c.naam])]} waarde={s.categorie} kies={(categorie) => set({ categorie })} />
            </fieldset>
            <fieldset>
              <legend>Bonden (tik om te verbergen of te tonen)</legend>
              <div className="chips" role="group" aria-label="Bonden">
                {bonden.map((b) => {
                  const kan = biedt(b)
                  return (
                    <button type="button" key={b.id} className="chip bondchip" aria-pressed={kan && !s.uit.includes(b.id)} aria-disabled={!kan}
                      onClick={() => kan && set({ uit: wissel(s.uit, b.id) })}>
                      {b.kort}{!kan && <small>niet aangeboden</small>}
                    </button>
                  )
                })}
              </div>
              <div className="chips snelkeuze">
                <button type="button" className="chip snel" aria-pressed={!s.uit.length} onClick={() => set({ uit: [] })}>Alles</button>
                <button type="button" className="chip snel" onClick={() => set({ uit: NIET_NATURAL })}
                  aria-pressed={s.uit.length === NIET_NATURAL.length && NIET_NATURAL.every((x) => s.uit.includes(x))}>Alleen natural</button>
              </div>
            </fieldset>
          </div>
        ) : (
          <div className="stack">
            <fieldset>
              <legend>Bond</legend>
              <Chips label="Bond" opties={bonden.map((b) => [b.id, b.kort])} waarde={s.bondId} kies={(bondId) => set({ bondId, sel: null })} />
              <BondLink b={bond(s.bondId)} />
            </fieldset>
            <fieldset>
              <legend>Categorieën (kies er meerdere)</legend>
              <div className="chips" role="group" aria-label="Categorieën">
                {vanBond.map((a) => <Chip key={a.i} on={sel.includes(a.i)} onClick={() => set({ sel: wissel(sel, a.i) })}>{a.naamBijBond}</Chip>)}
              </div>
            </fieldset>
          </div>
        )}
      </section>

      <h2 role="status">{over ? (gekozen ? gekozen.naam : 'Alle categorieën') : `Binnen ${bond(s.bondId).kort}`}</h2>
      {over && gekozen && <p className="muted">{gekozen.uitleg}</p>}

      {leeg ? (
        <section className="card"><p>{leeg}</p><button type="button" className="btn" onClick={herstel}>{leegKnop}</button></section>
      ) : alle ? (
        <div className="stack">
          <p className="muted">Tik op een categorie om criteria, poses, klassen en kleding te vergelijken.</p>
          <p className={hint}>Veeg of scroll opzij voor meer bonden &rarr;</p>
          <Matrix label="Categorie per bond" eerste="Categorie" koppen={koppen}>
            {sectie('feit', 'Over de bonden: natural, Pro Card, wedstrijden', (
              <>
                {feitRij('Natural', (b) => <Badge tested={b.tested} />)}
                {feitRij('Pro Card', (b) => <span>{b.proCard}</span>)}
                {feitRij('Komende wedstrijden', (b) => <span>{komend(b.id, vandaag).length}</span>)}
                {feitRij('Kosten', (b) => <KostenLink b={b} />)}
              </>
            ))}
            {vanGeslacht.map((c) => (
              <Rij key={c.id} label={<button type="button" className="pose link" onClick={() => set({ categorie: c.id })}>{c.naam} &rsaquo;</button>}>
                {actief.map((b) => {
                  const eigen = AANBOD.filter((a) => a.bond === b.id && a.categorie === c.id).map((a) => a.naamBijBond).join(', ')
                  return eigen ? <Cel key={b.id} mark="✓" alt="aangeboden" noot={eigen} /> : <Cel key={b.id} mark="–" alt="niet aangeboden" />
                })}
              </Rij>
            ))}
          </Matrix>
        </div>
      ) : (
        <div className="stack">
          <p className={hint}>Veeg of scroll opzij voor meer kolommen &rarr;</p>
          <Matrix label="Vergelijking per categorie" eerste="Bond" koppen={koppen}>
            {sectie('crit', 'Jurycriteria', tekstRij('Jury let op', 'criteria'))}
            {sectie('pose', 'Verplichte poses', (
              <>
                <div className="mr">
                  <div className="balk">
                    <Chip on={s.verschil} onClick={() => set({ verschil: !s.verschil })}>Alleen verschillen</Chip>
                    <span className="muted">✓ verplicht · ○ optioneel · – niet in de poselijst · ? onbekend. Tik op een pose voor uitleg.</span>
                    <strong>{poseLeeg}</strong>
                  </div>
                </div>
                {rijen.map(poseRij)}
                {cols.some((a) => !a.poses) && (
                  <Rij label="Niet gepubliceerd">
                    {cols.map((a) => a.poses ? <Cel key={a.i}><span>zie de poses hierboven</span></Cel> : <Cel key={a.i} {...ONBEKEND} />)}
                  </Rij>
                )}
              </>
            ))}
            {sectie('klas', 'Klassen en limieten', tekstRij('Klassen', 'klassen'))}
            {sectie('kled', 'Kleding', tekstRij('Kleding', 'kleding'))}
          </Matrix>
        </div>
      )}
      <Cta categorie={gekozen} zin={gekozen ? `Mijn categorie: ${gekozen.naam}.` : 'Ik twijfel nog over mijn categorie.'} />
    </>
  )
}
