// Draaien: node src/wedstrijdwijzer/match.test.js
import assert from 'node:assert/strict'
import { bonden, categorieen, aanbod, alleCategorieen, alleAanbod, wedstrijden } from './data.js'
import { ORDE, POSES, UITLEG, poseCellen } from './poses.js'
import { klasPast, zoekBonden, vandaagISO, isGeweest, deadlineVoorbij, filterWedstrijden, perMaand } from './match.js'

const niets = { leeftijd: null, lengte: null, eersteWedstrijd: null }

// grenzen zijn inclusief
const junior = { minLeeftijd: 16, maxLeeftijd: 23 }
for (const [leeftijd, verwacht] of [[15, false], [16, true], [23, true], [24, false]])
  assert.equal(klasPast(junior, { ...niets, leeftijd }), verwacht, `leeftijd ${leeftijd}`)
const midden = { minLengte: 170, maxLengte: 175 }
for (const [lengte, verwacht] of [[169.5, false], [170, true], [175, true], [175.5, false]])
  assert.equal(klasPast(midden, { ...niets, lengte }), verwacht, `lengte ${lengte}`)

// onbekende grens of onbekend antwoord sluit niet uit
assert.equal(klasPast({}, { leeftijd: 60, lengte: 210, eersteWedstrijd: false }), true)
assert.equal(klasPast(junior, niets), true)

// alleen debutantklassen vallen weg na de eerste wedstrijd
for (const niveau of ['debutant', 'novice']) {
  assert.equal(klasPast({ niveau }, { ...niets, eersteWedstrijd: true }), true)
  assert.equal(klasPast({ niveau }, { ...niets, eersteWedstrijd: false }), niveau !== 'debutant')
}

const data = {
  bonden: [
    { id: 'ja', tested: 'ja' },
    { id: 'nee', tested: 'nee' },
    { id: 'deels', tested: 'deels' },
    { id: 'leeg', tested: 'onbekend' },
  ],
  categorieen: [{ id: 'mp', geslacht: 'm' }, { id: 'cp', geslacht: 'm' }, { id: 'bikini', geslacht: 'v' }],
  aanbod: [
    { bond: 'ja', categorie: 'mp', klassen: [junior] },
    { bond: 'ja', categorie: 'bikini', klassen: [] },
    { bond: 'nee', categorie: 'mp', klassen: [] },
    { bond: 'deels', categorie: 'mp', klassen: [{}] },
  ],
}
const ids = (lijst) => lijst.map((r) => r.bond.id)
const vraag = (extra) => zoekBonden(data, { ...niets, geslacht: 'm', categorie: 'mp', natural: false, ...extra })

assert.deepEqual(ids(vraag().passend), ['ja', 'nee', 'deels', 'leeg'])
assert.equal(vraag().passend[3].onbekendAanbod, true)
assert.deepEqual(ids(vraag({ leeftijd: 40 }).passend), ['nee', 'deels', 'leeg'])
assert.deepEqual(ids(vraag({ natural: true }).passend), ['ja'])
assert.deepEqual(ids(vraag({ natural: true }).onzeker), ['deels', 'leeg'])
// categorie die een bond niet aanbiedt
assert.deepEqual(ids(vraag({ categorie: 'cp' }).passend), ['leeg'])
// "weet ik niet" toont alles van dat geslacht, niet van het andere
assert.deepEqual(vraag({ categorie: null }).passend[0].items.map((i) => i.aanbod.categorie), ['mp'])

// kalender
assert.equal(vandaagISO(new Date(2027, 0, 5, 23, 59)), '2027-01-05')
assert.equal(isGeweest({ datum: '2027-05-01' }, '2027-05-01'), false)
assert.equal(isGeweest({ datum: '2027-05-01', eindDatum: '2027-05-02' }, '2027-05-02'), false)
assert.equal(isGeweest({ datum: '2027-05-01' }, '2027-05-02'), true)
assert.equal(deadlineVoorbij({}, '2027-05-02'), false)
assert.equal(deadlineVoorbij({ deadline: '2027-05-01' }, '2027-05-01'), false)
assert.equal(deadlineVoorbij({ deadline: '2027-05-01' }, '2027-05-02'), true)

const shows = [
  { datum: '2027-06-01', bond: 'nee', land: 'NL' },
  { datum: '2027-05-09', bond: 'ja', land: 'BE' },
  { datum: '2027-05-01', bond: 'ja', land: 'NL' },
]
assert.equal(filterWedstrijden(shows, data.bonden, { natural: true }).length, 2)
assert.equal(filterWedstrijden(shows, data.bonden, { bond: 'ja', land: 'NL' }).length, 1)
assert.deepEqual(perMaand(filterWedstrijden(shows, data.bonden)).map(([m, l]) => [m, l.length]), [['2027-05', 2], ['2027-06', 1]])

// de echte data
for (const a of alleAanbod) {
  assert.ok(bonden.some((b) => b.id === a.bond), `onbekende bond ${a.bond}`)
  assert.ok(alleCategorieen.some((c) => c.id === a.categorie), `onbekende categorie ${a.categorie}`)
  for (const p of a.poses || []) assert.ok(Object.hasOwn(POSES, p), `pose niet gemapt: ${p}`)
  for (const naam of Object.keys(poseCellen(a))) assert.ok(ORDE.includes(naam), `geen canonieke pose: ${naam}`)
}
for (const w of wedstrijden) assert.ok(bonden.some((b) => b.id === w.bond), `onbekende bond ${w.bond}`)
for (const b of bonden) assert.match(b.kostenUrl, /^https:\/\//, b.id)
for (const naam of Object.keys(UITLEG)) assert.ok(ORDE.includes(naam), naam)
// geen bedragen: kosten staan bij de bond zelf
const teksten = JSON.stringify({ bonden, alleCategorieen, alleAanbod, wedstrijden, UITLEG })
assert.doesNotMatch(teksten, /[€$£]|GBP|"kosten":/)

console.log('match.js en data: alles ok')

assert.deepEqual(categorieen.map((c) => c.id), ['bodybuilding-m', 'classic-physique', 'mens-physique'])
assert.ok(aanbod.every((a) => categorieen.some((c) => c.id === a.categorie)))
console.log('zichtbare categorieën: ok')

// bij de IFBB-bonden alleen Classic Physique
for (const bond of ['bifbb', 'ifbbnl'])
  assert.deepEqual(aanbod.filter((x) => x.bond === bond && x.categorie === 'classic-physique').map((x) => x.naamBijBond), ['Classic Physique'], bond)

// NCOBB: Men Physique Muscular is daar de Men's Physique
assert.equal(aanbod.some((x) => x.bond === 'ncobb' && x.categorie === 'mens-physique'), true)
