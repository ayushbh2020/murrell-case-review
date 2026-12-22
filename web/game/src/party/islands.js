// Illustrated locator for the single Florida stop on the town map.
export function islands() {
  return `<svg class="keysChart" viewBox="0 0 600 410" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <pattern id="tides" width="62" height="38" patternUnits="userSpaceOnUse">
      <path d="M8 11 q4 4 8 0t8 0m16 18q4 4 8 0t8 0" fill="none" stroke="#c2fff0" opacity=".17" stroke-width="2"/>
    </pattern>
    <path id="keysIslands" d="M-32 335l48-2 56-22 19 10 40-12 21 6 13 21-31 31-54-2-21 15-50-5-41 11Z
      M174 298l16-27 36-4 14 11-41 38-30-3Z
      M219 244l26-30 1-35 56-25 61-5 24 33-28 48-63 1-37 34Z
      M384 139l19-31 53-25 15 14-14 27-56 26Z
      M480 79l20-31 19-36 43-27 41-10 13 23-13 49-59 17-32 29Z
      M164 110l30-18 18 5-14 22-32 4Z M54 183l20-22 13 6-1 25-20 5Z M458 262l12-10 12 12-16 20Z"/>
    <path id="keysRoad" d="M-32 361L110 340Q166 337 195 299L290 200L419 125L569 0L620 -35"/>
  </defs>
  <rect width="600" height="410" fill="#186377"/>
  <rect width="600" height="410" fill="url(#tides)"/>
  <use href="#keysIslands" stroke="#237e89" stroke-width="63" stroke-linejoin="round"/>
  <use href="#keysIslands" stroke="#40aba7" stroke-width="29" stroke-linejoin="round"/>
  <use href="#keysIslands" stroke="#f8d9a2" stroke-width="10" fill="#72b87b" stroke-linejoin="round"/>
  <use href="#keysRoad" stroke="#344456" stroke-width="13" fill="none"/>
  <use href="#keysRoad" stroke="#ffd486" stroke-width="2" stroke-dasharray="8 6" fill="none"/>
  <g fill="#ccfff8" font-family="Barlow" font-weight="800" letter-spacing="3" font-size="13">
    <text x="89" y="68">FLORIDA BAY</text>
    <text x="345" y="344">ATLANTIC OCEAN</text>
  </g></svg>`
}
