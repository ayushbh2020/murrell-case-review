import { places } from './places.js'
import { episodes } from './episodes.js'
import { headlines, moments, context } from './stories.js'

export const opening = 'D388918'
export const chapters = [
  [
    1993,
    'San Diego',
    'The early files',
    'Start with a 1994 divorce filing. Three earlier entries are available to rewind. These names may belong to different people.',
  ],
  [
    2000,
    'LA and Florida',
    'On both sides',
    'Move between the apartment records and small claims court. In the Passey files, two judgments take different paths.',
  ],
  [
    2011,
    'The music years',
    'Behind the speakers',
    'Follow the Focus Entertainment name from individual filings to a claim against the LLC.',
  ],
  [
    2017,
    'Disputes',
    'At the repair shop',
    'Compare four Abbazi filings and two property claims. Pick up the first of three diesel shop files.',
  ],
  [
    2020,
    'The coast',
    'Back in court',
    'Visit the boat yard, return to the garage and follow a court order through an appeal.',
  ],
  [
    2023,
    'Recent filings',
    'One invoice, two cases',
    'Follow the restaurant agreement, the solar company and the truck sale to the latest filing.',
  ],
]
export const chapterOf = (r) =>
  Math.max(
    0,
    chapters.findLastIndex(([y]) => Number(r.date.slice(0, 4)) >= y),
  )
export function chapterList(rows) {
  return chapters.map(([start, short, name, summary], i) => ({
    start,
    short,
    name,
    summary,
    i,
    end: chapters[i + 1]?.[0] - 1 || Math.max(2026, Number(rows.at(-1).date.slice(0, 4))),
    rows: rows.filter((r) => chapterOf(r) === i),
  }))
}
export const stopFor = (r) => r.site
export const sceneTitle = (r) => headlines[r.id] || r.title
export function nextStory(rows, r, finished) {
  const pending = rows.filter((v) => !finished.has(v.id) && v !== r)
  return pending.find((v) => v.i > r.i) || pending[0]
}
export function connections(r, rows, done) {
  const list = rows.filter(
    (v) =>
      v !== r &&
      done.has(v.id) &&
      ((v.group && v.group === r.group) ||
        (places[r.site].key === 'club' && places[v.site].key === 'club') ||
        (/Ecoboom/.test(v.title) && /Ecoboom/.test(r.title))),
  )
  return list.sort((a, b) => Math.abs(a.i - r.i) - Math.abs(b.i - r.i))
}
const stops = [
  ['Pull the case card', 'Check the register', 'Check the order'],
  ['Find the petition', 'Compare the names', 'Follow the appeal'],
  ['Find the invoice', 'Compare the awards', 'Check the agreement'],
  ['Look up the name', 'Check the entry', 'Check the status'],
  ['Inspect the vehicle file', 'Check the hearing', 'Read the result'],
  ['Inspect the shop file', 'Check the ruling', 'Check the ledger'],
  ['Check the business name', 'Follow the claim', 'Look for payment'],
  ['Find the parties', 'Match the filings', 'Check the award'],
  ['Inspect the storage bill', 'Compare the accounts', 'Add the costs'],
  ['Inspect the claim', 'Follow the hearing', 'Check the award'],
  ['Pull the case file', 'Review the hearing', 'Check the ledger'],
  ['Find the lien', 'Check the petition', 'Check the order'],
  ['Check the mailboxes', 'Read the register', 'Look for the outcome'],
  ['Find the claim', 'Check the hearing', 'Look up the outcome'],
  ['Find the request', 'Check the hearing', 'Check the order'],
  ['Find the parties', 'Compare the claims', 'Check the order'],
]
const specific = {
  ...episodes,
  '05-MM-1222-A-K': [
    ['Find the old warrant', ...moments['05-MM-1222-A-K'][0]],
    ['Read Jeff’s letter', ...moments['05-MM-1222-A-K'][1]],
    ['Go to Plantation Key', ...moments['05-MM-1222-A-K'][2]],
    ['Five days later', ...moments['05-MM-1222-A-K'][3]],
  ],
  MMB21000354: [
    ['Follow the deputies', ...moments.MMB21000354[0]],
    ['Step up to the booth', ...moments.MMB21000354[1]],
    ['Find out what happened', ...moments.MMB21000354[2]],
  ],
  D388918: [
    [
      'Meet Cynthia Hadden',
      'Nov 4, 1994',
      'Cynthia Hadden files for divorce from Jeffrey Murrell in San Diego.',
    ],
    [
      'Follow the papers',
      'Apr 21, 1995',
      'The court receives paperwork saying Murrell was given the divorce papers.',
    ],
    [
      'What does Hadden do?',
      'Apr 24, 1995',
      'Nearly six months after filing, Hadden asks to move ahead with the divorce without waiting for Murrell to reply.',
    ],
  ],
  U029016: [
    [
      'Check the August file',
      'Aug 8, 1994',
      'Tony Parinello files an eviction claim. The index lists two defendants named Murrell, including Jeffrey.',
    ],
    [
      'Check the outcome',
      'Index only',
      'The index lists no judgment or payment. The second Parinello filing follows 31 days later.',
    ],
  ],
  U030076: [
    [
      'Find the September file',
      'Sep 8, 1994',
      'Nancy and Tony Parinello file this time. Only one defendant, Jeffrey Murrell, appears.',
    ],
    [
      'Compare the addresses',
      'Index only',
      'The index does not establish a shared address or debt. Neither filing tells us whether someone moved.',
    ],
  ],
  '02X01482': [
    [
      'Find the landlord',
      'Aug 15, 2002',
      'The party list names R W Selby & Company as plaintiff and Jeff Murrell as defendant in West Los Angeles.',
    ],
    [
      'Read the judgment entry',
      'Oct 8, 2002',
      'The docket shows a default judgment. The summary gives no amount or evidence of removal.',
    ],
  ],
  '02X01733': [
    [
      'Compare the filings',
      'Oct 11, 2002',
      'Three days after the earlier judgment, R W Selby & Company files a second case naming Jeff Murrell.',
    ],
    [
      'Check the two dates',
      'Nov 2002 – May 2003',
      'The court lists default judgments on November 5 and May 9. Two entries alone cannot establish two collections.',
    ],
    [
      'Inspect the return',
      'May 29, 2003',
      'A writ return appears in the register. The summary does not establish whether anyone moved out.',
    ],
  ],
  '09ST2241': [
    [
      'Check the attendance',
      '2009',
      'Passey appears. The defendant does not. The court awards $4,575 including costs.',
    ],
    ['Find the renewal request', 'Nov 20, 2019', 'Passey asks to renew the judgment for $9,176.24.'],
    [
      'Check the clerk’s notice',
      'Nov 25, 2019',
      'The clerk rejects the submission. The saved page gives no reason and leaves payment unresolved.',
    ],
  ],
  '12ST0192': [
    [
      'Find the service return',
      'Mar 5, 2012',
      'The court continues the hearing after an unsuccessful attempt at service.',
    ],
    [
      'Check who attended',
      'Apr 23–24',
      'Both parties appear. Proof is filed on the trial date. The court awards Shepherd $7,448.18 the next day.',
    ],
    [
      'Review the later hearing',
      'Jul 9, 2014',
      'The creditor misses the collection hearing. The court excuses Murrell. The entry leaves payment open.',
    ],
  ],
  '19SMSC01214': [
    [
      'Raise the lift',
      'Apr 2019',
      'Murrell seeks $10,000 from Power Stroke Diesel Guys, Inc. The records leave the exact repair unclear. The car is illustrative.',
    ],
    [
      'Open the trial order',
      'Aug–Oct 2019',
      'The judge cites an automotive repair report, declines rental costs and awards $6,000 plus $115 in costs. The shop’s appeal is dismissed.',
    ],
    [
      'Check the payment',
      'Mar 4, 2022',
      'Salvador Herrera pays $500 for the shop in court. Murrell acknowledges receipt. Later installments are unconfirmed.',
    ],
  ],
  '20SMSC00800': [
    [
      'Check the workbench',
      'Mar 2020',
      'The claim names Power Stroke Diesel, Inc. and Salvador Herrera. The 2019 record names Power Stroke Diesel Guys, Inc.',
    ],
    [
      'Compare the case numbers',
      'Two filings',
      'There is no proof in the previews that both claims cover the same invoice.',
    ],
    [
      'Check attendance',
      'Dec 10, 2020',
      'Neither side appears. The court dismisses this case without prejudice.',
    ],
  ],
  '21SMSC00969': [
    ['Find the third claim', 'Jun 25, 2021', 'Murrell files against Powerstroke Diesel Inc.'],
    [
      'Match the case number',
      'Nov 5, 2021',
      'The judge points to the original 2019 case, 19SMSC01214, and dismisses this filing as a duplicate.',
    ],
  ],
  '20SMSC00160': [
    [
      'Inspect the boat trailer',
      'Jan 2020',
      'Marina Boat & RV Storage files a claim against Jeff Charles Murrell. The records describe a storage claim.',
    ],
    [
      'Compare the trial papers',
      'Mar 10, 2020',
      'The minutes say Murrell was absent. The case summary describes a contested judgment.',
    ],
    ['Add the costs', 'Judgment', 'The company wins $915 and $95 in costs. The award totals $1,010.'],
  ],
  '11S01496': [
    [
      'Check the mixing desk',
      '2011',
      'ABC Solar sues Jeff Murrell doing business as Focus Entertainment.',
    ],
    [
      'EcoBoom in Venice',
      'Venice · 2015',
      'Jeff produces the show through Focus Entertainment and plays as Jeff Jam. EcoBoom, the solar company he helps run, powers the stage.',
    ],
    [
      'Find the named party',
      'Business name',
      'The claim names Murrell using a business name. Later cases name the LLC alone. The result of this claim is missing.',
    ],
  ],
  '12S01592': [
    [
      'Find the business name',
      '2012',
      'The court lists Jeff, also known as Jeffrey, doing business as Focus Entertainment.',
    ],
    ['Check the ruling', 'Small claims', 'The court awards Nelson Ciruelas $590 including costs.'],
  ],
  CIVMB2100087: [
    ['Listen in the kitchen', ...moments.CIVMB2100087[0]],
    ['Follow Gunter’s complaint', ...moments.CIVMB2100087[1]],
    ['Two years later', ...moments.CIVMB2100087[2]],
  ],
  '22STCP01307': [
    ['Identify the award', 'Apr 2022', 'Lopez seeks enforcement of a Labor Commissioner award.'],
    [
      'Match the amounts',
      'Apr 13, 2022',
      'The clerk enters judgment for $3,708.22. The request and judgment concern one obligation. Payment is unconfirmed.',
    ],
  ],
  SCMB2200191: [
    [
      'Check the signature',
      'Dec 2022',
      'Jeff sues the restaurant for $7,445.44. Steven Oller signs a form saying he handed Gordon the papers at 11 a.m. Gordon says he never got them.',
    ],
    [
      'Check the restaurant award',
      'Jan 2023',
      'No one comes for the restaurant. Jeff wins $5,650 and sues Gordon personally the same day.',
    ],
    [
      'Match the check',
      'May–Jun 2026',
      'Gordon shows the court a $5,650 check made out to Jeff. The restaurant also agrees to pay interest and costs. Gordon confirms payment in full.',
    ],
  ],
  SCMB2300021: [
    [
      'Check the new defendant',
      'Jan 30, 2023',
      'Murrell brings a separate claim against Everton Gordon personally.',
    ],
    [
      'Check the delivery boxes',
      'Mar 2023',
      'Gordon says this set never reached him either. Both delivery boxes are blank. He misses the hearing and Jeff wins $6,160.',
    ],
    [
      'Match the two judgments',
      'Jun 8, 2026',
      'Jeff agrees to give up the $6,160. The judge cancels the award against Gordon. The $5,650 check covers the restaurant.',
    ],
  ],
  SCMB2600065: [
    [
      'Inspect the truck file',
      'May 2026',
      'Two buyers bring a claim against Jeffrey Murrell over a truck sale.',
    ],
    ['Check the award', 'Jul 6, 2026', 'The judge awards the buyers $3,300.'],
    [
      'Follow the appeal',
      'Aug–Oct 2026',
      'They settle on appeal. The case is later dismissed. The amount paid is unknown.',
    ],
  ],
  '26BHSC02493': [
    [
      'Open the Beverly Hills file',
      'Oct 22, 2026',
      'Jeff Murrell sues Itai Isenberg. The plaintiff’s name and mailing address match the Gordon records.',
    ],
    [
      'Check the court calendar',
      'Jan 6, 2027',
      'The record lists a trial date. The latest saved entry gives no ruling or payment.',
    ],
  ],
}
// An optional decision checks what the papers actually establish. A wrong guess never alters a case.
export const checks = {
  D388918: [
    'What did Hadden ask for in April?',
    'Go ahead without a reply',
    'Call off the divorce',
    'She wanted the divorce to move forward. We don’t know how it ended.',
  ],
  187051: [
    'Which item did the court cancel?',
    'The renewal',
    'The 1998 judgment',
    'The August 2007 order names the renewal.',
  ],
  U030076: [
    'Same apartment as the August filing?',
    'Unknown',
    'Confirmed',
    'Neither entry establishes a common address.',
  ],
  '02X01733': [
    'Do the two entries prove two collections?',
    'No',
    'Yes',
    'A judgment entry does not document payment.',
  ],
  '09ST2241': [
    'Did the clerk accept the renewal?',
    'Rejected',
    'Accepted',
    'The November 25 notice records a rejection.',
  ],
  '11S01496': [
    'Who does ABC Solar name?',
    'Murrell using Focus',
    'The LLC alone',
    'This filing names a person doing business as Focus Entertainment.',
  ],
  '19SMSC01214': [
    'How much is confirmed received in court?',
    '$500',
    '$6,115',
    'The award is separate from the documented payment.',
  ],
  '21SMSC00969': [
    'Which earlier case did the judge cite?',
    '2019',
    '2020',
    'The order identifies 19SMSC01214.',
  ],
  '20SMSC00160': [
    'What is the award including costs?',
    '$1,010',
    '$915',
    'The court added $95 in costs.',
  ],
  '22STCP01307': [
    'How many obligations appear?',
    'One',
    'Two',
    'The enforcement request and judgment cover the same award.',
  ],
  SCMB2300021: [
    'Which judgment matches the $5,650 check?',
    'The restaurant',
    'Gordon personally',
    'The personal judgment was canceled.',
  ],
  SCMB2400160: [
    'How much did Friends of Tzedek owe?',
    '$0',
    '$7,202.13',
    'The larger figure was the demand.',
  ],
  SCMB2600065: [
    'Do we know the final settlement amount?',
    'No',
    'Yes, $3,300',
    'The trial award came before the settlement.',
  ],
}
export function stepsFor(r) {
  if (specific[r.id]) return specific[r.id]
  const verbs = stops[places[stopFor(r)].style]
  if (r.role === 'public' && r.id !== 'SCD115698')
    return [
      [
        'Find the name',
        'San Bernardino',
        'The report names Jeff Charles Murrell. A name match alone cannot identify this person as the plaintiff in the other files.',
      ],
      ['Check the register', r.id, r.note],
    ]
  if (moments[r.id])
    return moments[r.id].map(([when, detail], i, arr) => [
      arr.length === 4 && i === 2
        ? r.id === '187051'
          ? 'Find the renewal'
          : 'Check the service entry'
        : verbs[Math.round((i * 2) / (arr.length - 1))],
      when,
      detail,
    ])
  const text = r.note || r.title
  const parts = text.split(/(?<!\b[A-Z]\.)(?<!\bv\.)(?<=[.!?])\s+(?=[A-Z])/).filter((s) => s.length)
  if (parts.length > 1 && parts[0].length > 16 && !parts[0].endsWith('v.')) {
    const points = [[verbs[0], r.date.slice(0, 4), parts[0]]]
    if (parts.length >= 3) points.push([verbs[1], 'Court record', parts.slice(1, -1).join(' ')])
    points.push([verbs[2], 'Last entry', parts.at(-1)])
    return points
  }
  return [
    [verbs[0], r.date.slice(0, 4), text],
    ['Check the source', r.id, context(r)],
  ]
}
