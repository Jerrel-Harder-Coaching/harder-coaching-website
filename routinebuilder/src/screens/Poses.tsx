import { useState } from 'react'
import { PoseFilters } from '../components/PoseFilters'
import { saveFoto, useFotoUrl } from '../lib/foto'
import { uid } from '../lib/id'
import { filterPoses, type PoseFilter } from '../model/poseFilter'
import { poseLabel } from '../model/poseLabel'
import type { Groep, Pose, Richting } from '../model/types'
import { useApp } from '../store'
import { Icon } from '../ui/Icon'
import { Banner, Dialog, EmptyState, PageHead, useUi } from '../ui/Ui'

function Kaart({ p, onClick }: { p: Pose; onClick: () => void }) {
  const { storage, data } = useApp()
  const alle = data.poses
  const url = useFotoUrl(storage, p.foto)
  return (
    <button className="card flat klik pose-kaart" onClick={onClick}>
      {url && <div className="foto" style={{ backgroundImage: `url(${url})` }} />}
      <div className="body">
        <h3><span className="kleurstip" style={{ ['--c' as string]: p.kleur }} />{poseLabel(p, alle)}</h3>
        <div>{p.core && <span className="tag">Core {p.core}</span>}{p.richting && <span className="tag">{p.richting}</span>}{p.type === 'pose' && <span className="tag neutraal">{p.groep}</span>}</div>
        {p.notitie && <span className="muted small">{p.notitie}</span>}
      </div>
    </button>
  )
}

export function Poses() {
  const { data } = useApp()
  const [f, setF] = useState<PoseFilter>({})
  const [edit, setEdit] = useState<Pose | null>(null)
  const gefilterd = f.core || f.richting
  const poses = filterPoses(data.poses.filter((p) => p.type === 'pose'), f, poseLabel)
  const transities = data.poses.filter((p) => p.type === 'transitie')
  const nieuw = (type: 'pose' | 'transitie') => setEdit({ id: uid(), type, groep: type === 'pose' ? 'vrij' : 'transitie', standaardDuur: type === 'pose' ? 4 : 6, notitie: '' })
  return (
    <div>
      <PageHead titel="Poses" info={{ titel: 'Poses en flows', children: <>
        <p>Je bibliotheek met alle poses en flows die je in routines kunt gebruiken. Een flow is een overgang van de ene pose naar de andere, met de beweging ertussen.</p>
        <ul><li>Voeg een foto of gif toe zodat je de pose herkent. Bij een flow kun je een gif uploaden om de beweging te laten zien.</li><li>De lengte van een blok bepaal je op de tijdlijn.</li><li>De <strong>notitie</strong> wordt het cue-tekstje tijdens het oefenen. Per blok kun je die in de routine nog aanpassen.</li><li>Filter op core en richting om snel te vinden wat je zoekt.</li></ul></> }}>
        <button className="btn tonal icon-l" onClick={() => nieuw('transitie')}><Icon naam="swap" size={20} />Nieuwe flow</button>
        <button className="btn icon-l" onClick={() => nieuw('pose')}><Icon naam="plus" size={20} />Nieuwe pose</button>
      </PageHead>
      <div className="filterbar"><PoseFilters f={f} onChange={setF} />{gefilterd && <button className="btn text sm" onClick={() => setF({})}>Filters wissen</button>}</div>
      <div className="section-title">Poses · {poses.length}</div>
      {poses.length === 0 ? <div className="card"><EmptyState icoon="poses" titel="Geen poses gevonden" actie={gefilterd ? <button className="btn tonal" onClick={() => setF({})}>Filters wissen</button> : undefined}>Er zijn geen poses met deze filters.</EmptyState></div>
        : <div className="grid-cards">{poses.map((p) => <Kaart key={p.id} p={p} onClick={() => setEdit(p)} />)}</div>}
      <div className="section-title">Flows · {transities.length}</div>
      {transities.length === 0 ? <div className="card"><EmptyState icoon="swap" titel="Nog geen flows" actie={<button className="btn tonal" onClick={() => nieuw('transitie')}>Nieuwe flow</button>}>Een flow verbindt twee poses met de beweging ertussen, bijvoorbeeld van Front Relaxed naar Quarter Turn.</EmptyState></div>
        : <div className="grid-cards">{transities.map((p) => <Kaart key={p.id} p={p} onClick={() => setEdit(p)} />)}</div>}
      {edit && <PoseDialoog start={edit} nieuw={!data.poses.some((p) => p.id === edit.id)} onSluit={() => setEdit(null)} />}
    </div>
  )
}

function PoseDialoog({ start, nieuw, onSluit }: { start: Pose; nieuw: boolean; onSluit: () => void }) {
  const { data, storage, update } = useApp()
  const ui = useUi()
  const [p, setP] = useState<Pose>(start)
  const [fout, setFout] = useState('')
  const url = useFotoUrl(storage, p.foto)
  const set = (x: Partial<Pose>) => setP((o) => ({ ...o, ...x }))
  const isPose = p.type === 'pose'
  const losse = data.poses.filter((x) => x.type === 'pose')

  const opslaan = () => {
    // Opslaan mag met naam, tag of foto (een flow heeft altijd een begin- en eindpose).
    if (!isPose && (!p.van || !p.naar)) return setFout('Kies de pose waar de flow mee begint en de pose waar hij in eindigt.')
    if (!isPose && p.van === p.naar) return setFout('Begin- en eindpose moeten verschillend zijn.')
    if (isPose && !p.naam?.trim() && !p.core && !p.richting && !p.foto ) return setFout('Geef de pose een naam, een tag (core of richting) of een foto.')
    const schoon: Pose = { ...p, naam: p.naam?.trim() || undefined }
    update(['poses'], (d) => ({ ...d, poses: nieuw ? [...d.poses, schoon] : d.poses.map((x) => (x.id === schoon.id ? schoon : x)) }))
    ui.toast(nieuw ? 'Toegevoegd aan de bibliotheek.' : 'Wijzigingen opgeslagen.')
    onSluit()
  }
  // Een flow zonder begin- of eindpose zegt niets, dus die gaan mee als je een pose verwijdert.
  const flowIds = new Set(isPose ? data.poses.filter((x) => x.type === 'transitie' && (x.van === p.id || x.naar === p.id)).map((x) => x.id) : [])
  const weg = new Set([p.id, ...flowIds])
  const gebruikt = data.routines.filter((r) => r.versies.some((v) => v.items.some((i) => weg.has(i.poseId))))
  const verwijder = async () => {
    const flowTekst = flowIds.size ? `${flowIds.size === 1 ? 'Eén flow met deze pose wordt' : `${flowIds.size} flows met deze pose worden`} ook verwijderd. ` : ''
    const tekst = flowTekst + (gebruikt.length ? `Deze staat in ${gebruikt.map((r) => `"${r.naam}"`).join(', ')} en wordt ook uit alle versies van die routines gehaald.` : 'Dit kan niet ongedaan worden gemaakt.')
    if (!(await ui.bevestig({ titel: `${poseLabel(p, data.poses)} verwijderen?`, tekst, ja: 'Verwijderen', gevaar: true }))) return
    update(['poses', ...gebruikt.map((r) => `routine:${r.id}` as const)], (d) => ({
      ...d, poses: d.poses.filter((x) => !weg.has(x.id)),
      routines: d.routines.map((r) => ({ ...r, versies: r.versies.map((v) => ({ ...v, items: v.items.filter((i) => !weg.has(i.poseId)) })) })),
    }))
    ui.toast('Verwijderd.')
    onSluit()
  }
  const upload = async (file?: File) => {
    if (!file) return
    try { set({ foto: await saveFoto(storage, file, `pose-${p.id}`) }); setFout('') } catch { setFout('Deze afbeelding kon niet worden gelezen.') }
  }
  return (
    <Dialog breed titel={`${nieuw ? 'Nieuwe' : 'Bewerk'} ${isPose ? 'pose' : 'flow'}`} label={isPose ? 'Pose bewerken' : 'Flow bewerken'} onSluit={onSluit}
      acties={<>{!nieuw && <button className="btn text" onClick={() => void verwijder()}><Icon naam="trash" size={18} />Verwijderen</button>}<span className="spacer" /><button className="btn text" onClick={onSluit}>Annuleren</button><button className="btn" onClick={opslaan}>Opslaan</button></>}>
      {fout && <Banner soort="fout">{fout}</Banner>}
      {!isPose && <div className="row top">
        <div className="field"><label className="lbl" htmlFor="pv">Begint in</label>
          <select id="pv" data-autofocus value={p.van ?? ''} onChange={(e) => set({ van: e.target.value || undefined })}><option value="">Kies een pose…</option>{losse.map((x) => <option key={x.id} value={x.id}>{poseLabel(x)}</option>)}</select></div>
        <div className="field"><label className="lbl" htmlFor="pnr">Eindigt in</label>
          <select id="pnr" value={p.naar ?? ''} onChange={(e) => set({ naar: e.target.value || undefined })}><option value="">Kies een pose…</option>{losse.map((x) => <option key={x.id} value={x.id}>{poseLabel(x)}</option>)}</select></div>
      </div>}
      <div className="field"><label className="lbl" htmlFor="pn">Naam (optioneel)</label><input id="pn" data-autofocus={isPose || undefined} value={p.naam ?? ''} onChange={(e) => set({ naam: e.target.value })} placeholder={poseLabel({ ...p, naam: undefined }, data.poses)} /></div>
      {isPose && <>
        <div className="field"><label className="lbl" htmlFor="pg">Groep</label>
          <select id="pg" value={p.groep} onChange={(e) => set({ groep: e.target.value as Groep })}><option value="verplicht">Verplicht</option><option value="klassiek">Klassiek</option><option value="vrij">Vrij</option></select></div>
        <div className="field"><span className="lbl">Core positie</span>
          <div className="chips">{[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" className="chip" aria-pressed={p.core === n} onClick={() => set({ core: p.core === n ? undefined : (n as Pose['core']) })}>{n}</button>)}</div></div>
        <div className="field"><span className="lbl">Richting</span>
          <div className="chips">{(['voorkant', 'zijkant', 'achterkant'] as Richting[]).map((r) => <button key={r} type="button" className="chip" aria-pressed={p.richting === r} onClick={() => set({ richting: p.richting === r ? undefined : r })}>{r}</button>)}</div></div>
      </>}
      <div className="row top">
        <div className="field"><label className="lbl" htmlFor="pk">Kleur (optioneel)</label>
          <div className="row"><input id="pk" type="color" value={p.kleur ?? '#780000'} onChange={(e) => set({ kleur: e.target.value })} />{p.kleur && <button className="btn text sm" onClick={() => set({ kleur: undefined })}>Wissen</button>}</div></div>
      </div>
      <div className="field"><label className="lbl" htmlFor="pno">{isPose ? 'Notitie (cue)' : 'Beschrijving van de beweging'}</label><textarea id="pno" value={p.notitie} onChange={(e) => set({ notitie: e.target.value })} /></div>
      <div className="field"><span className="lbl">{isPose ? 'Foto' : 'Gif van de beweging (optioneel)'}</span>
        <div className="fotoveld">
          {url ? <img src={url} alt="" /> : <Icon naam="image" size={32} />}
          <div className="stack" style={{ gap: 8, flex: 1, minWidth: 180 }}>
            <input type="file" accept={isPose ? 'image/*' : 'image/gif,image/*'} aria-label={isPose ? 'Foto uploaden' : 'Gif uploaden'} onChange={(e) => void upload(e.target.files?.[0])} />
            {p.foto && <button className="btn text sm" style={{ alignSelf: 'flex-start' }} onClick={() => set({ foto: undefined })}>Verwijderen</button>}
          </div>
        </div>
        {!isPose && <span className="hint">Zet een video eerst om naar een gif (bijvoorbeeld met ezgif.com). De gif staat in de bibliotheek, op het uitvoerscherm en als stilstaand beeld in de PDF.</span>}</div>
    </Dialog>
  )
}
