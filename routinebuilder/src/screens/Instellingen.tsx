import { useApp } from '../store'

export function Instellingen({ nieuweMap }: { nieuweMap: () => Promise<void> }) {
  const { data, storage, update } = useApp()
  const c = data.config
  const set = (p: Partial<typeof c>) => update(['config'], (d) => ({ ...d, config: { ...d.config, ...p } }))
  return (
    <div style={{ maxWidth: 720 }}>
      <p className="eyebrow">Instellingen</p><h1>Instellingen</h1><div className="bar" />
      <section className="card" style={{ marginBottom: 20 }}>
        <h3>Map</h3><div className="bar" />
        <p>Al je gegevens staan in de map <strong>{storage.naam}</strong> op deze computer. Je kunt een Logo.png in die map zetten om het in de header te tonen.</p>
        <button className="btn sec" onClick={() => { if (confirm('Andere map kiezen? Je huidige map blijft ongewijzigd.')) void nieuweMap() }}>Andere map kiezen</button>
      </section>
      <section className="card">
        <h3>Oefenen</h3><div className="bar" />
        <div className="field"><label className="lbl" htmlFor="sa">Startaftelling ({c.startAftelling} s)</label>
          <input id="sa" type="range" min={0} max={15} value={c.startAftelling} onChange={(e) => set({ startAftelling: +e.target.value })} /></div>
        <div className="field"><label className="lbl" htmlFor="lp">Loop-pauze ({c.loopPauze} s)</label>
          <input id="lp" type="range" min={0} max={60} step={1} value={c.loopPauze} onChange={(e) => set({ loopPauze: +e.target.value })} /></div>
        <div className="field"><label className="lbl" htmlFor="lv">Liedvolume ({Math.round(c.liedVolume * 100)}%)</label>
          <input id="lv" type="range" min={0} max={1} step={0.05} value={c.liedVolume} onChange={(e) => set({ liedVolume: +e.target.value })} /></div>
        <div className="field"><label className="lbl" htmlFor="gv">Volume geluidjes ({Math.round(c.geluid.volume * 100)}%)</label>
          <input id="gv" type="range" min={0} max={1} step={0.05} value={c.geluid.volume} onChange={(e) => set({ geluid: { ...c.geluid, volume: +e.target.value } })} /></div>
        <div className="row" style={{ marginBottom: 14 }}>
          <label><input type="checkbox" checked={c.geluid.transitie} onChange={(e) => set({ geluid: { ...c.geluid, transitie: e.target.checked } })} /> Toon bij start transitie</label>
          <label><input type="checkbox" checked={c.geluid.pose} onChange={(e) => set({ geluid: { ...c.geluid, pose: e.target.checked } })} /> Toon bij posemoment</label>
        </div>
        <div className="field"><label className="lbl" htmlFor="sn">Standaard snap</label>
          <select id="sn" value={String(c.snap)} onChange={(e) => set({ snap: e.target.value === 'beat' ? 'beat' : +e.target.value })}>
            {[0.1, 0.25, 0.5, 1].map((n) => <option key={n} value={n}>{n} s</option>)}
            <option value="beat">Op de tel (BPM nodig)</option>
          </select></div>
      </section>
    </div>
  )
}
