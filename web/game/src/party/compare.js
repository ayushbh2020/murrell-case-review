import { icon } from '../icons.js'
import { gordonCases } from './gordon.js'

const topics = {
  work: {
    label: 'Work dates',
    intro:
      'Both claims cover work through September 3, 2022. Jeff gives two different start dates. The public pages don’t list the charges one by one.',
    files: [
      [
        'June 11 – Sept 3',
        '$7,445.44 for an invoice plus interest. Jeff files on December 6, 2022.',
        'Hearing notice and claim description',
      ],
      [
        'June 4 – Sept 3',
        '$6,160 for services and interest. Jeff files on January 30, 2023, the day of his first win.',
        'Hearing notice and claim description',
      ],
    ],
  },
  papers: {
    label: 'Delivery',
    intro:
      'Gordon says he never got either set of trial papers. The court didn’t settle that question. These forms show what the two men who signed them reported.',
    files: [
      [
        '11 a.m. · Dec 14',
        'Steven Oller says he handed them to Gordon in Yucca Valley. He signed the form. The court got it 12 days before the hearing.',
        'signed by Oller',
        2,
      ],
      [
        'No time · Feb 26',
        'Dmitri Kornakov lists Joshua Tree but leaves both delivery boxes blank. The court got this form on the hearing date.',
        'signed by Kornakov',
        2,
      ],
    ],
  },
  hearing: {
    label: 'Hearings',
    intro:
      'The court set January 13 for Jeff to ask how Gordon could pay. Gordon brought a cashier’s check. Jeff didn’t show up.',
    files: [
      [
        'January 13, 2025',
        'Listen at 1m 48s. The commissioner says “dismissed as well,” then corrects himself. Gordon thought both cases were over.',
        'Hearing recording.mov',
      ],
      [
        'January 13, 2025',
        'The court cancels both appointments to question Gordon about payment. Jeff can still collect on both awards.',
        '2025-01-13 - SCMB2300021 - Minute order',
      ],
    ],
  },
  visit: {
    label: 'Deputy',
    caseIndex: 0, // Both records are in the restaurant case.
    intro:
      'On March 16 a deputy delivered an order to come back to court. The restaurant says deputies returned for cash on March 26. The sheriff’s office reported collecting $0.',
    files: [
      [
        'March 16 · 4:06 pm',
        'The deputy says Gordon identified himself, knew about the case and received the order in person.',
        'Sheriff proof of service of hearing order.pdf',
        1,
        'Deputy’s report',
      ],
      [
        'April 27 · 8 am',
        'Gordon has to appear in Joshua Tree to answer questions about how the restaurant can pay Jeff.',
        'Order for examination of judgment debtor.pdf',
        1,
        'Court order',
      ],
    ],
  },
  result: {
    label: 'Payment',
    intro:
      'The June 8 deal covered both cases. Gordon confirmed on June 15 that the restaurant paid in full.',
    files: [
      [
        'Paid',
        'Gordon shows a $5,650 check. The signed agreement adds $2,197.05 for interest and costs. The final check amount isn’t listed.',
        'Signed stipulated judgment',
      ],
      [
        'Canceled',
        'Jeff gives up the $6,160 award against Gordon. The court cancels it on June 8. There’s no record Jeff collected that $6,160.',
        '2026-06-08 - SCMB2300021 - Minute order',
      ],
    ],
  },
}
export function topicFor(phase) {
  if (phase === 'sheriffVisit' || phase === 'staffCall') return 'visit'
  if (phase === 'overlap') return 'work'
  if (['restaurant', 'handoff', 'vacant', 'delivery', 'secondAward'].includes(phase)) return 'papers'
  return ['newOrders', 'returnDate', 'courthouseCheck'].includes(phase) ? 'hearing' : 'result'
}
export function comparison(data, topic) {
  const file = (i, part, page) => {
    const path = data.rows.find((r) => r.id === gordonCases[i])?.files.find((f) => f.includes(part))
    return path
      ? data.base + path.split('/').map(encodeURIComponent).join('/') + (page ? '#page=' + page : '')
      : null
  }
  function link(path, text) {
    return path
      ? '<a href="' +
          path +
          '" target="_blank" rel="noopener noreferrer">' +
          text +
          ' ' +
          icon('external', 14) +
          '</a>'
      : ''
  }
  const info = topics[topic]
  const tabs = Object.entries(topics)
    .map(
      ([key, option]) =>
        '<button data-cue="topic-' +
        key +
        '" aria-pressed="' +
        (topic === key) +
        '">' +
        option.label +
        '</button>',
    )
    .join('')
  const cards = info.files
    .map(
      ([title, description, part, page, heading], i) =>
        '<article><small>' +
        (heading ?? (i ? 'Everton Gordon' : 'Kitchen in the Desert')) +
        '</small><h3>' +
        title +
        '</h3><p>' +
        description +
        '</p>' +
        link(
          file(info.caseIndex ?? i, part, page),
          part.endsWith('.mov') ? 'Recording' : 'Open document',
        ) +
        '</article>',
    )
    .join('')
  return (
    '<div class="breakTop"><h2>Compare the cases</h2><button aria-label="Return to scene" data-cue="resume">' +
    icon('close') +
    '</button></div><div class="topics">' +
    tabs +
    '</div>' +
    '<div aria-live="polite"><p>' +
    info.intro +
    '</p><div class="filePair">' +
    cards +
    '</div></div><div class="movieActions">' +
    link(file(0, 'Gordon case timeline.md'), 'Full timeline') +
    '<button class="leadAction" data-cue="resume">Return to scene</button></div>'
  )
}
