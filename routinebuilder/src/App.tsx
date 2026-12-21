import { useEffect, useState } from 'react'
import merk from './assets/merk-berg.png'
import { Gate } from './Gate'
import { Icon, type IconName } from './ui/Icon'
import { AppProvider, useApp } from './store'
import { Instellingen } from './screens/Instellingen'
import { Liedjes } from './screens/Liedjes'
import { Poses } from './screens/Poses'
import { Routines } from './screens/Routines'
import { Editor } from './screens/Editor'
import { Oefenlog } from './screens/Oefenlog'
import { Uitvoeren } from './screens/Uitvoeren'
import { Terugkijken } from './screens/Terugkijken'
import { FeedbackProvider, useFeedback, useFeedbackContext } from './ui/Feedback'

export type Tab = 'routines' | 'poses' | 'liedjes' | 'oefenlog' | 'instellingen'
export type View =
  | { tab: Tab }
  | { tab: 'routines'; editor: string }
  | { full: 'uitvoeren'; routineId: string; versieId: string }
  | { full: 'terugkijken'; runId: string }
export type Nav = (v: View) => void

const TABS: [Tab, string, IconName][] = [['routines', 'Routines', 'routines'], ['poses', 'Poses', 'poses'], ['liedjes', 'Liedjes', 'music'], ['oefenlog', 'Oefenlog', 'log'], ['instellingen', 'Instellingen', 'settings']]

function useLogo() {
  const { storage } = useApp()
  const [url, setUrl] = useState('')
  useEffect(() => {
    let u = ''
    void storage.readFile('Logo.png').then((b) => { if (b) { u = URL.createObjectURL(b); setUrl(u) } })
    return () => { if (u) URL.revokeObjectURL(u) }
  }, [storage])
  return url
}

function Status() {
  const { status, statusMsg } = useApp()
  if (status === 'idle') return null
  const m = { saving: ['Opslaan', 'cloud'], saved: ['Opgeslagen', 'check'], error: ['Opslaan mislukt', 'alert'] }[status] as [string, IconName]
  return <span className={`status-chip ${status}`} role="status" title={statusMsg}><Icon naam={m[1]} size={18} />{m[0]}</span>
}

function Shell({ nieuweMap }: { nieuweMap: () => Promise<void> }) {
  const [view, setView] = useState<View>({ tab: 'routines' })
  const logo = useLogo()
  const feedback = useFeedback()
  useFeedbackContext(() => `Scherm: ${'full' in view ? (view.full === 'uitvoeren' ? 'Oefenen' : 'Terugkijken') : 'editor' in view ? 'Editor' : TABS.find(([k]) => k === view.tab)?.[1] ?? ''}`)

  if ('full' in view) {
    return view.full === 'uitvoeren'
      ? <Uitvoeren routineId={view.routineId} versieId={view.versieId} nav={setView} />
      : <Terugkijken runId={view.runId} nav={setView} />
  }
  const tab = view.tab
  const items = TABS.map(([k, n, ic]) => (
    <button key={k} className="nav-item" aria-current={tab === k ? 'page' : undefined} onClick={() => setView({ tab: k })}>
      <span className="pill"><Icon naam={ic} size={22} /></span><span>{n}</span>
    </button>
  ))
  return (
    <div className="app">
      <aside className="rail" aria-label="Navigatie">
        <div className="rail-brand"><img src={logo || merk} alt="Harder Coaching" /></div>
        <nav className="rail-nav" aria-label="Hoofdmenu">{items}</nav>
        <div className="rail-foot"><button className="nav-item" onClick={feedback.open} title="Feedback noteren (F)"><span className="pill"><Icon naam="chat" size={22} /></span><span>Feedback</span></button><Status /></div>
      </aside>
      <div className="content">
        <div className="topbar"><img src={logo || merk} alt="Harder Coaching" /><span className="t">Routine Builder</span><button className="ibtn tonal on-dark" aria-label="Feedback noteren" onClick={feedback.open}><Icon naam="chat" size={20} /></button><Status /></div>
        <main className="page">
          {tab === 'routines' && ('editor' in view ? <Editor routineId={view.editor} nav={setView} /> : <Routines nav={setView} />)}
          {tab === 'poses' && <Poses />}
          {tab === 'liedjes' && <Liedjes nav={setView} />}
          {tab === 'oefenlog' && <Oefenlog nav={setView} />}
          {tab === 'instellingen' && <Instellingen nieuweMap={nieuweMap} />}
        </main>
      </div>
      <nav className="bottomnav" aria-label="Hoofdmenu (mobiel)">{items}</nav>
    </div>
  )
}

export function App() {
  return <Gate>{(storage, nieuweMap) => <AppProvider storage={storage}><FeedbackProvider><Shell nieuweMap={nieuweMap} /></FeedbackProvider></AppProvider>}</Gate>
}
