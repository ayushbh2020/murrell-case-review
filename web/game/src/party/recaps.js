// Filing dates set the order. A short story can describe a later outcome.
const ranges = {
  sandiego: ['1995-01', '1998-09'],
  selby: ['1998-09', '2005-01'],
  returning: ['2006-01', '2012-09'],
  rent: ['2012-09', '2015-01'],
  afterShow: ['2015-01', '2019-04'],
  east: ['2020-01', '2020-10'],
  afterDesert: ['2021-01', '2024-11-13'],
  beforeFlight: ['2024-11-13', '2027-01'],
}
export function filings(rows, phase) {
  const range = ranges[phase]
  return rows
    .filter((r) => !range || (r.date >= range[0] && r.date < range[1]))
    .sort((a, b) => a.date.localeCompare(b.date))
}
export const recapIntros = {
  returning: 'Jeff owns Focus Entertainment. He puts on live shows, handles the sound and DJs as Jeff Jam.',
}
const summaries = {
  S604021:
    'Richard Lowden sued Jeff C. Murrell in small claims court. The index gives no amount or outcome.',
  U029016: 'Tony Parinello wants to evict Jennifer and Jeffrey Murrell.',
  U030076:
    'A month later, Nancy and Tony Parinello file another eviction case. This one names only Jeffrey.',
  D388918:
    'Cynthia Hadden files for divorce from Jeffrey Murrell. The record does not show how it ended.',
  SCD115698:
    'The defendant pleads guilty on December 1, 1995. The judge orders probation on January 11, 1996.',
  S648889: 'Richard Kipnis brings a small claim against Jeff Murrell.',
  S676214: 'Simonetta Tiengo brings another small claim. The index gives no amount or result.',
  187051: 'Esprit Del Sol files to evict Murrell and two others. The landlord drops the case in 2007.',
  '98Z01949': 'Inland Pacific Management sues three people, including Jeffrey Murrell, in Torrance.',
  '98V23808': 'Toyota of North Hollywood sues Jeff Murrell. We don’t know what the dispute was about.',
  '01SX3477': 'Jeff Murrell sues Rand Holdren in Inglewood.',
  '01ST4003': 'Karla Patton sues Jeffrey C. Murrell. Two file numbers refer to this one case.',
  '02X01482':
    'R.W. Selby & Company wins the first eviction case. We don’t know whether anyone moved out.',
  '02X01733': 'R.W. Selby & Company wins a second eviction case against Murrell.',
  '03M01191': 'Ulysses Alvarado sues both Mocha and Associates and Jeff Murrell.',
  '05-MM-1222-A-K':
    'Jeff misses court after a traffic stop. Deputies arrest him on the old warrant in 2026. The prosecutor drops the remaining charge five days later.',
  '09A02316': 'Karen Passey wins. Six years later the court records that the debt has been settled.',
  '09ST2241': 'In a separate case, Passey wins $4,575 after Jeffrey Murrell misses the hearing.',
  '11S01496': 'ABC Solar sues Jeff Murrell. The filing names his business, Focus Entertainment. Jeff produces live shows through the company and performs as Jeff Jam.',
  '11ST2297':
    'Melissa Shepherd sues Jeff Murrell. The award in the next case belongs to a different filing.',
  '12ST0192':
    'After both sides testify, Shepherd wins $7,448.18. Murrell appeals but misses the appeal hearing.',
  '12Z00872':
    'An eviction file in Long Beach lists Jeff Murrell. It doesn’t say who was trying to evict whom.',
  '12ST1722':
    'Sand Section Properties wins $4,313.49. The judge also tells Jeff to return property he took without permission.',
  '12S01592': 'Nelson Ciruelas wins $590 against Jeff Murrell, doing business as Focus Entertainment.',
  '12V06236': 'Tomorrow’s Event Productions sues Murrell. The court dismisses the case in December.',
  '13V04412':
    'The company tries again. Nobody comes to trial, and the judge dismisses the second case.',
  BC517727: 'The Overstreet case ends in 2014. The file doesn’t show whether any money changed hands.',
  '15S05999': 'The Chambers case ends because no one showed that Murrell received the papers.',
  '37-2015-00317882-SC-SC-NC':
    'Diamond Environmental sues Focus Entertainment Group. Neither side comes to trial and the judge dismisses the case.',
  '16K06466': 'Vytas Juskys tries to collect money a court ordered Focus Entertainment Group to pay.',
  '16IWSC00404':
    'Jeff sues Peter Kwon of A-One Auto Center. Neither side comes to trial. The judge dismisses the case.',
  '17IWSC04294':
    'Both sides testify. The judge says Abbazi waited too long to sue and awards him nothing.',
  '17SMRO00041':
    'Three days after Abbazi sues, Murrell asks for protection from him. The court grants a restraining order in July.',
  BC680812:
    'Abbazi also sues Murrell for defamation. Nobody comes to the hearing and the judge dismisses it.',
  '17SMSC01967':
    'Murrell and Tamara Kruger sue Keith Harn. Nobody appears and the judge dismisses the case.',
  '17SMSC02642': 'The judge says the issue has already been decided. Abbazi gets no money.',
  '18SMRO00536':
    'Kruger asks for protection from Murrell. A judge grants a restraining order in February 2019.',
  '18SMCV00439':
    'A week later Murrell sues Kruger over property. She sues back. They report a settlement.',
  '19STSC00864':
    'Los Angeles sues Focus Entertainment Group over business taxes. The case ends in April.',
  '19STCV03419':
    'Jeffrey and Igna Murrell join many others in suing Edison. Their claims against the Edison companies are later dismissed.',
  '19SMSC01214':
    'Jeff sues over a truck repair. The judge awards him $6,115 because the shop lacked paperwork and approval for the work. In 2022 Jeff confirms he received $500.',
  '20SMSC00160': 'Marina Boat & RV Storage wins $915 plus $95 in costs.',
  '20SMSC00800':
    'Jeff sues Power Stroke Diesel and Salvador Herrera. Neither side appears. The records don’t tell us if this was the same repair.',
  '20IN-080175': 'The county records a minor offense case and later closes it.',
  MMB21000354:
    'A deputy says Jeff refused to lower the music and pushed him away during the arrest. Jeff pleads no contest to the noise charge. The court dismisses both resisting or obstructing charges.',
  CIVMB2100087:
    'Barron Gunter wins a restraining order over the noise. An appeals court overturns it in 2022.',
  CIVMB2100090:
    'Murrell gets a temporary order in a case against Reed Price, then drops the case in July.',
  CIVMB2100091: 'Murrell also asks for protection from Gunter. He drops the case in July.',
  '21SMSC00969':
    'The judge finds that Jeff already brought the same repair claim in 2019 and dismisses this one.',
  '22IN-032638': 'The court lists a fine in a minor offense case.',
  '22STCP01307':
    'Lopez goes to court to collect a labor award. The court orders Murrell to pay $3,708.22.',
  '22SMSC01790':
    'Andre Rosemberg sues Murrell. Neither side comes to trial and the judge dismisses the case.',
  SCMB2200191:
    'Gordon says he never got the restaurant’s court papers. Steven Oller says he handed them to him. Nobody appears for the restaurant. Jeff wins $5,650 and the restaurant later pays.',
  SCMB2300021:
    'Gordon says he never got the second set of papers either. The form leaves the delivery method blank. Jeff wins $6,160 against Gordon, then agrees to give it up in June 2026.',
  CIVMB2300073:
    'Lawler asks for protection from Murrell. The court issues an order in June and changes it later that month.',
  CIVMB2300074:
    'The next day Murrell files his own case against Lawler Sr. The judge grants a restraining order in June.',
  MMB23000550: 'The court dismisses the charge in July 2023.',
  CIVMB2300161: 'Murrell asks for a restraining order against Gunter. The judge says no.',
  CIVMB2300162: 'Gunter files his own request that day. The judge denies that one too.',
  CIVMB2300164:
    'Murrell asks for a temporary restraining order against Michelle Jaffe. The judge denies it.',
  '23STCV28322':
    'Jeffrey Murrell sues financial and estate advisers over their work. He drops his claims in December 2025.',
  SCMB2400160:
    'Jeff and EcoBoom sue Friends of Tzedek for $7,202.13. A customer asked PayPal for $2,369 back. Jeff says EcoBoom never promised the work in question, so he included that amount in the lawsuit. Friends of Tzedek wins. Jeff and EcoBoom get $0.',
  SCMB2400161:
    'Jeff asks James Howe for $5,000 over a lien. Neither shows up and the judge dismisses the claim.',
  FAMMB2400547: 'Murrell asks for protection. After a hearing, the judge denies the request.',
  '25STLC00099':
    'Tagle and Associates sues Jeff, EcoBoom and another defendant. Tagle drops the claim against Jeff, then asks the other two defendants for $22,975.08.',
  '25VECV02259':
    'Murrell sues Steven Miranda over a vehicle. The case ends in January 2026. The file gives no settlement terms.',
  '25IN-121268': 'The county still listed this minor offense case as open when the record was saved.',
  CIVSB2604198:
    'Jeff returns to court over a lien James Howe placed on the property. In June the judge orders the lien removed.',
  '26IN-041824': 'A minor offense case appears in April. The saved record gives no outcome.',
  SCMB2600065:
    'Two truck buyers win $3,300 against Jeffrey Murrell. They settle on appeal. The final amount paid is unknown.',
  '26BHSC02493':
    'Jeff Murrell sued Itai Isenberg in Beverly Hills. The court set a trial for January 6, 2027. We only have the first page of Jeff’s claim, so we don’t know why he sued or how much he wanted.',
}
export function digest(r) {
  return summaries[r.id] || r.title
}
const esc = (s) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const date = new Intl.DateTimeFormat('en-US', {
  timeZone: 'UTC',
  month: 'short',
  day: 'numeric',
  year: 'numeric',
})
export function caseList(rows, base) {
  let last = ''
  return (
    '<p class="matchNote">Sorted by filing date. These records include company cases and people who may only share a name.</p>' +
    rows
      .map((r) => {
        const year = r.date.slice(0, 4)
        const label = year !== last ? '<h3>' + esc(year) + '</h3>' : ''
        last = year
        const links = r.files
          .map((file) => {
            const url = base + file.split('/').map(encodeURIComponent).join('/')
            return (
              '<a href="' +
              esc(url) +
              '" rel="noopener noreferrer" target="_blank">' +
              esc(file.split('/').at(-1)) +
              '</a>'
            )
          })
          .join('')
        return (
          label +
          '<details class="caseStory"><summary><small>' +
          date.format(new Date(r.date)) +
          ' · ' +
          esc(r.county) +
          '</small><span>' +
          esc(digest(r)) +
          '</span></summary><div><strong>' +
          esc(r.title) +
          '</strong> · ' +
          esc(r.id) +
          links +
          '</div></details>'
        )
      })
      .join('')
  )
}
