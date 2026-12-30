import { useEffect, useState } from 'react'
import Totaaloverzicht from './Totaaloverzicht.jsx'
import JouwMatch from './JouwMatch.jsx'
import Bondenboek from './Bondenboek.jsx'
import Kalender from './Kalender.jsx'
import { bonden } from './data.js'
import { vandaagISO } from './match.js'
import { Link } from './ui.jsx'

// [hash, label, Scherm, iconpaden]
const SCHERMEN = [
  ['totaaloverzicht', <>Totaal&shy;overzicht</>, Totaaloverzicht, <path d="M4 5h16v14H4zM4 10h16M10 5v14" />],
  ['jouw-match', 'Jouw match', JouwMatch, <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="4.5" /><path d="M12 12h.01" /></>],
  ['bondenboek', <>Bonden&shy;boek</>, Bondenboek, <path d="M4 5a2 2 0 012-2h14v16H6a2 2 0 00-2 2zM4 21V5M8 7h8" />],
  ['kalender', 'Kalender', Kalender, <path d="M4 6h16v15H4zM4 11h16M8 3v5M16 3v5" />],
]

const uitHash = () => {
  const hash = window.location.hash.slice(1)
  return SCHERMEN.some(([id]) => id === hash) ? hash : SCHERMEN[0][0]
}

export default function App() {
  const [scherm, setScherm] = useState(uitHash)
  const vandaag = vandaagISO()

  useEffect(() => {
    const wissel = () => { setScherm(uitHash()); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', wissel)
    return () => window.removeEventListener('hashchange', wissel)
  }, [])

  return (
    <div className="app">
      <nav className="rail" aria-label="Hoofdmenu">
        <a className="brand" href="/" aria-label="Terug naar Harder Coaching">HC</a>
        {SCHERMEN.map(([id, label, , icoon]) => (
          <a key={id} className="nav-item" href={`#${id}`} aria-current={scherm === id ? 'page' : undefined}>
            <span className="pill">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icoon}</svg>
            </span>
            <span>{label}</span>
          </a>
        ))}
      </nav>
      <main className="page">
        {/* alle schermen blijven bestaan, zodat keuzes bewaard blijven bij wisselen */}
        {SCHERMEN.map(([id, , Scherm]) => (
          <div key={id} className="stack" hidden={scherm !== id}><Scherm vandaag={vandaag} /></div>
        ))}
        <footer>
          <p>Gegevens van 30 december 2026, controleer bij de bond.</p>
          <details>
            <summary>Bronnen</summary>
            {bonden.map((b) => (
              <div key={b.id}>
                <strong>{b.naam}{b.regelsJaar ? ` (regels ${b.regelsJaar})` : ''}</strong>
                <ul>{b.bronnen.map((u) => <li key={u}><Link href={u}>{u}</Link></li>)}</ul>
              </div>
            ))}
          </details>
          <a className="url" href="/">Terug naar Harder Coaching</a>
        </footer>
      </main>
    </div>
  )
}
