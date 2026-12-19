import { useEffect, useState, type ReactNode } from 'react'
import logo from './assets/merk-logo.png'
import { FsStorage, fsSupported, loadHandle, permissionState, pickDirectory, requestPermission } from './storage/fsStorage'
import { MemoryStorage } from './storage/memoryStorage'
import type { Storage } from './storage/types'
import { Icon } from './ui/Icon'
import { Banner } from './ui/Ui'

type Fase = 'laden' | 'niet-ondersteund' | 'kies' | 'herstel' | 'klaar'

function Scherm({ children }: { children: ReactNode }) {
  return (
    <main className="gate">
      <div className="gate-merk dark">
        <img src={logo} alt="Harder Coaching" />
        <h2>Routine Builder</h2>
      </div>
      <div className="gate-form"><div className="card gate-card">{children}</div></div>
    </main>
  )
}

/** Regelt browsercheck, map kiezen en toegang herstellen. Rendert children pas als er opslag is. */
export function Gate({ children }: { children: (s: Storage, nieuweMap: () => Promise<void>) => ReactNode }) {
  const [fase, setFase] = useState<Fase>('laden')
  const [storage, setStorage] = useState<Storage | null>(null)
  const [handle, setHandle] = useState<FileSystemDirectoryHandle | null>(null)
  const [fout, setFout] = useState('')

  useEffect(() => {
    // Testmodus: ?memory=1 gebruikt tijdelijke opslag in het geheugen (voor de Playwright-rooktest).
    if (new URLSearchParams(location.search).has('memory')) { setStorage(new MemoryStorage()); setFase('klaar'); return }
    if (!fsSupported()) { setFase('niet-ondersteund'); return }
    void (async () => {
      const h = await loadHandle()
      if (!h) return setFase('kies')
      setHandle(h)
      if ((await permissionState(h)) === 'granted') { setStorage(new FsStorage(h)); setFase('klaar') } else setFase('herstel')
    })()
  }, [])

  const kies = async () => {
    setFout('')
    try { const h = await pickDirectory(); setHandle(h); setStorage(new FsStorage(h)); setFase('klaar') }
    catch (e) { if ((e as DOMException).name !== 'AbortError') setFout((e as Error).message) }
  }
  const herstel = async () => {
    if (!handle) return
    setFout('')
    try { if (await requestPermission(handle)) { setStorage(new FsStorage(handle)); setFase('klaar') } else setFout('Toegang is niet verleend.') }
    catch (e) { setFout((e as Error).message) }
  }

  if (fase === 'laden') return <Scherm><div className="skeleton" style={{ height: 24, width: '40%', marginBottom: 16 }} /><div className="skeleton" style={{ height: 80 }} /></Scherm>
  if (fase === 'niet-ondersteund') return (
    <Scherm>
      <h1>Andere browser nodig</h1>
      <p>Deze app werkt alleen in <strong>Chrome of Edge op een computer</strong>. Je browser kan niet in een map op je computer schrijven, en dat heeft de app nodig om je routines, liedjes en opnames op te slaan.</p>
      <p className="muted small">Safari, Firefox en mobiele browsers worden niet ondersteund.</p>
    </Scherm>
  )
  if (fase === 'kies') return (
    <Scherm>
      <h1>Kies je map</h1>
      <p>Alles wat je maakt blijft op jouw computer, in een map die je zelf kiest. Er wordt niets naar een server gestuurd en je hebt geen account nodig.</p>
      <p>Kies een lege map, of de map die je eerder gebruikte. De app zet er gewone bestanden in: routines, liedjes, foto's en opnames.</p>
      {fout && <Banner soort="fout">{fout}</Banner>}
      <button className="btn lg icon-l" onClick={kies}><Icon naam="folder" size={20} />Kies map</button>
    </Scherm>
  )
  if (fase === 'herstel') return (
    <Scherm>
      <h1>Welkom terug</h1>
      <p>Je map <strong>{handle?.name}</strong> is onthouden. Je browser vraagt eenmalig opnieuw om toestemming.</p>
      {fout && <Banner soort="fout">{fout}</Banner>}
      <div className="row"><button className="btn lg" onClick={herstel}>Toegang herstellen</button><button className="btn text" onClick={kies}>Andere map kiezen</button></div>
    </Scherm>
  )
  const nieuweMap = async () => { setFase('laden'); setStorage(null); await kies() }
  return <>{children(storage!, nieuweMap)}</>
}
