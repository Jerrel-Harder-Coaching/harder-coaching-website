// Pure functies. Regel: onbekende gegevens sluiten nooit iets uit.

const binnen = (waarde, min, max) =>
  waarde == null || ((min == null || waarde >= min) && (max == null || waarde <= max))

export function klasPast(klas, { leeftijd, lengte, eersteWedstrijd }) {
  // debutantklassen alleen verbergen als zeker is dat het niet de eerste wedstrijd is (novice blijft)
  if (klas.niveau === 'debutant' && eersteWedstrijd === false) return false
  return binnen(leeftijd, klas.minLeeftijd, klas.maxLeeftijd) && binnen(lengte, klas.minLengte, klas.maxLengte)
}

// Geeft { passend, onzeker }. onzeker = bij "natural": bonden die deels of onbekend testen.
// Elk resultaat: { bond, items: [{ aanbod, klassen }], onbekendAanbod }
export function zoekBonden({ bonden, categorieen, aanbod }, antwoorden) {
  const { geslacht, categorie, natural } = antwoorden
  const vanGeslacht = new Set(categorieen.filter((c) => c.geslacht === geslacht).map((c) => c.id))
  const passend = []
  const onzeker = []

  for (const bond of bonden) {
    if (natural && bond.tested === 'nee') continue
    const eigen = aanbod.filter((a) => a.bond === bond.id && vanGeslacht.has(a.categorie))
    const items = eigen
      .filter((a) => !categorie || a.categorie === categorie)
      .map((a) => ({ aanbod: a, klassen: (a.klassen || []).filter((k) => klasPast(k, antwoorden)) }))
      // zonder bekende klassen blijft het aanbod staan ("check bij de bond")
      .filter((i) => i.klassen.length > 0 || !i.aanbod.klassen?.length)
    // niets bekend over dit geslacht: ook niet uitsluiten
    const onbekendAanbod = eigen.length === 0
    if (!items.length && !onbekendAanbod) continue
    const doel = natural && bond.tested !== 'ja' ? onzeker : passend
    doel.push({ bond, items, onbekendAanbod })
  }
  return { passend, onzeker }
}

export function vandaagISO(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

// Een show of deadline op de dag zelf telt nog niet als voorbij.
export const isGeweest = (w, vandaag) => (w.eindDatum || w.datum) < vandaag
export const deadlineVoorbij = (w, vandaag) => Boolean(w.deadline) && w.deadline < vandaag

export function filterWedstrijden(wedstrijden, bonden, { bond, land, natural } = {}) {
  const tested = new Set(bonden.filter((b) => b.tested === 'ja').map((b) => b.id))
  return wedstrijden
    .filter((w) => (!bond || w.bond === bond) && (!land || w.land === land) && (!natural || tested.has(w.bond)))
    .sort((a, b) => a.datum.localeCompare(b.datum))
}

// Verwacht een op datum gesorteerde lijst.
export function perMaand(lijst) {
  const maanden = new Map()
  for (const w of lijst) {
    const maand = w.datum.slice(0, 7)
    if (!maanden.has(maand)) maanden.set(maand, [])
    maanden.get(maand).push(w)
  }
  return [...maanden]
}
