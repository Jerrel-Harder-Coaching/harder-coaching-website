import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { useApp } from '../store'
import { Icon } from './Icon'
import { Dialog, useUi } from './Ui'

const BESTAND = 'feedback.md'
const SOORTEN = [
  { k: 'Lastig', uitleg: 'Werkt, maar kost moeite of is onduidelijk' },
  { k: 'Kapot', uitleg: 'Werkt niet of geeft een fout' },
  { k: 'Wens', uitleg: 'Zou fijn zijn om erbij te hebben' },
] as const

interface Ctx { open: () => void; zet: (id: string, fn: (() => string) | null) => void }
const FeedbackCtx = createContext<Ctx>({ open: () => undefined, zet: () => undefined })
export const useFeedback = () => useContext(FeedbackCtx)

/** Laat een scherm extra context meegeven met een feedbacknotitie (bijvoorbeeld de routine en de afspeeltijd). */
export function useFeedbackContext(fn: () => string) {
  const { zet } = useFeedback()
  const id = useId()
  const ref = useRef(fn); ref.current = fn
  useEffect(() => { zet(id, () => ref.current()); return () => zet(id, null) }, [zet, id])
}

const nu = () => {
  const d = new Date(), p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
}

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const [context, setContext] = useState('')
  const regs = useRef(new Map<string, () => string>())
  const zet = useCallback((id: string, fn: (() => string) | null) => { if (fn) regs.current.set(id, fn); else regs.current.delete(id) }, [])
  const openen = useCallback(() => { setContext([...regs.current.values()].map((f) => f()).filter(Boolean).join(' · ')); setOpen(true) }, [])

  // Toets F opent het notitieveld, ook tijdens het oefenen
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 'f' || e.ctrlKey || e.metaKey || e.altKey) return
      const tg = e.target as HTMLElement
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tg.tagName) || tg.isContentEditable || tg.closest('[role=dialog]')) return
      e.preventDefault(); openen()
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [openen])

  return (
    <FeedbackCtx.Provider value={{ open: openen, zet }}>
      {children}
      {open && <FeedbackDialoog context={context} onSluit={() => setOpen(false)} />}
    </FeedbackCtx.Provider>
  )
}

function FeedbackDialoog({ context, onSluit }: { context: string; onSluit: () => void }) {
  const { storage } = useApp()
  const ui = useUi()
  const [soort, setSoort] = useState<(typeof SOORTEN)[number]['k']>('Lastig')
  const [tekst, setTekst] = useState('')
  const [bezig, setBezig] = useState(false)
  const [eerder, setEerder] = useState('')

  useEffect(() => { void storage.readFile(BESTAND).then((b) => b?.text()).then((t) => setEerder(t ?? '')).catch(() => undefined) }, [storage])
  const aantal = (eerder.match(/^## /gm) ?? []).length

  const opslaan = async () => {
    if (!tekst.trim() || bezig) return
    setBezig(true)
    try {
      const oud = (await (await storage.readFile(BESTAND))?.text()) ?? '# Feedback Routine Builder\n'
      const nieuw = `${oud.replace(/\s*$/, '')}\n\n## ${nu()} · ${soort}\n${context ? `_${context}_\n\n` : '\n'}${tekst.trim()}\n`
      await storage.writeFile(BESTAND, new Blob([nieuw], { type: 'text/markdown' }))
      ui.toast('Feedback genoteerd.')
      onSluit()
    } catch (e) {
      ui.toast(`Opslaan mislukt: ${(e as Error).message}`, 'fout')
      setBezig(false)
    }
  }
  const kopieer = async () => { try { await navigator.clipboard.writeText(eerder); ui.toast('Gekopieerd.') } catch { ui.toast('Kopiëren is niet gelukt.', 'fout') } }

  return (
    <Dialog titel="Feedback noteren" label="Feedback" onSluit={onSluit}
      acties={<><span className="muted small">Ctrl+Enter om op te slaan</span><span className="spacer" /><button className="btn text" onClick={onSluit}>Annuleren</button><button className="btn" onClick={() => void opslaan()} disabled={!tekst.trim() || bezig}>Opslaan</button></>}>
      <div className="field"><span className="lbl">Soort</span>
        <div className="chips">{SOORTEN.map((s) => <button key={s.k} type="button" className="chip" aria-pressed={soort === s.k} title={s.uitleg} onClick={() => setSoort(s.k)}>{s.k}</button>)}</div>
        <span className="hint">{SOORTEN.find((s) => s.k === soort)?.uitleg}</span></div>
      <div className="field"><label className="lbl" htmlFor="fb-tekst">Wat valt je op?</label>
        <textarea id="fb-tekst" data-autofocus value={tekst} onChange={(e) => setTekst(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) void opslaan() }} placeholder="Bijvoorbeeld: de loop-knop is te klein om tijdens het oefenen te raken" /></div>
      {context && <p className="muted small">Wordt meegenomen: {context}</p>}
      <p className="muted small">Alles komt in het bestand <strong>{BESTAND}</strong> in je gekozen map.</p>
      {aantal > 0 && (
        <details className="feedback-eerder"><summary>Eerdere notities ({aantal})</summary>
          <div className="row" style={{ margin: '8px 0' }}><button className="btn tonal sm icon-l" onClick={() => void kopieer()}><Icon naam="copy" size={16} />Alles kopiëren</button></div>
          <pre>{eerder}</pre></details>
      )}
    </Dialog>
  )
}
