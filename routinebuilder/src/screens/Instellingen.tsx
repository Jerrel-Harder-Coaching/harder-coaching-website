import { useApp } from '../store'
import { PageHead, ProcentRange, Range, Switch, useUi } from '../ui/Ui'

export function Instellingen({ nieuweMap }: { nieuweMap: () => Promise<void> }) {
  const { data, storage, update } = useApp()
  const ui = useUi()
  const c = data.config
  const set = (p: Partial<typeof c>) => update(['config'], (d) => ({ ...d, config: { ...d.config, ...p } }))
  return (
    <div style={{ maxWidth: 800 }}>
      <PageHead titel="Instellingen" info={{ titel: 'Instellingen', children: <>
        <ul><li><strong>Opslag</strong>: al je gegevens staan als gewone bestanden in een map op je computer. Je kunt een andere map kiezen.</li><li><strong>Startaftelling</strong> en <strong>loop-pauze</strong> bepalen hoeveel tijd je krijgt om in positie te komen tijdens het oefenen.</li><li><strong>Standaard snap</strong> is het raster dat nieuwe routines gebruiken in de tijdlijn.</li><li>Bij <strong>Geluid</strong> stel je volumes in. Typ een percentage of sleep de regelaar.</li></ul></> }} />
      <section className="card" style={{ marginBottom: 16 }}>
        <div className="card-head"><h2>Opslag</h2></div>
        <div className="setting"><div className="txt"><strong>{storage.naam}</strong><span className="muted small">Al je gegevens staan in deze map op deze computer. Zet een Logo.png in die map om het in de navigatie te tonen.</span></div>
          <button className="btn tonal" onClick={async () => { if (await ui.bevestig({ titel: 'Andere map kiezen?', tekst: 'Je huidige map blijft ongewijzigd.', ja: 'Andere map kiezen' })) void nieuweMap() }}>Andere map kiezen</button></div>
      </section>
      <section className="card" style={{ marginBottom: 16 }}>
        <div className="card-head"><h2>Oefenen</h2></div>
        <div className="setting"><label className="txt" htmlFor="sa"><strong>Startaftelling</strong><span className="muted small">Seconden voordat het liedje begint</span></label>
          <div className="ctl"><Range id="sa" min={0} max={15} value={c.startAftelling} onChange={(v) => set({ startAftelling: v })} /><span className="val">{c.startAftelling} s</span></div></div>
        <div className="setting"><label className="txt" htmlFor="lp"><strong>Loop-pauze</strong><span className="muted small">Wachttijd tussen het einde van de loop en de herstart</span></label>
          <div className="ctl"><Range id="lp" min={0} max={60} value={c.loopPauze} onChange={(v) => set({ loopPauze: v })} /><span className="val">{c.loopPauze} s</span></div></div>
        <div className="setting"><label className="txt" htmlFor="sn"><strong>Standaard snap</strong><span className="muted small">Raster waarop blokken in de tijdlijn vastklikken</span></label>
          <div className="ctl"><select id="sn" value={String(c.snap)} onChange={(e) => set({ snap: e.target.value === 'beat' || e.target.value === 'punten' ? e.target.value : +e.target.value })}>
            {[0.1, 0.25, 0.5, 1].map((n) => <option key={n} value={n}>{n} s</option>)}<option value="beat">Op de tel (BPM nodig)</option><option value="punten">Op muziekpunten</option></select></div></div>
      </section>
      <section className="card">
        <div className="card-head"><h2>Geluid</h2></div>
        <div className="setting"><label className="txt" htmlFor="lv"><strong>Liedvolume</strong></label><div className="ctl"><ProcentRange id="lv" min={0} max={100} step={5} value={Math.round(c.liedVolume * 100)} label="Liedvolume" onChange={(v) => set({ liedVolume: v / 100 })} /></div></div>
        <div className="setting"><label className="txt" htmlFor="gv"><strong>Volume geluidjes</strong><span className="muted small">Los van het liedvolume</span></label><div className="ctl"><ProcentRange id="gv" min={0} max={100} step={5} value={Math.round(c.geluid.volume * 100)} label="Volume geluidjes" onChange={(v) => set({ geluid: { ...c.geluid, volume: v / 100 } })} /></div></div>
        <div className="setting"><div className="txt"><strong>Toon bij start transitie</strong><span className="muted small">Een korte toon als een transitie begint</span></div><Switch checked={c.geluid.transitie} onChange={(v) => set({ geluid: { ...c.geluid, transitie: v } })}><span className="sr-only">Toon bij start transitie</span></Switch></div>
        <div className="setting"><div className="txt"><strong>Toon bij posemoment</strong><span className="muted small">Een hogere toon als je in de volgende pose moet staan</span></div><Switch checked={c.geluid.pose} onChange={(v) => set({ geluid: { ...c.geluid, pose: v } })}><span className="sr-only">Toon bij posemoment</span></Switch></div>
      </section>
    </div>
  )
}
