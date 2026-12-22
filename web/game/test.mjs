import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Scene } from 'three'
import { readRecords } from '../records.mjs'
import { places, door, catalog, spawn } from './src/places.js'
import {
  parties,
  counterpart,
  headlines,
  connectionsFor,
  moments,
  roleLabel,
  companyNotes,
} from './src/stories.js'
import { town } from './src/town.js'
import { distance, markerRadius, walkInTrigger } from './src/navigation.js'
const source = readRecords()
const { cases, sites } = catalog(source.rows)
test('every record is accessible once, including additions and ambiguous entries', () => {
  const all = sites.flatMap((p) => p.rows)
  assert.ok(all.length >= 71)
  assert.equal(new Set(all.map((r) => r.id)).size, cases.length)
  assert.equal(all.length, cases.length)
  assert.equal(places.flatMap((p) => p.ids).length, 71)
  for (const p of places)
    for (const id of p.ids) {
      const r = cases.find((v) => v.id === id)
      assert.ok(r && r.site === p.i, id)
      assert.ok(headlines[id])
      assert.ok(r.files.length > 0 || ['26BHSC02493', '05-MM-1222-A-K'].includes(r.id))
      assert.ok(parties(r).length >= 2 && counterpart(r))
    }
  const extended = catalog([...source.rows, { id: 'future-case' }])
  assert.deepEqual(extended.sites.at(-1).ids, ['future-case'])
  assert.equal(extended.sites.length, sites.length + 1)
})
test('every distinct case or named group has its own labeled destination', () => {
  assert.equal(places.length, 50)
  assert.equal(new Set(places.map((p) => p.x + '|' + p.z)).size, 50)
  assert.equal(new Set(places.map((p) => p.name)).size, 50)
  for (const p of sites) {
    assert.ok(p.rows.length && p.rows.length === p.ids.length)
    if (p.rows.length === 1) continue
    const group = p.rows[0].group
    if (!group) {
      assert.ok(p.key === 'club' || p.key === 'solar', p.name)
      assert.ok(
        p.rows.every((r) =>
          (r.title + ' ' + r.note).includes(p.key === 'club' ? 'Focus Entertainment' : 'Ecoboom'),
        ),
        p.name,
      )
    } else
      assert.ok(
        p.rows.every((r) => r.group === group),
        p.name,
      )
  }
  const cars = ['98V23808', '16IWSC00404', '25VECV02259', 'SCMB2600065'].map((id) =>
    sites.find((p) => p.ids.includes(id)),
  )
  assert.equal(cars[0].name, 'Toyota of North Hollywood')
  assert.equal(cars[1].name, 'A-One Auto Center')
  assert.ok(cars.every((p) => p.rows.length === 1))
  assert.equal(new Set(cars).size, 4)
  assert.notEqual(cars[0].key, cars[1].key)
  assert.deepEqual(sites.find((s) => s.ids.includes('20SMSC00800')).ids, ['20SMSC00800'])
  assert.deepEqual(sites.find((s) => s.ids.includes('19SMSC01214')).ids, ['19SMSC01214', '21SMSC00969'])
  for (const district of new Set(sites.map((p) => p.district))) {
    const local = sites.filter((p) => p.district === district)
    assert.equal(local.length, local[0].columns * local[0].height)
  }
})
test('the source is unchanged and original parties remain visible', () => {
  const records = JSON.parse(
    readFileSync('dist/index.html', 'utf8')
      .split('id="data" type="application/json">')[1]
      .split('</script>')[0],
  )
  assert.deepEqual(
    records.rows.map((r) => r.id),
    cases.map((r) => r.id),
  )
  for (const r of cases.filter((r) => r.role === 'business')) assert.ok(r.title.includes('Focus'))
  for (const r of cases.filter((r) => r.role === 'unknown')) assert.equal(parties(r)[1], 'Index entry')
})
// Three.js needs text and gradient surfaces to assemble the scene. Rendering is checked in a browser.
global.document = {
  createElement() {
    return {
      getContext() {
        return {
          fillRect() {},
          fillText() {},
          createRadialGradient() {
            return { addColorStop() {} }
          },
        }
      },
    }
  },
}
const scene = new Scene()
const { streets, motion, lots } = town(scene)
test('all visible models have finite geometry and animation transforms', () => {
  motion.forEach((fn) => fn(3.55, 0.016, spawn))
  scene.updateMatrixWorld()
  scene.traverse((o) => {
    if (o.geometry) assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))
    assert.ok(o.matrixWorld.elements.every(Number.isFinite))
  })
  assert.equal(lots.length, places.length)
})
test('all stops are reachable from spawn and from each other', () => {
  for (const p of places) {
    const d = door(p)
    const target = { x: d.x, z: d.z + 1.422 }
    const arrival = { x: d.x + 1.17, z: d.z + 1.48 }
    for (const u of [target, arrival, d]) assert.ok(streets.free(u.x, u.z), p.name)
    for (const start of [spawn, ...places.map((q) => ({ x: q.x + 1.17, z: q.z + 5.03 }))]) {
      const route = streets.route(start, target)
      assert.ok(
        route.length && distance(route.at(-1), target) < 0.001,
        JSON.stringify({ start, target, route }),
      )
      let last = start
      for (const stop of route) {
        assert.ok(streets.clear(last, stop))
        last = stop
      }
    }
  }
})

test('the opening walk and every story transition reach the marked entrance', () => {
  const entrances = places.map((p) => ({ x: door(p).x, z: door(p).z + 1.17 }))
  const apartment = { x: places[4].x + 1.28, z: places[4].z + 5.2 }
  for (const start of [apartment, ...entrances]) {
    assert.ok(streets.free(start.x, start.z))
    for (const end of entrances) {
      if (start === end) continue
      let from = start
      for (const next of streets.route(start, end)) {
        assert.ok(streets.clear(from, next))
        from = next
      }
      assert.ok(distance(end, from) < 0.001)
    }
  }
})

test('company links include both sides and preserve opponents', () => {
  const { names, groups } = connectionsFor(cases)
  assert.equal(new Set(names).size, names.length)
  assert.equal(groups.get('Focus Entertainment').length, 6)
  assert.equal(groups.get('Ecoboom LLC').length, 2)
  assert.ok(cases.every((r) => groups.get(counterpart(r)).includes(r)))
})

test('San Diego register histories stay separate from index-only entries and the company filing', () => {
  const histories = ['D388918', '187051', 'SCD115698', '37-2015-00317882-SC-SC-NC']
  const indexOnly = ['U029016', 'U030076', 'S604021', 'S648889', 'S676214']
  for (const id of [...histories, ...indexOnly]) {
    const row = cases.find((v) => v.id === id)
    assert.equal(row.county, 'San Diego')
    assert.equal(Boolean(moments[id]), histories.includes(id))
    assert.ok(row.files.some((file) => file.startsWith('Cases/San Diego/')))
    if (row.role === 'business') assert.equal(roleLabel(row), 'Filed against Focus')
    else assert.match(roleLabel(row), /Name match/)
  }
  assert.match(headlines.D388918, /divorce/i)
  assert.match(roleLabel(cases.find((r) => r.id === 'D388918')), /Respondent/)
})

import { chapterList, chapterOf, stopFor, stepsFor, nextStory, opening, checks } from './src/journey.js'
import { clueMarker, exitMarker, floorPlan, interior } from './src/interiors.js'
test('all six chapters can finish every story, including rewinding from the opening', () => {
  const all = chapterList(cases)
  assert.equal(all.length, 6)
  assert.deepEqual(
    all.flatMap((ch) => ch.rows.map((r) => r.id)),
    cases.map((r) => r.id),
  )
  const first = cases.find((r) => r.id === opening)
  assert.equal(first.date, '1994-11-04')
  for (const start of [first, ...all.map((ch) => ch.rows[0])]) {
    const played = new Set()
    let record = start
    for (let i = 0; i < cases.length; i++) {
      assert.ok(record)
      assert.ok(!played.has(record.id))
      assert.ok(places[stopFor(record)])
      assert.ok(all[chapterOf(record)].rows.includes(record))
      assert.ok(stepsFor(record).every((step) => step.every(Boolean)))
      played.add(record.id)
      record = nextStory(cases, record, played)
    }
    assert.equal(record, undefined)
    assert.equal(played.size, cases.length)
  }
  assert.ok(checks[opening])
})
test('walking in triggers once, even if a file is dismissed inside a marker', () => {
  const enter = walkInTrigger()
  const marker = { x: 0, z: 0 }
  const at = (x, walked = true) => enter({ x, z: 0 }, marker, walked)
  // Spawning on a marker or arriving by a button must not trigger it again.
  assert.equal(at(0, false), false)
  assert.equal(at(0.5), false)
  assert.equal(at(2.5), false)
  assert.equal(at(1.2), true)
  assert.equal(at(1.2, false), false)
  assert.equal(at(1.6), false)
  assert.equal(at(0.8), false)
  assert.equal(at(2.5), false)
  assert.equal(at(1), true)
  assert.equal(enter(marker, null, true), false)
})
test('a separate walk reaches each clue and the exit in every story', () => {
  const nav = floorPlan()
  for (const record of cases) {
    const points = stepsFor(record)
    let prev = { x: 0, z: 3.53 }
    const targets = points.map((_, j) => clueMarker(j, points.length))
    for (const q of [...targets, exitMarker]) {
      assert.ok(distance(prev, q) > 2 * markerRadius, record.id)
      const plan = nav.route(prev, q)
      assert.ok(plan.length && distance(plan.at(-1), q) < 0.001, record.id)
      for (const next of plan) {
        assert.ok(nav.clear(prev, next))
        prev = next
      }
    }
  }
  for (const site of places) {
    const room = interior(site.i, true)
    room.move(1, [1, 0.3, 0.2])
    room.root.updateMatrixWorld()
    room.root.traverse((o) => assert.ok(o.matrixWorld.elements.every(Number.isFinite)))
  }
})
test('public cases cite the reviewed set of GitHub files', () => {
  assert.ok(!cases.some(r => r.id === '12S01722'))
  assert.equal(cases.flatMap(r => r.docket || []).length, 598)
  for (const id of ['02X01482', '02X01733']) {
    const r = cases.find(r => r.id === id)
    assert.equal(r.role, 'against')
    assert.match(r.title, /Selby/)
    assert.match(roleLabel(r), /Name match/)
  }
  const evidence = new Set([...source.library, ...cases.flatMap(r => r.files)])
  assert.equal(evidence.size, 288)
  assert.ok(!evidence.has('sources/LA-eviction-records.pdf'))
  assert.deepEqual(cases.filter(r => !r.files.length).map(r => r.id), ['05-MM-1222-A-K', '26BHSC02493'])
})

import { danceFloor, booth, fence } from './src/party/desert.js'
import { floorFor, floors } from './src/party/venue.js'
import { beats, sections, entrances, episodeFor, sources, encounterTimes } from './src/party/story.js'
import { musicLevel } from './src/party/encounter.js'

test('a walk in either direction between the DJ booth and fence avoids the equipment', () => {
  const yard = danceFloor()
  for (const [start, end] of [
    [booth, fence],
    [fence, booth],
  ]) {
    let last = start
    assert.ok(yard.free(start.x, start.z))
    for (const p of yard.route(start, end)) {
      assert.ok(yard.clear(last, p))
      last = p
    }
    assert.ok(distance(last, end) < 0.001)
  }
})
test('the episodes link back to the archived records', () => {
  for (const [route] of Object.values(episodeFor)) assert.ok(entrances.has(route), route)
  assert.equal(new Set(Object.values(beats).map(([section]) => section)).size, sections.length)
  for (const [id, [section, when, title, detail, label, next]] of Object.entries(beats)) {
    assert.ok(sections[section] && when && title && detail, id)
    if (id !== 'mix')
      assert.ok(label && (next === 'walk' || (id === 'closure' && next === 'story') || beats[next]), id)
  }
  for (const id of Object.keys(episodeFor)) assert.ok(cases.some((r) => r.id === id))
  const allFiles = new Set(cases.flatMap((r) => r.files))
  for (const [name, detail, link] of sources({ ...source, base: '/records/' })) {
    assert.ok(detail, name)
    if (!link) continue
    assert.ok(link.startsWith('/records/'))
    const file = decodeURIComponent(link.slice(9).split('#')[0])
    assert.ok(allFiles.has(file), name)
  }
})
test('EcoBoom connects the Venice show to Jeff’s company and its two cases', () => {
  const solarCompany = /EcoBoom, the solar company he helps run/
  assert.match(beats.venice[2], /EcoBoom/)
  assert.match(beats.venice[3], /Focus Entertainment/)
  assert.match(beats.venice[3], solarCompany)
  assert.match(beats.concert[3], /Jeff Jam/)
  assert.match(
    stepsFor({ id: '11S01496' }).find(([, date]) => date === 'Venice · 2015')[2],
    solarCompany,
  )
  assert.match(beats.ecoboom[3], /his company, EcoBoom/)
  assert.equal(episodeFor.SCMB2400160[0], 'ecoboom')
  assert.equal(beats.settled[5], 'ecoboom')
  assert.equal(floors.ecoboom.next, 'tally')
  assert.match(beats.testimony[3], /\$7,202\.13/)
  assert.match(beats.ecoruling[3], /get \$0/)
  assert.match(beats.beforeFlight[3][0][1], /Tagle and Associates/)
  assert.ok(!filings(source.rows, 'afterDesert').some((r) => r.id === 'SCMB2400160'))
  assert.ok(filings(source.rows, 'beforeFlight').some((r) => r.id === 'SCMB2400160'))
  assert.match(companyNotes.get('Ecoboom LLC'), /Jeff helps run EcoBoom/)
  assert.match(sites.find((site) => site.key === 'solar').lead, /Jeff helps run EcoBoom/)
  assert.ok(sources(source).some(([, , link]) => link?.includes('Authorization%20to%20appear.pdf')))
})
import { claimedCents } from './src/party/claim.js'
import { ecoBoomClaimUrl } from './src/party/story.js'
test('the EcoBoom workbench opens Jeff’s handwritten breakdown on the court copy', () => {
  assert.equal(entrances.get('tally'), 'tally')
  const url = ecoBoomClaimUrl({ ...source, base: '/records/' })
  assert.match(decodeURIComponent(url), /SCMB2400160 - Plaintiff claim - public preview pp 1-2 of 6\.pdf#page=2$/)
  assert.equal(ecoBoomClaimUrl({ rows: [] }), null)
  assert.equal(claimedCents(new Set([1])), 236900)
  assert.match(digest({ id: 'SCMB2400160' }), /asked PayPal for \$2,369 back.*Jeff says.*included that amount in the lawsuit/)
})
test('the three EcoBoom amounts match the claim in any order without counting a slip twice', () => {
  const items = new Set()
  assert.equal(claimedCents(items), 0)
  items.add(2)
  assert.equal(claimedCents(items), 270000)
  items.add(0)
  items.add(0)
  assert.equal(claimedCents(items), 483313)
  items.add(1)
  assert.equal(claimedCents(items), 720213)
})
test('the Florida stop follows the warrant through closure and stays separate from California', () => {
  const id = '05-MM-1222-A-K'
  const r = cases.find((r) => r.id === id)
  assert.equal(sites[r.site].area, 'Florida')
  assert.deepEqual(sites[r.site].ids, [id])
  assert.equal(counterpart(r), 'Monroe County, Florida')
  assert.equal(stepsFor(r).length, 4)
  assert.equal(beats.florida[5], 'plantation')
  assert.equal(beats.plantation[5], 'floridaClosed')
  assert.match(beats.floridaClosed[3], /without a conviction/)
  assert.match(beats.floridaClosed[3], /orders/)
  assert.equal(beats.floridaClosed[5], 'closure')
})

test('the ending reveals the already filed Beverly Hills case and its scheduled trial', () => {
  const id = '26BHSC02493'
  assert.equal(routeFor('ending'), 'closure')
  assert.equal(routeFor(episodeFor[id][0]), 'closure')
  assert.match(beats.closure[2], /Who’s Jeff suing next\?/)
  assert.match(beats.closure[3], /Itai Isenberg.*Beverly Hills.*before the Florida arrest/)
  assert.match(beats.closure[3], /trial is set for January 6, 2027/)
  assert.deepEqual(cases.find(r => r.id === id).files, [])
  assert.equal(beats.closure[5], 'story')
})

test('the timeline visits every chapter in order and can start at any menu entry', () => {
  const route = []
  let id = 'opening'
  while (id !== 'closure') {
    assert.ok(!route.includes(id), id)
    route.push(id)
    const next = beats[id][5]
    if (id === 'mix') id = 'set'
    else if (next === 'walk')
      id = floors[id]?.next ?? { set: 'edge', edge: 'kitchen', back: 'arrival' }[id]
    else id = next
  }
  route.push(id)
  assert.deepEqual(new Set(route), new Set(Object.keys(beats)))
  assert.deepEqual(
    route.filter((name) => sections.some(([id]) => name === id)),
    sections.map(([name]) => name),
  )
  for (const [i, [name]] of sections.entries()) {
    assert.equal(entrances.get(name), name)
    assert.equal(beats[name][0], i)
  }
  assert.equal(entrances.get('desert'), 'intro')
  assert.equal(beats.kitchen[4], 'Four months later')
})
import { gordonCases, gordonTimes, gordonScenes } from './src/party/gordon.js'
import { comparison, topicFor } from './src/party/compare.js'
test('both lawsuits lead to one restaurant episode and the two original deliveries stay disputed', () => {
  for (const id of gordonCases) assert.equal(episodeFor[id][0], 'restaurant')
  assert.equal(entrances.get('gordon'), 'restaurant')
  assert.equal(beats.afterDesert[5], 'restaurant')
  assert.equal(floors.restaurant.next, 'handoff')
  assert.match(beats.restaurant[3], /says he never got either set/)
  assert.match(beats.handoff[3], /Oller signs.*11 a.m.*Gordon says/)
  assert.match(beats.delivery[3], /Kornakov.*time blank.*neither box/)
  assert.match(beats.secondAward[3], /day of the hearing.*6,160/)
  const order = Object.keys(gordonTimes)
  assert.deepEqual(order, [
    'handoff',
    'vacant',
    'overlap',
    'delivery',
    'secondAward',
    'newOrders',
    'returnDate',
    'courthouseCheck',
    'sheriffVisit',
    'staffCall',
    'paidCheck',
    'agreement',
  ])
  for (const [i, k] of order.entries()) {
    assert.equal(beats[k][5], order[i + 1] ?? 'settled')
    assert.ok(gordonTimes[k] >= 8)
  }
  for (const id of Object.keys(gordonScenes)) assert.equal(beats[id][0], beats.restaurant[0])
  assert.equal(routeFor('gordon-hearing'), 'courthouseCheck')
  assert.match(beats.newOrders[1], /November 16, 2024/)
  assert.match(beats.returnDate[1], /December 30, 2024/)
  assert.match(beats.returnDate[3], /January 13.*financial records/)
  assert.doesNotMatch(beats.returnDate[3], /Jeff|both show up/)
  assert.match(beats.courthouseCheck[1], /January 13, 2025/)
  assert.match(beats.courthouseCheck[2], /Gordon thinks it’s over/)
  assert.match(beats.courthouseCheck[3], /check.*Jeff doesn’t show.*dismissed.*Only the hearings/)
  assert.match(beats.sheriffVisit[2], /14 months later/)
  assert.equal(entrances.get('sheriff'), 'sheriffVisit')
  assert.match(beats.sheriffVisit[1], /March 16, 2026.*4:06/)
  assert.match(beats.sheriffVisit[3], /deputy hands Gordon.*diners at Kitchen in the Desert.*April 27.*pay Jeff/)
  assert.match(beats.staffCall[1], /March 26, 2026/)
  assert.match(beats.staffCall[3], /staff call.*cash from the register/)
  assert.match(beats.paidCheck[2], /5,650/)
  assert.match(beats.paidCheck[3], /check dated May 1.*Jeff Murrell/)
  for (const key of ['paidCheck', 'agreement', 'settled'])
    assert.doesNotMatch(beats[key].join(' '), /sheriff|deputy/i)
  assert.match(beats.agreement[3], /2,197.05.*gives up.*6,160/)
  assert.match(beats.settled[3], /restaurant paid in full.*canceled.*6,160.*against Gordon/)
})
test('the comparison opens both delivery forms and connects back to the manuscript', () => {
  assert.equal(topicFor('restaurant'), 'papers')
  const tabs = new Set(Object.keys(gordonScenes).map(topicFor))
  assert.equal(tabs.size, 5)
  assert.equal(topicFor('returnDate'), 'hearing')
  assert.equal(topicFor('sheriffVisit'), 'visit')
  assert.equal(topicFor('staffCall'), 'visit')
  assert.equal(topicFor('paidCheck'), 'result')
  for (const tab of tabs) {
    const view = comparison({ ...source, base: '/records/' }, tab)
    assert.equal((view.match(/href="\/records\//g) || []).length, 3)
    assert.ok(view.includes('Gordon%20case%20timeline.md'))
    if (tab === 'visit') {
      assert.match(view, /Sheriff%20proof%20of%20service%20of%20hearing%20order.pdf/)
      assert.match(view, /Order%20for%20examination%20of%20judgment%20debtor.pdf/)
      assert.doesNotMatch(view, /SCMB2300021/)
    }
    if (tab === 'papers') {
      assert.ok(view.includes('Oller.pdf#page=2'))
      assert.ok(view.includes('Kornakov.pdf#page=2'))
    }
  }
})
test('the panels, lift, restaurant and workbench are reachable on foot without crossing equipment', () => {
  for (const [id, { spawn, target, next }] of Object.entries(floors)) {
    const nav = floorFor(id)
    assert.ok(nav.free(spawn.x, spawn.z))
    let cursor = spawn
    for (const q of nav.route(spawn, target)) {
      assert.ok(nav.clear(cursor, q), id)
      cursor = q
    }
    assert.ok(distance(cursor, target) < 0.01, id)
    assert.ok(beats[next])
  }
})

import { filings, digest, caseList, recapIntros } from './src/party/recaps.js'
test('the ABC Solar case opens the music business recap before the rent dispute', () => {
  const scene = routeFor(episodeFor['11S01496'][0])
  assert.equal(scene, beats.warrant[5])
  assert.match(recapIntros[scene], /Focus Entertainment.*live shows.*Jeff Jam/)
  assert.ok(filings(source.rows, scene).some((r) => r.id === '11S01496'))
  assert.equal(beats[scene][5], 'focus')
  assert.match(beats.venice[3], /25,000-watt/)
})
test('the route stays in San Diego until 1998 and keeps the desert scenes in one chapter', () => {
  assert.equal(beats.april[5], 'sandiego')
  assert.equal(beats.sandiego[5], 'drive')
  assert.match(beats.drive[1], /1998/)
  const recap = beats.sandiego[3].map(([, detail]) => detail).join(' ')
  assert.match(recap, /guilty plea.*probation/)
  assert.doesNotMatch(recap, /named|spelled|the DJ/i)
  const notes = sources(source).find(([name]) => name.includes('San Diego · 1995'))[1]
  assert.match(notes, /link to the DJ.*unconfirmed/)
  assert.match(notes, /Jeffery/)
  assert.deepEqual(
    filings(source.rows, 'sandiego').map((r) => r.id),
    ['SCD115698', 'S648889', 'S676214', '187051'],
  )
  for (const key of [
    'intro',
    'mix',
    'set',
    'edge',
    'kitchen',
    'back',
    ...Object.keys(encounterTimes),
    'cell',
    'ruling',
  ]) {
    assert.equal(beats[key][0], beats.intro[0])
  }
  assert.equal(sections.filter(([id]) => ['arrival', 'cell', 'intro'].includes(id)).length, 1)
})
test('the volume drops after the refusal and the arrest stays separate from the criminal outcome', () => {
  assert.equal(entrances.get('back'), 'back')
  assert.equal(episodeFor.MMB21000354[0], 'back')
  assert.equal(episodeFor.CIVMB2100087[0], 'desert')
  assert.equal(entrances.get('arrival'), 'arrival')
  const shots = Object.keys(encounterTimes)
  assert.deepEqual(shots, ['arrival', 'refusal', 'volume', 'trespass', 'cuffs', 'arrest'])
  for (const [i, phase] of shots.entries()) {
    assert.match(beats[phase][1], /deputy’s account/)
    assert.equal(beats[phase][5], shots[i + 1] ?? 'cell')
    assert.ok(encounterTimes[phase] > 5)
  }
  assert.match(beats.refusal[3], /turn the music down.*refuses/)
  assert.match(beats.volume[3], /Someone turns the music down.*keep playing/)
  assert.equal(musicLevel('refusal', 5), 1)
  assert.equal(musicLevel('volume', 0), 1)
  const low = musicLevel('volume', 2)
  assert.ok(low > 0 && low < 0.25)
  assert.ok(musicLevel('volume', 1.5) > low && musicLevel('volume', 1.5) < 1)
  assert.ok(Math.abs(musicLevel('cuffs', 1) - low) < 1e-6)
  assert.match(beats.cell[3], /no contest.*noise.*dismisses both/)
  assert.ok(
    sources(source).some(
      ([, description, url]) => description.includes('deputy’s testimony') && url.endsWith('#page=7'),
    ),
  )
})
test('each recap opens the right filings and every archived case is readable', () => {
  const ids = new Set()
  for (const [id, beat] of Object.entries(beats)) {
    if (!Array.isArray(beat[3])) continue
    const rows = filings(source.rows, id)
    assert.ok(rows.length && rows.length < source.rows.length, id)
    for (const r of rows) {
      assert.ok(!ids.has(r.id), r.id)
      ids.add(r.id)
    }
  }
  for (const id of [
    'SCD115698',
    '98V23808',
    '12ST0192',
    '16IWSC00404',
    '20SMSC00160',
    'SCMB2300021',
    '26BHSC02493',
  ])
    assert.ok(ids.has(id), id)
  const all = filings(source.rows, null)
  assert.equal(all.length, source.rows.length)
  for (const r of all.filter((r) => places.some((p) => p.ids.includes(r.id))))
    assert.notEqual(digest(r), r.title, r.id)
  const list = caseList(all, '/records/')
  assert.equal((list.match(/class="caseStory"/g) || []).length, all.length)
  assert.equal(
    (list.match(/href="\/records\//g) || []).length,
    all.reduce((n, r) => n + r.files.length, 0),
  )
})

import {
  routeFor,
  checkpoint,
  modeSwitch,
  episodeSave,
  readProgress,
  resetProgress,
} from './src/modes.js'
test('Story Mode opens all 11 episodes and Free Roam always starts in town', () => {
  assert.equal(routeFor(null), 'story')
  assert.equal(routeFor('story'), 'story')
  assert.equal(routeFor('town'), 'town')
  assert.equal(routeFor('resume'), 'opening')
  assert.equal(sections.length, 11)
  for (const [id] of sections) {
    assert.equal(routeFor(id), id)
    assert.ok(readFileSync('src/posters/' + id + '.jpg').length > 1000)
  }
  for (const choice of ['story', 'town']) {
    assert.match(modeSwitch(choice), new RegExp('play=' + choice + '" aria-current="page"'))
    assert.equal(modeSwitch(choice).split('aria-current').length, 2)
  }
})
test('a checkpoint uses the start of each activity and marks completed transitions only', () => {
  const initial = { phase: null, finished: [] }
  const midway = checkpoint(initial, 'april', 'opening')
  assert.deepEqual(midway, { phase: 'april', finished: [] })
  assert.deepEqual(checkpoint(midway, 'sandiego', 'april').finished, ['opening'])
  assert.deepEqual(checkpoint(midway, 'restaurant', 'april').finished, [])
  assert.equal(checkpoint(midway, 'edge', 'set').phase, 'intro')
  assert.equal(checkpoint(midway, 'delivery', 'overlap').phase, 'delivery')
  const closed = checkpoint(midway, 'floridaClosed', 'plantation')
  assert.deepEqual(closed, { phase: 'floridaClosed', finished: [] })
  assert.deepEqual(checkpoint(closed, 'closure', 'floridaClosed').finished, ['florida'])
})
test('restarting the episodic story preserves the free roam casebook and any earlier town save', () => {
  const store = new Map([
    ['paper-trails-read-v1', '["D388918"]'],
    ['paper-trails-story-v1', '{"enabled":true}'],
  ])
  const untouched = new Map(store)
  const old = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  try {
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: {
        getItem: (k) => store.get(k) ?? null,
        setItem: (k, v) => store.set(k, v),
        removeItem: (k) => store.delete(k),
      },
    })
    const save = episodeSave()
    save('restaurant')
    save('handoff', 'restaurant')
    assert.equal(routeFor('resume'), 'handoff')
    assert.equal(routeFor('town'), 'town')
    assert.equal(routeFor('gordon'), 'restaurant')
    resetProgress()
    assert.deepEqual(readProgress(), { phase: null, finished: [] })
    assert.deepEqual(store, untouched)
  } finally {
    if (old) Object.defineProperty(globalThis, 'localStorage', old)
    else delete globalThis.localStorage
  }
})

import { themeFor } from './src/party/score.js'
test('the score gives the DJ mixer, kitchen comparison and solar stage the whole mix', () => {
  for (const scene of [
    'mix', 'set', 'edge', 'back', 'kitchen', 'arrival', 'refusal', 'volume',
    'trespass', 'cuffs', 'arrest', 'sunlight', 'concert',
  ]) assert.equal(themeFor(scene), null, scene)
  for (const scene of ['intro', 'cell', 'afterShow']) assert.ok(themeFor(scene))
})

test('the score runs through a chapter and changes with the story', () => {
  assert.equal(themeFor('story'), themeFor('town'))
  assert.equal(themeFor('opening'), themeFor('april'))
  assert.equal(themeFor('restaurant'), themeFor('sheriffVisit'))
  assert.equal(new Set(['town', 'opening', 'keys', 'restaurant', 'closure'].map(themeFor)).size, 5)
})
