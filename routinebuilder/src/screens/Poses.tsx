import { useState } from 'react'
import { PoseFilters } from '../components/PoseFilters'
import { saveFoto, useFotoUrl } from '../lib/foto'
import { uid } from '../lib/id'
import { filterPoses, type PoseFilter } from '../model/poseFilter'
import { poseLabel } from '../model/poseLabel'
import type { Groep, Pose, Richting } from '../model/types'
import { useApp } from '../store'

function Kaart({ p, onClick }: { p: Pose; onClick: () => void }) {
  const { storage } = useApp()
  const url = useFotoUrl(storage, p.foto)
  return (
    <button className="card pose-kaart" onClick={onClick}>
      <div className="foto" style={url ? { backgroundImage: `url(${url})` } : undefined}>{url ? '' : p.type === 'transitie' ? 'Transitie' : 'Geen foto'}</div>
      <div className="body">
        <h3><span className="kleurstip" style={{ ['--c' as string]: p.kleur }} />{poseLabel(p)}</h3>
        <div style={{ margin: '6px 0' }}>
          {p.core && <span className="tag">Core {p.core}</span>}{p.richting && <span className="tag">{p.richting}</span>}<span className="tag">{p.groep}</span>
        </div>
        <span className="muted small">{p.standaardDuur} s{p.notitie ? ` · ${p.notitie}` : ''}</span>
      </div>
    </button>
  )
}

export function Poses() {
  const { data } = useApp()
  const [f, setF] = useState<PoseFilter>({})
  const [edit, setEdit] = useState<Pose | null>(null)
  const lijst = filterPoses(data.poses, f, poseLabel)
  const nieuw = (type: 'pose' | 'transitie') => setEdit({ id: uid(), type, groep: type === 'pose' ? 'vrij' : 'transitie', standaardDuur: type === 'pose' ? 4 : 2, notitie: '' })
  return (
    <div>
      <div className="row"><div><p className="eyebrow">Bibliotheek</p><h1>Poses</h1></div><span className="spacer" />
        <button className="btn sec" onClick={() => nieuw('transitie')}>Nieuwe transitie</button><button className="btn" onClick={() => nieuw('pose')}>Nieuwe pose</button></div>
      <div className="bar" />
      <div style={{ marginBottom: 20 }}><PoseFilters f={f} onChange={setF} /></div>
      {lijst.length === 0 ? <div className="card empty">Geen poses met deze filters.</div> : (
        <div className="grid">{lijst.map((p) => <Kaart key={p.id} p={p} onClick={() => setEdit(p)} />)}</div>
      )}
      {edit && <PoseDialoog start={edit} nieuw={!data.poses.some((p) => p.id === edit.id)} onSluit={() => setEdit(null)} />}
    </div>
  )
}

function PoseDialoog({ start, nieuw, onSluit }: { start: Pose; nieuw: boolean; onSluit: () => void }) {
  const { data, storage, update } = useApp()
  const [p, setP] = useState<Pose>(start)
  const [fout, setFout] = useState('')
  const url = useFotoUrl(storage, p.foto)
  const set = (x: Partial<Pose>) => setP((o) => ({ ...o, ...x }))
  const isPose = p.type === 'pose'

  const opslaan = () => {
    // Opslaan mag met naam, tag of foto (bij transities: naam of beschrijving).
    if (!p.naam?.trim() && !p.core && !p.richting && !p.foto && !(p.type === 'transitie' && p.notitie.trim())) return setFout('Geef de pose een naam, een tag (core of richting) of een foto.')
    const schoon: Pose = { ...p, naam: p.naam?.trim() || undefined }
    update(['poses'], (d) => ({ ...d, poses: nieuw ? [...d.poses, schoon] : d.poses.map((x) => (x.id === schoon.id ? schoon : x)) }))
    onSluit()
  }
  const gebruikt = data.routines.filter((r) => r.versies.some((v) => v.items.some((i) => i.poseId === p.id)))
  const verwijder = () => {
    const w = gebruikt.length ? `Deze pose staat in: ${gebruikt.map((r) => r.naam).join(', ')}. Hij wordt ook uit alle versies van die routines gehaald. ` : ''
    if (!confirm(`${w}Verwijderen?`)) return
    update(['poses', ...gebruikt.map((r) => `routine:${r.id}` as const)], (d) => ({
      ...d, poses: d.poses.filter((x) => x.id !== p.id),
      routines: d.routines.map((r) => ({ ...r, versies: r.versies.map((v) => ({ ...v, items: v.items.filter((i) => i.poseId !== p.id) })) })),
    }))
    onSluit()
  }
  const upload = async (file?: File) => {
    if (!file) return
    try { set({ foto: await saveFoto(storage, file, `pose-${p.id}`) }) } catch { setFout('Deze afbeelding kon niet worden gelezen.') }
  }
  return (
    <div className="modal-bg" role="dialog" aria-modal="true" aria-label="Pose bewerken" onKeyDown={(e) => e.key === 'Escape' && onSluit()}>
      <div className="card modal">
        <h2>{nieuw ? 'Nieuw' : 'Bewerk'} {isPose ? 'pose' : 'transitie'}</h2><div className="bar" />
        {fout && <div className="melding fout" role="alert">{fout}</div>}
        <div className="field"><label className="lbl" htmlFor="pn">Naam (optioneel)</label><input id="pn" autoFocus value={p.naam ?? ''} onChange={(e) => set({ naam: e.target.value })} placeholder={poseLabel({ ...p, naam: undefined })} /></div>
        {isPose && <>
          <div className="field"><label className="lbl" htmlFor="pg">Groep</label>
            <select id="pg" value={p.groep} onChange={(e) => set({ groep: e.target.value as Groep })}><option value="verplicht">Verplicht</option><option value="klassiek">Klassiek</option><option value="vrij">Vrij</option></select></div>
          <div className="field"><span className="lbl">Core positie</span>
            <div className="chips">{[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" className={`chip ${p.core === n ? 'aan' : ''}`} aria-pressed={p.core === n} onClick={() => set({ core: p.core === n ? undefined : (n as Pose['core']) })}>{n}</button>)}</div></div>
          <div className="field"><span className="lbl">Richting</span>
            <div className="chips">{(['voorkant', 'zijkant', 'achterkant'] as Richting[]).map((r) => <button key={r} type="button" className={`chip ${p.richting === r ? 'aan' : ''}`} aria-pressed={p.richting === r} onClick={() => set({ richting: p.richting === r ? undefined : r })}>{r}</button>)}</div></div>
        </>}
        <div className="field"><label className="lbl" htmlFor="pd">Standaardduur (s)</label><input id="pd" type="number" min={0.5} step={0.5} style={{ width: 120 }} value={p.standaardDuur} onChange={(e) => set({ standaardDuur: Math.max(0.5, +e.target.value) })} /></div>
        <div className="field"><label className="lbl" htmlFor="pno">{isPose ? 'Notitie (cue)' : 'Beschrijving van de beweging'}</label><textarea id="pno" value={p.notitie} onChange={(e) => set({ notitie: e.target.value })} /></div>
        <div className="field"><label className="lbl" htmlFor="pk">Kleur (optioneel)</label>
          <div className="row"><input id="pk" type="color" value={p.kleur ?? '#780000'} onChange={(e) => set({ kleur: e.target.value })} style={{ padding: 2, width: 60 }} />{p.kleur && <button className="btn sec klein" onClick={() => set({ kleur: undefined })}>Wissen</button>}</div></div>
        <div className="field"><span className="lbl">{isPose ? 'Foto' : 'Gif van de beweging (optioneel)'}</span>
          {url && <img src={url} alt="" style={{ maxWidth: 200, borderRadius: 8 }} />}
          <div className="row"><input type="file" accept={isPose ? 'image/*' : 'image/gif,image/*'} aria-label={isPose ? 'Foto uploaden' : 'Gif uploaden'} onChange={(e) => void upload(e.target.files?.[0])} />{p.foto && <button className="btn sec klein" onClick={() => set({ foto: undefined })}>Verwijderen</button>}</div>
          {!isPose && <span className="muted small">Zet een video eerst om naar een gif (bijvoorbeeld met ezgif.com); de gif wordt getoond in de bibliotheek, op het uitvoerscherm en (als stilstaand beeld) in de PDF.</span>}</div>
        <div className="row"><button className="btn" onClick={opslaan}>Opslaan</button><button className="btn sec" onClick={onSluit}>Annuleren</button><span className="spacer" />{!nieuw && <button className="btn sec klein" onClick={verwijder}>Verwijderen</button>}</div>
      </div>
    </div>
  )
}
