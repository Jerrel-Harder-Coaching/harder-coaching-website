import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Nav } from '../App'
import { PdfKnop } from '../components/PdfKnop'
import { PoseFilters } from '../components/PoseFilters'
import { Storyboard } from '../components/Storyboard'
import { Timeline, type Loop } from '../components/Timeline'
import { zichtbareIndices } from '../audio/onsets'
import { trimDuur } from '../audio/trim'
import { fmt, parseTime } from '../lib/format'
import { uid } from '../lib/id'
import { actieveVersie, nieuweVersie } from '../lib/routines'
import { addItem, einde, fit, maxEinde, moveItem, resizeItem, stats, type SnapMode } from '../lib/timeline'
import { useSongPlayer } from '../lib/useSongPlayer'
import { filterPoses, type PoseFilter } from '../model/poseFilter'
import { poseLabel } from '../model/poseLabel'
import type { Item, Muziekpunt, Opmerking, Pose, Routine } from '../model/types'
import { useFotoUrl } from '../lib/foto'
import { useFeedbackContext } from '../ui/Feedback'
import { useApp } from '../store'
import { Icon } from '../ui/Icon'
import { Banner, Dialog, EmptyState, InfoKnop, PageHead, ProcentRange, useUi } from '../ui/Ui'

const TEMPOS = [0.5, 0.6, 0.75, 0.9, 1]
export const itemNotitie = (i: Item, p?: Pose) => i.notitie ?? p?.notitie ?? ''

export function Editor({ routineId, nav }: { routineId: string; nav: Nav }) {
  const { data, storage, update } = useApp()
  const ui = useUi()
  const routine = data.routines.find((r) => r.id === routineId)
  const song = data.songs.find((s) => s.id === routine?.liedId)
  const { player, fout } = useSongPlayer(storage, song)
  const [selIds, setSelIds] = useState<string[]>([])
  const sel = selIds.length === 1 ? selIds[0] : undefined // één geselecteerd blok: dan tonen we het bewerkvenster
  const setSel = useCallback((id?: string) => setSelIds(id ? [id] : []), [])
  const kies = useCallback((id?: string, toevoegen?: boolean) => {
    if (!id) return setSelIds([])
    setSelIds((l) => (toevoegen ? (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]) : [id]))
  }, [])
  const [snap, setSnap] = useState<SnapMode>(data.config.snap)
  const [pps, setPps] = useState(40)
  const hoverT = useRef<number | null>(null)
  const ppsRef = useRef(pps); ppsRef.current = pps
  const puntIdx = useMemo(() => (song ? zichtbareIndices(song) : []), [song])
  const punten = useMemo(() => (song ? puntIdx.map((i) => song.punten![i].t - song.trim.start) : []), [song, puntIdx])
  const [toonPunten, setToonPunten] = useState(true)
  // Muziekpunten bewerken: dit past het liedje aan, dus ze veranderen ook in het tabblad Liedjes en in andere routines met dit liedje.
  const wijzigPunten = useCallback((fn: (l: Muziekpunt[]) => Muziekpunt[]) => {
    if (!song) return
    update(['liedjes'], (d) => ({ ...d, songs: d.songs.map((s) => (s.id === song.id ? { ...s, punten: fn(s.punten ?? []) } : s)) }))
  }, [song?.id, update]) // eslint-disable-line react-hooks/exhaustive-deps
  const puntNaar = (i: number, rel: number) => { const k = puntIdx[i], b = song?.trim.start ?? 0; wijzigPunten((l) => l.map((p, n) => (n === k ? { t: Math.round((rel + b) * 100) / 100, s: 1 } : p))) }
  const puntWis = (i: number) => { const k = puntIdx[i]; wijzigPunten((l) => l.filter((_, n) => n !== k)) }
  const puntRef = useRef({ puntIdx, punten, wijzigPunten, song }); puntRef.current = { puntIdx, punten, wijzigPunten, song }
  const [tempo, setTempo] = useState(1)
  const [loop, setLoop] = useState<Loop | null>(null)
  const [spelend, setSpelend] = useState(false)
  const [filter, setFilter] = useState<PoseFilter>({})
  const loopRef = useRef(loop); loopRef.current = loop
  const stand = useRef(0)

  const versie = routine ? actieveVersie(routine) : undefined
  const dur = song ? trimDuur(song) : 0
  const items = versie?.items ?? []
  const itemsRef = useRef(items); itemsRef.current = items

  // Ongedaan maken: elke wijziging bewaart eerst de vorige staat. Wijzigingen vlak na elkaar (bijv. slepen of typen) tellen als één stap.
  const routineRef = useRef(routine); routineRef.current = routine
  useFeedbackContext(() => (routineRef.current ? `Routine: ${routineRef.current.naam} (${actieveVersie(routineRef.current).naam}) · Positie: ${fmt(stand.current, true)}` : ''))
  const geschiedenis = useRef<{ undo: Routine[]; redo: Routine[]; laatste: number }>({ undo: [], redo: [], laatste: 0 })
  const [, setGV] = useState(0)
  const setRoutine = useCallback((fn: (r: Routine) => Routine, opties?: { geschiedenis?: boolean }) => {
    const h = geschiedenis.current, nu = Date.now()
    if (opties?.geschiedenis !== false && routineRef.current) {
      if (nu - h.laatste > 600) { h.undo.push(routineRef.current); if (h.undo.length > 100) h.undo.shift(); h.redo = []; setGV((n) => n + 1) }
      h.laatste = nu
    }
    update([`routine:${routineId}`], (d) => ({ ...d, routines: d.routines.map((r) => (r.id === routineId ? fn(r) : r)) }))
  }, [routineId, update])
  const herstel = useCallback((richting: 'undo' | 'redo') => {
    const h = geschiedenis.current, nu = routineRef.current
    const doel = (richting === 'undo' ? h.undo : h.redo).pop()
    if (!doel || !nu) return
    ;(richting === 'undo' ? h.redo : h.undo).push(nu)
    h.laatste = 0
    update([`routine:${routineId}`], (d) => ({ ...d, routines: d.routines.map((r) => (r.id === routineId ? { ...doel, weergave: r.weergave } : r)) }))
    setGV((n) => n + 1)
    ui.toast(richting === 'undo' ? 'Ongedaan gemaakt.' : 'Opnieuw gedaan.')
  }, [routineId, update, ui])
  const setItems = useCallback((nieuw: Item[]) => {
    setRoutine((r) => ({ ...r, versies: r.versies.map((v) => (v.id === r.actieveVersieId ? { ...v, items: [...nieuw].sort((a, b) => a.start - b.start) } : v)) }))
  }, [setRoutine])

  useEffect(() => {
    if (!player) return
    player.rate = tempo
    player.volume = data.config.liedVolume
    player.time = Math.min(stand.current, player.dur)
    player.onTick = (t) => {
      if (stilRef.current) return // zonder muziek bepaalt het storyboard de positie
      stand.current = t
      const l = loopRef.current
      if (l?.aan && player.playing && t >= l.b) player.time = l.a
    }
    player.onEnded = () => setSpelend(false)
    return () => { player.pause(); player.onTick = undefined; player.onEnded = undefined }
  }, [player]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (player) player.rate = tempo }, [player, tempo])

  // Beginzoom: past het hele liedje in beeld
  const fitPps = dur ? Math.max(8, Math.min(60, 900 / dur)) : 40
  const eersteKeer = useRef(true)
  useEffect(() => {
    if (!dur) return
    // Bij het openen terug naar de bewaarde zoom van deze routine; daarna (bijv. na trimmen) weer het hele liedje
    const zoom = eersteKeer.current ? routine?.weergave?.zoom : undefined
    eersteKeer.current = false
    setPps(zoom ? (fitPps * zoom) / 100 : fitPps)
  }, [dur]) // eslint-disable-line react-hooks/exhaustive-deps

  // Zoom en scrollpositie per routine bewaren (met vertraging, zodat scrollen niet steeds opslaat)
  const scrollT = useRef(routine?.weergave?.scroll ?? 0)
  const weergaveTimer = useRef<number>()
  const plan = useCallback(() => {
    window.clearTimeout(weergaveTimer.current)
    weergaveTimer.current = window.setTimeout(() => {
      if (!dur) return
      const zoom = Math.round((ppsRef.current / fitPps) * 1000) / 10, scroll = Math.round(scrollT.current * 10) / 10
      setRoutine((r) => (r.weergave?.zoom === zoom && r.weergave?.scroll === scroll ? r : { ...r, weergave: { zoom, scroll } }), { geschiedenis: false })
    }, 700)
  }, [dur, fitPps, setRoutine])
  useEffect(() => { if (dur) plan() }, [pps, dur, plan])
  useEffect(() => () => window.clearTimeout(weergaveTimer.current), [])
  const [naarStart, setNaarStart] = useState(0)
  const [opm, setOpm] = useState<Opmerking | null>(null)
  const opmerkingBij = useCallback((t: number) => setOpm({ id: uid(), t: Math.round(Math.max(0, Math.min(dur, t)) * 100) / 100, tekst: '' }), [dur])


  const seek = useCallback((t: number) => { stand.current = t; if (player) player.time = t }, [player])
  const [stil, setStil] = useState(false) // oefenen zonder muziek
  const stilRef = useRef(false); stilRef.current = stil
  const toggle = useCallback(async () => {
    if (stilRef.current) { setStil(false); return }
    if (!player) return
    if (player.playing) { player.pause(); setSpelend(false); return }
    const l = loopRef.current
    if (l?.aan && (player.time < l.a || player.time >= l.b)) player.time = l.a
    else if (player.time >= player.dur - 0.05) player.time = 0
    await player.play(); setSpelend(true)
  }, [player])

  // Klikken op de tijdlijn: spring daarheen. De muziek speelt alleen door als hij al liep; anders blijft hij op die plek staan.
  const zetStil = useCallback((aan: boolean) => { if (aan) { player?.pause(); setSpelend(false) } setStil(aan) }, [player])
  const tijdZonderMuziek = useCallback((t: number) => { stand.current = t }, [])
  const seekEnSpeel = useCallback((t: number) => seek(t), [seek])
  const naarBegin = useCallback(() => { seek(0); setNaarStart((n) => n + 1) }, [seek])

  const toevoegen = useCallback((poseId: string, t: number) => {
    const pose = data.poses.find((p) => p.id === poseId)
    if (!pose) return
    const nieuw: Item = { id: uid(), poseId, start: t, duur: pose.standaardDuur }
    const r = addItem(itemsRef.current, nieuw, dur)
    if (!r) return ui.toast('Er is op deze plek geen ruimte meer voor dit blok.', 'fout')
    setItems(r); setSel(nieuw.id)
  }, [data.poses, dur, setItems, ui])

  // Werkt voor één of meer blokken: kopieën komen direct achter de groep te staan.
  const dupliceerIds = useCallback((ids: string[]) => {
    const bron = itemsRef.current.filter((i) => ids.includes(i.id)).sort((a, b) => a.start - b.start)
    if (!bron.length) return
    const verschuif = Math.max(...bron.map(einde)) - bron[0].start
    let lijst = itemsRef.current; const nieuw: string[] = []
    for (const it of bron) {
      const kopie: Item = { ...it, id: uid(), start: it.start + verschuif }
      const r = addItem(lijst, kopie, dur)
      if (!r) { ui.toast('Er is geen ruimte om te dupliceren.'); return }
      lijst = r; nieuw.push(kopie.id)
    }
    setItems(lijst); setSelIds(nieuw)
  }, [dur, setItems, ui])
  const dupliceer = useCallback((id: string) => dupliceerIds([id]), [dupliceerIds])
  const verwijderIds = useCallback((ids: string[]) => { setItems(itemsRef.current.filter((i) => !ids.includes(i.id))); setSelIds([]) }, [setItems])
  const verwijder = useCallback((id: string) => verwijderIds([id]), [verwijderIds])
  // Selectie netjes houden als blokken verdwijnen (bijv. na ongedaan maken)
  useEffect(() => { setSelIds((l) => { const rest = l.filter((id) => items.some((i) => i.id === id)); return rest.length === l.length ? l : rest }) }, [items])

  // Sneltoetsen
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const tg = e.target as HTMLElement
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tg.tagName) || tg.isContentEditable || tg.closest('[role=dialog]')) return
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); herstel(e.shiftKey ? 'redo' : 'undo') }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); herstel('redo') }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a') { e.preventDefault(); setSelIds(itemsRef.current.map((i) => i.id)) }
      else if (e.key === 'Escape') setSelIds([])
      else if (e.key.toLowerCase() === 'm' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const t = hoverT.current
        if (t === null) return
        e.preventDefault()
        setRoutine((r) => {
          const lijst = r.markers ?? []
          const dichtbij = lijst.findIndex((m) => Math.abs(m - t) < 8 / ppsRef.current)
          const nieuw = dichtbij >= 0 ? lijst.filter((_, i) => i !== dichtbij) : [...lijst, Math.round(Math.max(0, Math.min(dur, t)) * 100) / 100].sort((a, b) => a - b)
          return { ...r, markers: nieuw }
        })
      }
      else if (e.key.toLowerCase() === 'c' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const t = hoverT.current
        if (t === null) return
        e.preventDefault(); opmerkingBij(t)
      }
      else if (e.key.toLowerCase() === 'p' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const { puntIdx: idx, punten: vis, wijzigPunten: wijzig, song: sg } = puntRef.current
        if (!sg) return
        e.preventDefault()
        const t = hoverT.current ?? stand.current // met de muis op de tijdlijn daar, anders op de afspeelpositie
        const dichtbij = vis.findIndex((x) => Math.abs(x - t) < 8 / ppsRef.current)
        if (dichtbij >= 0) { const k = idx[dichtbij]; wijzig((l) => l.filter((_, n) => n !== k)) }
        else wijzig((l) => [...l, { t: Math.round((Math.max(0.05, Math.min(dur - 0.05, t)) + sg.trim.start) * 100) / 100, s: 1 }])
      }
      else if (e.key === 'Home') { e.preventDefault(); naarBegin() }
      else if (e.code === 'Space') { e.preventDefault(); void toggle() }
      else if (e.key === 'Delete' || e.key === 'Backspace') { if (selIds.length) { e.preventDefault(); verwijderIds(selIds) } }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') { e.preventDefault(); if (selIds.length) dupliceerIds(selIds) }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault()
        const d = (e.key === 'ArrowLeft' ? -1 : 1) * (e.shiftKey ? 5 : 1)
        seek(Math.max(0, Math.min(dur, stand.current + d)))
      } else if (e.key.toLowerCase() === 'a') setLoop((l) => ({ a: stand.current, b: Math.max(l?.b ?? 0, stand.current + 0.25), aan: true }))
      else if (e.key.toLowerCase() === 'b') setLoop((l) => ({ a: Math.min(l?.a ?? 0, stand.current - 0.25), b: stand.current, aan: true }))
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [toggle, selIds, verwijderIds, dupliceerIds, herstel, seek, dur, opmerkingBij, naarBegin])

  if (!routine || !versie) return <div className="card"><EmptyState icoon="alert" titel="Routine niet gevonden" actie={<button className="btn" onClick={() => nav({ tab: 'routines' })}>Terug naar routines</button>} /></div>
  const st = stats(items, data.poses)
  const maxE = maxEinde(items, routine.maxDuur)
  const te_lang = !!routine.maxDuur && st.totaal > routine.maxDuur + 1e-6
  const selItem = items.find((i) => i.id === sel)
  const lijst = [...filterPoses(data.poses.filter((p) => p.type === 'pose'), filter, poseLabel), ...data.poses.filter((p) => p.type === 'transitie')]

  const nieuweVersieKnop = async () => {
    const naam = await ui.vraag({ titel: 'Nieuwe versie', label: 'Naam (het wordt een kopie van de huidige versie)', waarde: `Opbouw ${String.fromCharCode(65 + routine.versies.length)}`, ja: 'Aanmaken' })
    if (!naam) return
    const v = nieuweVersie(naam, items)
    setRoutine((r) => ({ ...r, versies: [...r.versies, v], actieveVersieId: v.id })); setSel(undefined)
    ui.toast(`Versie "${naam}" is aangemaakt.`)
  }
  const hernoem = async () => {
    const naam = await ui.vraag({ titel: 'Versie hernoemen', label: 'Naam', waarde: versie.naam })
    if (naam) setRoutine((r) => ({ ...r, versies: r.versies.map((v) => (v.id === versie.id ? { ...v, naam } : v)) }))
  }
  const verwijderVersie = async () => {
    if (routine.versies.length < 2) return
    if (!(await ui.bevestig({ titel: `Versie "${versie.naam}" verwijderen?`, tekst: 'De andere versies blijven bestaan.', ja: 'Verwijderen', gevaar: true }))) return
    setRoutine((r) => { const rest = r.versies.filter((v) => v.id !== versie.id); return { ...r, versies: rest, actieveVersieId: rest[0].id } }); setSel(undefined)
  }

  return (
    <div>
      <PageHead sub={song?.naam ?? 'Liedje ontbreekt'} info={{ titel: 'Routine bewerken', children: <>
        <p>Hier zet je poses en flows op de muziek. De golf van het liedje staat bovenaan, de blokken staan er direct onder.</p>
        <h3>Blokken plaatsen</h3><ul><li>Sleep een pose uit de lijst rechts op de tijdlijn, of klik op <strong>+</strong> om hem op de eerstvolgende vrije plek te zetten.</li><li>Sleep een blok om het te verplaatsen. Sleep de randen om de duur te wijzigen.</li><li>Blokken overlappen nooit. Als er geen plek is, krijg je een melding.</li><li>Klik op een blok om pose, tijd, duur en notitie aan te passen (onderaan). Esc deselecteert.</li></ul>
        <h3>Blokken selecteren en ongedaan maken</h3><p>Houd <kbd>Shift</kbd> (of <kbd>Ctrl</kbd>) ingedrukt en klik om blokken aan je selectie toe te voegen, of sleep een kader over een leeg stuk van de blokkenbaan. <kbd>Ctrl</kbd>+<kbd>A</kbd> selecteert alles. Sleep één van de geselecteerde blokken om ze samen te verplaatsen; <kbd>Del</kbd> en <kbd>Ctrl</kbd>+<kbd>D</kbd> werken op de hele selectie. Met <kbd>Ctrl</kbd>+<kbd>Z</kbd> maak je de laatste wijziging in deze routine ongedaan, met <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>Z</kbd> doe je hem opnieuw. Wijzigingen aan muziekpunten horen bij het liedje en kun je hier niet ongedaan maken.</p>
        <h3>Muziekpunten</h3><p>De gele ruitjes in de golf zijn momenten in de muziek waar iets gebeurt, zoals een klap of een nieuwe maat. Je kunt ze hier bewerken: sleep een ruitje om het te verplaatsen, dubbelklik om het te wissen, of druk op <kbd>P</kbd> om er een te zetten (met je muis op de tijdlijn, anders op de afspeelpositie). Staat er al een punt vlakbij, dan wist <kbd>P</kbd> die. Met de knop <em>Muziekpunten</em> verberg je ze. Let op: de punten horen bij het liedje, dus een wijziging geldt ook in andere routines met dit liedje en in het tabblad Liedjes. Zelf gezette of verplaatste punten blijven altijd zichtbaar, ook als je de gevoeligheid verlaagt.</p>
        <h3>Opmerkingen</h3><p>Zet de muis op de tijdlijn en druk op <kbd>C</kbd> (of gebruik de knop <em>Opmerking</em> voor de afspeelpositie) om een oranje opmerking te plaatsen, bijvoorbeeld hoe je een overgang inzet. Je hoeft er geen flow voor te maken. Een opmerking kan op één moment staan of een periode beslaan (van – tot): kies dat in het venster, of sleep op de strook onder de blokken om meteen een periode te maken. Klik op een opmerking om de tekst of tijden te wijzigen, sleep om te verplaatsen en sleep aan de randen van een periode om hem korter of langer te maken. Tijdens het oefenen zie je de opmerking als cue.</p>
        <h3>Markers</h3><p>Zet de muis op de tijdlijn en druk op <kbd>M</kbd> om een blauwe marker te plaatsen, bijvoorbeeld op een moment waar een pose moet beginnen. Blokken klikken vast aan markers. Sleep het vlaggetje bovenin om een marker te verplaatsen. Markers horen bij de routine en gelden voor alle versies.</p>
        <h3>Afspelen</h3><ul><li>Klik ergens op de tijdlijn om naar dat punt te springen. Speelt de muziek al, dan gaat hij vanaf daar door; anders blijft hij staan. Een lichte gele lijn laat zien waar je muis staat.</li><li>Sleep op de liniaal om een loop te kiezen. Zo oefen je één stuk steeds opnieuw.</li></ul>
        <h3>Sneltoetsen</h3><ul><li><kbd>Spatie</kbd> afspelen of pauzeren</li><li><kbd>←</kbd> <kbd>→</kbd> 1 s terug of vooruit (met <kbd>Shift</kbd> 5 s)</li><li><kbd>Home</kbd> terug naar het begin van het liedje</li><li><kbd>P</kbd> zet of wist een muziekpunt</li><li><kbd>C</kbd> zet een opmerking op de plek van je muis</li><li><kbd>M</kbd> zet een marker op de plek van je muis (op een tijdlijn), nog een keer <kbd>M</kbd> op dezelfde plek wist hem</li><li><kbd>A</kbd> en <kbd>B</kbd> zetten het begin en eind van de loop</li><li><kbd>Del</kbd> verwijdert het blok, <kbd>Ctrl</kbd>+<kbd>D</kbd> dupliceert het</li></ul></> }} terug={<button className="ibtn tonal" aria-label="Terug naar routines" onClick={() => nav({ tab: 'routines' })}><Icon naam="back" size={22} /></button>}
        titel={<input aria-label="Naam routine" className="titel-input" value={routine.naam} onChange={(e) => setRoutine((r) => ({ ...r, naam: e.target.value }))} />}>
        <PdfKnop routine={routine} />
        <button className="btn icon-l" disabled={!items.length || !song} onClick={() => nav({ full: 'uitvoeren', routineId, versieId: versie.id })}><Icon naam="play" size={20} />Oefenen</button>
      </PageHead>
      {fout && <Banner soort="fout">{fout}</Banner>}
      {!song && <Banner soort="fout">Het liedje van deze routine bestaat niet meer.</Banner>}

      <section className="card" style={{ marginBottom: 16 }}>
        <div className="row" style={{ gap: 32 }}>
          <div className="metrics" aria-live="polite">
            <div className={`metric ${te_lang ? 'over' : ''}`}><div className="v">{fmt(st.totaal)}</div><div className="l">Totaal</div></div>
            <div className="metric"><div className="v">{st.poses}</div><div className="l">Poses</div></div>
            <div className="metric"><div className="v">{st.transities}</div><div className="l">Flows</div></div>
          </div>
          <div style={{ flex: 1, minWidth: 200 }}>
            {routine.maxDuur ? <>
              <div className={`progress ${te_lang ? 'over' : ''}`} role="img" aria-label={`${fmt(st.totaal)} van maximaal ${fmt(routine.maxDuur)}`}><div style={{ width: `${Math.min(100, (st.totaal / routine.maxDuur) * 100)}%` }} /></div>
              <div className="small" style={{ marginTop: 4, color: te_lang ? 'var(--fout)' : 'var(--on-surface-var)', fontWeight: te_lang ? 800 : 300 }}>{te_lang ? `${fmt(st.totaal - routine.maxDuur)} te lang · max ${fmt(routine.maxDuur)}` : `Nog ${fmt(routine.maxDuur - st.totaal)} binnen de maximale duur`}</div></> : <span className="muted small">Geen maximale duur ingesteld</span>}
          </div>
          <div className="field" style={{ margin: 0 }}><label className="lbl" htmlFor="mx">Max duur <InfoKnop titel="Maximale duur">Sommige wedstrijden hebben een maximale routineduur. Vul die hier in (bijvoorbeeld 2:00). De balk laat zien hoeveel tijd je nog hebt. Blokken voorbij de grens worden rood en in de tijdlijn gearceerd. Leeg laten betekent geen limiet.</InfoKnop></label>
            <input id="mx" className="compact" key={routine.maxDuur ?? 'x'} defaultValue={routine.maxDuur ? fmt(routine.maxDuur) : ''} placeholder="geen" style={{ width: 96 }}
              onBlur={(e) => { const n = parseTime(e.target.value); setRoutine((r) => ({ ...r, maxDuur: n || undefined })) }} onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()} /></div>
        </div>
        <div className="row" style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--outline-var)' }}>
          <Icon naam="layers" size={20} /><label className="lbl" htmlFor="vs" style={{ color: 'var(--on-surface-var)' }}>Versie</label>
          <InfoKnop titel="Versies">Met versies bewaar je meerdere varianten van dezelfde routine, bijvoorbeeld een voorronde- en een finalevolgorde. <strong>Nieuwe versie</strong> maakt een kopie van de huidige; je kunt daarna rustig aanpassen zonder de oorspronkelijke te verliezen. Bij oefenen en in de PDF wordt de gekozen versie gebruikt.</InfoKnop>
          <select id="vs" className="compact" value={versie.id} onChange={(e) => { setRoutine((r) => ({ ...r, actieveVersieId: e.target.value })); setSel(undefined) }}>{routine.versies.map((v) => <option key={v.id} value={v.id}>{v.naam}</option>)}</select>
          <button className="btn tonal sm icon-l" onClick={() => void nieuweVersieKnop()}><Icon naam="plus" size={16} />Nieuwe versie</button>
          <button className="ibtn sm" aria-label="Versie hernoemen" title="Hernoemen" onClick={() => void hernoem()}><Icon naam="edit" size={18} /></button>
          <button className="ibtn sm" aria-label="Versie verwijderen" title="Versie verwijderen" disabled={routine.versies.length < 2} onClick={() => void verwijderVersie()}><Icon naam="trash" size={18} /></button>
        </div>
      </section>

      <div className="editor-layout">
        <div>
          <div className="transport" role="toolbar" aria-label="Afspelen">
            <button className="ibtn tonal" aria-label="Naar het begin" title="Naar het begin van het liedje (Home)" onClick={naarBegin} disabled={!player}><Icon naam="prev" size={22} /></button>
            <button className="ibtn filled lg" aria-label={spelend ? 'Pauze' : 'Afspelen'} title="Afspelen of pauzeren (Spatie) · ← → 1 s, shift 5 s · A/B zet loop" onClick={() => void toggle()} disabled={!player} style={{ width: 52, height: 52 }}><Icon naam={spelend ? 'pause' : 'play'} size={26} /></button>
            <TijdWeergave getTime={() => (player && !stilRef.current ? player.time : stand.current)} dur={dur} />
            <span className="spacer" />
            <InfoKnop titel="Tempo, snap, zoom en loop"><h3>Tempo</h3><p>Speelt het liedje langzamer af zodat je rustig kunt oefenen. De toonhoogte blijft gelijk.</p>
              <h3>Snap</h3><p>Bepaalt waar blokken vastklikken als je ze sleept: op een vast raster, op de tel (BPM nodig) of op de muziekpunten die de app in het liedje vond. Blokken klikken altijd ook aan elkaars randen vast.</p>
              <h3>Zoom</h3><p>Sleep de regelaar of typ een percentage. 100% is het hele liedje in beeld. Hoger = meer detail.</p>
              <h3>Loop</h3><p>Herhaalt een deel van het liedje. Sleep op de liniaal om het stuk te kiezen, of zet het begin en eind met <kbd>A</kbd> en <kbd>B</kbd>. Met de knop zet je de loop aan of uit.</p></InfoKnop>
            <div className="grp"><span className="lbl">Tempo</span>
              <div className="seg" role="group" aria-label="Tempo">{TEMPOS.map((t) => <button key={t} aria-pressed={tempo === t} onClick={() => setTempo(t)}>{Math.round(t * 100)}%</button>)}</div></div>
            <div className="grp"><label className="lbl" htmlFor="sn">Snap</label>
              <select id="sn" className="compact" value={String(snap)} onChange={(e) => setSnap(e.target.value === 'beat' || e.target.value === 'punten' ? e.target.value : +e.target.value)}>
                {[0.1, 0.25, 0.5, 1].map((n) => <option key={n} value={n}>{n} s</option>)}
                <option value="beat" disabled={!song?.bpm}>Op de tel{song?.bpm ? '' : ' (vul BPM in)'}</option>
                <option value="punten" disabled={!punten.length}>Op muziekpunten{punten.length ? '' : ' (geen gevonden)'}</option>
              </select></div>
            <div className="grp"><label className="lbl" htmlFor="zm">Zoom</label><div style={{ width: 190 }}><ProcentRange id="zm" min={25} max={800} step={5} vrijMin={10} vrijMax={1000} label="Zoom" value={(pps / fitPps) * 100} onChange={(v) => setPps(Math.max(1, (fitPps * v) / 100))} /></div></div>
            <div className="grp"><button className={`btn sm icon-l ${toonPunten ? '' : 'tonal'}`} aria-pressed={toonPunten} onClick={() => setToonPunten((v) => !v)} title="Muziekpunten tonen of verbergen. P zet of wist een punt."><Icon naam="wave" size={16} />Muziekpunten</button></div>
            <div className="grp">
              <button className="ibtn tonal sm" aria-label="Ongedaan maken" title="Ongedaan maken (Ctrl+Z)" onClick={() => herstel('undo')} disabled={!geschiedenis.current.undo.length}><Icon naam="undo" size={18} /></button>
              <button className="ibtn tonal sm" aria-label="Opnieuw doen" title="Opnieuw doen (Ctrl+Shift+Z)" onClick={() => herstel('redo')} disabled={!geschiedenis.current.redo.length}><Icon naam="redo" size={18} /></button>
            </div>
            <div className="grp"><button className="btn sm tonal icon-l" onClick={() => opmerkingBij(stand.current)} title="Opmerking op de afspeelpositie (of C met je muis op de tijdlijn)"><Icon naam="edit" size={16} />Opmerking</button></div>
            <div className="grp">
              <button className={`btn sm icon-l ${loop?.aan ? '' : 'tonal'}`} onClick={() => setLoop((l) => (l ? { ...l, aan: !l.aan } : { a: stand.current, b: Math.min(dur, stand.current + 8), aan: true }))} aria-pressed={!!loop?.aan}><Icon naam="loop" size={16} />Loop {loop?.aan ? 'aan' : 'uit'}</button>
              {loop && <button className="ibtn sm" aria-label="Loop wissen" title="Loop wissen" onClick={() => setLoop(null)}><Icon naam="close" size={18} /></button>}
            </div>
          </div>
          {song && <Timeline items={items} poses={data.poses} song={song} dur={dur} pps={pps} snap={snap} selected={selIds} maxEinde={maxE} punten={punten} verbergPunten={!toonPunten} onPuntMove={puntNaar} onPuntWis={puntWis} markers={routine.markers} onMarkers={(m) => setRoutine((r) => ({ ...r, markers: m }))} comments={routine.comments} onComments={(c) => setRoutine((r) => ({ ...r, comments: c }))} onCommentNew={(t, eind) => setOpm({ id: uid(), t, eind, tekst: '' })} onCommentOpen={(id) => setOpm(routine.comments?.find((c) => c.id === id) ?? null)} startScroll={routine.weergave?.scroll} onScrollT={(s) => { scrollT.current = s; plan() }} naarStart={naarStart} onHover={(t) => { hoverT.current = t }} loop={loop}
            getTime={() => (player && !stilRef.current ? player.time : stand.current)} playing={() => !!player?.playing || stilRef.current}
            onChange={setItems} onSelect={kies} onSelectMany={setSelIds} onSeek={seekEnSpeel} onLoop={setLoop} onDropPose={toevoegen} />}
          {selIds.length > 1 && (
            <section className="card" style={{ marginTop: 16, borderColor: 'var(--geel)', borderWidth: 2 }} aria-label="Geselecteerde blokken">
              <div className="meer-selectie"><span className="tel">{selIds.length} blokken geselecteerd</span>
                <span className="muted small">Sleep een van de blokken om ze samen te verplaatsen.</span>
                <button className="btn tonal sm icon-l" onClick={() => dupliceerIds(selIds)} title="Dupliceren (Ctrl+D)"><Icon naam="copy" size={16} />Dupliceren</button>
                <button className="btn tonal sm icon-l" onClick={() => verwijderIds(selIds)} title="Verwijderen (Del)"><Icon naam="trash" size={16} />Verwijderen</button>
                <button className="btn text sm" onClick={() => setSelIds([])}>Selectie opheffen</button></div>
            </section>)}
          {selItem && <Inspector item={selItem} items={items} dur={dur} poses={data.poses} onItems={setItems} onDup={() => dupliceer(selItem.id)} onDel={() => verwijder(selItem.id)} />}

          <Storyboard items={items} poses={data.poses} selected={sel} tempo={tempo} stil={stil} getTime={() => (player && !stilRef.current ? player.time : stand.current)} onTijd={tijdZonderMuziek} onStil={zetStil} onSelect={setSel} onSeek={seek} />

          <section className="card" style={{ marginTop: 16 }}>
            <div className="card-head"><h2>Cue-lijst</h2></div>
            {items.length === 0 ? <EmptyState icoon="poses" titel="Nog geen blokken">Sleep poses uit het paneel op de tijdlijn, of klik op + om ze op de afspeelpositie te zetten.</EmptyState> : (
              <div className="table-wrap"><table className="t"><thead><tr><th>#</th><th>Tijd</th><th>Duur</th><th>Pose</th><th>Notitie</th></tr></thead><tbody>
                {items.map((i, n) => { const p = data.poses.find((x) => x.id === i.poseId); return (
                  <tr key={i.id} className={`klik ${selIds.includes(i.id) ? 'actief' : ''}`} onClick={(e) => { kies(i.id, e.shiftKey || e.ctrlKey || e.metaKey); seek(i.start) }}>
                    <td>{n + 1}</td><td>{fmt(i.start, true)}</td><td>{i.duur.toFixed(1)} s</td><td><strong>{poseLabel(p, data.poses)}</strong>{p?.type === 'transitie' && <span className="tag neutraal" style={{ marginLeft: 8 }}>flow</span>}</td><td className="muted">{itemNotitie(i, p)}</td></tr>) })}
              </tbody></table></div>)}
          </section>
        </div>

        <aside className="card lib-panel" aria-label="Poses en flows">
          <div className="card-head" style={{ marginBottom: 12 }}><h2>Poses</h2></div>
          <div className="stack" style={{ gap: 10 }}><PoseFilters f={filter} onChange={setFilter} compact /></div>
          <div className="paneel">
            {lijst.map((p) => (
              <div key={p.id} className={`lib-item ${p.type === 'transitie' ? 'trans' : ''}`} draggable onDragStart={(e) => e.dataTransfer.setData('text/pose-id', p.id)}>
                <LibFoto p={p} /><span className="kleurstip" style={{ ['--c' as string]: p.kleur, margin: 0 }} /><span className="naam">{poseLabel(p, data.poses)}</span>
                <button className="ibtn tonal sm" aria-label={`${poseLabel(p, data.poses)} toevoegen op afspeelpositie`} title="Toevoegen op afspeelpositie" onClick={() => toevoegen(p.id, fit(items, stand.current, p.standaardDuur, dur) ?? stand.current)}><Icon naam="plus" size={18} /></button>
              </div>))}
          </div>
        </aside>
      </div>
      {opm && <OpmerkingDialoog key={opm.id} start={opm} dur={dur} bestaand={!!routine.comments?.some((c) => c.id === opm.id)} onSluit={() => setOpm(null)}
        onOpslaan={(o) => { setRoutine((r) => { const l = r.comments ?? []; const nieuw = l.some((c) => c.id === o.id) ? l.map((c) => (c.id === o.id ? o : c)) : [...l, o]; return { ...r, comments: nieuw.sort((a, b) => a.t - b.t) } }); setOpm(null) }}
        onWis={() => { setRoutine((r) => ({ ...r, comments: (r.comments ?? []).filter((c) => c.id !== opm.id) })); setOpm(null) }} />}
    </div>
  )
}

/** Huidige tijd, direct op de DOM bijgewerkt zodat de editor niet elke frame opnieuw rendert. */
function TijdWeergave({ getTime, dur }: { getTime: () => number; dur: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    let raf = 0, laatste = ''
    const f = () => { const t = fmt(getTime(), true); if (t !== laatste && ref.current) { ref.current.textContent = t; laatste = t } raf = requestAnimationFrame(f) }
    raf = requestAnimationFrame(f)
    return () => cancelAnimationFrame(raf)
  }, [getTime])
  return <span className="tijd"><span ref={ref} style={{ color: 'inherit', fontWeight: 700 }}>0:00.0</span> <span>/ {fmt(dur, true)}</span></span>
}

function Inspector({ item, items, dur, poses, onItems, onDup, onDel }: { item: Item; items: Item[]; dur: number; poses: Pose[]; onItems: (l: Item[]) => void; onDup: () => void; onDel: () => void }) {
  const pose = poses.find((p) => p.id === item.poseId)
  const set = (p: Partial<Item>) => onItems(items.map((i) => (i.id === item.id ? { ...i, ...p } : i)))
  return (
    <section className="card" style={{ marginTop: 16, borderColor: 'var(--geel)', borderWidth: 2 }} aria-label="Geselecteerd blok">
      <div className="card-head"><h2>Blok bewerken</h2>
        <button className="btn tonal sm icon-l" onClick={onDup} title="Dupliceren (Ctrl+D)"><Icon naam="copy" size={16} />Dupliceren</button>
        <button className="btn tonal sm icon-l" onClick={onDel} title="Verwijderen (Del)"><Icon naam="trash" size={16} />Verwijderen</button>
        </div>
      <div className="row top">
        <div className="field" style={{ flex: '1 1 220px' }}><label className="lbl" htmlFor="ip">Pose</label>
          <select id="ip" value={item.poseId} onChange={(e) => set({ poseId: e.target.value })}>{poses.map((p) => <option key={p.id} value={p.id}>{poseLabel(p, poses)}</option>)}</select></div>
        <div className="field" style={{ width: 120 }}><label className="lbl" htmlFor="is">Start (m:ss)</label>
          <input id="is" key={item.start.toFixed(2)} defaultValue={fmt(item.start, true)}
            onBlur={(e) => { const n = parseTime(e.target.value); if (n !== null) onItems(moveItem(items, item.id, n, dur)); else e.target.value = fmt(item.start, true) }} onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()} /></div>
        <div className="field" style={{ width: 120 }}><label className="lbl" htmlFor="id">Duur (s)</label>
          <input id="id" type="number" min={0.25} step={0.25} value={+item.duur.toFixed(2)} onChange={(e) => onItems(resizeItem(items, item.id, 'eind', item.start + +e.target.value, dur))} /></div>
      </div>
      <div className="field" style={{ marginBottom: 0 }}><label className="lbl" htmlFor="in">Notitie</label>
        <textarea id="in" value={item.notitie ?? ''} placeholder={pose?.notitie || 'Cue voor dit blok'} onChange={(e) => set({ notitie: e.target.value || undefined })} /></div>
    </section>
  )
}

function OpmerkingDialoog({ start, bestaand, dur, onOpslaan, onWis, onSluit }: { start: Opmerking; bestaand: boolean; dur: number; onOpslaan: (o: Opmerking) => void; onWis: () => void; onSluit: () => void }) {
  const [tekst, setTekst] = useState(start.tekst)
  const [periode, setPeriode] = useState(start.eind !== undefined)
  const [van, setVan] = useState(fmt(start.t, true))
  const [tot, setTot] = useState(fmt(start.eind ?? Math.min(dur, start.t + 4), true))
  const [fout, setFout] = useState('')
  const opslaan = () => {
    if (!tekst.trim()) { if (bestaand) onWis(); else onSluit(); return }
    const t = parseTime(van)
    if (t === null || t > dur) return setFout(`Vul een geldige starttijd in (tussen 0:00 en ${fmt(dur)}).`)
    if (!periode) return onOpslaan({ id: start.id, t: Math.round(t * 100) / 100, tekst: tekst.trim() })
    const e = parseTime(tot)
    if (e === null || e > dur) return setFout(`Vul een geldige eindtijd in (tot ${fmt(dur)}).`)
    if (e <= t) return setFout('De eindtijd moet na de starttijd liggen.')
    onOpslaan({ id: start.id, t: Math.round(t * 100) / 100, eind: Math.round(e * 100) / 100, tekst: tekst.trim() })
  }
  return (
    <Dialog titel={bestaand ? 'Opmerking bewerken' : 'Nieuwe opmerking'} label="Opmerking" onSluit={onSluit}
      acties={<>{bestaand && <button className="btn text" onClick={onWis}><Icon naam="trash" size={18} />Verwijderen</button>}<span className="spacer" /><button className="btn text" onClick={onSluit}>Annuleren</button><button className="btn" onClick={opslaan}>Opslaan</button></>}>
      {fout && <Banner soort="fout">{fout}</Banner>}
      <div className="field"><span className="lbl">Wanneer</span>
        <div className="seg" role="group" aria-label="Soort opmerking"><button type="button" aria-pressed={!periode} onClick={() => setPeriode(false)}>Op één moment</button><button type="button" aria-pressed={periode} onClick={() => setPeriode(true)}>Van – tot</button></div></div>
      <div className="row top">
        <div className="field"><label className="lbl" htmlFor="opv">{periode ? 'Van (m:ss)' : 'Tijd (m:ss)'}</label><input id="opv" value={van} onChange={(e) => setVan(e.target.value)} /></div>
        {periode && <div className="field"><label className="lbl" htmlFor="opt">Tot (m:ss)</label><input id="opt" value={tot} onChange={(e) => setTot(e.target.value)} /></div>}
      </div>
      <div className="field"><label className="lbl" htmlFor="opm">Opmerking</label><textarea id="opm" data-autofocus value={tekst} onChange={(e) => setTekst(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) opslaan() }} placeholder="Bijvoorbeeld: hoe je deze overgang inzet" /></div>
    </Dialog>
  )
}

/** Afbeelding naast een pose in het bibliotheekpaneel; bij een flow de foto van de beginpose. */
function LibFoto({ p }: { p: Pose }) {
  const { data, storage } = useApp()
  const foto = p.foto ?? (p.type === 'transitie' ? data.poses.find((x) => x.id === p.van)?.foto : undefined)
  const url = useFotoUrl(storage, foto)
  return url ? <img className="lib-foto" src={url} alt="" draggable={false} /> : null
}
