import { useEffect, useRef, useState } from 'react'
import { fmt } from '../lib/format'
import { useFotoUrl } from '../lib/foto'
import { actiefItem, einde } from '../lib/timeline'
import { poseLabel } from '../model/poseLabel'
import type { Item, Pose } from '../model/types'
import { useApp } from '../store'
import { Icon } from '../ui/Icon'
import { EmptyState, InfoKnop } from '../ui/Ui'

interface Props {
  items: Item[]
  poses: Pose[]
  selected?: string
  tempo: number
  stil: boolean // oefenen zonder muziek
  getTime: () => number
  onTijd: (t: number) => void // zet de afspeelpositie (zonder muziek)
  onStil: (aan: boolean) => void
  onSelect: (id: string) => void
  onSeek: (t: number) => void
}

function Beeld({ foto }: { foto?: string }) {
  const { storage } = useApp()
  const url = useFotoUrl(storage, foto)
  return url ? <img src={url} alt="" draggable={false} /> : null
}

/** De afbeeldingen van de routine achter elkaar, in volgorde, met tijd en duur. */
export function Storyboard(p: Props) {
  const [, setTik] = useState(0)
  const strook = useRef<HTMLDivElement>(null)
  const gesorteerd = [...p.items].sort((a, b) => a.start - b.start)
  const laatsteEinde = gesorteerd.length ? Math.max(...gesorteerd.map(einde)) : 0
  const pr = useRef(p); pr.current = p

  // Klok: ververst de markering en loopt vooruit als je zonder muziek oefent.
  useEffect(() => {
    let vorige = performance.now()
    const id = window.setInterval(() => {
      const nu = performance.now(), dt = (nu - vorige) / 1000; vorige = nu
      const q = pr.current
      if (q.stil) {
        const t = q.getTime() + dt * q.tempo
        if (t >= laatsteEindeRef.current) { q.onTijd(laatsteEindeRef.current); q.onStil(false) } else q.onTijd(t)
      }
      setTik((n) => n + 1)
    }, 100)
    return () => window.clearInterval(id)
  }, [])
  const laatsteEindeRef = useRef(0); laatsteEindeRef.current = laatsteEinde

  const t = p.getTime()
  const actief = actiefItem(gesorteerd, t)
  const actiefId = actief?.id
  useEffect(() => {
    const el = strook.current?.querySelector<HTMLElement>('.sb-kaart.nu')
    const c = strook.current
    if (el && c) c.scrollTo({ left: el.offsetLeft - c.clientWidth / 2 + el.clientWidth / 2, behavior: 'smooth' })
  }, [actiefId])

  const naam = (i: Item) => poseLabel(p.poses.find((x) => x.id === i.poseId), p.poses)
  const sprong = (r: 1 | -1) => {
    const doel = r === 1 ? gesorteerd.find((i) => i.start > t + 0.05) : [...gesorteerd].reverse().find((i) => i.start < t - 0.5) ?? gesorteerd[0]
    if (doel) { p.onSeek(doel.start); p.onSelect(doel.id) }
  }
  const start = () => {
    if (!gesorteerd.length) return
    if (t >= laatsteEinde - 0.05) p.onSeek(gesorteerd[0].start)
    p.onStil(true)
  }

  return (
    <section className="card storyboard" style={{ marginTop: 16 }} aria-label="Storyboard">
      <div className="card-head">
        <h2>Storyboard</h2>
        <InfoKnop titel="Storyboard"><p>Alle poses en flows van deze routine achter elkaar, met hun afbeelding, starttijd en duur. De pose die nu aan de beurt is licht op en blijft in beeld.</p>
          <ul><li>Klik op een kaart om dat blok te selecteren en naar die plek te springen.</li><li><strong>Oefenen zonder muziek</strong> loopt de routine door op de tijden van de blokken, zonder liedje. Zo kun je de poses oefenen zonder geluid. Het tempo hierboven geldt ook hier.</li><li>Met de pijlen ga je een blok terug of vooruit.</li></ul></InfoKnop>
        <span className="spacer" />
        <button className="ibtn tonal sm" aria-label="Vorig blok" title="Vorig blok" onClick={() => sprong(-1)} disabled={!gesorteerd.length}><Icon naam="prev" size={18} /></button>
        <button className="ibtn tonal sm" aria-label="Volgend blok" title="Volgend blok" onClick={() => sprong(1)} disabled={!gesorteerd.length}><Icon naam="nextblock" size={18} /></button>
        <button className={`btn sm icon-l ${p.stil ? '' : 'tonal'}`} onClick={() => (p.stil ? p.onStil(false) : start())} disabled={!gesorteerd.length} aria-pressed={p.stil}>
          <Icon naam={p.stil ? 'pause' : 'play'} size={16} />{p.stil ? 'Stop zonder muziek' : 'Oefenen zonder muziek'}
        </button>
      </div>
      {gesorteerd.length === 0 ? <EmptyState icoon="poses" titel="Nog geen poses">Zodra je poses op de tijdlijn zet, zie je ze hier achter elkaar.</EmptyState> : (<>
        {p.stil && actief && <div className="sb-nu" role="status"><strong>{naam(actief)}</strong><span>nog {Math.max(0, einde(actief) - t).toFixed(1)} s</span></div>}
        <div className="sb-strook" ref={strook}>
          {gesorteerd.map((i, n) => {
            const pose = p.poses.find((x) => x.id === i.poseId)
            const flow = pose?.type === 'transitie'
            const van = flow ? p.poses.find((x) => x.id === pose?.van) : undefined
            const naar = flow ? p.poses.find((x) => x.id === pose?.naar) : undefined
            const vorig = gesorteerd[n - 1]
            const gat = vorig ? i.start - einde(vorig) : i.start
            return (
              <div key={i.id} className="sb-item">
                {gat >= 0.5 && n > 0 && <div className="sb-gat" title="Tijd zonder blok">{gat.toFixed(1)} s</div>}
                <button type="button" className={`sb-kaart ${i.id === actiefId ? 'nu' : ''} ${i.id === p.selected ? 'sel' : ''}`} onClick={() => { p.onSelect(i.id); p.onSeek(i.start) }} aria-label={`${n + 1}. ${naam(i)}, ${fmt(i.start, true)}`}>
                  <span className="sb-beeld">
                    {flow ? <><Beeld foto={van?.foto} />{(van?.foto && naar?.foto) && <Icon naam="next" size={16} />}<Beeld foto={naar?.foto} />{!van?.foto && !naar?.foto && <Beeld foto={pose?.foto} />}</> : <Beeld foto={pose?.foto} />}
                    {!((flow ? (van?.foto || naar?.foto || pose?.foto) : pose?.foto)) && <span className="sb-leeg"><Icon naam="image" size={28} /></span>}
                  </span>
                  <span className="sb-nr">{n + 1}</span>
                  <span className="sb-naam">{naam(i)}</span>
                  <span className="sb-tijd">{fmt(i.start, true)} · {i.duur.toFixed(1)} s</span>
                </button>
              </div>
            )
          })}
        </div>
      </>)}
    </section>
  )
}
