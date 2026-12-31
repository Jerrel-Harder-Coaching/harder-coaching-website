// Data voor de wedstrijdwijzer, seizoen 2027. Opgehaald 2026-12-30.
// Enige bron van de wedstrijdwijzer. Alleen feiten uit de bronnen (zie `bronnen`); onbekend is weggelaten.
// Geen bedragen: voor kosten linken we naar de bond (kostenUrl). match.test.js bewaakt dit.
// Lengtes in cm, leeftijden in jaren. Een bond kan meerdere regels per categorie hebben (andere naamBijBond).

const GD = 'https://docs.google.com/document/d/151BXb00D9LTF9d7QIIKYlPcln3-Hexq5YDTrp6Vb7E4/edit';
const PCA_PDF = 'https://www.pcaofficial.com/_files/ugd/609e3c_6e8f88d969b449d59944529c36399875.pdf';
const NPC = 'https://npcnewsonline.com';
const INBA = 'https://inbanetherlands.nl';
const PNBA_M = 'https://www.naturalbodybuilding.com/categories/male-categories/';
const PNBA_V = 'https://www.naturalbodybuilding.com/categories/female/';
const INBA_PDF = `${INBA}/onewebmedia/Info%20and%20rules%20INBA:PNBA%20Open%20Dutch%20Championships%202027.pdf`;
const NCOBB = 'https://ncobb.com/regulations';
const BIFBB_MB = 'https://www.ifbbbelgium.be/muscle-beach-2027/';
const BIFBB_EVENTS = 'https://www.ifbbbelgium.be/all-bifbb-events/';
const IFBBNL = 'https://ifbbnederland.nl/reglementen/';
const LICHTSTAD = 'https://lichtstadopen.nl/inschrijven-lichtstad-open/';
const IFBB_REGELS = 'https://ifbb.com/rules-2/';
const IFBB_TEST = 'Internationale IFBB-wedstrijden hebben dopingcontroles (WADA-code). Testbeleid voor nationale wedstrijden niet gepubliceerd, check bij de bond.';

export const bonden = [
  {
    id: 'wnbf', naam: 'World Natural Bodybuilding Federation', kort: 'WNBF',
    website: 'https://wnbfnetherlands.nl/', landen: ['NL', 'BE'], tested: 'ja',
    testing: 'Polygraph (leugendetector) en urinetests, op wedstrijden en onaangekondigd daarbuiten. Voor een Pro Card moet je minimaal 10 jaar drug free zijn. Een positieve test op o.a. anabolen, groeihormoon of SARMs geeft een levenslange ban; voor sommige middelen gelden kortere termijnen.',
    kostenUrl: 'https://wnbfnetherlands.nl/product/membership/',
    proCard: 'Win een Open klasse met minimaal 8 deelnemers (bij Masters 5), met minimaal 7 juryleden en een geslaagde polygraph en urinetest.',
    regelsJaar: 2026,
    opmerking: 'Klassengrenzen zijn richtlijnen; de organisator mag ze aanpassen. Er is ook een categorie Fitness Model: vraag de criteria na bij de bond.',
    bronnen: [GD, 'https://worldnaturalbb.com/competitor-info/anti-doping-policies/', 'https://worldnaturalbb.com/memberships/', 'https://wnbfnetherlands.nl/natural-legens-cup/'],
  },
  {
    id: 'pca', naam: 'Physical Culture Association', kort: 'PCA',
    website: 'https://www.pcaofficial.com/', landen: ['NL'], tested: 'onbekend',
    testing: 'Testbeleid niet gepubliceerd, check bij de bond.',
    kostenUrl: 'https://www.pcaofficial.com/pca-membershipfee',
    proCard: 'PCA kiest professionals uit de beste amateurs; voorwaarden niet gepubliceerd. Een PCA Pro mag niet meer als amateur uitkomen.',
    regelsJaar: 2026,
    opmerking: 'Nog geen Benelux-show voor 2027. Minimumleeftijd: check bij de bond.',
    bronnen: ['https://www.pcaofficial.com/criteria', PCA_PDF, 'https://www.pcaofficial.com/pca-membershipfee', 'https://www.pcaofficial.com/dutchchampionships'],
  },
  {
    id: 'npc', naam: 'NPC Worldwide / IFBB Pro League', kort: 'NPC / IFBB Pro',
    website: 'https://www.ifbbpro-npc.nl/', landen: ['NL', 'BE', 'LU'], tested: 'deels',
    testing: 'Alleen open bodybuilders worden willekeurig op doping getest. Er zijn aparte Natural-wedstrijden; vraag de regels na bij de organisator.',
    kostenUrl: 'https://www.ifbbpro-npc.nl/benelux/',
    proCard: 'Behaal eerst top 5 in Open Regional (certificaat, een kalenderjaar geldig). Daarmee mag je naar een Pro Qualifier, waar de overall winnaars per divisie een IFBB Pro Card krijgen. Een Natural Regional telt niet voor de Pro Qualifier.',
    opmerking: 'Niveaus in de Benelux: True Novice, Novice, Open Regional, Pro Qualifier. Het aantal klassen en de grenzen verschillen per wedstrijd. Leeftijdsgrenzen voor Junior en Masters: check bij de organisator.',
    bronnen: ['https://www.ifbbpro-npc.nl/', `${NPC}/official-bodybuilding-rules/`, `${NPC}/rules/`, 'https://www.ifbbpro.com/procard/'],
  },
  {
    id: 'inba', naam: 'INBA Netherlands (INBA / PNBA)', kort: 'INBA',
    website: `${INBA}/`, landen: ['NL'], tested: 'ja',
    testing: 'WADA-lijst, in en buiten het seizoen: urine, bloed of haar, willekeurig of op verzoek. Positief: diskwalificatie, einde lidmaatschap en een boete. Lidmaatschap alleen als je minimaal 10 jaar clean bent.',
    kostenUrl: 'https://inbanetherlands.nl/INBA-membership',
    proCard: 'Win de overall in de open categorieën, of word geselecteerd door de INBA NL-president bij een zeer grote en sterke line-up.',
    regelsJaar: 2027,
    opmerking: 'Regels uit het reglement van de Open Dutch Championships 2027. Leeftijdsgrenzen onder voorbehoud. Lengtegrenzen zijn niet gepubliceerd.',
    bronnen: [INBA_PDF, `${INBA}/INBA-membership`, `${INBA}/WADA-dopinglijst/`, `${INBA}/categorieen-mannen/`, `${INBA}/categorie-vrouwen/`, PNBA_M, PNBA_V],
  },
  {
    id: 'ncobb', naam: 'Natural Contest Organisation Bodybuilding Belgium', kort: 'NCOBB',
    website: 'https://www.ncobb.com/', landen: ['BE'], tested: 'onbekend',
    testing: 'Profileert zich als natural bond; testbeleid niet gepubliceerd.',
    kostenUrl: 'https://www.ncobb.com/',
    proCard: 'Er zijn PRO-divisies (Physique Mania); voorwaarden niet gepubliceerd.',
    opmerking: 'De regels worden herzien voor 2027. Minimumleeftijd 16. Internationale wedstrijden volgen licht afwijkende Physique Mania-regels.',
    bronnen: [NCOBB, 'https://www.ncobb.com/calendar/', 'https://ncobb.com/grand-prix'],
  },
  {
    id: 'bifbb', naam: 'BIFBB (IFBB Belgium)', kort: 'BIFBB',
    website: 'https://www.ifbbbelgium.be/', landen: ['BE'], tested: 'onbekend',
    testing: IFBB_TEST,
    kostenUrl: 'https://www.ifbbbelgium.be/bifbb-lid-worden/',
    proCard: 'Niet gepubliceerd, check bij de bond.',
    opmerking: 'Volgt de IFBB-regels, soms met nationale aanpassingen. Nationale wedstrijden gebruiken vaak minder klassen dan het internationale reglement. Voor beginners is er New Faces.',
    bronnen: [IFBB_REGELS, BIFBB_MB, 'https://www.ifbbbelgium.be/bifbb-lid-worden/', BIFBB_EVENTS],
  },
  {
    id: 'ifbbnl', naam: 'IFBB Nederland (NBBF)', kort: 'IFBB NL',
    website: 'https://ifbbnederland.nl/', landen: ['NL'], tested: 'onbekend',
    testing: IFBB_TEST,
    kostenUrl: 'https://ifbbnederland.nl/',
    proCard: 'Via regionale en nationale kwalificaties; de bond bepaalt wie een Pro Card krijgt.',
    opmerking: 'Volgt de internationale IFBB-regels. Nationale wedstrijden gebruiken vaak minder klassen dan het internationale reglement. Wedstrijden onder voorbehoud.',
    bronnen: [IFBB_REGELS, IFBBNL,'https://ifbbnederland.nl/', 'https://ifbbnederland.nl/join-us/registration/', LICHTSTAD],
  },
];

export const alleCategorieen = [
  { id: 'bodybuilding-m', naam: 'Men\'s Bodybuilding', geslacht: 'm',
    uitleg: 'Zoveel mogelijk spiermassa en een zeer laag vetpercentage, in balans. Scherpte, separatie en strepen in de spier tellen mee.',
    voorWie: 'De meest gespierde herencategorie. Voor wie veel massa heeft en heel droog kan worden.' },
  { id: 'classic-physique', naam: 'Classic Physique', geslacht: 'm',
    uitleg: 'Symmetrie, V-taper en mooi poseren in klassieke stijl. Spiermassa telt, maar niet ten koste van de lijn.',
    voorWie: 'Voor wie een smalle taille, brede schouders en goede benen heeft en graag en goed poseert.' },
  { id: 'mens-physique', naam: 'Men\'s Physique', geslacht: 'm',
    uitleg: 'Fit en atletisch bovenlijf, V-taper, sixpack en uitstraling, in boardshort. Te veel massa of te droog wordt lager gewaardeerd.',
    voorWie: 'Voor wie een gespierd maar niet extreem bovenlijf heeft. De benen zitten grotendeels onder de short.' },
  { id: 'muscular-mens-physique', naam: 'Muscular Men\'s Physique', geslacht: 'm',
    uitleg: 'Physique in boardshort waarin spiermassa zwaarder weegt: brede, ronde schouders, smalle taille en brede rug. Extreme strepen en aderen worden afgeraden.',
    voorWie: 'Voor wie te gespierd is voor gewone Men\'s Physique maar geen bodybuilding wil doen.' },
  { id: 'mens-athletic', naam: 'Men\'s Athletic', geslacht: 'm',
    uitleg: 'Bodybuilding met een gewichtslimiet op basis van lengte. Definitie en vascularity wegen het zwaarst, daarna symmetrie en dan massa.',
    voorWie: 'Voor wie droog en atletisch is maar de massa van open bodybuilding niet heeft.' },
  { id: 'sportmodel-m', naam: 'Men\'s Sportmodel', geslacht: 'm',
    uitleg: 'Presentatie, persoonlijkheid en een atletisch, commercieel aantrekkelijk lichaam, in zwemshort.',
    voorWie: 'Voor wie er fit uitziet en sterk is in uitstraling en presentatie.' },
  { id: 'wheelchair-m', naam: 'Wheelchair Bodybuilding (heren)', geslacht: 'm',
    uitleg: 'Balans, massa en definitie van bovenlijf en core, met soepelheid als een beperking het poseren hindert.',
    voorWie: 'Voor rolstoelgebruikers. Bij NPC: rolstoel voor minimaal 99% van de dagelijkse mobiliteit.' },
  { id: 'wheelchair-v', naam: 'Wheelchair Bodybuilding (dames)', geslacht: 'v',
    uitleg: 'Wedstrijdklasse voor vrouwen in een rolstoel; vraag de criteria na bij de bond.',
    voorWie: 'Voor rolstoelgebruikers. Bij NPC: rolstoel voor minimaal 99% van de dagelijkse mobiliteit.' },
  { id: 'disability-m', naam: 'Physically Challenged / Mixed Disability (heren)', geslacht: 'm',
    uitleg: 'Aparte klasse voor atleten met een beperking; vraag de criteria na bij de bond.',
    voorWie: 'Voor atleten met een erkende beperking. Meld je vooraf bij de bond.' },
  { id: 'disability-v', naam: 'Physically Challenged / Mixed Disability (dames)', geslacht: 'v',
    uitleg: 'Aparte klasse voor atleten met een beperking; vraag de criteria na bij de bond.',
    voorWie: 'Voor atleten met een erkende beperking. Meld je vooraf bij de bond.' },

  { id: 'bikini', naam: 'Bikini', geslacht: 'v',
    uitleg: 'Fit en in balans met zachtere lijnen: ronde schouders en bilspieren, lichte definitie. Presentatie en uitstraling wegen zwaar.',
    voorWie: 'De minst gespierde van de gangbare spiercategorieën. Voor wie een atletische, niet droge look heeft.' },
  { id: 'bikini-fit-model', naam: 'Bikini Fit Model', geslacht: 'v',
    uitleg: 'Zachte, toned "beach body" met gebalanceerde spieren. Veel spiermassa of strepen zijn niet gewenst.',
    voorWie: 'Voor wie lean maar zacht is, minder gespierd dan bij Bikini of Figure.' },
  { id: 'fit-model', naam: 'Fit Model', geslacht: 'v',
    uitleg: 'Twee-delig pak zonder glitter, hoge hakken en een Model Walk. Vraag de criteria na bij de bond.',
    voorWie: 'Vraag na bij de organisator: welke lichaamsbouw gezocht wordt is niet gepubliceerd.' },
  { id: 'wellness', naam: 'Wellness', geslacht: 'v',
    uitleg: 'Nadruk op het onderlichaam (bilspieren, heupen, bovenbenen) met een ontwikkeld bovenlijf. Zonder strepen en niet te droog.',
    voorWie: 'Voor wie van nature of door training sterke benen en bilspieren heeft.' },
  { id: 'figure', naam: 'Figure', geslacht: 'v',
    uitleg: 'Symmetrie, V-taper en duidelijke spiertoon met zichtbare separatie, plus presentatie.',
    voorWie: 'Voor wie gespierder en droger is dan Bikini, met brede schouders en rug.' },
  { id: 'fit-body', naam: 'Fit Body', geslacht: 'v',
    uitleg: 'Symmetrie en hard getrainde spieren, getoond in verplichte poses op hakken. Poseren wordt ook direct beoordeeld.',
    voorWie: 'Voor wie tussen Figure en Women\'s Bodybuilding zit en goed poseert.' },
  { id: 'bodyfitness', naam: 'Bodyfitness', geslacht: 'v',
    uitleg: 'IFBB-categorie. Vraag de criteria na bij de bond.',
    voorWie: 'Vraag na bij de bond; niet per se gelijk aan Figure.' },
  { id: 'womens-physique', naam: 'Women\'s Physique', geslacht: 'v',
    uitleg: 'Meer spierdichtheid dan Figure, duidelijke separatie en symmetrie, maar minder extreem dan Women\'s Bodybuilding.',
    voorWie: 'Voor gespierde vrouwen die ook verplichte spierposes en een routine willen doen.' },
  { id: 'bodybuilding-v', naam: 'Women\'s Bodybuilding', geslacht: 'v',
    uitleg: 'Zoveel mogelijk spiermassa en scherpte, in balans.',
    voorWie: 'De meest gespierde damescategorie.' },
  { id: 'fitness-v', naam: 'Women\'s Fitness', geslacht: 'v',
    uitleg: 'Fysiekronde plus een routine met verplichte onderdelen (push-up, high kick, straddle hold, split). De routine telt voor twee derde.',
    voorWie: 'Voor wie een achtergrond in turnen, dans of acrobatiek heeft.' },
  { id: 'sportmodel-v', naam: 'Women\'s Sportmodel', geslacht: 'v',
    uitleg: 'Presentatie, schoonheid, persoonlijkheid en een atletisch getraind lichaam, in modieuze gymkleding (INBA/PNBA).',
    voorWie: 'Voor wie er atletisch uitziet en sterk is in presentatie.' },
];

const a = (bond, categorie, naamBijBond, klassen, bron, extra = {}) => ({ bond, categorie, naamBijBond, klassen, ...extra, bron });
const k = (naam, extra = {}) => ({ naam, ...extra });
const debutant = (naam) => k(naam, { niveau: 'debutant' });
const novice = (naam = 'Novice') => k(naam, { niveau: 'novice' });
const min = (naam, minLeeftijd) => k(naam, { minLeeftijd });
const open = k('Open');

// WNBF: divisies gelden voor elke categorie; lengte-/gewichtsklassen verdelen de Open divisie.
const wnbfDivisies = [
  debutant('Debut'), novice(),
  k('Teen', { minLeeftijd: 15, maxLeeftijd: 19 }), k('Junior', { maxLeeftijd: 23 }),
  min('Masters', 40), min('Grand Masters', 50), min('Ultra Masters', 60),
];
const wnbfDames = [
  k('Open Short', { maxLengte: 160 }), k('Open Medium', { minLengte: 160, maxLengte: 167.6 }), k('Open Tall', { minLengte: 167.6 }),
  ...wnbfDivisies,
];
const wnbfHeren = [
  k('Open Short', { maxLengte: 170.2 }), k('Open Medium', { minLengte: 170.2, maxLengte: 177.8 }), k('Open Tall', { minLengte: 177.8 }),
  ...wnbfDivisies,
];
const bbPoses = ['Front Double Biceps', 'Front Lat Spread', 'Side Chest', 'Side Triceps', 'Rear Double Biceps', 'Rear Lat Spread', 'Abdominals and Thighs'];
const quarterTurns = ['Quarter turns'];

const npcNiveaus = [debutant('True Novice'), novice(), k('Open Regional')];
const npc = (categorie, naam, klassen, pad, extra) => a('npc', categorie, naam, [...klassen, ...npcNiveaus], `${NPC}/${pad}`, extra);

const inbaJunior = k('Juniors', { minLeeftijd: 18, maxLeeftijd: 23 });
const inbaM = min('Masters', 40);
const inbaGM = min('Grand Masters', 50);
const inbaUM = min('Ultra Masters', 60);

const ncFirst = debutant('First Year');
const ncNovice = novice();
const ncU21 = k('Under 21', { maxLeeftijd: 20 });
const ncU25 = k('Under 25', { maxLeeftijd: 24 });
const ncM40 = min('Master 40+', 40);
const ncSplit165 = [k('Open (tot ca. 1m65)', { maxLengte: 165 }), k('Open (boven ca. 1m65)', { minLengte: 165 })];

const bifbbJunior = k('Juniors', { maxLeeftijd: 23 });
const bifbbSenior = k('Senior');

const nlJunior = k('Junioren', { minLeeftijd: 16, maxLeeftijd: 23 });

// IFBB-reglementen (https://ifbb.com/rules-2/); gelden voor IFBB Nederland en BIFBB.
// Lengteklassen "tot en met": de volgende klasse begint 0,1 cm hoger, zodat niemand in twee klassen valt.
const band = (naam, minLengte, maxLengte, gewicht) => k(naam, { ...(minLengte && { minLengte }), ...(maxLengte && { maxLengte }), ...(gewicht && { gewicht }) });
const leeftijd = (naam, minLeeftijd, maxLeeftijd, gewicht) => k(naam, { minLeeftijd, ...(maxLeeftijd && { maxLeeftijd }), ...(gewicht && { gewicht }) });
const maxKg = (plus) => `max. (lengte in cm − 100) ${plus} kg`;

const ifbbBBKlassen = [
  ...['Bantamweight: t/m 65 kg', 'Lightweight: t/m 70 kg', 'Welterweight: t/m 75 kg', 'Light-Middleweight: t/m 80 kg', 'Middleweight: t/m 85 kg', 'Super-Middleweight: t/m 90 kg', 'Light-Heavyweight: t/m 95 kg', 'Heavyweight: t/m 100 kg', 'Super-Heavyweight: boven 100 kg'].map((t) => k(t)),
  band('Lengteklasse A', null, 170), band('Lengteklasse B', 170.1, 178), band('Lengteklasse C', 178.1),
  leeftijd('Junioren', 15, 20, 't/m 75 kg of boven 75 kg'), leeftijd('Junioren', 21, 23, 't/m 75 kg of boven 75 kg'),
  leeftijd('Masters', 40, 44, 't/m 70, 80, 90 kg of boven 90 kg'), leeftijd('Masters', 45, 49, 't/m 70, 80, 90 kg of boven 90 kg'),
  leeftijd('Masters', 50, 54, 't/m 80 kg of boven 80 kg'), leeftijd('Masters', 55, 59, 't/m 75 kg of boven 75 kg'),
  leeftijd('Masters', 60, 64), leeftijd('Masters', 65),
];
const lengteBanden = (grenzen) => grenzen.map(([min, max, plus]) => band('Senior', min, max, maxKg(plus)));
const ifbbCPKlassen = [
  ...lengteBanden([[null, 168, '+ 4'], [168.1, 171, '+ 6'], [171.1, 175, '+ 8'], [175.1, 180, '+ 11'], [180.1, 188, '+ 13'], [188.1, 196, '+ 15'], [196.1, null, '+ 17']]),
  leeftijd('Junioren', 16, 20, maxKg('+ 2 tot 9')), leeftijd('Junioren', 21, 23, maxKg('+ 2 tot 9')),
  leeftijd('Masters', 40, 44, 'zelfde grenzen als senior'), leeftijd('Masters', 45, 49, 'zelfde grenzen als senior'), leeftijd('Masters', 50, null, 'zelfde grenzen als senior'),
];
const ifbbCBBKlassen = [
  ...lengteBanden([[null, 168, '+ 0'], [168.1, 171, '+ 2'], [171.1, 175, '+ 4'], [175.1, 180, '+ 7'], [180.1, 188, '+ 9'], [188.1, 196, '+ 11'], [196.1, null, '+ 13']]),
  leeftijd('Junioren', 15, 20, maxKg('+ 0 tot 7')), leeftijd('Junioren', 21, 23, maxKg('+ 0 tot 7')),
  leeftijd('Masters', 40, 44), leeftijd('Masters', 45, 49), leeftijd('Masters', 50),
];
const ifbbGamesKlassen = [
  band('Senior', null, 171, 'max. (lengte in cm − 100) − 2 tot + 1 kg'),
  band('Senior', 171.1, 180, maxKg('+ 2 tot 4')),
  band('Senior', 180.1, null, maxKg('+ 5 tot 7')),
  leeftijd('Junioren', 16, 20), leeftijd('Junioren', 21, 23),
  leeftijd('Masters', 40, 44), leeftijd('Masters', 45),
];
const ifbbMPKlassen = [
  band('Senior', null, 170), band('Senior', 170.1, 173), band('Senior', 173.1, 176), band('Senior', 176.1, 179), band('Senior', 179.1, 182), band('Senior', 182.1),
  leeftijd('Junioren', 16, 17), leeftijd('Junioren', 18, 20),
  ...[[null, 174], [174.1, 178], [178.1, null]].map(([min, max]) => k('Junioren', { minLeeftijd: 21, maxLeeftijd: 23, ...(min && { minLengte: min }), ...(max && { maxLengte: max }) })),
  leeftijd('Masters', 40, 44), leeftijd('Masters', 45, 49), leeftijd('Masters', 50),
];
const ifbbMuscularKlassen = [band('Senior', null, 179), band('Senior', 179.1)];

const ifbbBBCriteria = 'Spiermassa, gebalanceerde ontwikkeling, dichtheid en definitie; harmonieuze klassieke bouw, houding en huid.';
const ifbbBB = { criteria: ifbbBBCriteria, poses: bbPoses, kleding: 'Effen, niet-glanzende posing trunk; bedekt minstens 3/4 van de billen, zijkant minstens 5 cm, geen vulling of sieraden (trouwring mag).' };
const gymShort = 'Effen, niet-glanzende korte gymshort; zijkant minstens 15 cm, billen volledig bedekt, geen versiering.';
const ifbbCP = {
  criteria: `${ifbbBBCriteria} In de finale ook een routine van max. 60 seconden, die ronde telt 50% lichaam en 50% routine.`,
  poses: ['Front Double Biceps', 'Side Chest', 'Rear Double Biceps', 'Side Triceps', 'Vacuum', 'Abdominals and Thighs', 'Classic pose naar keuze', 'Routine (max. 60 seconden)'],
  kleding: gymShort,
};
const ifbbCBB = { criteria: 'Atletische, gebalanceerde en symmetrische ontwikkeling, spiertonus en ronde, stevige spieren met een klein beetje vet; een gezond en fit uiterlijk.', poses: bbPoses, kleding: gymShort };
const mpShort = 'Effen, losse boardshort over het hele bovenbeen tot bovenaan de knie; geen lycra, sponsorlogo\'s, schoeisel of sieraden.';
const ifbbMP = { criteria: 'Vorm en proporties, gebalanceerde spieren en conditie, uitstraling en podiumpresentatie. Te gespierd, hard, droog of afgetraind wordt lager gewaardeerd.', poses: quarterTurns, kleding: mpShort };

export const alleAanbod = [
  // WNBF
  a('wnbf', 'bodybuilding-m', 'Men\'s Bodybuilding', [
    k('Open Bantamweight', { gewicht: 'onder 68 kg' }), k('Open Lightweight', { gewicht: '68,0 - 74,8 kg' }),
    k('Open Middleweight', { gewicht: '74,9 - 79,8 kg' }), k('Open Light Heavyweight', { gewicht: '79,9 - 86,2 kg' }),
    k('Open Heavyweight', { gewicht: 'vanaf 86,3 kg' }), ...wnbfDivisies,
  ], GD, {
    criteria: 'Symmetry 50%, muscularity en conditioning 50%. Bij kleinere velden kunnen 3 gewichtsklassen worden gebruikt.',
    poses: ['Front, Side en Rear Symmetry', ...bbPoses, 'Hands on Hips Most Muscular', 'Crab Most Muscular (optioneel)'],
    kleding: 'Effen, matte V-vormige posing trunk zonder versiering; geen string.',
  }),
  a('wnbf', 'classic-physique', 'Classic Physique', wnbfHeren, GD, {
    criteria: 'Symmetry 50%, muscularity 25%, presentation 25%. Routine van 60 seconden.',
    poses: ['Front, Side en Rear Symmetry', 'Asymmetrical Front Double Biceps', 'Side Chest (vuisten tegen de heup)', 'Classic Side Triceps', 'Rear Double Biceps', 'Abdominals and Thighs', 'Twee zelfgekozen classic poses'],
    kleding: 'Zwarte classic posing trunk (mat of lycra), zijkant 5 - 11,4 cm; geen bodybuilding trunk.',
  }),
  a('wnbf', 'mens-physique', 'Men\'s Physique', wnbfHeren, GD, {
    criteria: 'Ronde 1 symmetry en muscle tone, ronde 2 presentatie (short, stage walk, verzorging). Glimlachen wordt verwacht.',
    poses: ['Front, Side en Back met een hand op de heup', 'Individuele stage walk'],
    kleding: 'Boardshort, binnenbeenlengte 15 - 28 cm.',
  }),
  a('wnbf', 'wheelchair-m', 'Wheelchair Bodybuilding', [k('Een open klasse')], GD, {
    criteria: 'Symmetry en muscularity, opgeteld. Geen lengte- of gewichtsklassen. Dames kunnen een eigen klasse krijgen bij genoeg deelname.',
    poses: ['Front, Side en Rear Symmetry', 'Front Double Biceps', 'Front Lat Spread', 'Side Chest', 'Side Triceps', 'Most Muscular naar keuze', 'Rear Double Biceps', 'Rear Lat Spread'],
    kleding: 'Zwarte joggingbroek, zwarte sportschoenen en sokken.',
  }),
  a('wnbf', 'bikini', 'Bikini', wnbfDames, GD, {
    criteria: 'Fitness & balance 50%, physical appearance 50%. Spiermassa wordt afgezet tegen de internationale standaard.',
    poses: ['Face Front', 'Side Pose', 'Rear Pose', 'T-walk'],
    kleding: 'Twee-delige posing bikini (Pro of Brazilian cut), hakken ca. 10 - 14 cm.',
  }),
  a('wnbf', 'figure', 'Figure', wnbfDames, GD, {
    criteria: 'Symmetry 50%, muscle tone 50%. Geen spierposes; presentatie beslist bij gelijke stand.',
    poses: ['Quarter turns', 'T-walk'],
    kleding: 'Twee-delig pak, strass toegestaan, hoge hakken verplicht.',
  }),
  a('wnbf', 'fit-body', 'Fit Body', wnbfDames, GD, {
    criteria: 'Symmetry 50%, muscle tone en presentatie 50%. Routine: de 5 verplichte poses op muziek.',
    poses: ['Face Front, Side Pose, Rear Pose', 'Front Double Biceps (open handen)', 'Side Chest', 'Side Triceps', 'Rear Double Biceps (open handen)', 'Front Abdominal Pose'],
    kleding: 'Twee-delig pak met gekruiste bandjes, hakken ca. 10 - 14 cm.',
  }),
  a('wnbf', 'bodybuilding-v', 'Women\'s Bodybuilding', [
    k('Open Lightweight', { gewicht: 'onder 54 kg' }), k('Open Heavyweight', { gewicht: 'vanaf 54 kg' }), ...wnbfDivisies,
  ], GD, {
    criteria: 'Symmetry 50%, muscularity en conditioning 50%.',
    poses: ['Front, Side en Rear Symmetry', ...bbPoses, 'Most Muscular (optioneel)'],
    kleding: 'Twee-delige bodybuilding posing suit, versiering toegestaan; geen string.',
  }),

  // PCA (criteria 2026)
  a('pca', 'bodybuilding-m', 'Bodybuilding', [
    k('Mr Class Short', { maxLengte: 167.6 }), k('Mr Class Medium', { minLengte: 167.6, maxLengte: 177.8 }), k('Mr Class Tall', { minLengte: 177.8 }),
    debutant('First Timers'), novice(), k('Junior', { maxLeeftijd: 23 }), min('Masters Over 40s', 40), min('Masters Over 50s', 50),
  ], PCA_PDF, {
    criteria: 'Muscularity, symmetrie, balans, conditie en presentatie; routine van 60 seconden. Geen gewichtslimiet bij Mr Class. Lengtegrenzen onder voorbehoud.',
    poses: [...bbPoses, 'Most Muscular'],
    kleding: 'Posing trunk zonder logo of motief; geen string.',
  }),
  a('pca', 'classic-physique', 'Classic Bodybuilding', [
    k('Short', { maxLengte: 178 }), k('Tall', { minLengte: 178 }),
  ], PCA_PDF, {
    criteria: 'Gracieus geheel: brede schouders, kleine taille, sterke benen. Routine telt mee. Bij grote groepen: tot 175, 175 - 180 en boven 180 cm.',
    poses: [...bbPoses, 'Most Muscular', 'Classic pose naar keuze'],
    kleding: 'Posing trunk zonder logo of motief; geen string.',
  }),
  a('pca', 'mens-physique', 'Men\'s Physique', [
    k('Short', { maxLengte: 178 }), k('Tall', { minLengte: 178 }), k('Junior', { maxLeeftijd: 23 }), min('Masters', 35),
  ], PCA_PDF, {
    criteria: 'Atletisch voorkomen, spieren, symmetrie, conditie en presentatie, ook huid, haar en gezichtsuitdrukking. Lengtesplitsing bij grote groepen.',
    poses: ['Front met armen boven het hoofd', 'Linker- en rechterzij met hand achter het hoofd', 'Rear met armen boven het hoofd', 'Front Abdominals', '"I" walk (max. 60 seconden)'],
    kleding: 'Lange boardshort tot niet onder de knie.',
  }),
  a('pca', 'disability-m', 'Mixed Disability', [k('Open (heren en dames samen)')], PCA_PDF, { criteria: 'Altijd een eigen klasse; medische documentatie vereist.' }),
  a('pca', 'disability-v', 'Mixed Disability', [k('Open (heren en dames samen)')], PCA_PDF, { criteria: 'Altijd een eigen klasse; medische documentatie vereist.' }),
  ...[
    ['bikini', 'Bikini', 'Atletisch getoned en herkenbaar fit, niet te scherp of te streng gedieet.', [k('Junior', { maxLeeftijd: 23 }), min('Masters 35+', 35), min('Masters 45+', 45)]],
    ['bikini', 'Bikini Trained', 'Duidelijk getraind met een laag vetpercentage.', []],
    ['bikini-fit-model', 'Bikini Fit Model', 'Zacht en toned, "beach body"; veel spiermassa of strepen zijn niet gewenst.', []],
    ['figure', 'Toned Figure', 'Toned en gezond, zonder veel definitie.', []],
    ['figure', 'Athletic Figure', 'Atletisch, laag vetpercentage, vrouwelijke spiermassa.', []],
    ['figure', 'Trained Figure', 'Vrouwelijk met veel spiermassa en laag vet; strepen toegestaan.', []],
  ].map(([categorie, naam, criteria, extra]) => a('pca', categorie, naam, [
    k('Short', { maxLengte: 164 }), k('Tall', { minLengte: 164 }), ...extra,
  ], PCA_PDF, {
    criteria,
    poses: categorie === 'figure'
      ? ['Quarter turns', 'Front en rear met armen boven het hoofd', 'Twee zijposes naar keuze', 'Routine (max. 60 seconden)']
      : ['Quarter turns', '"I" walk'],
    kleding: 'Twee-delige bikini, hak maximaal 12,7 cm, geen tiara.',
  })),
  a('pca', 'wellness', 'Wellness', [open], PCA_PDF, {
    criteria: 'Nadruk op het onderlichaam; bovenlijf ontwikkeld, vooral de schouders.',
    poses: ['Wellness quarter turns'],
  }),

  // NPC (Benelux niveaus; Amerikaanse NPC-regels)
  npc('bodybuilding-m', 'Men\'s Bodybuilding', [
    k('Bantamweight', { gewicht: 't/m 65 kg' }), k('Lightweight', { gewicht: '65 - 70 kg' }), k('Welterweight', { gewicht: '70 - 75 kg' }),
    k('Middleweight', { gewicht: '75 - 80 kg' }), k('Light-Heavyweight', { gewicht: '80 - 90 kg' }), k('Heavyweight', { gewicht: '90 - 102 kg' }),
    k('Super-Heavyweight', { gewicht: 'boven 102 kg' }),
  ], 'official-bodybuilding-rules/', {
    criteria: 'Total package: size, symmetrie en spiermassa. Klassen hier: indeling met 7 klassen; verschilt per wedstrijd.',
    poses: [...bbPoses, 'Most Muscular'],
    kleding: 'Effen posing trunk zonder glans, padding of reclame.',
  }),
  npc('classic-physique', 'Classic Physique', [
    k('Class A', { maxLengte: 170.2, gewicht: 'max. 75,7 - 82,6 kg, afhankelijk van lengte' }),
    k('Class B', { minLengte: 170.2, maxLengte: 177.8, gewicht: 'max. 84,8 - 91,6 kg, afhankelijk van lengte' }),
    k('Class C', { minLengte: 177.8, gewicht: 'max. 94,8 - 124,3 kg, afhankelijk van lengte' }),
  ], 'classic-physique/', {
    criteria: 'Balans van size, symmetrie en spiermassa, met een maximumgewicht per lengte. Klassen hier: indeling met 3 klassen; verschilt per wedstrijd.',
    poses: ['Front Double Biceps', 'Side Chest', 'Back Double Biceps', 'Abdominals and Thighs', 'Favorite Classic Pose'],
    kleding: 'Zwarte stoffen trunk.',
  }),
  npc('mens-physique', 'Men\'s Physique', [
    k('Class A', { maxLengte: 170.2 }), k('Class B', { minLengte: 170.2, maxLengte: 177.8 }), k('Class C', { minLengte: 177.8 }),
  ], 'official-npc-mens-physique-division/', {
    criteria: 'Goede vorm en symmetrie; extreme spiermassa wordt lager gewaardeerd. Klassen hier: indeling met 3 klassen; verschilt per wedstrijd.',
    poses: ['Front en back turns'],
    kleding: 'Boardshort tot boven de knie, geen spandex.',
  }),
  npc('wheelchair-m', 'Wheelchair', [], 'rules/official-wheelchair-rules/', { kleding: 'Zwarte broek of short.' }),
  npc('wheelchair-v', 'Wheelchair', [], 'rules/official-wheelchair-rules/', { kleding: 'Zwarte broek of short.' }),
  npc('bikini', 'Bikini', [k('Class A', { maxLengte: 162.6 }), k('Class B', { minLengte: 162.6 })], 'bikini-rules/', {
    criteria: 'Basis van spier die vorm geeft, ronde bilspieren; geen strepen. Voorbeeld met 2 klassen; wedstrijden gebruiken tot 8 klassen.',
    poses: ['Front en back pose', 'Model Walk'],
    kleding: 'Twee-delige bikini en hoge hakken.',
  }),
  npc('wellness', 'Wellness', [k('Class A', { maxLengte: 162.6 }), k('Class B', { minLengte: 162.6 })], 'wellness/', {
    criteria: 'Basis van spier die vorm geeft, minder spierdichtheid dan Figure. Lengte-indeling onder voorbehoud.',
    poses: ['Front en back pose', 'Model Walk'],
    kleding: 'Twee-delige bikini en hoge hakken.',
  }),
  npc('fit-model', 'Fit Model', [k('Junior'), k('Masters')], 'rules/fit-model-division-rules/', {
    poses: ['Front en back pose', 'Model Walk'],
    kleding: 'Effen twee-delig pak zonder bling, hoge hakken.',
  }),
  npc('figure', 'Figure', [
    k('Class A', { maxLengte: 162.6 }), k('Class B', { minLengte: 162.6, maxLengte: 167.6 }), k('Class C', { minLengte: 167.6 }),
  ], 'official-npc-figure-division-rules/', {
    criteria: 'Ronde delts, V-taper, lichte spierseparatie; geen strepen. Klassen hier: indeling met 3 klassen; verschilt per wedstrijd.',
    poses: quarterTurns,
    kleding: 'Twee-delig pak en hoge hakken.',
  }),
  npc('womens-physique', 'Women\'s Physique', [
    k('Class A', { maxLengte: 163 }), k('Class B', { minLengte: 163, maxLengte: 167.6 }), k('Class C', { minLengte: 167.6 }),
  ], 'rules/official-npc-womens-physique-division/', {
    criteria: 'Meer spierdichtheid dan Figure met duidelijke separatie; niet overdreven gestreept. Klassen hier: indeling met 3 klassen; verschilt per wedstrijd.',
    poses: ['Front Double Biceps (open handen)', 'Back Double Biceps (open handen)', 'Side Triceps', 'Side Chest', 'Abdominals and Thighs'],
    kleding: 'Bikini met V-vormige onderkant, blootsvoets.',
  }),
  npc('bodybuilding-v', 'Women\'s Bodybuilding', [
    k('Lightweight', { gewicht: 't/m 57 kg' }), k('Middleweight', { gewicht: '57 - 64 kg' }), k('Heavyweight', { gewicht: 'boven 64 kg' }),
  ], 'official-npc-womens-bodybuilding-division/', {
    criteria: 'Total package: size, symmetrie en spiermassa. Klassen hier: indeling met 3 klassen; verschilt per wedstrijd.',
    poses: bbPoses,
    kleding: 'Bikini met V-vormige onderkant; geen string.',
  }),
  npc('fitness-v', 'Fitness', [k('Class A', { maxLengte: 160 }), k('Class B', { minLengte: 160 })], 'official-npc-fitness-division-rules/', {
    criteria: 'Jurering 1/3, finale met routine (tot 2 minuten) 2/3. Klassen hier: indeling met 2 klassen; verschilt per wedstrijd.',
    poses: ['Push-up', 'High kick', 'Straddle hold', 'Side split'],
    kleding: 'Twee-delige bikini en hoge hakken; in de finale een eigen kostuum.',
  }),

  // INBA
  a('inba', 'bodybuilding-m', 'Bodybuilding', [inbaJunior, inbaM, inbaGM, inbaUM, open], `${INBA}/categorieen-mannen/Bodybuilding`, {
    criteria: 'Symmetrie, muscularity, definitie en stage presence; een pezige hardlopersbouw wordt niet geaccepteerd.',
    poses: [...bbPoses, 'Side Chest en Side Triceps aan beide kanten', 'Hands on Hips Most Muscular', 'Crab Most Muscular'],
    kleding: 'Heren posing trunk.',
  }),
  a('inba', 'mens-athletic', 'Men\'s Athletic', [k('Open', { gewicht: 'max. lengte (cm) - 103 kg' })], `${INBA}/categorieen-mannen/Men-s-Athletic`, {
    criteria: 'Definitie en vascularity ca. 45%, symmetrie ca. 30%, spiermassa ca. 25%.',
    poses: [...bbPoses, 'Most Muscular'],
    kleding: 'Effen posing slip; geen string.',
  }),
  a('inba', 'classic-physique', 'Classic Physique', [inbaJunior, inbaM, open], PNBA_M, {
    criteria: 'Golden Era-stijl: ronde 1 symmetrie, proporties en X-frame; ronde 2 muscularity (minder extreem dan bodybuilding), definitie, separatie en conditie. Routine telt voor 25% (amateurs max. 60 seconden).',
    poses: [...bbPoses, 'Most Muscular', 'Vacuum', 'Victory', 'Twisting Double Biceps', 'Front Double Biceps in split stance'],
    kleding: 'Classic Physique posing trunk met zijkant van ca. 10 cm, bij voorkeur zwart.',
  }),
  a('inba', 'mens-physique', 'Men\'s Physique', [inbaJunior, inbaM, inbaGM, open], `${INBA}/categorieen-mannen/Men-s-Physique`, {
    criteria: 'Ronde 1 symmetrie (onderlichaam telt niet), ronde 2 muscularity, definitie en separatie; niet te gestreept.',
    poses: ['Front Double Biceps', 'Side Chest, Side Triceps en Intercostals (beide kanten)', 'Rear Double Biceps', 'Abdominals', 'Favorite Physique Pose'],
    kleding: 'Board shorts zonder elastische band.',
  }),
  a('inba', 'sportmodel-m', 'Men\'s Sportmodel', [open], `${INBA}/categorieen-mannen/Men-s-Sportmodel`, {
    criteria: 'Een ronde: presentatie, persoonlijkheid, atletisch lichaam.',
    poses: ['Quarter turns', 'T-walk of I-walk'],
    kleding: 'Box cut zwemshort.',
  }),
  a('inba', 'disability-m', 'Physically Challenged', [open], PNBA_M, {
    criteria: 'Para Athlete (staand of rolstoel): symmetrie, muscularity, definitie, conditie en stage presence. Routine van max. 90 seconden.',
    poses: [...bbPoses, 'Side Chest en Side Triceps aan beide kanten', 'Hands on Hips Most Muscular', 'Crab Most Muscular'],
    kleding: 'Heren posing trunk (rolstoel: athletic kleding naar keuze).',
  }),
  a('inba', 'disability-v', 'Physically Challenged', [open], PNBA_V, {
    criteria: 'Para Athlete (staand of rolstoel): symmetrie, muscularity, definitie, conditie en stage presence. Routine van max. 90 seconden.',
    poses: [...bbPoses, 'Side Chest en Side Triceps aan beide kanten', 'Hands on Hips Most Muscular', 'Crab Most Muscular'],
    kleding: 'Dames posing suit (rolstoel: athletic kleding naar keuze).',
  }),
  a('inba', 'bikini', 'Bikini Diva\'s', [inbaJunior, inbaM, inbaGM, inbaUM, open], `${INBA}/categorie-vrouwen/Bikini-Diva-s`, {
    criteria: 'Presentatie, individualiteit en uitstraling; vormen met lichte definitie.',
    poses: ['Quarter turns', 'T-walk of I-walk'],
    kleding: 'Twee-delig decoratief zwempak, hoge hakken en sieraden.',
  }),
  a('inba', 'sportmodel-v', 'Sportmodels', [inbaM, open], PNBA_V, {
    criteria: 'Presentatie, uitstraling, persoonlijkheid en een atletisch, commercieel aantrekkelijk lichaam.',
    poses: ['Quarter turns', 'T-walk of I-walk'],
    kleding: 'Modieuze gymkleding: sport-bh en short, geen props of themakleding.',
  }),
  a('inba', 'wellness', 'Wellness', [open], `${INBA}/categorie-vrouwen/Wellness`, {
    criteria: 'Heupen, billen en benen meer ontwikkeld dan het bovenlijf; geen strepen.',
    poses: ['T-walk of I-walk'],
    kleding: 'Twee-delig met traditionele bikinibroek (geen string), hakken.',
  }),
  a('inba', 'figure', 'Figure', [inbaM, min('Grandmasters', 50), open], `${INBA}/categorie-vrouwen/Figure`, {
    criteria: 'V-taper, minder spiermassa dan Women\'s Physique.',
    poses: ['Quarter turns', 'T-walk of I-walk'],
    kleding: 'Twee-delig decoratief pak, hakken en sieraden.',
  }),
  a('inba', 'womens-physique', 'Women\'s Physique', [open, inbaM], PNBA_V, {
    criteria: 'Minder spiermassa dan Women\'s Bodybuilding. Ronde 1 symmetrie, ronde 2 muscularity, definitie en separatie; niet "stringy". Routine van max. 90 seconden (in Ede alleen de winnaar, max. 60).',
    poses: ['Front Double Biceps (open handen)', 'Abdominals and Quadriceps', 'Side Chest en Side Triceps (beide kanten)', 'Rear Double Biceps', 'Rear Lat Spread', 'Favoriete pose'],
    kleding: 'Twee-delig decoratief pak; hoge hakken (in de routine optioneel).',
  }),
  a('inba', 'bodybuilding-v', 'Women\'s Bodybuilding', [open], `${INBA}/categorie-vrouwen/Women-s-Bodybuilding`, {
    criteria: 'Symmetrie, muscularity, definitie en stage presence.',
    poses: [...bbPoses, 'Side Chest en Side Triceps aan beide kanten', 'Rear Double Calf', 'Hands on Hips Most Muscular', 'Crab Most Muscular'],
    kleding: 'Twee-delig decoratief pak.',
  }),

  // NCOBB (huidige regels; herziening voor 2027 aangekondigd)
  a('ncobb', 'bodybuilding-m', 'Men Bodybuilding', [
    ncFirst, ncNovice, ncU25, ncM40, min('Master 50+', 50), min('Master 60+', 60),
    ...['t/m 65', '65 - 70', '70 - 75', '75 - 80', '80 - 85', 'boven 85'].map((g) => k('Open (Weight)', { gewicht: `${g} kg` })),
    k('Athletic', { gewicht: 'klassen op lengte (cm) min gewicht (kg): HW-0, HW-3, HW-6, HW-8' }),
  ], `${NCOBB}/men-bodybuilding`, {
    criteria: 'Symmetrie, conditie en spiermassa wegen even zwaar.',
    poses: [...bbPoses, 'Most Muscular'],
    kleding: 'Posing trunk, glitter toegestaan; geen G-string.',
  }),
  a('ncobb', 'classic-physique', 'Men Classic Physique', [
    ncFirst, ncNovice, ncU21, ncU25, ncM40, k('Open', { gewicht: 'mogelijk gesplitst rond 75 kg' }),
  ], 'https://www.ncobb.com/men-classic-physique/', {
    criteria: 'Symmetrie boven conditie en spiermassa, daarna posing. Vrije routine tot 90 seconden.',
    poses: ['Front Bicep', 'Front Lat Spread', 'Side Chest', 'Back Bicep', 'Back Lat Spread', 'Side Tricep', 'Abdominal and Thigh', 'Victory', 'Vacuum', 'Intercostal', 'Arnold (3/4 turn)', 'Most Muscular'],
    kleding: 'Zwarte classic posing trunk zonder glitter, zijkant min. 10 cm.',
  }),
  a('ncobb', 'mens-physique', 'Men Physique Muscular', [
    ncFirst, ncNovice, ncU21, ncU25, ncM40, min('Master 50+', 50), open,
  ], `${NCOBB}/men-physique-muscular`, {
    criteria: 'Muscularity boven symmetrie, daarna conditie en posing. T-walk verplicht.',
    poses: ['Quarter turns', 'T-walk (ca. 45 seconden)', 'Front Double Biceps', 'Side Chest', 'Back Double Biceps', 'Side Triceps', 'Abdominals'],
    kleding: 'Boardshort verplicht: niet over de knie, niet strak, niet doorzichtig; kleur vrij, blootsvoets.',
  }),
  a('ncobb', 'bikini', 'Women Bikini', [
    ncFirst, ncNovice, ncU21, ncU25, min('Master 30+', 30), min('Master 40+', 40), min('Master 50+', 50), ...ncSplit165,
  ], `${NCOBB}/women-bikini`, {
    criteria: 'Symmetrie, dan posing en presentatie, dan spier en conditie. Geen zichtbaar sixpack of strepen.',
    poses: ['Quarter turns', 'T-walk (ca. 45 seconden)', 'Free posing (1 minuut)'],
    kleding: 'Twee-delige bikini, heldere hakken; geen G-string.',
  }),
  a('ncobb', 'wellness', 'Women Wellness', [ncFirst, ...ncSplit165], `${NCOBB}/women-wellness`, {
    criteria: 'Balans tussen onder- en bovenlijf weegt het zwaarst.',
    poses: ['Quarter turns', 'T-walk', 'Free posing (1 minuut)'],
    kleding: 'Twee-delige bikini met kristallen, heldere hakken.',
  }),
  a('ncobb', 'womens-physique', 'Women Physique', [
    debutant('First Timer'), k('Junior', { maxLeeftijd: 22 }), min('Master', 40), ...ncSplit165,
  ], `${NCOBB}/women-physique`, {
    criteria: 'Symmetrie weegt het zwaarst; meer spier dan Figure, minder vascularity dan Bodybuilding. Routine tot 90 seconden.',
    poses: ['Quarter turns', 'Front Double Biceps', 'Side Chest', 'Back Double Biceps', 'Side Triceps', 'Abdominals and Thighs'],
    kleding: 'Eenkleurige bikini, heldere hoge hakken.',
  }),
  a('ncobb', 'bodybuilding-v', 'Women Bodybuilding', [ncFirst, ncNovice, open], `${NCOBB}/women-bodybuilding`, {
    criteria: 'Symmetrie zwaarst, daarna conditie en spiermassa. Geen lengte- of gewichtsklassen.',
    poses: [...bbPoses, 'Most Muscular'],
    kleding: 'Bikini met glans of glitter toegestaan; geen G-string.',
  }),

  // BIFBB (indeling Muscle Beach 2027)
  a('bifbb', 'bodybuilding-m', 'Bodybuilding', ifbbBBKlassen, IFBB_REGELS, { ...ifbbBB, criteria: `${ifbbBB.criteria} Muscle Beach 2027: Juniors, Senior, Masters +40 en +50, geen free posing.` }),
  a('bifbb', 'classic-physique', 'Classic Physique', ifbbCPKlassen, IFBB_REGELS, { ...ifbbCP, criteria: `${ifbbCP.criteria} Muscle Beach 2027: één line-up, niet opgesplitst in klassen.` }),
  a('bifbb', 'classic-physique', 'Classic Bodybuilding', ifbbCBBKlassen, IFBB_REGELS, { ...ifbbCBB, criteria: `${ifbbCBB.criteria} Op Muscle Beach één line-up per classic categorie.`, verborgen: true }),
  a('bifbb', 'classic-physique', 'Games Classic Bodybuilding', ifbbGamesKlassen, IFBB_REGELS, { ...ifbbCBB, criteria: `${ifbbCBB.criteria} Op Muscle Beach één line-up per classic categorie.`, verborgen: true }),
  a('bifbb', 'mens-physique', 'Men\'s Physique', ifbbMPKlassen, IFBB_REGELS, { ...ifbbMP, criteria: `${ifbbMP.criteria} Muscle Beach 2027: Juniors, Senior, Masters +40 en +50.` }),
  a('bifbb', 'bikini', 'Bikini Fitness', [bifbbJunior, bifbbSenior, min('Masters +35', 35)], BIFBB_MB),
  a('bifbb', 'wellness', 'Women\'s Wellness', [bifbbJunior, bifbbSenior], BIFBB_MB),
  a('bifbb', 'bodyfitness', 'Bodyfitness', [open], BIFBB_MB),
  a('bifbb', 'womens-physique', 'Women\'s Physique', [open], BIFBB_MB, { criteria: 'Free posing van 60 seconden (USB-stick).' }),

  // IFBB Nederland
  a('ifbbnl', 'bodybuilding-m', 'Bodybuilding', ifbbBBKlassen, IFBB_REGELS, { ...ifbbBB, criteria: `${ifbbBB.criteria} Nationaal: open, junioren 16-23, masters 40-49 en 50+.` }),
  a('ifbbnl', 'classic-physique', 'Classic Physique', ifbbCPKlassen, IFBB_REGELS, { ...ifbbCP, criteria: `${ifbbCP.criteria} IFBB NL noemt op de eigen site Classic Bodybuilding; check of Classic Physique op jouw wedstrijd staat.` }),
  a('ifbbnl', 'classic-physique', 'Classic Bodybuilding', ifbbCBBKlassen, IFBB_REGELS, { ...ifbbCBB, verborgen: true }),
  a('ifbbnl', 'mens-physique', 'Men\'s Physique', ifbbMPKlassen, IFBB_REGELS, ifbbMP),
  a('ifbbnl', 'muscular-mens-physique', 'Muscular Men\'s Physique', ifbbMuscularKlassen, IFBB_REGELS, { poses: quarterTurns, kleding: mpShort }),
  a('ifbbnl', 'bikini', 'Bikini Fitness', [open, nlJunior, k('Masters')], IFBBNL),
  a('ifbbnl', 'bodyfitness', 'Body Fitness', [open, nlJunior, k('Masters')], IFBBNL),
  a('ifbbnl', 'wellness', 'Wellness Fitness', [], IFBBNL),
  a('ifbbnl', 'womens-physique', 'Woman\'s Physique', [], IFBBNL),
];

const IFBBPRO = 'https://www.ifbbpro.com/2027-npc-worldwide-contest-schedule/';
const w = (datum, plaats, land, bond, naam, type, extra = {}) => ({ datum, plaats, land, bond, naam, type, ...extra });
const npcShow = (datum, plaats, land, naam, type, extra) => w(datum, plaats, land, 'npc', naam, type, { url: IFBBPRO, ...extra });
const datumOnzeker = 'Datum onder voorbehoud.';
const plaatsOnzeker = 'Plaats onder voorbehoud.';

export const wedstrijden = [
  npcShow('2027-03-28', 'Oss', 'NL', 'NPC Regional Oss', 'Regional'),
  npcShow('2027-03-28', 'Oss', 'NL', 'IFBB Pro Benelux Pro', 'Pro', { letOp: 'Alleen met IFBB Pro Card. Voor heren: Classic Physique.' }),
  w('2027-04-18', 'Purmerend', 'NL', 'wnbf', 'Natural Legends Cup', 'Open', { deadline: '2027-02-20', url: 'https://wnbfnetherlands.nl/natural-legens-cup/', letOp: 'Inschrijving sluit eerder als de show vol is.' }),
  w('2027-04-23', 'Ede', 'NL', 'inba', 'INBA/PNBA Open Dutch Championships', 'Pro/Am', { eindDatum: '2027-04-24', deadline: '2027-04-09', url: INBA_PDF, letOp: '23 april is check-in, 24 april de wedstrijd. Inschrijving sluit eerder bij 150 atleten of 300 startposities.' }),
  npcShow('2027-05-01', 'Breda', 'NL', 'NPC Regional Breda', 'Regional', { eindDatum: '2027-05-02' }),
  w('2027-05-06', 'Bredene', 'BE', 'bifbb', 'Muscle Beach', 'Open', { url: BIFBB_MB, letOp: datumOnzeker }),
  npcShow('2027-05-09', 'Oss', 'NL', 'NPC Natural Regional Oss', 'Natural Regional'),
  npcShow('2027-05-22', 'Wickrange', 'LU', 'NPC Regional en Natural Regional Wickrange', 'Regional / Natural Regional'),
  w('2027-05-23', 'Bredene', 'BE', 'ncobb', 'Physique Mania Grand Prix', 'Pro/Am', { deadline: '2027-05-10', url: 'https://ncobb.com/grand-prix', letOp: datumOnzeker }),
  w('2027-06-26', 'Gent of Brussel', 'BE', 'wnbf', 'Belgium Lion Cup', 'Open', { url: 'https://wnbf.be/en', letOp: 'Datum en plaats onder voorbehoud.' }),
  w('2027-09-18', 'Purmerend', 'NL', 'wnbf', 'Grand Dutch Naturals', 'Championships', { url: 'https://wnbfnetherlands.nl/wnbf-netherlands-grand-dutch-naturals-2027/' }),
  npcShow('2027-09-19', 'Antwerpen', 'BE', 'NPC Natural Regional Antwerpen', 'Natural Regional'),
  w('2027-09-24', 'Nog onbekend', 'NL', 'inba', 'INBA/PNBA Open Grand Prix of the Netherlands', 'Pro/Am', { eindDatum: '2027-09-25', url: `${INBA}/Wedstrijdagenda` }),
  npcShow('2027-10-03', 'Hoogeveen', 'NL', 'NPC Regional Hoogeveen', 'Regional'),
  w('2027-10-03', 'Deinze', 'BE', 'bifbb', 'VFBB Flanders Cup', 'Open', { url: BIFBB_EVENTS, letOp: plaatsOnzeker }),
  w('2027-10-23', 'Bredene', 'BE', 'ncobb', 'NCOBB Belgian Championships', 'Championships', { url: 'https://www.ncobb.com/calendar/', letOp: 'Alleen voor inwoners van België.' }),
  w('2027-10-30', 'Aarschot', 'BE', 'bifbb', 'BIFBB Belgian Championships', 'Championships', { url: BIFBB_EVENTS, letOp: plaatsOnzeker }),
  npcShow('2027-12-18', 'Zaandam', 'NL', 'NPC Regional Zaandam', 'Regional', { letOp: datumOnzeker }),
  npcShow('2027-12-19', 'Zaandam', 'NL', 'NPC Pro Qualifier Zaandam', 'Pro Qualifier', { letOp: datumOnzeker }),
];

// Alleen deze categorieën staan op de site; voeg een id toe om er weer een te tonen.
const TOON = ['bodybuilding-m', 'classic-physique', 'mens-physique'];
export const categorieen = alleCategorieen.filter((c) => TOON.includes(c.id));
export const aanbod = alleAanbod.filter((x) => TOON.includes(x.categorie) && !x.verborgen);
