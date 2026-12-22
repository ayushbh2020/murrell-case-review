import { icon } from './icons.js'
import { beats, entrances, sections } from './party/story.js'

// Town reading history and the original guided-walk save are independent of episodes.
const key = 'paper-trails-episodes-v1'
const ids = sections.map(([id]) => id)
export function readProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(key))
    if (saved && Object.hasOwn(beats, saved.phase) && Array.isArray(saved.finished))
      return { phase: saved.phase, finished: ids.filter((id) => saved.finished.includes(id)) }
  } catch {}
  return { phase: null, finished: [] }
}
export function checkpoint(progress, phase, prior) {
  // A mixer or walk needs the player and equipment reset at its entrance.
  const anchor = ['mix', 'set', 'edge'].includes(phase) ? 'intro' : phase
  const finished = new Set(progress.finished)
  if (prior && beats[prior][5] === phase && beats[prior][0] !== beats[phase][0])
    finished.add(ids[beats[prior][0]])
  if (phase === 'closure') finished.add('florida')
  return { phase: anchor, finished: [...finished] }
}
export function episodeSave() {
  let state = readProgress()
  return (phase, prev) => {
    state = checkpoint(state, phase, prev)
    try {
      localStorage.setItem(key, JSON.stringify(state))
    } catch {}
  }
}
export function resetProgress() {
  try {
    localStorage.removeItem(key)
  } catch {}
}
export function routeFor(play) {
  if (play === 'town') return 'town'
  if (play === 'resume') return readProgress().phase || 'opening'
  return entrances.get(play) || 'story'
}
export function modeSwitch(active) {
  return (
    '<nav id="chooseMode" aria-label="Game mode">' +
    [
      ['story', 'star', 'Story Mode'],
      ['town', 'walk', 'Free Roam'],
    ]
      .map(
        ([id, symbol, title]) =>
          '<a href="?play=' +
          id +
          '"' +
          (id === active ? ' aria-current="page"' : '') +
          '>' +
          icon(symbol, 17) +
          title +
          '</a>',
      )
      .join('') +
    '</nav>'
  )
}
