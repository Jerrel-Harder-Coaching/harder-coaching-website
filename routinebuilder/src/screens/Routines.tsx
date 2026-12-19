import { useState } from 'react'
import type { Nav } from '../App'
import { trimDuur } from '../audio/trim'
import { fmt, parseTime } from '../lib/format'
import { actieveVersie, dupliceerRoutine, nieuweRoutine } from '../lib/routines'
import { stats } from '../lib/timeline'
import { useApp } from '../store'
import { Icon } from '../ui/Icon'
import { Dialog, EmptyState, PageHead, useUi } from '../ui/Ui'

export function Routines({ nav }: { nav: Nav }) {
  const { data, update } = useApp()
  const ui = useUi()
  const [nieuw, setNieuw] = useState(false)
  const [naam, setNaam] = useState('')
  const [lied, setLied] = useState(data.songs[0]?.id ?? '')
  const [max, setMax] = useState('2:00')

  const maak = () => {
    const r = nieuweRoutine(naam.trim() || 'Nieuwe routine', lied, parseTime(max) ?? undefined)
    update([`routine:${r.id}`], (d) => ({ ...d, routines: [...d.routines, r] }))
    setNieuw(false); setNaam('')
    nav({ tab: 'routines', editor: r.id })
  }
  const dup = (id: string) => {
    const k = dupliceerRoutine(data.routines.find((x) => x.id === id)!)
    update([`routine:${k.id}`], (d) => ({ ...d, routines: [...d.routines, k] }))
    ui.toast(`"${k.naam}" is aangemaakt.`)
  }
  const del = async (id: string) => {
    const r = data.routines.find((x) => x.id === id)!
    if (!(await ui.bevestig({ titel: 'Routine verwijderen?', tekst: `"${r.naam}" wordt verwijderd, met al zijn versies.`, ja: 'Verwijderen', gevaar: true }))) return
    update([`del:${id}`], (d) => ({ ...d, routines: d.routines.filter((x) => x.id !== id) }))
    ui.toast('Routine verwijderd.')
  }

  return (
    <div>
      <PageHead titel="Routines" info={{ titel: 'Routines', children: <>
        <p>Een routine is een reeks poses en transities op een liedje. Hier maak je ze en open je ze om te bewerken of te oefenen.</p>
        <ul><li>Je hebt eerst een liedje nodig (tabblad <strong>Liedjes</strong>).</li><li>Open een routine om blokken op de tijdlijn te zetten.</li><li>Met <strong>Oefenen</strong> speel je de routine af, met aftelling, cues en geluidjes.</li><li>De <strong>PDF</strong> geeft een overzicht dat je kunt uitprinten of delen.</li></ul></> }}>
        <button className="btn icon-l" disabled={!data.songs.length} onClick={() => setNieuw(true)}><Icon naam="plus" size={20} />Nieuwe routine</button>
      </PageHead>
      {!data.songs.length ? (
        <div className="card"><EmptyState icoon="music" titel="Eerst een liedje" actie={<button className="btn" onClick={() => nav({ tab: 'liedjes' })}>Naar liedjes</button>}>
          Een routine hoort bij een liedje. Voeg eerst een liedje toe, dan kun je je routine maken en poses op de muziek zetten.</EmptyState></div>
      ) : data.routines.length === 0 ? (
        <div className="card"><EmptyState icoon="routines" titel="Nog geen routines" actie={<button className="btn icon-l" onClick={() => setNieuw(true)}><Icon naam="plus" size={20} />Nieuwe routine</button>}>
          Maak je eerste routine en zet poses en transities op de muziek.</EmptyState></div>
      ) : (
        <div className="grid-cards">
          {data.routines.map((r) => {
            const song = data.songs.find((s) => s.id === r.liedId)
            const v = actieveVersie(r)
            const st = stats(v.items, data.poses)
            const over = !!r.maxDuur && st.totaal > r.maxDuur + 1e-6
            return (
              <article key={r.id} className="card routine-kaart">
                <div>
                  <h3 style={{ fontSize: '1.3rem' }}>{r.naam}</h3>
                  <div className="meta" style={{ marginTop: 6 }}><Icon naam="music" size={16} />{song ? `${song.naam} · ${fmt(trimDuur(song))}` : 'Liedje ontbreekt'}</div>
                </div>
                <div className="metrics">
                  <div className={`metric ${over ? 'over' : ''}`}><div className="v">{fmt(st.totaal)}</div><div className="l">Duur</div></div>
                  <div className="metric"><div className="v">{st.poses}</div><div className="l">Poses</div></div>
                  {r.versies.length > 1 && <div className="metric"><div className="v">{r.versies.length}</div><div className="l">Versies</div></div>}
                </div>
                {r.maxDuur ? <div><div className={`progress ${over ? 'over' : ''}`} role="img" aria-label={`${fmt(st.totaal)} van maximaal ${fmt(r.maxDuur)}`}><div style={{ width: `${Math.min(100, (st.totaal / r.maxDuur) * 100)}%` }} /></div>
                  <div className="small muted" style={{ marginTop: 4 }}>Max {fmt(r.maxDuur)}{over ? ` · ${fmt(st.totaal - r.maxDuur)} te lang` : ''}</div></div> : null}
                <div className="kaart-acties">
                  <button className="btn sm" onClick={() => nav({ tab: 'routines', editor: r.id })}>Openen</button>
                  <button className="btn tonal sm icon-l" disabled={!v.items.length || !song} onClick={() => nav({ full: 'uitvoeren', routineId: r.id, versieId: v.id })}><Icon naam="play" size={16} />Oefenen</button>
                  <span className="spacer" />
                  <button className="ibtn sm" aria-label={`${r.naam} dupliceren`} title="Dupliceren" onClick={() => dup(r.id)}><Icon naam="copy" size={18} /></button>
                  <button className="ibtn sm" aria-label={`${r.naam} verwijderen`} title="Verwijderen" onClick={() => void del(r.id)}><Icon naam="trash" size={18} /></button>
                </div>
              </article>
            )
          })}
        </div>
      )}
      {nieuw && (
        <Dialog titel="Nieuwe routine" label="Nieuwe routine" onSluit={() => setNieuw(false)} acties={<><button className="btn text" onClick={() => setNieuw(false)}>Annuleren</button><button className="btn" onClick={maak}>Aanmaken</button></>}>
          <div className="field"><label className="lbl" htmlFor="rn">Naam</label><input id="rn" data-autofocus value={naam} onChange={(e) => setNaam(e.target.value)} placeholder="Bijv. Voorronde 2026" onKeyDown={(e) => e.key === 'Enter' && maak()} /></div>
          <div className="field"><label className="lbl" htmlFor="rl">Liedje</label><select id="rl" value={lied} onChange={(e) => setLied(e.target.value)}>{data.songs.map((s) => <option key={s.id} value={s.id}>{s.naam}</option>)}</select></div>
          <div className="field"><label className="lbl" htmlFor="rm">Maximale duur</label><input id="rm" value={max} onChange={(e) => setMax(e.target.value)} style={{ maxWidth: 140 }} /><span className="hint">m:ss, leeg laten voor geen limiet</span></div>
        </Dialog>
      )}
    </div>
  )
}
