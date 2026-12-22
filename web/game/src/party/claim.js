// Page 2 of SCMB2400160. Amounts are in cents and belong to the claim, not the award.
const charges = [
  [
    'Overdue invoice',
    213313,
    'The unpaid bill',
    'Jeff says Friends of Tzedek still owes EcoBoom $2,133.13 on its original bill.',
  ],
  [
    'PayPal dispute',
    236900,
    'What’s a PayPal dispute?',
    'Jeff says someone challenged a $2,369 PayPal payment over work EcoBoom never promised. He included that amount in his lawsuit against Friends of Tzedek.',
    'You tell PayPal, “I paid for music and lights. The DJ brought no lights. I want a refund.” The DJ says, “We only agreed on music.”',
  ],
  [
    'Equipment repair',
    270000,
    'The repair bill',
    'Jeff adds $2,700 to repair EcoBoom’s equipment. He says it also needed extra cleaning.',
  ],
]
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const dollars = (cents) => money.format(cents / 100)
export function claimedCents(items) {
  return charges.reduce((sum, [, cents], i) => sum + (items.has(i) ? cents : 0), 0)
}

export function claimDesk(bar, sound, reduce) {
  const desk = document.createElement('section')
  desk.id = 'claimDesk'
  desk.hidden = true
  desk.setAttribute('aria-label', 'EcoBoom claim')
  bar.querySelector('#cue').before(desk)
  const selected = new Set()
  let drag
  function update(index) {
    sound.connect()
    sound.effect('counter')
    const total = desk.querySelector('output')
    total.textContent = dollars(claimedCents(selected))
    if (!reduce) total.animate([{ opacity: 0.3 }, { opacity: 1 }], { duration: 230 })
    desk.querySelector('small').textContent = selected.size + ' / 3'
    for (const [i, b] of desk.querySelectorAll('button').entries()) {
      b.setAttribute('aria-pressed', selected.has(i))
      b.classList.toggle('currentSlip', i === index)
    }
    const complete = selected.size === charges.length
    const [, , title, explanation, example] = charges[index] ?? []
    bar.querySelector('#cue h1').textContent = title ?? 'Three parts of the claim'
    const caption = bar.querySelector('#cue p')
    caption.classList.toggle('paymentStory', Boolean(example))
    if (example) {
      caption.innerHTML = `
        <span><strong>Made-up example</strong>${example}</span>
        <span><strong>Jeff’s case</strong>${explanation}</span>
        <small>We don’t know what the service was or if PayPal issued a refund.</small>`
    } else {
      caption.textContent =
        explanation ??
        'Jeff adds a disputed $2,369 PayPal payment and $2,700 in repairs to the $2,133.13 bill. Tap any slip to hear his side.'
    }
    if (complete) {
      const next = bar.querySelector('[data-cue=advance]')
      next.firstChild.textContent = next.title = 'Go to court'
      next.setAttribute('aria-label', next.title)
    }
  }
  function add(i) {
    selected.add(i)
    update(i)
  }
  function cancel() {
    if (!drag) return
    drag.b.style.translate = ''
    drag.b.classList.remove('held')
    desk.classList.remove('over')
    drag = null
  }
  desk.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('button')
    if (!b || drag || e.button !== 0) return
    b.setPointerCapture(e.pointerId)
    drag = { b, id: e.pointerId, x: e.clientX, y: e.clientY }
  })
  desk.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y
    if (!drag.moved && Math.hypot(dx, dy) < 6) return
    drag.moved = true
    drag.b.style.translate = dx + 'px ' + dy + 'px'
    drag.b.classList.add('held')
    const rect = desk.querySelector('.counter').getBoundingClientRect()
    drag.over =
      e.clientX >= rect.left &&
      e.clientX <= rect.right &&
      e.clientY >= rect.top &&
      e.clientY <= rect.bottom
    desk.classList.toggle('over', drag.over)
  })
  desk.addEventListener('pointerup', (e) => {
    if (!drag || e.pointerId !== drag.id) return
    if (!drag.moved || drag.over) add(Number(drag.b.dataset.slip))
    cancel()
  })
  desk.addEventListener('lostpointercapture', cancel)
  desk.addEventListener('click', (e) => {
    const b = e.target.closest('button')
    if (b && e.detail === 0) add(Number(b.dataset.slip))
  })
  return {
    cancel,
    enter(phase) {
      cancel()
      selected.clear()
      desk.hidden = phase !== 'tally' && phase !== 'ecoruling'
      if (desk.hidden) {
        desk.replaceChildren()
        return
      }
      if (phase === 'ecoruling') {
        desk.innerHTML =
          '<div class="verdict"><span>EcoBoom &amp; Jeff Murrell</span><s>$7,202.13 asked</s><strong>$0 awarded</strong></div>'
        return
      }
      desk.innerHTML =
        '<div class="counter"><div>Claim total<small>0 / 3</small></div><output aria-live="polite">$0.00</output></div><div class="slips">' +
        charges
          .map(
            ([label, cents], i) =>
              '<button type="button" aria-pressed="false" data-slip="' +
              i +
              '"><kbd>' +
              (i + 1) +
              '</kbd><span>' +
              label +
              '</span><b>' +
              dollars(cents) +
              '</b></button>',
          )
          .join('') +
        '</div>'
    },
    add,
    finish() {
      if (selected.size === charges.length) return true
      charges.forEach((_, i) => selected.add(i))
      update()
      return false
    },
  }
}
