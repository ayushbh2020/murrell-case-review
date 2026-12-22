import { score, themeFor } from './score.js'

// Use one context for the score, live DJ mixer and effects. Only the mixer is positional.
const preference = 'paper-trails-muted'
export function soundtrack() {
  let ctx,
    master,
    filter,
    mix,
    pan,
    noise,
    music,
    scoreBus,
    theme = null,
    reading = false,
    lastStep = 0,
    changed = () => {},
    clock = 0,
    next = 0,
    step = 0,
    enabled = true,
    paused = false,
    layers = 0
  const beat = 0.5
  try {
    enabled = localStorage.getItem(preference) !== 'yes'
  } catch {}
  const Context = window.AudioContext || window.webkitAudioContext
  function playback() {
    if (!ctx) return
    if (paused || document.hidden) ctx.suspend().catch(() => {})
    else if (ctx.state !== 'running') ctx.resume().catch(() => {})
  }
  document.addEventListener('visibilitychange', playback)
  window.addEventListener('pageshow', playback)
  window.addEventListener('pagehide', () => ctx?.suspend().catch(() => {}))
  function connect() {
    if (!enabled || !Context) return
    if (!ctx) {
      try {
        ctx = new Context()
      } catch {
        return
      }
      master = ctx.createGain()
      master.gain.value = 0.44
      master.connect(ctx.destination)
      mix = ctx.createGain()
      filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 12000
      pan = ctx.createStereoPanner()
      mix.connect(filter).connect(pan).connect(master)
      noise = ctx.createBuffer(1, ctx.sampleRate * 0.26, ctx.sampleRate)
      let samples = noise.getChannelData(0)
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
      scoreBus = ctx.createGain()
      scoreBus.gain.value = reading ? 0.42 : 1
      scoreBus.connect(master)
      music = score(ctx, scoreBus, noise)
      music.play(theme)
      next = clock = ctx.currentTime + 0.045
      ctx.onstatechange = () => {
        changed()
        schedule()
      }
      setInterval(schedule, 36)
      changed()
      schedule()
    }
    if (!paused && !document.hidden && ctx.state !== 'running') playback()
  }
  function note(at, pitch, duration, level, type = 'sine', end = 0, out = mix) {
    const vol = ctx.createGain()
    const osc = pitch ? ctx.createOscillator() : ctx.createBufferSource()
    if (pitch) {
      osc.type = type
      osc.frequency.setValueAtTime(pitch, at)
      if (end) osc.frequency.exponentialRampToValueAtTime(end, at + duration * 0.78)
    } else osc.buffer = noise
    vol.gain.setValueAtTime(0, at)
    vol.gain.linearRampToValueAtTime(level, at + 0.006)
    vol.gain.exponentialRampToValueAtTime(0.0001, at + duration)
    osc.connect(vol).connect(out)
    osc.start(at)
    osc.stop(at + duration + 0.01)
  }
  function schedule() {
    if (!ctx || !enabled || ctx.state !== 'running' || paused || document.hidden) return
    music.schedule()
    if (!layers) return
    if (next < ctx.currentTime - 0.06) {
      step = Math.ceil(((ctx.currentTime - clock) * 4) / beat)
      next = clock + (step * beat) / 4
    }
    while (next < ctx.currentTime + 0.125) {
      const k = step % 16
      const root = [110, 110, 130.813, 98, 110, 110, 146.832, 98][Math.floor(step / 16) % 8]
      if (layers & 1 && k % 4 === 0) {
        note(next, 144, 0.265, 0.65, 'sine', 31)
        note(next, 0, 0.032, 0.057)
      }
      if (layers & 1 && k % 4 === 2) note(next, 0, 0.077, 0.065)
      if (layers & 1 && (k === 4 || k === 12)) {
        note(next + 0.014, 0, 0.14, 0.135)
        note(next, 215, 0.1, 0.14, 'sine', 125)
      }
      if (layers & 2 && [2, 3, 6, 9, 10, 14].includes(k)) {
        const hz = root * (k === 3 ? 1 : 0.5)
        note(next, hz, 0.245, 0.45, 'sine')
        note(next, hz * 2, 0.14, 0.115, 'triangle')
      }
      if (layers & 4) {
        if ([0, 3, 6, 10, 12, 15].includes(k)) {
          const hz = root * [4, 4, 4, 3, 4, 4, 4.7568, 4, 4, 4, 6, 4, 4.7568, 4, 4, 3][k]
          note(next, hz, 0.38, 0.097, 'triangle')
          note(next + 0.248, hz, 0.29, 0.035)
          note(next + 0.381, hz * 2, 0.28, 0.024)
        }
        if (k === 2 || k === 10) {
          for (const f of [2, 2.3784, 3]) note(next, root * f, 0.61, 0.036)
        }
      }
      // A separate syncopated rhythm for the solar stage.
      if (layers & 8) {
        if ([0, 7, 10].includes(k)) note(next, 124, 0.23, 0.43, 'sine', 42)
        if (k % 4 === 2) note(next, 0, 0.081, 0.068)
        if (k === 4 || k === 12) note(next, 245, 0.125, 0.25, 'triangle', 147)
        const chord = [130.813, 164.814, 110, 146.832][Math.floor(step / 16) % 4]
        if ([0, 6, 10, 13].includes(k)) note(next, chord * 0.5, 0.39, 0.36)
        const part = [0, 3, 6, 8, 10, 15].indexOf(k)
        if (part !== -1) {
          const pitch = chord * [2, 3, 4, 6, 4, 3][part]
          note(next, pitch, 0.6, 0.147)
          note(next, pitch * 2.01, 0.215, 0.084, 'triangle')
          note(next + 0.2, pitch, 0.36, 0.041)
        }
      }
      step++
      next = clock + (step * beat) / 4
    }
  }
  return {
    connect,
    observe(fn) {
      changed = fn
      changed()
    },
    scene(id) {
      theme = themeFor(id)
      music?.play(theme)
      schedule()
    },
    reading(open) {
      reading = open
      if (ctx) scoreBus.gain.setTargetAtTime(open ? 0.42 : 1, ctx.currentTime, 0.12)
    },
    page() {
      if (!ctx || !enabled) return
      note(ctx.currentTime, 493.88, 0.18, 0.12, 'sine', 0, master)
      note(ctx.currentTime + 0.09, 739.99, 0.22, 0.09, 'sine', 0, master)
    },
    win() {
      if (!ctx || !enabled) return
      ;[392, 493.88, 587.33, 784].forEach((f, i) =>
        note(ctx.currentTime + i * 0.12, f, 0.37, 0.14, 'sine', 0, master),
      )
    },
    step(t) {
      if (!ctx || !enabled || t - lastStep < 0.291) return
      note(ctx.currentTime, 104, 0.115, 0.056, 'triangle', 0, master)
      lastStep = t
    },
    setLayers(n) {
      if (n && !layers && ctx) {
        clock = next = ctx.currentTime + 0.03
        step = 0
      }
      layers = n
      if (ctx) schedule()
    },
    get layers() {
      return layers
    },
    get beat() {
      return ctx && layers && enabled ? Math.max(0, (ctx.currentTime - clock) / beat) : null
    },
    get available() {
      return !!Context
    },
    get enabled() {
      return enabled && !!ctx && (ctx.state === 'running' || paused || document.hidden)
    },
    toggle() {
      enabled = !this.enabled
      try {
        localStorage.setItem(preference, enabled ? 'no' : 'yes')
      } catch {}
      connect()
      if (ctx) master.gain.setTargetAtTime(enabled ? 0.44 : 0, ctx.currentTime, 0.02)
      changed()
      schedule()
    },
    ear(x, z, muffled, fade) {
      if (!ctx) return
      const r = Math.hypot(x, z + 1.4),
        t = ctx.currentTime
      filter.frequency.setTargetAtTime(
        muffled ? 210 : Math.max(680, 12400 * Math.exp(-0.22 * Math.max(0, r - 2.8))),
        t,
        0.09,
      )
      mix.gain.setTargetAtTime(
        fade * (muffled ? 0.42 : 1 / (1 + Math.max(0, r - 3) * 0.154)),
        t,
        0.074,
      )
      pan.pan.setTargetAtTime(
        muffled ? -0.16 : Math.max(-0.68, Math.min(0.68, -x * 0.068)),
        t,
        0.086,
      )
    },
    effect(name) {
      if (!ctx || !enabled) return
      const t = ctx.currentTime + 0.02
      if (name === 'ending') {
        note(t, 110, 2.3, 0.29, 'sine', 55, master)
        for (const [i, hz] of [220, 329.63, 493.88].entries()) {
          note(t + i * 0.29, hz, 2.1, 0.16, 'triangle', 0, master)
          note(t + i * 0.29, hz * 2, 1.25, 0.063, 'sine', 0, master)
        }
      } else if (name === 'counter') {
        note(t, 0, 0.04, 0.1, 'sine', 0, master)
        note(t + 0.035, 880, 0.12, 0.095, 'sine', 1040, master)
      } else if (name === 'paper') {
        note(t, 0, 0.16, 0.04, 'sine', 0, master)
        note(t + 0.14, 0, 0.073, 0.08, 'sine', 0, master)
      } else if (name === 'radio') {
        note(t, 0, 0.22, 0.12, 'sine', 0, master)
        note(t + 0.04, 760, 0.18, 0.13, 'sine', 730, master)
        note(t + 0.22, 540, 0.24, 0.08, 'sine', 525, master)
      } else if (name === 'stamp') {
        note(t, 0, 0.09, 0.19, 'sine', 0, master)
        note(t, 240, 0.25, 0.36, 'sine', 49, master)
      } else if (name === 'hoist') {
        note(t, 0, 0.09, 0.13, 'sine', 0, master)
        for (let i = 0; i < 9; i++) {
          note(t + i * 0.208, 93 + i * 2, 0.39, 0.097, 'triangle', 117 + i * 2, master)
          note(t + i * 0.208, 0, 0.052, 0.051, 'sine', 0, master)
        }
        note(t + 1.95, 185, 0.24, 0.31, 'triangle', 51, master)
      } else if (name === 'cuffs') {
        for (const dt of [0, 0.055, 0.12, 0.34, 0.39]) {
          note(t + dt, 0, 0.032, 0.105, 'sine', 0, master)
          note(t + dt, 1870, 0.077, 0.045, 'triangle', 1360, master)
          note(t + dt, 3260, 0.15, 0.024, 'sine', 3200, master)
        }
      } else if (name === 'door') {
        note(t, 0, 0.21, 0.26, 'sine', 0, master)
        for (const f of [84, 115, 320, 718])
          note(t + 0.036, f, 0.72, 0.16, 'triangle', f * 0.84, master)
      } else if (name === 'glass') {
        for (const dt of [0, 0.073, 0.154])
          note(t + dt, 1320 + dt * 300, 0.086, 0.052, 'sine', 0, master)
      }
    },
    pause(value) {
      paused = value
      playback()
    },
  }
}
