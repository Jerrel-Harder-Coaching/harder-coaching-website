import { useEffect, useState } from 'react'
import { Gate } from './Gate'
import { AppProvider, useApp } from './store'
import { Instellingen } from './screens/Instellingen'
import { Liedjes } from './screens/Liedjes'
import { Poses } from './screens/Poses'
import { Routines } from './screens/Routines'
import { Editor } from './screens/Editor'
import { Oefenlog } from './screens/Oefenlog'
import { Uitvoeren } from './screens/Uitvoeren'
import { Terugkijken } from './screens/Terugkijken'

export type Tab = 'routines' | 'poses' | 'liedjes' | 'oefenlog' | 'instellingen'
export type View =
  | { tab: Tab }
  | { tab: 'routines'; editor: string }
  | { full: 'uitvoeren'; routineId: string; versieId: string }
  | { full: 'terugkijken'; runId: string }
export type Nav = (v: View) => void

const TABS: [Tab, string][] = [['routines', 'Routines'], ['poses', 'Poses'], ['liedjes', 'Liedjes'], ['oefenlog', 'Oefenlog'], ['instellingen', 'Instellingen']]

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

function Shell({ nieuweMap }: { nieuweMap: () => Promise<void> }) {
  const { status, statusMsg } = useApp()
  const [view, setView] = useState<View>({ tab: 'routines' })
  const logo = useLogo()

  if ('full' in view) {
    return view.full === 'uitvoeren'
      ? <Uitvoeren routineId={view.routineId} versieId={view.versieId} nav={setView} />
      : <Terugkijken runId={view.runId} nav={setView} />
  }
  const tab = view.tab
  const label = { idle: '', saving: 'Opslaan…', saved: 'Opgeslagen', error: 'Opslaan mislukt' }[status]
  return (
    <>
      <header className="top">
        <div className="brand">{logo ? <img src={logo} alt="" /> : null}<span>Routine Builder</span></div>
        <nav aria-label="Hoofdmenu">
          {TABS.map(([k, n]) => (
            <button key={k} className={tab === k ? 'actief' : ''} aria-current={tab === k ? 'page' : undefined} onClick={() => setView({ tab: k })}>{n}</button>
          ))}
        </nav>
        <span className={`status ${status}`} role="status" title={statusMsg}>{label}{status === 'error' && statusMsg ? ` (${statusMsg})` : ''}</span>
      </header>
      <main className="page">
        {tab === 'routines' && ('editor' in view ? <Editor routineId={view.editor} nav={setView} /> : <Routines nav={setView} />)}
        {tab === 'poses' && <Poses />}
        {tab === 'liedjes' && <Liedjes nav={setView} />}
        {tab === 'oefenlog' && <Oefenlog nav={setView} />}
        {tab === 'instellingen' && <Instellingen nieuweMap={nieuweMap} />}
      </main>
    </>
  )
}

export function App() {
  return <Gate>{(storage, nieuweMap) => <AppProvider storage={storage}><Shell nieuweMap={nieuweMap} /></AppProvider>}</Gate>
}
