import { createRoot } from 'react-dom/client'
import '@fontsource/oswald/700.css'
import '@fontsource/manrope/300.css'
import '@fontsource/manrope/800.css'
import './styles.css'
import { App } from './App'

createRoot(document.getElementById('root')!).render(<App />)
