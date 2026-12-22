// One story follows both claims through the June agreement. Keep the request,
// the award and the money actually documented as paid separate.
const business = 'SCMB2200191'
const personal = 'SCMB2300021'
export const gordonCases = [business, personal]
export const gordonTimes = {
  handoff: 10,
  vacant: 9,
  overlap: 9,
  delivery: 10,
  secondAward: 8,
  newOrders: 8,
  returnDate: 9,
  courthouseCheck: 11,
  sheriffVisit: 10,
  staffCall: 9,
  paidCheck: 9,
  agreement: 9,
}
export const gordonScenes = {
  restaurant: [
    'Twentynine Palms · 2022–2026',
    'Kitchen in the Desert',
    'Jeff wins two lawsuits. Everton Gordon misses both hearings. He says he never got either set of papers telling him when to show up.',
    'Walk to the counter',
    'walk',
  ],
  handoff: [
    'Yucca Valley · December 14, 2022',
    'Who signed the form?',
    'Jeff wants $7,445.44 for summer work and interest. Steven Oller signs a form saying he handed Gordon the papers at 11 a.m. Gordon says he never got them.',
    'The first hearing',
    'vacant',
  ],
  vacant: [
    'Joshua Tree · January 30, 2023',
    'An empty chair',
    'Oller’s form reaches the court 12 days before the hearing. Nobody shows up for the restaurant. Jeff wins $5,650 and sues Gordon personally that same day.',
    'Compare the claims',
    'overlap',
  ],
  overlap: [
    'The second lawsuit · January 30, 2023',
    'The same work?',
    'Jeff wants $6,160 from Gordon. Both claims cover nearly the same weeks that summer. The paperwork doesn’t show whether Jeff billed twice for any of the work.',
    'Check the delivery dates',
    'delivery',
  ],
  delivery: [
    'Joshua Tree · February 26, 2023',
    'Two boxes left blank',
    'Dmitri Kornakov lists a date and an address. He leaves the time blank and checks neither box for how he delivered the papers. Gordon says he never got these either.',
    'The second hearing',
    'secondAward',
  ],
  secondAward: [
    'Joshua Tree · March 27, 2023',
    'A second win for Jeff',
    'The court gets Kornakov’s form on the day of the hearing. Gordon’s chair is empty again. Jeff testifies and wins $6,160 against him personally.',
    'The next set of papers',
    'newOrders',
  ],
  newOrders: [
    'Twentynine Palms · November 16, 2024',
    'Two orders to appear',
    'Gordon gets two court orders and pulls the files. Jeff has already won both cases. Now he wants to know how Gordon will pay.',
    'The December hearing',
    'returnDate',
  ],
  returnDate: [
    'Joshua Tree · December 30, 2024',
    'Come back in two weeks',
    'Gordon says the commissioner tells him it’s too late to challenge the rulings. He’s due back January 13 with his financial records.',
    'January 13',
    'courthouseCheck',
  ],
  courthouseCheck: [
    'Joshua Tree · January 13, 2025',
    'Gordon thinks it’s over',
    'Gordon brings a cashier’s check. Jeff doesn’t show. The commissioner says “dismissed,” then corrects himself. Only the hearings are canceled.',
    '14 months later',
    'sheriffVisit',
  ],
  sheriffVisit: [
    'Twentynine Palms · March 16, 2026 · 4:06 pm',
    '14 months later…',
    'A sheriff’s deputy hands Gordon a court order in front of diners at Kitchen in the Desert. On April 27, he has to explain how the restaurant can pay Jeff.',
    'Ten days later',
    'staffCall',
  ],
  staffCall: [
    'Twentynine Palms · March 26, 2026',
    'A call from the restaurant',
    'Ten days later, Gordon’s staff call him. Deputies are back for cash from the register. With a court date coming up, Gordon tells his staff to say no.',
    'The restaurant’s check',
    'paidCheck',
  ],
  paidCheck: [
    'Joshua Tree · May 4, 2026',
    'The restaurant’s $5,650 check',
    'Gordon tells the court the restaurant paid Jeff. He shows a copy of a cashier’s check dated May 1, made out to Jeff Murrell.',
    'See the deal',
    'agreement',
  ],
  agreement: [
    'Joshua Tree · June 8, 2026',
    'One deal covers both cases',
    'The restaurant agrees to another $2,197.05 for interest and costs. Jeff gives up the $6,160 award against Gordon. The court cancels it.',
    'See how it ended',
    'settled',
  ],
  settled: [
    'June 15, 2026',
    'The restaurant paid Jeff',
    'Gordon confirms the restaurant paid in full. The court had already canceled the separate $6,160 award against Gordon.',
    'Back to 2024 · EcoBoom',
    'ecoboom',
  ],
}
export function gordonSources(link) {
  return [
    [
      'Kitchen in the Desert · Full timeline',
      'The two lawsuits run from December 2022 to June 2026. The patio, courtroom and papers are illustrations. The claims describe services but don’t specify Jeff’s job.',
      link(business, 'Gordon case timeline.md'),
    ],
    [
      'Kitchen · The first claim',
      'Jeff asks for $7,445.44 including interest. The hearing notice dates the work from June 11 to September 3, 2022.',
      link(business, 'Hearing notice and claim description'),
    ],
    [
      'Gordon · The second claim',
      'The second notice lists June 4 to September 3. The public pages don’t identify individual charges shared by both claims.',
      link(personal, 'Hearing notice and claim description'),
    ],
    [
      'Kitchen · Steven Oller’s form',
      'Oller reports a handoff in Yucca Valley on December 14 at 11 a.m. The court received his form on January 18, twelve days before the hearing.',
      link(business, 'signed by Oller', 2),
    ],
    [
      'Gordon · Dmitri Kornakov’s form',
      'Kornakov listed February 26 and a Joshua Tree address. Both delivery boxes and the time are blank. Gordon disputes both deliveries. The settlement didn’t resolve that dispute.',
      link(personal, 'signed by Kornakov', 2),
    ],
    [
      'Kitchen · First award',
      'On January 30, 2023 the judge awarded Jeff $5,600 plus $50 in costs. Nobody appeared for the restaurant.',
      link(business, 'Original judgment notice'),
    ],
    [
      'Gordon · Second award',
      'The court awarded Jeff $6,160 on March 27. The clerk mailed the decision that day. When Gordon learned of it is unclear.',
      link(personal, 'Original judgment notice'),
    ],
    [
      'Gordon · Two orders to appear',
      'A different server says he handed Gordon two orders on November 16, 2024. They set a December 30 hearing about payment. They don’t settle whether Gordon got the original trial papers.',
      link(personal, 'Proof of personal service of collection order'),
    ],
    [
      'Kitchen · Hearing recording',
      'Jeff was absent on January 13, 2025. At 1m 48s the commissioner says “dismissed as well” and then clarifies that he’s canceling the hearing. Jeff could still collect both awards.',
      link(business, 'Hearing recording.mov'),
    ],
    [
      'Kitchen · The deputy’s visit',
      'The deputy reports handing Gordon a hearing order on March 16, 2026 at 4:06 p.m. The customers and the March 26 call come from the restaurant’s account.',
      link(business, 'Sheriff proof of service of hearing order.pdf'),
    ],
    [
      'Kitchen · The April 27 hearing',
      'The court ordered Gordon to come to Joshua Tree at 8 a.m. on April 27 to answer questions about paying the restaurant’s judgment.',
      link(business, 'Order for examination of judgment debtor.pdf'),
    ],
    [
      'Kitchen · Cashier’s check',
      'Gordon attached the customer copy of the May 1, 2026 check to his statement. The court signed an order on May 4.',
      link(business, 'cashier check.pdf', 2),
    ],
    [
      'Kitchen · Sheriff’s accounting',
      'The sheriff’s office reported collecting $0 and closing its collection effort on May 4. The restaurant’s cashier’s check was payable to Jeff directly.',
      link(business, 'Sheriff return of writ'),
    ],
    [
      'Both cases · Signed agreement',
      'Jeff and Gordon signed on June 8. The agreement lists $2,197.05. A later typed notice says $2,197.00. The final declaration doesn’t give the exact amount of the last check.',
      link(business, 'Signed stipulated judgment'),
    ],
    [
      'Gordon · Personal award canceled',
      'The judge canceled the separate $6,160 judgment and closed the case on June 8, 2026.',
      link(personal, '2026-06-08 - SCMB2300021 - Minute order'),
    ],
    [
      'Both cases · Payment confirmed',
      'On June 15 Gordon reported payment in full. The order covers both case numbers. There is no record of a separate payment on the canceled award.',
      link(business, 'Declaration and satisfaction order'),
    ],
  ]
}
