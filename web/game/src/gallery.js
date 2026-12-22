import { sections, beats } from './party/story.js'
import { modeSwitch, readProgress, resetProgress } from './modes.js'
import { icon } from './icons.js'
import './gallery.css'
const locations = {
  opening: 'San Diego',
  sandiego: 'San Diego',
  drive: 'Los Angeles',
  keys: 'Florida Keys',
  focus: 'Los Angeles',
  venice: 'Venice Beach',
  garage: 'Santa Monica',
  intro: 'Yucca Valley',
  restaurant: 'Twentynine Palms',
  ecoboom: 'Joshua Tree',
  florida: 'LAX & the Florida Keys',
}
const descriptions = {
  opening:
    'Cynthia Hadden files for divorce from Jeffrey Murrell. In April, she asks to move ahead without his reply.',
  sandiego: 'A guilty plea, two small claims and an eviction filing turn up in the San Diego records.',
  drive:
    'Head north to LA County, where a dealership files a claim and a landlord goes to court twice.',
  keys: 'A deputy pulls Jeff over in the Keys. A missed court date will catch up with him 21 years later.',
  focus: 'Jeff produces shows through Focus Entertainment and DJs as Jeff Jam. His landlord sues him for unpaid rent.',
  venice: 'Line up the solar panels and power the stage for Jeff Jam’s set at Venice Beach.',
  garage: 'One truck, two repair shops and a $10,000 claim. Which costs will the judge cover?',
  intro:
    'Build a DJ set, walk to the fence and listen from the neighbor’s kitchen. Then the deputies arrive.',
  restaurant:
    'Jeff wins twice. Everton Gordon says he never got the papers telling him when to come to court.',
  ecoboom: 'A $2,133 invoice turns into a $7,202 claim. Piece together the bill Jeff takes to court.',
  florida: 'A stop at LAX brings an old Florida warrant back into Jeff’s life.',
}
const num = (i) => String(i + 1).padStart(2, '0')
export function showGallery(root) {
  document.body.classList.add('browse')
  document.title = 'Paper Trails · Story Mode'
  const { phase, finished } = readProgress()
  const index = phase ? beats[phase][0] : 0
  const [id, , title, year] = sections[index]
  const last = phase === 'closure'
  const start = last ? 'opening' : phase ? 'resume' : id
  const play = last ? 'Play from the start' : phase ? 'Continue story' : 'Start story'
  const images = JSON.parse(document.getElementById('covers').textContent)
  const poster = (key) => '<img alt="" draggable="false" src="' + images[key] + '">'
  const cards = sections
    .map(([key, , name, years], i) => {
      const done = finished.includes(key)
      const current = phase && !last && index === i
      const badge = current ? 'Continue' : done ? 'Played' : ''
      return (
        '<a href="?play=' +
        (current ? 'resume' : key) +
        '" class="episodeCard"' +
        (current ? ' aria-current="step"' : '') +
        '>' +
        '<div class="still">' +
        poster(key) +
        '<span class="epNumber">' +
        num(i) +
        '</span>' +
        (badge
          ? '<span class="watched">' + (done && !current ? icon('tick', 14) : '') + badge + '</span>'
          : '') +
        '<i class="playArrow"></i></div><div class="epLine"><h3>' +
        name +
        '</h3><span>' +
        years +
        '</span></div></a>'
      )
    })
    .join('')
  root.innerHTML = `
    <header class="galleryTop"><div class="cutName"><i></i>Paper Trails</div>${modeSwitch('story')}
    <div class="galleryTools"><button id="sound" data-act="audio" type="button" aria-label="Play music"></button>
    ${phase ? '<button id="startOver" title="Reset Story Mode" aria-label="Reset Story Mode"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/></svg><span>Start over</span></button>' : ''}</div></header>
    <section class="feature">
      <div class="cover">${poster(id)}</div>
      <div class="featureCopy">
        <div class="episodeTag">${last ? 'Final episode' : 'Episode ' + num(index)} <i></i> ${locations[id]} · ${year}</div>
        <h1>${title}</h1>
        <p>${phase && !last && id !== phase ? 'Continue from “' + beats[phase][2] + '”. ' : ''}${descriptions[id]}</p>
        <div class="playLinks"><a class="launch" href="?play=${start}"><i class="playArrow"></i>${play}</a>
        ${phase && !last && id !== phase ? '<a class="rewatch" href="?play=' + id + '">Restart episode</a>' : '<a class="rewatch" href="#episodes">All episodes ' + icon('down', 16) + '</a>'}</div>
      </div>
    </section>
    <section id="episodes"><div class="shelfTitle"><h2>Episodes</h2><span>${sections.length}</span></div><div class="shelf">${cards}</div></section>
    <p class="sourceNote">The scenes illustrate accounts from court records. Some cases involve companies or people who may share a name.</p>
    <dialog id="resetStory" aria-labelledby="resetTitle"><h2 id="resetTitle">Start over?</h2><p>Clear your episode progress and go back to the divorce filing. Your Free Roam casebook stays as it is.</p>
      <form method="dialog"><button value="cancel" autofocus>Cancel</button><button value="reset" class="launch">Reset and restart</button></form></dialog>`
  const dialog = root.querySelector('#resetStory')
  root.querySelector('#startOver')?.addEventListener('click', () => {
    dialog.returnValue = ''
    dialog.showModal()
  })
  dialog.addEventListener('close', () => {
    if (dialog.returnValue === 'reset') {
      resetProgress()
      location.assign('?play=opening')
    }
  })
  // History navigation can restore a cached page after the player has advanced.
  addEventListener('pageshow', (e) => {
    if (e.persisted) location.reload()
  })
}
