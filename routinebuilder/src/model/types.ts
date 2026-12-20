export const SCHEMA_VERSION = 1

export type Richting = 'voorkant' | 'zijkant' | 'achterkant'
export type Groep = 'verplicht' | 'klassiek' | 'vrij' | 'transitie'

export interface Song {
  id: string
  naam: string
  bestand: string // bestandsnaam in liedjes/
  duur: number
  bpm?: number
  beatOffset?: number
  trim: { start: number; eind: number }
  fadeIn: number
  fadeOut: number
  peaks?: number[] // genormaliseerde pieken (0..1), 1000 stuks
  punten?: Muziekpunt[] // automatisch gevonden momenten (harde klanken), tijd in het volledige liedje
  puntenGevoeligheid?: number // 0..100, standaard 60
}

export interface Muziekpunt { t: number; s: number /* sterkte 0..1 */ }

export interface Pose {
  id: string
  naam?: string
  type: 'pose' | 'transitie'
  groep: Groep
  core?: 1 | 2 | 3 | 4 | 5
  richting?: Richting
  kleur?: string
  standaardDuur: number
  notitie: string
  foto?: string // bestandsnaam in foto/
  van?: string // alleen bij een flow (type 'transitie'): id van de pose waar je mee begint
  naar?: string // alleen bij een flow: id van de pose waar je in eindigt
}

export interface Item {
  id: string
  poseId: string
  start: number
  duur: number
  notitie?: string
}

export interface Versie {
  id: string
  naam: string
  items: Item[]
  gemaakt: string
}

/** Eigen opmerking op de tijdlijn: op één moment (t) of van t tot eind. Seconden vanaf het getrimde begin. */
export interface Opmerking { id: string; t: number; eind?: number; tekst: string }

export interface Routine {
  id: string
  schemaVersion: number
  naam: string
  liedId: string
  maxDuur?: number
  markers?: number[] // eigen markers op de tijdlijn (seconden vanaf het getrimde begin), geldt voor alle versies
  comments?: Opmerking[] // opmerkingen op de tijdlijn, bijvoorbeeld hoe je een overgang inzet
  weergave?: { zoom: number; scroll: number } // laatste zoom (% van het hele liedje) en scrollpositie (seconden) in de Editor
  versies: Versie[]
  actieveVersieId: string
}

export type Beoordeling = 'zit' | 'bijna' | 'nog-niet'

export interface Run {
  id: string
  routineId: string
  versieId: string
  datum: string
  beoordeling: Beoordeling
  notitie: string
  zwakkeItems: string[]
  opname?: { bestand: string; liedStartOffset: number } // seconden
}

export interface Config {
  schemaVersion: number
  geluid: { transitie: boolean; pose: boolean; volume: number }
  liedVolume: number
  startAftelling: number
  loopPauze: number
  snap: number | 'beat' | 'punten'
  tempo: number
}

export interface PosesFile { schemaVersion: number; poses: Pose[] }
export interface LiedjesFile { schemaVersion: number; liedjes: Song[] }
export interface OefenlogFile { schemaVersion: number; runs: Run[] }

export const DEFAULT_CONFIG: Config = {
  schemaVersion: SCHEMA_VERSION,
  geluid: { transitie: true, pose: true, volume: 0.6 },
  liedVolume: 1,
  startAftelling: 5,
  loopPauze: 10,
  snap: 0.25,
  tempo: 1,
}
