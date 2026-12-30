// Elke pose-tekst uit data.js naar een canonieke naam, zodat bonden te vergelijken zijn.

// volgorde van de rijen in de posetabel
export const ORDE = ['Quarter turns (front, side, back)', 'Front Double Biceps', 'Front Lat Spread', 'Side Chest', 'Side Triceps', 'Rear (Back) Double Biceps', 'Rear (Back) Lat Spread', 'Abdominals (and Thighs)', 'Most Muscular', 'Twisting Double Biceps', 'Victory', 'Vacuum', 'Intercostals', 'Arnold (3/4 turn)', 'Rear Double Calf', 'Front met armen boven het hoofd', 'Zij met hand achter het hoofd', 'Rear met armen boven het hoofd', 'Zijposes naar keuze', 'Zelfgekozen pose(s)', 'Walk (T-walk, I-walk, stage walk)', 'Routine / free posing', 'Push-up', 'High kick', 'Straddle hold', 'Side split']
const [QT, FDB, FLS, SC, ST, RDB, RLS, ABS, MM, TDB, VIC, VAC, IC, ARN, CALF, FARM, ZARM, RARM, ZIJ, KEUZE, WALK, ROUT, PUSH, KICK, STRAD, SPLIT] = ORDE

// pose-tekst -> [[canonieke naam, variant]]
export const POSES = {
  'Quarter turns': [[QT]], 'Wellness quarter turns': [[QT, 'wellness-variant']], 'Front, Side en Rear Symmetry': [[QT, 'symmetry']],
  'Face Front': [[QT]], 'Side Pose': [[QT]], 'Rear Pose': [[QT]], 'Face Front, Side Pose, Rear Pose': [[QT]],
  'Front en back pose': [[QT, 'front en back']], 'Front en back turns': [[QT, 'front en back']], 'Front, Side en Back met een hand op de heup': [[QT, 'hand op de heup']],
  'Front Double Biceps': [[FDB]], 'Front Bicep': [[FDB]], 'Front Double Biceps (open handen)': [[FDB, 'open handen']],
  'Asymmetrical Front Double Biceps': [[FDB, 'asymmetrisch']], 'Front Double Biceps in split stance': [[FDB, 'split stance']],
  'Front Lat Spread': [[FLS]],
  'Side Chest': [[SC]], 'Side Chest (vuisten tegen de heup)': [[SC, 'vuisten tegen de heup']],
  'Side Triceps': [[ST]], 'Side Tricep': [[ST]], 'Classic Side Triceps': [[ST, 'classic']],
  'Side Chest en Side Triceps aan beide kanten': [[SC, 'beide kanten'], [ST, 'beide kanten']],
  'Side Chest en Side Triceps (beide kanten)': [[SC, 'beide kanten'], [ST, 'beide kanten']],
  'Side Chest, Side Triceps en Intercostals (beide kanten)': [[SC, 'beide kanten'], [ST, 'beide kanten'], [IC, 'beide kanten']],
  'Rear Double Biceps': [[RDB]], 'Back Double Biceps': [[RDB]], 'Back Bicep': [[RDB]],
  'Rear Double Biceps (open handen)': [[RDB, 'open handen']], 'Back Double Biceps (open handen)': [[RDB, 'open handen']],
  'Rear Lat Spread': [[RLS]], 'Back Lat Spread': [[RLS]],
  'Abdominals and Thighs': [[ABS]], 'Abdominal and Thigh': [[ABS]], 'Abdominals and Quadriceps': [[ABS]], 'Front Abdominals': [[ABS]], 'Front Abdominal Pose': [[ABS]], Abdominals: [[ABS]],
  'Most Muscular': [[MM]], 'Most Muscular (optioneel)': [[MM, 'optioneel']], 'Most Muscular naar keuze': [[MM, 'variant naar keuze']],
  'Hands on Hips Most Muscular': [[MM, 'hands on hips']], 'Crab Most Muscular': [[MM, 'crab']], 'Crab Most Muscular (optioneel)': [[MM, 'crab optioneel']],
  'Twisting Double Biceps': [[TDB]], Victory: [[VIC]], Vacuum: [[VAC]], Intercostal: [[IC]], 'Arnold (3/4 turn)': [[ARN]], 'Rear Double Calf': [[CALF]],
  'Front met armen boven het hoofd': [[FARM]], 'Linker- en rechterzij met hand achter het hoofd': [[ZARM, 'links en rechts']], 'Rear met armen boven het hoofd': [[RARM]],
  'Front en rear met armen boven het hoofd': [[FARM], [RARM]], 'Twee zijposes naar keuze': [[ZIJ, 'twee']],
  'Twee zelfgekozen classic poses': [[KEUZE, 'twee classic poses']], 'Classic pose naar keuze': [[KEUZE, 'classic']], 'Favorite Classic Pose': [[KEUZE, 'classic']], 'Favorite Physique Pose': [[KEUZE, 'physique']], 'Favoriete pose': [[KEUZE]],
  'Individuele stage walk': [[WALK, 'stage walk']], 'T-walk': [[WALK, 'T-walk']], 'T-walk of I-walk': [[WALK, 'T- of I-walk']], '"I" walk': [[WALK, 'I-walk']], '"I" walk (max. 60 seconden)': [[WALK, 'I-walk, max. 60 sec']], 'Model Walk': [[WALK, 'Model Walk']], 'T-walk (ca. 45 seconden)': [[WALK, 'T-walk, ca. 45 sec']],
  'Free posing (1 minuut)': [[ROUT, '1 minuut']], 'Routine (max. 60 seconden)': [[ROUT, 'max. 60 sec']],
  'Push-up': [[PUSH]], 'High kick': [[KICK]], 'Straddle hold': [[STRAD]], 'Side split': [[SPLIT]],
}

// Uitvoering volgens PNBA (naturalbodybuilding.com/categories). Ontbreekt een pose hier, dan beschrijft de bron hem niet.
export const UITLEG = {
  [QT]: 'Rechtop, voeten samen, armen langs het lichaam, schouders en hoofd recht naar voren. Op commando van de Head Judge naar rechts draaien. Beoordeeld op balans en vorm; het lichaam moet van alle vier kanten esthetisch zijn.',
  [FDB]: 'Voeten op schouderbreedte, knieën licht gebogen, core aangespannen, ellebogen iets boven schouderhoogte, biceps flexen, lats uitzetten',
  [FLS]: 'Voeten op schouderbreedte, vuisten (zonder duimen) met de duimen in de zij, ellebogen naar buiten tot op lijn met de torso, lats uitzetten',
  [SC]: 'Zijpose, één arm voor de torso, andere gebogen; toont borstdikte',
  [ST]: 'Zijpose, één arm gestrekt omlaag; toont triceps, obliques en zijprofiel',
  [RDB]: 'Rug naar de zaal, als Front Double Biceps; toont rug, schouders en hamstrings',
  [RLS]: 'Rug naar de zaal, als Front Lat Spread; toont breedte en symmetrie van de rug',
  [ABS]: 'Handen achter het hoofd, buik en quads aanspannen',
  [MM]: 'Hands on Hips: Handen op de heupen, alle spieren aan de voorzijde tegelijk aanspannen, borst naar voren. Crab: Armen naar binnen gebogen; pectorals, obliques, anterior deltoids, biceps, forearms, abdominals en quads aanspannen.',
  [IC]: 'Zijpose, één arm achter het hoofd, obliques aanspannen',
  [WALK]: 'T-Walk: start achter midden → voor midden → linkermarkering → rechtermarkering → terug naar het midden met back pose. I-Walk: start achter midden → voor midden → front en back pose.',
}

// { canonieke naam: { opt, noot } } voor een regel uit het aanbod
export function poseCellen(a) {
  const ruw = {}
  for (const p of a.poses || []) for (const [naam, noot] of POSES[p]) (ruw[naam] ||= []).push(noot || '')
  if (!ruw[ROUT] && /routine|free posing van/i.test(a.criteria || '')) ruw[ROUT] = ['volgens de jurycriteria']
  return Object.fromEntries(Object.entries(ruw).map(([naam, noten]) => [naam, {
    opt: noten.every((n) => n === 'optioneel'),
    noot: [...new Set(noten.filter(Boolean))].join(', '),
  }]))
}
