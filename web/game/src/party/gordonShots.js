import * as T from 'three'
import { node, box, cyl, sign, batch } from '../craft.js'
import { person } from '../street.js'
import { courthouse } from './streetscenes.js'
import { light, wash, strip, framingDistance } from './props.js'

export function gordonActor(scene, x, z) {
  const actor = person(scene, x, z, false, { shirt: 0x436289, skin: 0xab633e })
  actor.root.scale.setScalar(1.08)
  return actor
}

export function gordonCourt() {
  const { scene, judge } = courthouse('JOSHUA TREE')
  const jeff = person(scene, -1.89, 1.79, true)
  const gordon = gordonActor(scene, 1.73, 1.8)
  jeff.root.rotation.y = 2.73
  gordon.root.rotation.y = -2.73
  // The two hearings with empty chairs are years apart.
  const labels = ['JEFF', 'RESTAURANT', 'GORDON'].map((title, i) => {
    const place = node(scene, i ? 1.59 : -1.59, 1.521, 0.99)
    box(place, 0x472536, 0, 0, 0, 1.41, 0.34, 0.1)
    sign(place, title, 0, 0, 0.055, 1.36, 0.29, '#2c2433', '#ffda84')
    return place
  })
  const check = node(scene)
  box(check, 0xffefd6, 0, 0, 0, 0.9, 0.41, 0.019)
  box(check, 0x369c8a, 0, 0.13, 0.014, 0.9, 0.061, 0.01)
  const deal = node(scene)
  for (const s of [-1, 1]) {
    const page = node(deal, s * 0.42, 1.389, 0.57, 0.08 * s)
    box(page, 0xffe2a6, 0, 0, 0, 0.68, 0.014, 0.86)
    for (let i = 0; i < 5; i++) box(page, 0x92654c, 0, 0.01, 0.094 * i - 0.29, 0.49, 0.012, 0.023)
    box(page, 0x166074, 0, 0.015, 0.28, 0.21, 0.009, 0.035).rotation.y = 0.16
  }
  return {
    scene,
    frame(t, reduce, cam, aspect, beat, { phase, room }) {
      const time = reduce ? 3 : t
      const hearing = phase === 'courthouseCheck',
        signed = phase === 'agreement'
      // The December minutes don't place the two men side by side in the room.
      const scheduling = phase === 'returnDate'
      jeff.root.visible = !hearing && !scheduling
      gordon.root.visible = hearing || signed
      labels[0].visible = !scheduling
      labels[1].visible = phase === 'vacant'
      labels[2].visible = !scheduling && !labels[1].visible
      deal.visible = signed
      check.visible = hearing
      for (const actor of [jeff, gordon, judge]) actor.walk(0, 0, time)
      if (scheduling) {
        const pull = reduce ? 0 : 0.52 * (1 - T.MathUtils.smoothstep(time, 0, 6))
        const d = Math.min(4.6, framingDistance(cam, 2.9 * Math.min(aspect, 1), 2.15, room))
        cam.position.set(-0.57 - pull, 2.14, -5.38 + d + pull)
        cam.lookAt(0, 2.06, -5.38)
        return
      }
      const rise = T.MathUtils.smoothstep(time, 0.6, 1.6)
      const speaker = hearing ? gordon : jeff
      const arm = speaker.limbs[hearing ? 1 : 0].arm
      if (!signed) arm.rotation.x = -0.12 - (hearing ? 1.85 : 1.27) * rise + 0.061 * Math.sin(4 * time)
      if (hearing) {
        const hand = arm.localToWorld(new T.Vector3(0, -0.61, 0))
        check.position.copy(hand)
        check.position.y += 0.17
        check.rotation.y = -0.16
      }
      const pan = (reduce ? 0 : 1 - T.MathUtils.smoothstep(t, 0, 7)) * (hearing ? -1 : 1)
      const d = framingDistance(cam, 6.12, 4.16, room)
      cam.position.set((hearing ? -1.66 : 1.66) + pan, 3.41 + d * 0.113, d + 1.85 + Math.abs(pan))
      cam.lookAt(0, 1.85, -0.8)
    },
  }
}

const teal = '#147366',
  red = '#b44835',
  ink = '#292638'
const label = (parent, txt, x, y, w, h, bg = '#ffefce', color = ink) => {
  const face = sign(parent, txt, x, y, 0.013, w, h, bg, color)
  return face
}
function page(parent, x, y, tilt, name, accent, lines) {
  const sheet = node(parent, x, y, 0)
  sheet.rotation.z = tilt
  box(sheet, 0x4a2a30, 0.04, -0.06, -0.09, 2.32, 2.75, 0.08)
  box(sheet, 0xd9904b, 0, 0.02, -0.04, 2.34, 2.77, 0.04)
  strip(sheet, 0xffefce, 0, 0, -0.01, 2.23, 2.61, 0.029)
  label(sheet, name, 0, 0.995, 2.23, 0.44, accent, '#fff2d5')
  for (const [i, line] of lines.entries()) {
    const y = 0.4 - i * 0.7
    label(sheet, line[0], 0, y + 0.14, 1.84, 0.21, '#ffefce', '#846245')
    label(sheet, line[1], 0, y - 0.151, 2.02, 0.356, '#ffefce', ink)
    box(sheet, 0x996d47, 0, y - 0.406, 0.015, 1.92, 0.012, 0.006)
  }
  return sheet
}
function stamp(parent, text, color) {
  const g = node(parent, 0, -0.954, 0.046)
  g.rotation.z = 0.12
  label(g, text, 0, 0, 1.76, 0.37, '#ffefce', color)
  for (const s of [-1, 1]) {
    const x = box(g, 0, 0, 0.21 * s, 0.019, 1.86, 0.026, 0.012)
    const y = box(g, 0, 0.92 * s, 0, 0.019, 0.026, 0.442, 0.012)
    x.material = y.material = new T.MeshBasicMaterial({ color })
  }
  return g
}
// Re-draw just the relevant fields. The signer is the person reporting delivery.
function deliveryForm(scene, first) {
  const group = node(scene)
  const paper = node(group)
  const accent = first ? teal : red
  const border = (x, y, w, h, color = 0x915d42, z = 0.021) => strip(paper, color, x, y, z, w, h, 0.005)
  box(paper, 0x482937, 0.05, -0.09, -0.073, 4.93, 2.87, 0.08)
  box(paper, 0xdf9b5c, 0, 0.013, -0.026, 4.95, 2.85, 0.044)
  strip(paper, 0xffefce, 0, 0, 0, 4.82, 2.72, 0.01)
  label(
    paper,
    first ? 'RESTAURANT   /   FIRST DELIVERY FORM' : 'GORDON   /   SECOND DELIVERY FORM',
    0,
    1.086,
    4.82,
    0.55,
    accent,
    '#fff2d5',
  )
  label(paper, first ? 'DEC 14, 2022' : 'FEB 26, 2023', -1.33, 0.521, 1.75, 0.331)
  label(paper, first ? 'YUCCA VALLEY' : 'JOSHUA TREE', 0.47, 0.521, 1.62, 0.319)
  label(paper, first ? '11 AM' : 'TIME', 1.845, 0.527, 0.78, 0.324, '#ffefce', first ? teal : '#835536')
  border(0, 0.257, 4.32, 0.017)
  for (const [i, x] of [-1.983, 0.044].entries()) {
    for (const s of [-1, 1]) {
      border(x + 0.169 * s, -0.173, 0.024, 0.354)
      border(x, -0.173 + 0.169 * s, 0.354, 0.024)
    }
    label(
      paper,
      i ? 'LEFT WITH SOMEONE ELSE' : 'IN PERSON',
      x + (i ? 1.261 : 0.989),
      -0.173,
      i ? 1.862 : 1.24,
      0.294,
    )
  }
  const mark = node(paper, -1.983, -0.173, 0.042)
  if (first) {
    strip(mark, 0x13735c, -0.043, -0.02, 0, 0.173, 0.077, 0.009).rotation.z = -0.76
    strip(mark, 0x13735c, 0.124, 0.073, 0, 0.397, 0.073, 0.011).rotation.z = 0.973
  } else {
    for (const x of [-1.983, 0.044]) {
      const ring = new T.Mesh(
        new T.RingGeometry(0.273, 0.302, 50),
        new T.MeshBasicMaterial({ color: 0xd4492d }),
      )
      ring.position.x = x + 1.983
      ring.scale.y = 0.927
      mark.add(ring)
    }
    border(1.846, 0.34, 0.757, 0.026, 0xd4492d)
  }
  border(0, -0.548, 4.32, 0.017)
  label(paper, 'SIGNED BY', -1.718, -0.939, 0.87, 0.221, '#ffefce', '#835536')
  label(
    paper,
    first ? 'STEVEN OLLER' : 'DMITRI KORNAKOV',
    0.528,
    -0.914,
    3.032,
    0.424,
    '#ffefce',
    accent,
  )
  return { group, parts: [paper], marks: [], mark }
}
function restaurantCall(scene) {
  const group = node(scene)
  const phone = node(group)
  phone.rotation.z = -0.09
  box(phone, 0x12212b, 0, 0, 0, 1.55, 3.02, 0.16)
  strip(phone, 0x183344, 0, 0, 0.09, 1.46, 2.89, 0.03)
  strip(phone, 0x071322, 0, 1.35, 0.11, 0.38, 0.058, 0.01)
  sign(phone, 'INCOMING CALL', 0, 0.98, 0.11, 0.91, 0.15, '#183344', '#7ce5c4')
  sign(phone, 'KITCHEN IN', 0, 0.43, 0.11, 1.23, 0.28)
  sign(phone, 'THE DESERT', 0, 0.14, 0.11, 1.23, 0.28)
  const ring = node(phone, 0, -0.81, 0.12)
  const disc = (parent, r, z, color) => {
    const face = new T.Mesh(new T.CircleGeometry(r, 40), new T.MeshBasicMaterial({ color }))
    face.position.z = z
    parent.add(face)
  }
  disc(ring, 0.34, 0, 0x1e6765)
  const receiver = node(phone, 0, -0.81, 0.15)
  disc(receiver, 0.28, -0.02, 0x15b77e)
  receiver.rotation.z = -0.78
  strip(receiver, 0xffffff, 0, -0.035, 0, 0.34, 0.067, 0.01)
  for (const s of [-1, 1]) strip(receiver, 0xffffff, s * 0.131, 0.02, 0, 0.091, 0.11, 0.012)
  return {
    group,
    parts: [],
    marks: [],
    animate(time, reduce) {
      const pulse = reduce ? 0 : Math.sin(time * 4) ** 4
      ring.scale.setScalar(1 + 0.3 * pulse)
      phone.position.x = 0.021 * pulse * Math.sin(time * 51)
    },
  }
}
function documents(scene) {
  const stack = {}
  const pages = {
    overlap: [
      [
        ['AMOUNT ASKED', '$7,445.44'],
        ['WORK IN 2022', 'JUN 11 – SEP 3'],
      ],
      [
        ['AMOUNT ASKED', '$6,160'],
        ['WORK IN 2022', 'JUN 4 – SEP 3'],
      ],
    ],

    newOrders: [
      [
        ['AWARDED TO JEFF', '$5,650'],
        ['COURT DATE', 'DEC 30, 2024'],
      ],
      [
        ['AWARDED TO JEFF', '$6,160'],
        ['COURT DATE', 'DEC 30, 2024'],
      ],
    ],
    settled: [
      [
        ['CHECK', '$5,650'],
        ['AGREED INTEREST & COSTS', '$2,197.05'],
      ],
      [
        ['PERSONAL AWARD', '$6,160'],
        ['CANCELED ON', 'JUN 8, 2026'],
      ],
    ],
  }
  for (const [key, items] of Object.entries(pages)) {
    const pair = node(scene)
    const left = page(pair, -1.275, 0, 0.049, 'RESTAURANT', teal, items[0])
    const right = page(pair, 1.275, 0, -0.039, 'GORDON', red, items[1])
    if (key === 'overlap') {
      for (const [i, p] of [left, right].entries()) {
        box(p, 0xe2b574, 0, -0.942, 0.021, 1.92, 0.124, 0.01)
        box(p, 0x298073, i ? 0 : 0.078, -0.942, 0.032, i ? 1.92 : 1.764, 0.124, 0.008)
      }
    }
    if (key === 'newOrders') {
      for (const sheet of [left, right]) label(sheet, 'ORDER TO APPEAR', 0, -0.95, 1.85, 0.25)
    }
    stack[key] = {
      group: pair,
      parts: [left, right],
      marks: key === 'settled' ? [stamp(left, 'PAID', teal), stamp(right, 'CANCELED', red)] : [],
    }
  }
  stack.handoff = deliveryForm(scene, true)
  stack.delivery = deliveryForm(scene, false)
  stack.staffCall = restaurantCall(scene)
  const g = node(scene)
  const slip = node(g, 0, 0, 0.035)
  slip.rotation.z = 0.069
  box(slip, 0x75442f, 0.054, -0.11, -0.075, 4.81, 2.17, 0.09)
  strip(slip, 0xffefce, 0, 0, -0.031, 4.8, 2.16, 0.069)
  label(slip, 'CASHIER’S CHECK', -1.044, 0.77, 2.44, 0.41, teal, '#ffffdb')
  label(slip, 'MAY 1, 2026', 1.5, 0.764, 1.45, 0.231)
  label(slip, 'PAY TO', -1.882, 0.109, 0.73, 0.24)
  label(slip, 'JEFF MURRELL', -0.388, 0.109, 1.97, 0.398)
  label(slip, '$5,650', 1.48, 0.109, 1.42, 0.453, teal, '#fff8e0')
  box(slip, 0x725051, 0, -0.21, 0.012, 4.34, 0.017, 0.008)
  label(slip, 'KITCHEN IN THE DESERT', -0.676, -0.63, 3.04, 0.303, '#ffefce', '#835536')
  stack.paidCheck = { group: g, parts: [slip], marks: [] }
  return stack
}
// A top-down camera over a wooden desk. These are visual summaries, never scans.
export function gordonDesk() {
  const scene = new T.Scene(),
    table = node(scene)
  scene.background = new T.Color(0x5a3329)
  wash(scene, 0xffffff, 0xffc687, 0xffe6c3, 1, 4, 9, 1.37, 1.02)
  light(scene, 0xffcf85, -2.4, 1.7, 4, 9, 8)
  for (let i = -7; i <= 7; i++) {
    box(table, pickWood(i), 0, i * 0.79, -0.26, 30, 0.779, 0.19)
    for (let j = 0; j < 4; j++)
      box(
        table,
        0x764331,
        Math.sin(i * 23 + j) * 5,
        i * 0.79 - 0.25 + 0.147 * j,
        -0.162,
        2.37 + j,
        0.012,
        0.008,
      )
  }
  const mat = node(table, 0, 0, -0.146)
  box(mat, 0x16494c, 0, 0, 0, 6.5, 4.27, 0.068)
  for (const s of [-1, 1]) {
    box(mat, 0x9a8962, s * 3.17, 0, 0.036, 0.016, 4.1, 0.006)
    box(mat, 0x9a8962, 0, s * 2.05, 0.036, 6.35, 0.016, 0.006)
  }
  const pencil = node(table, -2.916, -0.18, -0.049)
  pencil.rotation.z = -0.107
  cyl(pencil, 0xe8a03a, 0, 0, 0, 0.069, 2)
  cyl(pencil, 0xead0a2, 0, 1.104, 0, 0.069, 0.21, 0.009)
  cyl(pencil, 0xe3ae8e, 0, -1.15, 0, 0.068, 0.16)
  cyl(pencil, 0xb1bac1, 0, -1.032, 0, 0.071, 0.122)
  const mug = node(table, 3.638, 1.178, -0.167)
  for (const [height, r, c] of [
    [0.04, 0.64, 0x402936],
    [0.084, 0.59, 0xffdc9f],
    [0.45, 0.452, 0xf9c176],
    [0.462, 0.391, 0x402322],
  ]) {
    cyl(mug, c, 0, 0, height, r, 0.08, r, 24).rotation.x = Math.PI / 2
  }
  box(mug, 0xe2994b, 0.53, 0, 0.3, 0.33, 0.18, 0.16)
  batch(table)
  const desk = documents(scene)
  return {
    scene,
    frame(t, reduce, cam, aspect, beat, { phase, room }) {
      const time = reduce ? 4 : t
      for (const [name, stack] of Object.entries(desk)) stack.group.visible = phase === name
      const { parts, marks, mark, animate } = desk[phase]
      animate?.(time, reduce)
      if (mark) mark.scale.setScalar(T.MathUtils.smoothstep(time, 0.84, 1.24))
      parts.forEach((card, i) => {
        const tween = 1 - T.MathUtils.smoothstep(time, i * 0.15, 0.58 + i * 0.15)
        card.position.y = -2.35 * tween
        card.position.z = 0.02 + tween * 0.65
      })
      marks.forEach((mark, i) => {
        const k = T.MathUtils.smoothstep(time, 0.77 + i * 0.55, 1.02 + i * 0.55)
        mark.visible = k > 0
        mark.scale.setScalar(1 + 0.27 * (1 - k))
      })
      const d = framingDistance(cam, phase === 'staffCall' ? 2.35 : 5.62, 3.47, room)
      cam.position.set(0, -0.53, d + (reduce ? 0 : 0.52 * Math.exp(-time * 0.88)))
      cam.lookAt(0, 0, 0)
    },
  }
}
function pickWood(i) {
  return [0x804633, 0x915335, 0x875038][Math.abs(i) % 3]
}
