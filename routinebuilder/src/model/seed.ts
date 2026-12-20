import type { Pose, Richting } from './types'

const v = (id: string, naam: string, richting: Richting, extra: Partial<Pose> = {}): Pose => ({
  id, naam, type: 'pose', groep: 'verplicht', richting, standaardDuur: 4, notitie: '', ...extra,
})

export function seedPoses(): Pose[] {
  return [
    v('seed-fdb', 'Front Double Biceps', 'voorkant'),
    v('seed-fls', 'Front Lat Spread', 'voorkant'),
    v('seed-sc', 'Side Chest', 'zijkant'),
    v('seed-bdb', 'Back Double Biceps', 'achterkant'),
    v('seed-bls', 'Back Lat Spread', 'achterkant'),
    v('seed-st', 'Side Triceps', 'zijkant'),
    v('seed-at', 'Abs & Thighs', 'voorkant'),
    v('seed-mm', 'Most Muscular', 'voorkant'),
    v('seed-fr', 'Front Relaxed', 'voorkant', { groep: 'klassiek', standaardDuur: 3 }),
    v('seed-qt', 'Quarter Turn', 'zijkant', { groep: 'klassiek', standaardDuur: 3 }),
    v('seed-rr', 'Rear Relaxed', 'achterkant', { groep: 'klassiek', standaardDuur: 3 }),
    v('seed-vac', 'Vacuum', 'voorkant', { groep: 'klassiek', standaardDuur: 4 }),
    v('seed-cr', 'Crab', 'voorkant', { groep: 'vrij', standaardDuur: 3 }),
    v('seed-ab', 'Arm Flex', 'voorkant', { groep: 'vrij', standaardDuur: 3 }),
    { id: 'seed-t-draai', type: 'transitie', groep: 'transitie', van: 'seed-fr', naar: 'seed-qt', standaardDuur: 6, notitie: 'Draai soepel een kwartslag naar rechts, houd spanning in de core.' },
    { id: 'seed-t-vloei', type: 'transitie', groep: 'transitie', van: 'seed-fdb', naar: 'seed-fls', standaardDuur: 6, notitie: 'Laat de armen vloeiend zakken en kom direct in de volgende pose.' },
    { id: 'seed-t-pas', type: 'transitie', groep: 'transitie', van: 'seed-qt', naar: 'seed-rr', standaardDuur: 6, notitie: 'Een kleine pas, voeten onder je heupen, blik vooruit.' },
  ]
}
