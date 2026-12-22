// Original score. Each chord has a bass note and four keyboard notes, in MIDI numbers.
const am = [33, 52, 59, 60, 67],
  f = [29, 53, 57, 60, 64],
  dm = [38, 53, 57, 60, 64]
const em = [40, 55, 59, 62, 67],
  g = [31, 55, 59, 62, 69],
  c = [36, 52, 55, 59, 62]
const e7 = [40, 52, 56, 62, 64],
  bm = [35, 53, 57, 62, 65]

// Each refrain leaves room for a reply in the following bars. Pairs are sixteenth, pitch.
const tracks = {
  paper: {
    bpm: 76,
    changes: [am, f, c, g, dm, am, f, e7],
    hook: [
      [2, 76],
      [5, 71],
      [8, 72],
      [14, 67],
      [19, 69],
      [27, 64],
    ],
    reply: [
      [0, 69],
      [6, 72],
      [10, 76],
      [15, 74],
      [20, 72],
      [26, 71],
    ],
  },
  town: {
    bpm: 98,
    changes: [am, dm, g, c, f, dm, bm, e7],
    hook: [
      [0, 76],
      [3, 71],
      [6, 72],
      [10, 67],
      [15, 69],
      [22, 72],
      [26, 69],
      [29, 64],
    ],
    reply: [
      [2, 74],
      [5, 71],
      [8, 67],
      [14, 64],
      [19, 67],
      [22, 71],
      [27, 72],
    ],
  },
  coast: {
    bpm: 108,
    changes: [c, g, am, f, c, em, dm, g],
    hook: [
      [0, 79],
      [6, 76],
      [9, 74],
      [12, 72],
      [18, 71],
      [22, 74],
      [26, 69],
    ],
    reply: [
      [2, 72],
      [5, 76],
      [10, 81],
      [13, 79],
      [18, 76],
      [25, 72],
    ],
  },
  pursuit: {
    bpm: 86,
    changes: [am, am, f, em, dm, bm, f, e7],
    hook: [
      [0, 64],
      [3, 71],
      [10, 72],
      [20, 71],
      [27, 64],
    ],
    reply: [
      [2, 69],
      [8, 64],
      [14, 60],
      [21, 62],
    ],
  },
  home: {
    bpm: 80,
    changes: [c, g, am, em, f, dm, g, c],
    hook: [
      [2, 76],
      [5, 71],
      [8, 72],
      [14, 67],
      [20, 74],
      [26, 71],
    ],
    reply: [
      [0, 72],
      [6, 76],
      [10, 79],
      [18, 76],
      [24, 67],
    ],
  },
}

export function themeFor(scene) {
  switch (scene) {
    case 'story':
    case 'town':
    case 'drive':
    case 'selby':
    case 'garage':
    case 'lift':
    case 'award':
    case 'returning':
    case 'focus':
    case 'ecoboom':
    case 'tally':
      return 'town'
    case 'venice':
    case 'afterShow':
    case 'keys':
    case 'east':
    case 'intro':
      return 'coast'
    // The stage, mixer and kitchen have their own live, positional audio.
    case 'sunlight':
    case 'concert':
    case 'mix':
    case 'set':
    case 'edge':
    case 'back':
    case 'kitchen':
    case 'arrival':
    case 'refusal':
    case 'volume':
    case 'trespass':
    case 'cuffs':
    case 'arrest':
      return null
    case 'closure':
    case 'floridaClosed':
    case 'settled':
    case 'agreement':
      return 'home'
    case 'opening':
    case 'april':
    case 'sandiego':
    case 'ruling':
    case 'rent':
    case 'testimony':
    case 'ecoruling':
      return 'paper'
    default:
      return 'pursuit'
  }
}

const pitch = (key) => 440 * 2 ** ((key - 69) / 12)
const hit = (k, pattern) => pattern.includes(k)

export function score(ctx, output, noise) {
  function wave(partials) {
    return ctx.createPeriodicWave(new Float32Array(partials.length), new Float32Array(partials))
  }
  const keys = wave([0, 1, 0.24, 0.092, 0.025, 0.03])
  const bell = wave([0, 1, 0.08, 0.155, 0.05, 0, 0.021])
  const bass = wave([0, 1, 0.46, 0.15, 0.06, 0.025])
  const velvet = wave([0, 1, 0.27, 0.13, 0.08, 0.03, 0.02])
  // A short stereo room for the lead. Keep drums and bass dry so the pulse stays clear.
  const impulse = ctx.createBuffer(2, Math.floor(ctx.sampleRate * 1.55), ctx.sampleRate)
  for (let channel = 0; channel < 2; channel++) {
    const samples = impulse.getChannelData(channel)
    for (let i = Math.floor(ctx.sampleRate * 0.022); i < samples.length; i++)
      samples[i] = (2 * Math.random() - 1) * (1 - i / samples.length) ** 3.3
  }
  let name = null,
    bus,
    time,
    tick,
    echo,
    room
  function play(next) {
    if (name === next) return
    const now = ctx.currentTime
    if (bus) {
      const tail = bus
      tail.gain.setTargetAtTime(0, now, next ? 0.135 : 0.035)
      setTimeout(() => tail.disconnect(), 1100)
    }
    name = next
    bus = null
    if (!name) return
    tick = 0
    time = now + 0.04
    bus = ctx.createGain()
    bus.gain.setValueAtTime(0, now)
    bus.gain.linearRampToValueAtTime(0.84, now + 0.22)
    bus.connect(output)
    room = ctx.createConvolver()
    room.buffer = impulse
    const space = ctx.createGain()
    space.gain.value = name === 'town' || name === 'coast' ? 0.32 : 0.65
    room.connect(space).connect(bus)
    echo = ctx.createDelay()
    echo.delayTime.value = 45 / tracks[name].bpm
    const wet = ctx.createGain(),
      right = ctx.createStereoPanner()
    wet.gain.value = 0.23
    right.pan.value = 0.38
    echo.connect(wet).connect(right).connect(bus)
  }
  function voice(at, wave, key, strength, duration, attack, pan = 0, send = false, cents = 0) {
    const osc = ctx.createOscillator(),
      gain = ctx.createGain()
    osc.setPeriodicWave(wave)
    osc.frequency.value = pitch(key)
    osc.detune.value = cents
    gain.gain.setValueAtTime(0, at)
    gain.gain.linearRampToValueAtTime(strength, at + attack)
    gain.gain.exponentialRampToValueAtTime(0.0001, at + duration)
    osc.connect(gain)
    if (pan) {
      const stereo = ctx.createStereoPanner()
      stereo.pan.value = pan
      gain.connect(stereo).connect(bus)
    } else gain.connect(bus)
    if (send) {
      gain.connect(echo)
      gain.connect(room)
    }
    osc.start(at)
    osc.stop(at + duration + 0.01)
  }
  function kit(at, kind, level) {
    const kick = kind === 'kick',
      hat = kind === 'hat'
    const source = kick ? ctx.createOscillator() : ctx.createBufferSource()
    const gain = ctx.createGain()
    if (kick) {
      source.frequency.setValueAtTime(146, at)
      source.frequency.exponentialRampToValueAtTime(48, at + 0.065)
      source.connect(gain)
    } else {
      source.buffer = noise
      const eq = ctx.createBiquadFilter()
      eq.type = hat ? 'highpass' : 'bandpass'
      eq.frequency.value = hat ? 6800 : 1700
      source.connect(eq).connect(gain)
    }
    const length = kick ? 0.32 : hat ? 0.088 : 0.18
    gain.gain.setValueAtTime(0, at)
    gain.gain.linearRampToValueAtTime(level, at + 0.003)
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length)
    gain.connect(bus)
    source.start(at)
    source.stop(at + length + 0.01)
  }
  function arrange(at, k, bar, track) {
    const [root, ...chord] = track.changes[bar % 8]
    const street = name === 'town',
      beach = name === 'coast',
      tense = name === 'pursuit'
    const groove = street || beach
    const breakBar = bar % 8 === 7 && k >= 10
    if (!k) {
      // Slightly detuned sustained voices behind the electric piano.
      for (const [i, key] of chord.entries()) {
        const side = i % 2 ? 0.5 : -0.5
        voice(at + 0.02 * i, velvet, key, 0.046, 5, 0.45, side, false, side * 11)
        if (!groove || bar % 8 < 4) voice(at + i * 0.027, keys, key, 0.089, 3.6, 0.008, -side * 0.5)
      }
    }
    if (groove && hit(k, beach ? [2, 6, 10, 14] : [3, 10, 14]) && !breakBar) {
      chord.forEach((key, i) =>
        voice(at + i * 0.008, keys, key, k === 14 ? 0.042 : 0.068, 0.63, 0.008, -0.2),
      )
    }
    if (tense && hit(k, [0, 3, 6, 10, 12])) {
      voice(at, keys, chord[k % 3], k === 0 ? 0.13 : 0.086, 0.62, 0.006, -0.22, true)
    }
    if (groove ? hit(k, [0, 6, 10, 13]) : tense ? hit(k, [0, 6, 8, 14]) : hit(k, [0, 10])) {
      const lift = k === 6 || k === 13 || k === 14
      voice(at, bass, root + (lift ? 12 : 0), lift ? 0.14 : 0.27, groove ? 1.07 : 2.4, 0.016)
    }
    const beat = (bar % 2) * 16 + k
    const phrase = bar % 4 < 2 ? track.hook : track.reply
    const event = phrase.find(([step]) => step === beat)
    if (event && (bar % 8 < 4 || (bar >= 8 && bar < 12))) {
      const key = event[1] + (bar >= 8 && beat > 17 ? -12 : 0)
      const lead = beach ? keys : bell
      const accent = beat === phrase[0][0] ? 1.1 : beat % 2 ? 0.83 : 0.98
      voice(
        at,
        lead,
        key,
        (tense ? 0.092 : 0.145) * accent,
        groove ? 1.32 : 2.6,
        0.012,
        -0.12,
        true,
      )
      if (beach) voice(at, velvet, key - 12, 0.061, 0.82, 0.053, 0.29, false, -5)
      voice(at, keys, key + 12, 0.033, 0.32, 0.005, 0.18, false, 5)
    } else if (bar % 8 >= 4 && hit(k, [2, 7, 10, 15])) {
      const i = (bar + [2, 7, 10, 15].indexOf(k)) % 4
      voice(at, bell, chord[i] + (bar < 8 ? 12 : 0), 0.076, 1.9, 0.02, -0.2, true)
    }
    if (breakBar || (!groove && !tense && bar < 4)) return
    if (hit(k, beach ? [0, 4, 8, 12] : street ? [0, 7, 10] : tense ? [0, 6, 10] : [0, 10]))
      kit(at, 'kick', groove ? 0.43 : 0.22)
    if ((groove && (k === 4 || k === 12)) || (!groove && k === 8)) {
      kit(at + 0.013, 'brush', groove ? 0.125 : 0.063)
      voice(at + 0.012, keys, 54, groove ? 0.129 : 0.058, 0.17, 0.004)
    }
    if (k % 4 === 2 || (groove && k % 2 === 0) || (bar % 4 === 3 && k === 13))
      kit(at, 'hat', (k % 4 === 2 ? 0.066 : 0.031) * (groove ? 1 : 0.58))
  }
  function schedule() {
    if (!name || ctx.state !== 'running') return
    const track = tracks[name],
      unit = 15 / track.bpm
    // Skip missed notes after a slow scene load instead of playing them in a burst.
    if (time < ctx.currentTime - 0.05) {
      const skip = Math.ceil((ctx.currentTime - time) / unit)
      time += skip * unit
      tick += skip
    }
    while (time < ctx.currentTime + 0.18) {
      arrange(time + (tick % 2 ? unit * 0.094 : 0), tick % 16, Math.floor(tick / 16) % 16, track)
      time += unit
      tick++
    }
  }
  return { play, schedule }
}
