// Small interactions between the walking scenes.
const costs = [
  [
    'First repair',
    'The shop didn’t document the work or get Jeff’s approval. The judge says it owes him the $6,000 he paid.',
  ],
  [
    'Second shop',
    'The judge says paying for the second repair on top of the refund would pay Jeff twice for the same work.',
  ],
  ['Rental car', 'Jeff didn’t show that he paid for a rental car, so the judge leaves it out.'],
]

export function activities(bar) {
  let steering = false,
    aligned = 0
  const state = { steer: 0, tilt: 18, power: 0 }
  function setTilt(value) {
    state.tilt = value
    state.power = Math.max(0, 1 - Math.abs(value - 72) / 68)
  }
  function readout() {
    const meter = bar.querySelector('#solar')
    meter.querySelector('output').textContent = Math.round(state.power * 100) + '%'
    meter.classList.toggle('ready', Math.abs(state.tilt - 72) <= 9)
  }
  bar.addEventListener('input', (e) => {
    if (e.target.id !== 'tilt') return
    setTilt(e.target.valueAsNumber)
    readout()
  })
  function release() {
    steering = false
  }
  window.addEventListener('keyup', (e) => {
    if (e.code === 'KeyD' || e.code === 'ArrowRight') release()
  })
  window.addEventListener('blur', release)
  return {
    state,
    release,
    enter(phase) {
      release()
      if (phase === 'keys') state.steer = 0
      if (phase === 'venice' || phase === 'sunlight') {
        aligned = 0
        setTilt(18)
      }
      if (phase === 'concert') setTilt(72)
    },
    controls(phase) {
      if (phase === 'sunlight')
        return `<label id="solar">Tilt<input id="tilt" aria-label="Solar panel tilt" type="range" min="0" max="100" value="${state.tilt}"><output for="tilt">${Math.round(state.power * 100)}%</output></label>`
      if (phase === 'lift')
        return (
          '<div id="expenses">' +
          costs
            .map(([label], i) => `<button data-cue="cost${i}" aria-pressed="false">${label}</button>`)
            .join('') +
          '</div>'
        )
      return ''
    },
    selectCost(index, caption) {
      const buttons = bar.querySelectorAll('#expenses button')
      const selected = buttons[index].getAttribute('aria-pressed') !== 'true'
      buttons.forEach((b, i) => b.setAttribute('aria-pressed', selected && i === index))
      bar.querySelector('#cue p').textContent = selected ? costs[index][1] : caption
    },
    key(phase, e) {
      if (phase === 'keys' && ['KeyD', 'ArrowRight'].includes(e.code)) {
        e.preventDefault()
        steering = true
        return true
      }
      if (phase === 'sunlight' && ['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD'].includes(e.code)) {
        if (e.target.id === 'tilt' && e.code.startsWith('Arrow')) return true
        e.preventDefault()
        const input = bar.querySelector('#tilt')
        input.value = state.tilt + (['KeyD', 'ArrowRight'].includes(e.code) ? 5 : -5)
        input.dispatchEvent(new Event('input', { bubbles: true }))
        return true
      }
      return false
    },
    advance(phase, dt) {
      if (phase === 'keys' && steering) {
        state.steer = Math.min(1, state.steer + dt * 0.92)
        return state.steer >= 1
      }
      if (phase === 'sunlight') {
        aligned = Math.abs(state.tilt - 72) <= 9 ? aligned + dt : 0
        return aligned >= 0.58
      }
      return false
    },
  }
}
