import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { loadAll, Saver, type Data, type DirtyKey, type SaveStatus } from './storage/repo'
import type { Storage } from './storage/types'
import { Banner } from './ui/Ui'

interface Ctx {
  data: Data
  storage: Storage
  status: SaveStatus
  statusMsg: string
  update: (keys: DirtyKey[], fn: (d: Data) => Data) => void
  flush: () => Promise<void>
}
const C = createContext<Ctx>(null as unknown as Ctx)
export const useApp = () => useContext(C)

export function AppProvider({ storage, children }: { storage: Storage; children: ReactNode }) {
  const [data, setData] = useState<Data | null>(null)
  const [err, setErr] = useState('')
  const [status, setStatus] = useState<SaveStatus>('idle')
  const [statusMsg, setMsg] = useState('')
  const ref = useRef<Data | null>(null)
  const saver = useRef<Saver | null>(null)

  useEffect(() => {
    let alive = true
    loadAll(storage).then((d) => {
      if (!alive) return
      ref.current = d
      saver.current = new Saver(storage, () => ref.current!, (s, m) => { setStatus(s); setMsg(m ?? '') })
      setData(d)
    }).catch((e) => alive && setErr((e as Error).message))
    return () => { alive = false }
  }, [storage])

  const update = useCallback((keys: DirtyKey[], fn: (d: Data) => Data) => {
    if (!ref.current) return
    ref.current = fn(ref.current)
    setData(ref.current)
    saver.current?.mark(keys)
  }, [])
  const flush = useCallback(async () => { await saver.current?.flush() }, [])

  useEffect(() => {
    const f = () => { void saver.current?.flush() }
    const vis = () => { if (document.visibilityState === 'hidden') f() }
    document.addEventListener('visibilitychange', vis)
    window.addEventListener('pagehide', f)
    window.addEventListener('beforeunload', f)
    return () => { document.removeEventListener('visibilitychange', vis); window.removeEventListener('pagehide', f); window.removeEventListener('beforeunload', f) }
  }, [])

  const value = useMemo(() => (data ? { data, storage, status, statusMsg, update, flush } : null), [data, storage, status, statusMsg, update, flush])
  if (err) return (
    <main className="center-screen" style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24 }}><div className="card" style={{ maxWidth: 560 }}>
      <h1>Je map kon niet worden gelezen</h1>
      <Banner soort="fout">{err}</Banner><p>Er is niets overschreven. Herstel of verwijder het genoemde bestand in je map en laad de pagina opnieuw.</p>
    </div></main>
  )
  if (!value) return <div className="page"><div className="skeleton" style={{ height: 40, width: 240, marginBottom: 24 }} /><div className="grid-cards"><div className="skeleton" style={{ height: 180 }} /><div className="skeleton" style={{ height: 180 }} /><div className="skeleton" style={{ height: 180 }} /></div></div>
  return <C.Provider value={value}>{children}</C.Provider>
}
