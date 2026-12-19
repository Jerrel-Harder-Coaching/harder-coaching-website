import { createPortal } from 'react-dom'
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Icon } from './Icon'

/** Dialog volgens Material 3: scrim, gecentreerde container, focus-trap, Esc sluit, focus keert terug. */
export function Dialog({ titel, children, acties, onSluit, breed, label }: { titel: string; children: ReactNode; acties?: ReactNode; onSluit?: () => void; breed?: boolean; label?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const vorige = document.activeElement as HTMLElement | null
    const el = ref.current!
    const focusbaar = () => Array.from(el.querySelectorAll<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')).filter((x) => !x.hasAttribute('disabled'))
    ;(el.querySelector<HTMLElement>('[autofocus], [data-autofocus]') ?? focusbaar()[0] ?? el).focus()
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && onSluit) { e.stopPropagation(); onSluit() }
      if (e.key !== 'Tab') return
      const f = focusbaar(); if (!f.length) return
      const eerste = f[0], laatste = f[f.length - 1]
      if (e.shiftKey && document.activeElement === eerste) { e.preventDefault(); laatste.focus() }
      else if (!e.shiftKey && document.activeElement === laatste) { e.preventDefault(); eerste.focus() }
    }
    el.addEventListener('keydown', key)
    return () => { el.removeEventListener('keydown', key); vorige?.focus?.() }
  }, [onSluit])
  return createPortal(
    <div className="scrim" onMouseDown={(e) => { if (e.target === e.currentTarget) onSluit?.() }}>
      <div className={`dialog ${breed ? 'breed' : ''}`} role="dialog" aria-modal="true" aria-label={label ?? titel} ref={ref} tabIndex={-1}>
        <h2 className="dlg-titel">{titel}</h2>
        <div className="dlg-body">{children}</div>
        {acties && <div className="dlg-acties">{acties}</div>}
      </div>
    </div>,
    document.body,
  )
}

interface ConfirmOpts { titel: string; tekst?: ReactNode; ja?: string; nee?: string; gevaar?: boolean; alleenOk?: boolean }
interface VraagOpts { titel: string; label: string; waarde?: string; ja?: string }
interface Ui {
  bevestig: (o: ConfirmOpts) => Promise<boolean>
  vraag: (o: VraagOpts) => Promise<string | null>
  toast: (tekst: string, soort?: 'ok' | 'fout') => void
}
const C = createContext<Ui>(null as unknown as Ui)
export const useUi = () => useContext(C)

type Open = { soort: 'bevestig'; o: ConfirmOpts; klaar: (v: boolean) => void } | { soort: 'vraag'; o: VraagOpts; klaar: (v: string | null) => void }

export function UiProvider({ children }: { children: ReactNode }) {
  const [dlg, setDlg] = useState<Open | null>(null)
  const [toasts, setToasts] = useState<{ id: number; tekst: string; soort: 'ok' | 'fout' }[]>([])
  const [tekst, setTekst] = useState('')
  const teller = useRef(0)

  const bevestig = useCallback((o: ConfirmOpts) => new Promise<boolean>((res) => setDlg({ soort: 'bevestig', o, klaar: res })), [])
  const vraag = useCallback((o: VraagOpts) => new Promise<string | null>((res) => { setTekst(o.waarde ?? ''); setDlg({ soort: 'vraag', o, klaar: res }) }), [])
  const toast = useCallback((t: string, soort: 'ok' | 'fout' = 'ok') => {
    const id = ++teller.current
    setToasts((l) => [...l, { id, tekst: t, soort }])
    setTimeout(() => setToasts((l) => l.filter((x) => x.id !== id)), soort === 'fout' ? 7000 : 4000)
  }, [])
  const value = useMemo(() => ({ bevestig, vraag, toast }), [bevestig, vraag, toast])

  const sluit = (v: boolean | string | null) => { if (!dlg) return; (dlg.klaar as (x: unknown) => void)(v); setDlg(null) }
  return (
    <C.Provider value={value}>
      {children}
      {dlg?.soort === 'bevestig' && (
        <Dialog titel={dlg.o.titel} onSluit={() => sluit(false)} acties={<>
          {!dlg.o.alleenOk && <button className="btn text" onClick={() => sluit(false)}>{dlg.o.nee ?? 'Annuleren'}</button>}
          <button className={`btn ${dlg.o.gevaar ? 'danger' : ''}`} data-autofocus onClick={() => sluit(true)}>{dlg.o.ja ?? 'OK'}</button></>}>
          {dlg.o.tekst && <p>{dlg.o.tekst}</p>}
        </Dialog>
      )}
      {dlg?.soort === 'vraag' && (
        <Dialog titel={dlg.o.titel} onSluit={() => sluit(null)} acties={<>
          <button className="btn text" onClick={() => sluit(null)}>Annuleren</button>
          <button className="btn" disabled={!tekst.trim()} onClick={() => sluit(tekst.trim())}>{dlg.o.ja ?? 'Opslaan'}</button></>}>
          <div className="field"><label className="lbl" htmlFor="ui-vraag">{dlg.o.label}</label>
            <input id="ui-vraag" data-autofocus value={tekst} onChange={(e) => setTekst(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && tekst.trim() && sluit(tekst.trim())} /></div>
        </Dialog>
      )}
      <div className="snackbars" aria-live="polite">
        {toasts.map((t) => <div key={t.id} className={`snackbar ${t.soort}`} role="status"><Icon naam={t.soort === 'fout' ? 'alert' : 'check'} size={20} /><span>{t.tekst}</span></div>)}
      </div>
    </C.Provider>
  )
}

export function Banner({ soort = 'info', children }: { soort?: 'info' | 'fout'; children: ReactNode }) {
  return <div className={`banner ${soort}`} role={soort === 'fout' ? 'alert' : 'status'}><Icon naam={soort === 'fout' ? 'alert' : 'info'} size={20} /><div>{children}</div></div>
}

export function EmptyState({ icoon, titel, children, actie }: { icoon: Parameters<typeof Icon>[0]['naam']; titel: string; children?: ReactNode; actie?: ReactNode }) {
  return (
    <div className="empty"><div className="empty-icoon"><Icon naam={icoon} size={32} /></div>
      <h2>{titel}</h2>{children && <p>{children}</p>}{actie && <div className="row center">{actie}</div>}</div>
  )
}

export function PageHead({ sub, titel, children, terug, info }: { sub?: string; titel: ReactNode; children?: ReactNode; terug?: ReactNode; info?: { titel: string; children: ReactNode } }) {
  return (
    <header className="page-head">
      {terug}
      <div className="titles"><div className="titel-rij"><h1>{titel}</h1>{info && <InfoKnop titel={info.titel}>{info.children}</InfoKnop>}</div>{sub && <p className="sub">{sub}</p>}</div>
      {children && <div className="actions">{children}</div>}
    </header>
  )
}

export function Spinner({ tekst }: { tekst?: string }) { return <span className="spin-wrap"><span className="spinner" aria-hidden />{tekst}</span> }

export function Range({ id, min, max, step = 1, value, onChange, label }: { id?: string; min: number; max: number; step?: number; value: number; onChange: (v: number) => void; label?: string }) {
  const v = ((value - min) / (max - min)) * 100
  return <input id={id} type="range" min={min} max={max} step={step} value={value} aria-label={label} style={{ ['--v' as string]: `${v}%` }} onChange={(e) => onChange(+e.target.value)} />
}

export function Switch({ checked, onChange, children, id }: { checked: boolean; onChange: (v: boolean) => void; children?: ReactNode; id?: string }) {
  return <label className="switch"><input id={id} type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} /><span className="track" />{children && <span>{children}</span>}</label>
}

export function Check({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return <label className="check"><input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />{children}</label>
}

/** Kleine (i)-knop die een uitlegvenster opent. Gebruik per pagina of bij een lastig onderdeel. */
export function InfoKnop({ titel, children, donker }: { titel: string; children: ReactNode; donker?: boolean }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" className={`ibtn sm info-knop ${donker ? 'on-dark' : ''}`} aria-label={`Uitleg: ${titel}`} title="Uitleg" onClick={() => setOpen(true)}><Icon naam="info" size={20} /></button>
      {open && <Dialog titel={titel} onSluit={() => setOpen(false)} acties={<button className="btn" data-autofocus onClick={() => setOpen(false)}>Begrepen</button>}><div className="uitleg">{children}</div></Dialog>}
    </>
  )
}

/** Schuifregelaar met een invoerveld ernaast, zodat je ook een exacte waarde kunt typen. Alles in procenten. */
export function ProcentRange({ id, min, max, step = 5, value, onChange, label, vrijMin, vrijMax }: { id?: string; min: number; max: number; step?: number; value: number; onChange: (v: number) => void; label: string; vrijMin?: number; vrijMax?: number }) {
  const [tekst, setTekst] = useState<string | null>(null)
  const lo = vrijMin ?? min, hi = vrijMax ?? max
  const klaar = () => {
    if (tekst !== null) { const n = parseFloat(tekst.replace(',', '.')); if (Number.isFinite(n)) onChange(Math.max(lo, Math.min(hi, Math.round(n)))) }
    setTekst(null)
  }
  return (
    <span className="procent-range">
      <Range id={id} min={min} max={max} step={step} value={Math.max(min, Math.min(max, value))} onChange={onChange} label={label} />
      <span className="procent-veld"><input type="text" inputMode="numeric" aria-label={`${label} in procenten`} value={tekst ?? String(Math.round(value))}
        onFocus={(e) => e.target.select()} onChange={(e) => setTekst(e.target.value)} onBlur={klaar} onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); if (e.key === 'Escape') setTekst(null) }} /><span>%</span></span>
    </span>
  )
}
