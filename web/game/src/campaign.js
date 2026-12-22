import { icon } from './icons.js'
import {
  chapterList,
  chapterOf,
  stepsFor,
  checks,
  connections,
  nextStory,
  opening,
  stopFor,
  sceneTitle,
} from './journey.js'
import { stationFor, clueMarker, exitMarker } from './interiors.js'
import { dates } from './stories.js'
import './campaign.css'

const $ = (s) => document.querySelector(s)
const key = 'paper-trails-story-v1'
const num = (n) => String(n).padStart(2, '0')
const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const year = (r) => +r.date.slice(0, 4)
export function campaign({
  cases,
  sites,
  engine,
  hud,
  note,
  audio,
  openCase,
  overlay,
  close,
  closeBtn,
}) {
  const chapters = chapterList(cases)
  const find = (id) => cases.find((r) => r.id === id)
  let saved = {}
  try {
    saved = JSON.parse(localStorage.getItem(key)) || {}
  } catch {}
  const finished = new Set((saved.finished || []).filter((id) => find(id)))
  const firstStory = find(opening) || cases[0]
  let r = find(saved.id) || firstStory,
    enabled = saved.enabled !== false
  let steps = stepsFor(r),
    inside = !!saved.inside,
    step = inside ? Math.min(steps.length, saved.step || 0) : 0
  let passed = !!saved.passed,
    retry = false,
    targetCue = ''
  const count = (c) => c.rows.filter((v) => finished.has(v.id)).length
  const next = () => nextStory(cases, r, finished)
  const early = () => cases.find((x) => x.date < r.date && !finished.has(x.id))
  const active = () => chapters[chapterOf(r)]
  const checked = () => step === steps.length && (!checks[r.id] || passed)
  const pending = () => step === steps.length && !checked()
  const station = (n) => stationFor(n, steps.length)
  function save() {
    try {
      localStorage.setItem(
        key,
        JSON.stringify({ enabled, id: r.id, inside, step, passed, finished: [...finished] }),
      )
    } catch {}
  }
  $('#hud').insertAdjacentHTML(
    'beforeend',
    `
   <div id="chooseMode" role="group" aria-label="Game mode">
    <button data-act="campaign">${icon('star', 16)}Story Mode</button><button data-act="roam">${icon('walk', 17)}Free Roam</button>
   </div>
   <section id="journey" aria-label="Story progress">
    <a class="playFilm" href="?play=opening">${icon('star', 15)} Play the episodes ${icon('next', 15)}</a>
    <div id="brief" aria-live="polite"></div>
    <div id="rail"></div>
   </section>`,
  )
  function renderRail() {
    const ch = active()
    $('#rail').innerHTML =
      `<button class="chapterLink" data-act="chapters" data-ch="${ch.i}"><b>Ch. ${num(ch.i + 1)}</b><span>${count(ch)} / ${ch.rows.length}</span></button>
   <nav aria-label="Chapter timeline">${chapters
     .map((c) => {
       const selected = c === ch,
         full = count(c) === c.rows.length
       return `<button data-act="chapters" data-ch="${c.i}" title="${c.start}–${c.end} · ${c.name}" aria-label="Chapter ${c.i + 1}, ${c.name}, ${c.start}–${c.end}" aria-pressed="${selected}" class="${full ? 'cleared' : ''}"><i>${full ? icon('tick', 12) : ''}</i><b>${selected ? year(r) : c.start}</b></button>`
     })
     .join('')}</nav>
   <button id="allChapters" data-act="chapters" data-ch="${ch.i}" aria-label="Browse chapters" title="Browse chapters">${icon('book', 19)}</button>`
  }
  function show() {
    document.body.classList.toggle('guided', enabled)
    document.body.classList.toggle('indoors', enabled && inside)
    $('#chooseMode [data-act=campaign]').setAttribute('aria-pressed', enabled)
    $('#chooseMode [data-act=roam]').setAttribute('aria-pressed', !enabled)
    $('#journey').hidden = !enabled
    if (!enabled) return
    hud.progress(finished.size)
    renderRail()
    const location = sites[stopFor(r)]
    const item = steps[step - 1]
    const earlier = connections(r, cases, finished)[0]
    const header = item ? esc(location.name) : esc(dates(r)) + ' · ' + esc(r.county)
    const info = `<button class="caseLink" data-act="inspect" title="View this case and its sources" aria-label="View case file">${icon('doc', 18)}</button>`
    const hook =
      earlier && !inside
        ? `<button class="recall" data-act="recall" data-row="${earlier.i}">${icon('links', 16)}${esc(r.group || sites[r.site].name)} · Revisit ${year(earlier)}</button>`
        : ''
    const cover = `<h2>${esc(sceneTitle(r))}</h2><p>${esc(r.title)}</p>`
    const fact = item
      ? `<div class="factTitle">${esc(item[1])}<small>${step} / ${steps.length}</small></div><p class="fact">${esc(item[2])}</p>`
      : cover
    let buttons = '',
      extra = ''
    if (pending()) {
      const q = checks[r.id],
        options = r.i % 2 ? [2, 1] : [1, 2]
      extra = `<div class="prompt"><strong>${esc(q[0])}</strong>${retry ? '<p>' + esc(q[3]) + '</p>' : ''}<div>${options.map((n) => `<button class="answer" data-act="answer" data-answer="${n}">${esc(q[n])}</button>`).join('')}</div></div>`
    } else if (checked()) {
      const following = next()
      const title = !following
        ? 'Finish story'
        : year(following) < year(r)
          ? 'Rewind'
          : chapterOf(following) !== chapterOf(r)
            ? 'Next chapter'
            : 'Next case'
      const desc = following ? 'Walk to the exit' : 'All ' + cases.length + ' explored'
      buttons = control(following ? title + ' · ' + year(following) : title, desc)
      const pre = early()
      if (r.id === opening && pre && following !== pre)
        extra = `<button class="rewind" data-act="playStory" data-row="${pre.i}">${icon('prev', 15)} Rewind to ${year(pre)} · Earlier files</button>`
    } else {
      const label =
        ['station', 'courthouse', 'library', 'office', 'title', 'park'].includes(location.key) ||
        (location.key === 'cars' && !location.ids.includes('98V23808'))
          ? 'Enter ' + (location.key === 'courthouse' ? 'courthouse' : 'case room')
          : 'Enter ' + location.name
      buttons = control(
        inside ? steps[step][0] : label,
        inside ? 'Walk to the gold marker' : 'Walk to the gold folder',
      )
    }
    $('#brief').innerHTML =
      `${hook}<div class="sceneBar"><div class="sceneCopy">${info}<div class="storyDate">${header}</div>${fact}</div>${buttons}</div>${extra}`
    targetCue = ''
    if (pending()) $('#brief .answer')?.focus({ preventScroll: true })
  }
  function control(label, sub) {
    return `<button class="forward" data-act="advance"><span><b>${esc(label)}</b><small>${esc(sub)}</small></span>${icon('next', 18)}</button>`
  }
  function position(placement = 'stay') {
    const site = stopFor(r)
    engine.locate(
      enabled
        ? {
            site,
            year: year(r),
            chapter: chapterOf(r),
            inside,
            marker:
              step < steps.length ? clueMarker(step, steps.length) : checked() ? exitMarker : null,
            visited: steps.slice(0, step).map((_, n) => station(n)),
          }
        : null,
      placement,
    )
    show()
    save()
  }
  function enable(on) {
    if (on === enabled) return
    enabled = on
    $('#toast').hidden = true
    position('jump')
    hud.update()
  }
  function launch(row, placement = 'jump') {
    const previous = r
    r = row
    steps = stepsFor(r)
    step = 0
    inside = false
    retry = passed = false
    enabled = true
    position(placement)
    if (chapterOf(r) !== chapterOf(previous)) {
      hud.toast('Chapter ' + num(chapterOf(r) + 1) + ' · ' + active().name)
    }
  }
  function complete() {
    const first = !finished.has(r.id)
    finished.add(r.id)
    note(r)
    if (first && count(active()) === active().rows.length) audio.win()
    position()
  }
  function arrive() {
    if (!inside) {
      inside = true
      position()
      audio.page()
      return
    }
    if (checked()) return advance()
    if (pending()) return
    step++
    if (checked()) complete()
    else {
      position()
      audio.page()
    }
  }
  function advance() {
    if (!enabled) return
    if (pending()) {
      $('#brief .answer')?.focus()
      return
    }
    if (checked()) {
      const v = next()
      if (!v) return end()
      launch(v, chapterOf(v) === chapterOf(r) ? 'stay' : 'jump')
    } else engine.moveToGoal()
  }
  function onFrame(s) {
    if (!enabled || !s.mission || step === steps.length) return
    const cue =
      s.walkingTo !== null
        ? 'Walking · Tap to skip'
        : inside
          ? 'Walk to the gold marker'
          : 'Walk to the gold folder'
    if (cue !== targetCue) {
      const sub = $('#brief .forward small')
      if (sub) sub.textContent = cue
      targetCue = cue
    }
  }
  function directory(index) {
    const c = chapters[index]
    const focus = c.rows.includes(r)
      ? r
      : c.i === 0 && !finished.has(opening)
        ? find(opening)
        : c.rows.find((v) => !finished.has(v.id)) || c.rows[0]
    const item = (v) =>
      `<button class="record ${r === v ? 'chosen' : ''}" data-act="playStory" data-row="${v.i}"><span class="year">${year(v)}</span><span class="caseName"><b>${esc(sceneTitle(v))}</b><small>${esc(v.title)} · ${esc(v.county)}</small></span>${finished.has(v.id) ? '<span class="read">' + icon('tick', 14) + '</span>' : v === r ? '<span class="now">Playing</span>' : ''}${icon('next', 16)}</button>`
    overlay(
      'chapters',
      `<article class="sheet large directory">
    <div class="panelTop"><h2>Story Mode <small>${finished.size} / ${cases.length} played</small></h2>${closeBtn}</div>
    <div class="chapterTabs">${chapters.map((v) => `<button data-act="chapters" data-ch="${v.i}" aria-pressed="${c === v}"><b>${num(v.i + 1)}</b><span>${v.start}–${v.end}</span></button>`).join('')}</div>
    <div class="scroll">
    <div class="chapterHead"><div class="eyebrow">Chapter ${num(c.i + 1)} · ${c.short} · ${count(c)} of ${c.rows.length}</div>
    <h2>${c.name}</h2><p>${c.summary}</p></div>
    ${c.rows.map(item).join('')}</div>
    <div class="panelFoot">
     <button class="resetStory" data-act="askReset" data-ch="${c.i}">Reset Story Mode</button>
     <button data-act="close" class="secondary">Back</button>
     <button class="primary" data-act="${focus === r ? 'resume' : 'playStory'}" data-row="${focus.i}">${focus === r ? 'Resume story' : 'Play chapter'}${icon('next', 16)}</button></div>
   </article>`,
    )
  }
  function askReset(index) {
    overlay(
      'Reset Story Mode',
      `<article class="sheet guide resetPrompt">
        <div class="panelTop"><h2>Reset Story Mode?</h2>${closeBtn}</div>
        <section class="scroll">
          <p>You’ll return to Chapter 1 and start <strong>“${esc(sceneTitle(firstStory))}”</strong> again. This clears your checkpoint and all story completion marks.</p>
          <p>Your Casebook and Free Roam progress won’t change.</p>
        </section>
        <div class="panelFoot">
          <button class="secondary" data-act="chapters" data-ch="${index}">Cancel</button>
          <button class="primary" data-act="confirmReset">Reset and restart</button>
        </div>
      </article>`,
    )
    $('.resetPrompt .secondary').focus({ preventScroll: true })
  }
  function end() {
    overlay(
      'finish',
      `<article class="sheet guide"><div class="panelTop"><h2>All ${cases.length} stories</h2>${closeBtn}</div><section class="scroll"><h3>Across six chapters</h3><p>You’ve explored every case in the collection. Follow recurring names in Connections, replay a chapter, or keep walking.</p></section><div class="panelFoot"><button class="secondary" data-act="links">Connections</button><button class="primary" data-act="roam">Free Roam</button></div></article>`,
    )
  }
  function handle(b) {
    const { act, ch, row, answer } = b.dataset
    if (act === 'roam' || act === 'campaign') {
      close()
      enable(act === 'campaign')
    } else if (act === 'advance') advance()
    else if (act === 'chapters') directory(+ch)
    else if (act === 'askReset') askReset(+ch)
    else if (act === 'confirmReset') {
      close()
      finished.clear()
      launch(firstStory, 'open')
      hud.toast('Story Mode restarted')
    } else if (act === 'playStory') {
      close()
      launch(cases[+row])
    } else if (act === 'resume') {
      close()
      enable(true)
    } else if (act === 'recall' || act === 'inspect')
      openCase(act === 'inspect' ? r.i : +row, 'journey')
    else if (act === 'answer') {
      if (answer === '1') {
        passed = true
        retry = false
        complete()
      } else {
        retry = true
        show()
      }
    } else return false
    return true
  }
  function enter(site) {
    if (!enabled) return false
    if (!inside && site === stopFor(r)) arrive()
    return true
  }
  position(r.id === opening && !inside ? 'open' : 'jump')
  return {
    advance,
    arrive,
    onFrame,
    handle,
    enable,
    enter,
    get active() {
      return enabled
    },
    get current() {
      return r
    },
    get finished() {
      return finished
    },
  }
}
