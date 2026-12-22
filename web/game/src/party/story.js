import { gordonCases, gordonScenes, gordonSources } from './gordon.js'
// Route markers are about events in the records. A stop does not establish residence.
export const sections = [
  ['opening', 'San Diego', 'The divorce papers', '1994'],
  ['sandiego', 'San Diego', 'Four cases in 30 months', '1995–98'],
  ['drive', 'Los Angeles', 'The early LA years', '1998'],
  ['keys', 'The Keys', 'The traffic stop', '2005'],
  ['focus', 'Focus', 'Back rent', '2012'],
  ['venice', 'Venice', 'EcoBoom in Venice', '2015'],
  ['garage', 'The shop', 'The repair bill', '2019'],
  ['intro', 'The desert', 'Desert party', '2020–22'],
  ['restaurant', 'Gordon', 'Kitchen in the Desert', '2022–26'],
  ['ecoboom', 'EcoBoom', 'The EcoBoom bill', '2024–25'],
  ['florida', 'Florida', 'The old warrant', '2026'],
]
export const chapters = sections.map(([, place]) => place)
export const entrances = new Map(sections.map(([id]) => [id, id]))
entrances.set('ending', 'closure')
entrances.set('tally', 'tally')
entrances.set('returning', 'returning')
entrances.set('desert', 'intro')
entrances.set('gordon', 'restaurant')
entrances.set('gordon-hearing', 'courthouseCheck')
entrances.set('sheriff', 'sheriffVisit')
// A direct link to the return party starts at the fence with a walk to the booth.
entrances.set('back', 'back')
entrances.set('arrival', 'arrival')
entrances.set('cell', 'cell')
// Each shot plays automatically inside Desert Party. The same order drives the replay controls.
export const encounterTimes = {
  arrival: 7,
  refusal: 5.6,
  volume: 6.7,
  trespass: 5.9,
  cuffs: 5.8,
  arrest: 6.9,
}
export const beats = {
  opening: [
    0,
    'San Diego · November 4, 1994',
    'The divorce papers',
    'Cynthia Hadden files for divorce from Jeffrey Murrell.',
    'April 1995',
    'april',
  ],
  april: [
    0,
    'San Diego · April 24, 1995',
    'No reply',
    'Almost six months later, Hadden asks to move ahead with the divorce without waiting for Murrell to reply.',
    'Later in San Diego',
    'sandiego',
  ],
  sandiego: [
    1,
    'San Diego · 1995–1998',
    'Four cases in 30 months',
    [
      ['1995–96', 'A December guilty plea leads to probation in January.'],
      ['1996–97', 'Kipnis and Tiengo each take Murrell to small claims court.'],
      ['Mar 1998', 'Esprit Del Sol files to evict Murrell and two others.'],
    ],
    'Next stop · LA',
    'drive',
  ],
  drive: [
    2,
    'September 1998',
    'The first LA filings',
    'Nearly four years after the divorce filing, two lawsuits land in LA County, one in Torrance and one in Van Nuys.',
    'Skip drive',
    'selby',
  ],
  selby: [
    2,
    'Los Angeles County · 1998–2003',
    'The Early LA Years',
    [
      ['1998', 'Toyota of North Hollywood sues Murrell in Van Nuys.'],
      ['2001', 'Murrell sues Rand Holdren in Inglewood.'],
      ['2002', 'R.W. Selby & Company wins two eviction cases against Murrell.'],
    ],
    'Florida Keys · 2005',
    'keys',
  ],
  keys: [
    3,
    'Monroe County, Florida · March 30, 2005',
    'Lights in the mirror',
    'A deputy pulls Jeff over in the Florida Keys. Move onto the shoulder to stop.',
    'Pull over',
    'roadside',
  ],
  roadside: [
    3,
    'Florida Keys · March 30, 2005',
    'A traffic stop',
    'Florida accuses Jeff of driving without a valid license. He’s due in court later that year.',
    'Five months later',
    'warrant',
  ],
  warrant: [
    3,
    'Monroe County · September 1, 2005',
    'An empty chair',
    'Jeff misses his court date. A judge signs a warrant for his arrest. It stays open for 21 years.',
    'Back to LA',
    'returning',
  ],
  returning: [
    4,
    'Los Angeles · 2009–2012',
    'Jeff’s music business',
    [
      ['2009', 'Karen Passey wins $4,575 after Jeffrey Murrell misses the hearing.'],
      ['2011', 'ABC Solar sues Jeff Murrell, listing Focus Entertainment as his business.'],
      ['2012', 'Melissa Shepherd wins $7,448.18. Murrell appeals, then misses the hearing.'],
    ],
    'The rent dispute',
    'focus',
  ],
  focus: [
    4,
    'Los Angeles · 2012–2013',
    'The rent dispute',
    'In September 2012, Sand Section Properties sues Jeff for unpaid rent. The case names Jeff personally and lists his live music business, Focus Entertainment.',
    'What happened next?',
    'rent',
  ],
  rent: [
    4,
    'Los Angeles · 2012–2014',
    'Rent and other bills',
    [
      ['Jan 2013', 'Nelson Ciruelas wins $590 against Murrell in a separate case.'],
      [
        'Apr 2013',
        'Jeff owes $4,218.49 in rent and $95 in costs. The judge also tells him to return property he took without permission.',
      ],
      ['Nov 2013', 'The court dismisses the second of two claims from Tomorrow’s Event Productions.'],
    ],
    'On to Venice',
    'venice',
  ],
  venice: [
    5,
    'Venice · Los Angeles · 2015',
    'EcoBoom in Venice',
    'Jeff puts on Munifisense Love, a three-day warehouse party. Focus Entertainment brings a 25,000-watt sound system. EcoBoom, the solar company he helps run, powers the stage.',
    'Walk to the panels',
    'walk',
  ],
  sunlight: [
    5,
    'EcoBoom · Sound check',
    'From sunlight to sound',
    'Tilt EcoBoom’s panels into the gold zone. Hold them there until the music starts.',
    'Auto-align',
    'concert',
  ],
  concert: [
    5,
    'Venice · 2015',
    'Jeff Jam',
    'With the speakers running on sunlight, Jeff steps behind the decks. On the lineup, he’s Jeff Jam.',
    'After the show',
    'afterShow',
  ],
  afterShow: [
    5,
    'California · 2015–2019',
    'On both sides',
    [
      ['2016', 'Jeff sues Peter Kwon of A-One Auto Center. Neither shows up for trial.'],
      [
        '2017',
        'Abbazi sues Murrell. Three days later, Murrell asks for a restraining order against Abbazi and later gets it.',
      ],
      ['2018', 'Kruger asks for protection from Murrell. A week later, he sues her over property.'],
    ],
    'The repair shop',
    'garage',
  ],
  garage: [
    6,
    'Los Angeles County · April 2019',
    'Power Stroke Diesel Guys',
    'Jeff paid the shop $6,000. Now he says another garage had to redo the work. Walk to the lift to take a look.',
    'Walk to the lift',
    'walk',
  ],
  lift: [
    6,
    'Power Stroke Diesel Guys · 2019',
    'A $10,000 claim',
    'Jeff sues for the original repair, work at a second garage and a rental car. See which costs the judge allows.',
    'See the award',
    'award',
  ],
  award: [
    6,
    'Santa Monica · August 19, 2019',
    'The $6,115 decision',
    'The shop didn’t document the work or get Jeff’s approval. The judge orders a $6,000 refund plus $115 in court costs.',
    'Drive east',
    'east',
  ],
  east: [
    7,
    'Los Angeles to San Bernardino County · 2020',
    'Out to the desert',
    [
      ['March', 'Marina Boat & RV Storage wins $1,010 against Jeff.'],
      ['March', 'He sues Power Stroke Diesel and Salvador Herrera. Neither side shows up.'],
      ['Summer', 'Jeff buys a house in the high desert. He says he plans to rent it to vacationers.'],
    ],
    'Start the party',
    'intro',
  ],
  intro: [
    7,
    'Yucca Valley · October 2020',
    'Desert party',
    'Jeff is a DJ and sound engineer. Take the decks and find out how far the music carries.',
    'Start the set',
    'mix',
  ],
  mix: [
    7,
    'DJ booth · 120 BPM',
    'Build your mix',
    'Switch on all three tracks. You can change the mix as you play.',
    '',
    '',
  ],
  set: [
    7,
    'DJ booth · 120 BPM',
    'The party is live',
    'Walk out to the fence. Listen to what happens to the bass as you leave the speakers.',
    'Walk to the fence',
    'walk',
  ],
  edge: [
    7,
    'Across the yard · October 2020',
    'Follow the bass',
    'Head to the gold marker by the fence. Gunter’s house is about a quarter mile away.',
    'Walk to the fence',
    'walk',
  ],
  kitchen: [
    7,
    'The neighbor’s account · October 2020',
    'Inside Gunter’s kitchen',
    'Barron Gunter says the music was so loud that the cups in his cupboard rattled.',
    'Four months later',
    'back',
  ],
  back: [
    7,
    'Yucca Valley · February 20, 2021',
    'Another night, another party',
    'Someone calls the sheriff about the music. Get back to the DJ booth.',
    'Walk to the booth',
    'walk',
  ],
  arrival: [
    7,
    'The deputy’s account · February 20, 2021',
    '3 AM in Yucca Valley',
    'Deputies arrive after a noise complaint. They find 10 to 15 people at the party and Jeff behind the DJ booth.',
    'Next',
    'refusal',
  ],
  refusal: [
    7,
    'The deputy’s account',
    'At the DJ booth',
    'A deputy asks Jeff to turn the music down. Jeff refuses. The deputy warns him he could go to jail.',
    'Next',
    'volume',
  ],
  volume: [
    7,
    'The deputy’s account',
    'The volume drops',
    'Someone turns the music down. Jeff says he’ll keep playing once the deputies leave.',
    'Next',
    'trespass',
  ],
  trespass: [
    7,
    'The deputy’s account',
    'Jeff tells him to leave',
    'Jeff says the deputy is trespassing. He steps closer and raises his hands near the deputy’s face.',
    'Next',
    'cuffs',
  ],
  cuffs: [
    7,
    'The deputy’s account',
    'The deputy reaches for Jeff',
    'The deputy says he grabs Jeff’s hand to put him in cuffs. Jeff pushes him away.',
    'Next',
    'arrest',
  ],
  arrest: [
    7,
    'The deputy’s account',
    'In handcuffs',
    'The deputies arrest Jeff. The deputy says Jeff keeps resisting even after they put him in the patrol car.',
    'Court outcome',
    'cell',
  ],
  cell: [
    7,
    'San Bernardino County · July 30, 2021',
    'Time already served',
    'Jeff pleads no contest to the noise charge. He gets probation and one day in jail, already served. The court dismisses both charges of resisting or obstructing an officer.',
    'What about Gunter?',
    'ruling',
  ],
  ruling: [
    7,
    'Gunter’s case · November 2022',
    'The order is overturned',
    'Gunter won a restraining order. An appeals court overturned it because the evidence didn’t show Jeff aimed the noise at Gunter specifically.',
    'The next few years',
    'afterDesert',
  ],
  afterDesert: [
    8,
    'California · 2021–2023',
    'Back in court',
    [
      [
        '2021',
        'Jeff sues Powerstroke Diesel again. The judge throws out the case because it covers the same repair as the 2019 suit.',
      ],
      ['2022', 'Lopez wins a pay dispute. The court orders Murrell to pay $3,708.22.'],
      [
        '2023',
        'Gunter and Jeff each ask for a restraining order against the other. The judge turns them both down.',
      ],
    ],
    'Kitchen in the Desert',
    'restaurant',
  ],
  ...Object.fromEntries(Object.entries(gordonScenes).map(([id, scene]) => [id, [8, ...scene]])),
  ecoboom: [
    9,
    'San Bernardino County · November 13, 2024',
    'The EcoBoom bill',
    'Jeff and his company, EcoBoom, sue Friends of Tzedek for $7,202.13. Only $2,133.13 is for an overdue bill. What makes up the rest?',
    'Walk to the workbench',
    'walk',
  ],
  tally: [
    9,
    'Jeff’s account · November 2024',
    'Add up Jeff’s claim',
    'Drag each slip to the counter or tap it to see why Jeff included it.',
    'Add all three',
    'testimony',
  ],
  testimony: [
    9,
    'Joshua Tree · December 30, 2024',
    'Jeff speaks for EcoBoom',
    'Jeff asks for $7,202.13. Two representatives of Friends of Tzedek join by video and tell their side.',
    'See who won',
    'ecoruling',
  ],
  ecoruling: [
    9,
    'Joshua Tree · January 6, 2025',
    'Friends of Tzedek wins',
    'Jeff and EcoBoom get $0. Each side pays its own court costs.',
    'The very next day',
    'beforeFlight',
  ],
  beforeFlight: [
    10,
    'California · 2025–2026',
    'Now EcoBoom gets sued',
    [
      [
        'Jan 2025',
        'Tagle and Associates sues Jeff, EcoBoom and one other defendant in LA. Tagle drops Jeff from the suit on January 31.',
      ],
      ['2026', 'Tagle asks for $22,975.08 from EcoBoom and the other defendant.'],
      ['Jun 2026', 'Jeff gets a judge to remove a claim James Howe put on his property.'],
    ],
    'Go to LAX',
    'florida',
  ],
  florida: [
    10,
    'Los Angeles · October 12, 2026',
    'A 21-year-old warrant',
    'Remember the traffic stop in the Keys? Jeff says he first learned about the 2005 warrant when officials stopped him at LAX.',
    'Go to Florida',
    'plantation',
  ],
  plantation: [
    10,
    'Plantation Key, Florida · December 3, 2026',
    'The arrest',
    'Monroe County deputies arrest Jeff on the old warrant. He posts a $1,000 bond.',
    'Five days later',
    'floridaClosed',
  ],
  floridaClosed: [
    10,
    'Monroe County · December 8, 2026',
    'Florida drops the charge',
    'The case closes without a conviction. The clerk orders the full $1,000 returned.',
    'What’s next?',
    'closure',
  ],
  closure: [
    10,
    'To be continued…',
    'Who’s Jeff suing next?',
    'Itai Isenberg. Jeff sued him in Beverly Hills weeks before the Florida arrest. The trial is set for January 6, 2027.',
    'All episodes',
    'story',
  ],
}
export const episodeFor = {
  SCD115698: ['sandiego', 'See the San Diego records'],
  S648889: ['sandiego', 'See the San Diego records'],
  S676214: ['sandiego', 'See the San Diego records'],
  187051: ['sandiego', 'See the San Diego records'],
  '02X01482': ['drive', 'Play the LA episode'],
  '02X01733': ['drive', 'Play the LA episode'],
  '11S01496': ['returning', 'See Jeff’s music business'],
  '12ST1722': ['focus', 'Play the rent episode'],
  '19SMSC01214': ['garage', 'Play the repair shop episode'],
  D388918: ['opening', 'Start with the divorce filing'],
  MMB21000354: ['back', 'Play the 3 AM encounter'],
  CIVMB2100087: ['desert', 'Play Desert Party'],
  ...Object.fromEntries(gordonCases.map((id) => [id, ['restaurant', 'Play Kitchen in the Desert']])),
  SCMB2400160: ['ecoboom', 'Play the EcoBoom episode'],
  '05-MM-1222-A-K': ['florida', 'Play the Florida episode'],
  '26BHSC02493': ['ending', 'Replay the ending'],
}
export function ecoBoomClaimUrl(data) {
  const row = data.rows.find((r) => r.id === 'SCMB2400160')
  const path = row?.files.find((f) => f.endsWith('Plaintiff claim - public preview pp 1-2 of 6.pdf'))
  return path ? data.base + path.split('/').map(encodeURIComponent).join('/') + '#page=2' : null
}
export function sources(data) {
  const find = (id, part) => data.rows.find((r) => r.id === id)?.files.find((f) => f.includes(part))
  const source = (path, page) =>
    path
      ? data.base + path.split('/').map(encodeURIComponent).join('/') + (page ? '#page=' + page : '')
      : null
  return [
    [
      'San Diego · Hadden v. Murrell',
      'The divorce filing names Jeffrey Murrell. The records do not confirm this is the DJ or show how the marriage ended.',
      source(find('D388918', 'Court index notes')),
    ],
    [
      'San Diego · 1995 to 1998',
      'A separate register lists a guilty plea on December 1, 1995 and probation on January 11, 1996. The specific offense and the link to the DJ are unconfirmed. The civil cases also match by name alone. The eviction record spells the first name Jeffery. The filings do not establish a moving date.',
      source(find('SCD115698', 'Court index notes')),
    ],
    [
      'West LA · R.W. Selby & Company',
      'Pages 2 and 3 cover separate eviction cases. A matching name alone does not identify the defendant as the DJ. The apartment building is illustrative.',
      source(find('02X01482', 'LA-eviction-records.pdf'), 2),
    ],
    [
      'Florida Keys · The traffic stop',
      'The clerk dates the license case to March 30. The warrant followed a missed hearing. The drive, car and roadside setting are imagined. The remaining charge was dropped in 2026.',
      source(find('05-MM-1222-A-K', 'Florida timeline and prosecutor filing.pdf')),
    ],
    [
      'Florida Keys · September 2005',
      'The judge signed the warrant on September 1. The service note records the arrest in December 2026.',
      source(find('05-MM-1222-A-K', 'Original warrant with service note')),
    ],
    [
      'Los Angeles · Sand Section Properties',
      'The rent agreement dates to October 2012. The court ordered Jeff to pay in April 2013. The file does not identify the items to be returned. The equipment illustrates the events business.',
      source(find('12ST1722', 'Case summary'), 2),
    ],
    [
      'Focus Entertainment · Jeff’s music business',
      'Lucidity Festival identifies Jeff as the owner of Focus Entertainment. In 2014, his hybrid solar generator powered the sound system on the festival’s main live music stage for nearly 40 hours.',
      source(find('11S01496', 'work and business connections.md')),
    ],
    [
      'Venice · The party lineup',
      'The 2015 announcement names Jeff as producer and lists Jeff Jam among the DJs. It advertises a three-day warehouse event with 25,000 watts of sound from Focus Entertainment.',
      source(find('CIVMB2100087', 'work and business connections.md')),
    ],
    [
      'Venice · Focus Entertainment and EcoBoom',
      'Resident Advisor identifies Jeff Murrell as Jeff Jam. The Venice event listing credits EcoBoom for solar power. A later business directory lists Jeff C. Murrell as one of two managers of Ecoboom LLC. The event listing alone doesn’t establish when he took on that role.',
      source(find('CIVMB2100087', 'work and business')),
    ],
    [
      'EcoBoom · Jeff’s role',
      'Jeff signed this form to represent Ecoboom LLC at the December 2024 hearing. He and the company filed the claim together. The stage design and panel controls in the Venice scene are illustrations.',
      source(find('SCMB2400160', 'Authorization to appear.pdf')),
    ],
    [
      'Power Stroke Diesel Guys · The repair bill',
      'The August 2019 ruling explains the three expenses. The report describes missing paperwork and authorization. The court dismissed the shop’s appeal that fall. The vehicle, shop layout and lift are illustrations. The order does not say which part needed repair.',
      source(find('19SMSC01214', 'trial and ruling')),
    ],
    [
      'Power Stroke Diesel Guys · What Jeff received',
      'On March 4, 2022, Jeff acknowledged receiving $500 in court. The settlement called for more payments. We do not know how much he ultimately received.',
      source(find('19SMSC01214', 'Signed small claims settlement agreement')),
    ],
    [
      'The desert · Gunter v. Murrell',
      'The appeals court describes the property, the parties, Gunter’s account and the deputy’s testimony on pages 2–9. It reversed the civil order.',
      source(find('CIVMB2100087', 'opinion'), 2),
    ],
    [
      'The desert · The deputy’s account',
      'Page 7 gives the deputy’s testimony about the volume request and the arrest. It doesn’t identify who lowered the music. The mixer, movements and timing are illustrated.',
      source(find('CIVMB2100087', 'opinion'), 7),
    ],
    [
      'The noise case · July 2021',
      'Jeff pleaded no contest to disturbing the peace by loud noise. Page 2 records probation, a day in jail with credit for time served, and dismissal of both resisting or obstructing charges. The jail scene illustrates the earlier custody.',
      source(find('MMB21000354', '2021-07-30'), 1),
    ],
    [
      'San Bernardino · Sentencing',
      'The summary lists a one-day county jail term and probation. The number of days credited differs between the summary and the July order.',
      source(find('MMB21000354', 'Case summary'), 5),
    ],
    ...gordonSources((id, part, page) => source(find(id, part), page)),
    [
      'EcoBoom · The three amounts',
      'On page 2, Jeff lists the disputed $2,369 PayPal payment separately from the $2,133.13 bill and $2,700 in repairs. He says the disputed work was outside the agreement. The two available pages don’t identify the service, who opened the dispute or whether PayPal refunded anyone. The workbench and slips are illustrations.',
      ecoBoomClaimUrl(data),
    ],
    [
      'EcoBoom · The hearing',
      'Jeff testified for the plaintiffs. Danielle Zelin and Marina Vitebsky testified for Friends of Tzedek over Zoom. The minutes do not say what each person said.',
      source(find('SCMB2400160', '2024-12-30 - SCMB2400160 - Minute order.pdf')),
    ],
    [
      'EcoBoom · The decision',
      'On January 6 the court ruled for Friends of Tzedek and told each side to cover its own costs. The order gives no reason.',
      source(find('SCMB2400160', '2025-01-06')),
    ],
    [
      'EcoBoom · The $0 award',
      'The January 8 notice shows $0 for the claim and $0 for costs.',
      source(find('SCMB2400160', 'Notice of entry of judgment.pdf')),
    ],
    [
      'EcoBoom · Tagle and Associates',
      'This separate LA case began on January 7. Tagle dropped the claim against Jeff on January 31. The later request for $22,975.08 covered the other defendants. The July judgment amount is unknown.',
      source(find('25STLC00099', 'Court index notes')),
    ],
    [
      'Florida · The 2005 warrant',
      'Jeff wrote that he learned about the old warrant during a stop at LAX in October 2026. Matching contact details in his letter and the Gordon file support the link.',
      source(find('05-MM-1222-A-K', 'Letter to judge.pdf')),
    ],
    [
      'Plantation Key · Arrest record',
      'Deputies served the 2005 warrant at the Plantation Key facility on December 3, 2026.',
      source(find('05-MM-1222-A-K', 'Arrest form.pdf')),
    ],
    [
      'Florida · Case closed',
      'Monroe County 05-MM-1222-A-K. The prosecutor cited compliance. The clerk ordered the refund, but the file does not show when Jeff received it.',
      source(find('05-MM-1222-A-K', 'Florida timeline and prosecutor filing.pdf')),
    ],
    [
      'Beverly Hills · Murrell v. Isenberg',
      'Jeff filed on October 22, 2026. The first page lists January 6, 2027 as the trial date. It doesn’t say why Jeff sued or how much he asked for.',
      source(find('26BHSC02493', 'Plaintiff claim')),
    ],
  ]
}
