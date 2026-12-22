const paths = {
  map: '<path d="M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zm7-3v17m6-14v17"/>',
  book: '<path d="M4 20V5a2 2 0 0 1 2-2h14v15H6a2 2 0 0 0 0 4h14m-2-4v3M8 7h7m-7 4h4"/>',
  file: '<path d="M3 19V5a1 1 0 0 1 1-1h5l2 3h9q1 0 1 1v2M3 19l3-9h16l-3 10H4z"/>',
  audio: '<path d="M2 9v6h4l6 5V4L6 9zm14-2q5 5 0 10m3-13q8 8 0 16"/>',
  mute: '<path d="M2 9v6h4l6 5V4L6 9zm14 0 6 6m0-6-6 6"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M9 9c0-5 8-4 6 0-1 2-3 2-3 4m0 3v.3"/>',
  close: '<path d="M5 5l14 14M5 19 19 5"/>',
  next: '<path d="M9 5l7 7-7 7"/>',
  prev: '<path d="M15 5l-7 7 7 7"/>',
  tick: '<path d="M3 13l6 6L21 5"/>',
  search: '<circle cx="10" cy="10" r="6.8"/><path d="M16 16l6 6"/>',
  pin: '<path d="M20 10q0 5-8 12Q4 15 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="2.5"/>',
  travel: '<path d="M2 11L22 2l-8 20-3-9z"/>',
  links:
    '<circle cx="12" cy="5" r="3"/><circle cx="5" cy="18" r="3"/><circle cx="19" cy="18" r="3"/><path d="M10 8l-4 7m8-7 4 7M8 18h8"/>',
  doc: '<path d="M5 2h9l5 5v15H5zm9 0v6h5M9 12h6m-6 5h5"/>',
  external: '<path d="M12 4h8v8m0-8L9 15M9 5H4v15h15v-5"/>',
  walk: '<circle cx="14" cy="4" r="2"/><path d="M5 12l2-3 5-2 4 5h4M12 8l-2 6 5 2 2 6M10 14l-2 5-4 2"/>',
  down: '<path d="M5 9l7 7 7-7"/>',
  star: '<path fill="currentColor" d="M12 2l2.8 6.2 7.2 1-5.2 5.1L18 21l-6-3-6 3 1.1-6.7L2 9.2l7.1-1z"/>',
}
export const icon = (name, n = 20) =>
  '<svg aria-hidden="true" width="' +
  n +
  '" height="' +
  n +
  '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.15" stroke-linejoin="round" stroke-linecap="round">' +
  paths[name] +
  '</svg>'
export const avatar = `<svg class="portrait" viewBox="0 0 72 72" aria-hidden="true">
<defs><clipPath id="rim"><circle cx="36" cy="36" r="33"/></clipPath></defs>
<circle cx="36" cy="36" r="35" fill="#162732"/>
<g clip-path="url(#rim)"><rect width="72" height="72" fill="#f9b844"/><path fill="#ffda66" d="M0 45L69 9 32 0H0z"/>
<path fill="#208980" stroke="#152c38" stroke-width="3" d="M0 72V58l26-10 19 2 21 12 3 13z"/>
<path fill="#ffc646" d="M0 65l24-8 17 11 20-6 6 5-30 9H2z"/>
<path fill="#192d36" d="M15 70l8-15-8 3-8 13z"/>
<path fill="#c77550" stroke="#192731" stroke-width="3" d="M23 40v15l14 7 7-11 7-4z"/>
<path fill="#efab74" stroke="#162836" stroke-width="2.7" d="M20 19l30-2 3 14 5 8-5 2-1 9-14 5-14-10-3-5-5-1-1-8z"/>
<path fill="#302934" d="M14 20l1 12 6-1 2 5 4-1 1-11 24-2-1-6zM26 38l13 7 13-2-1 7-12 6-12-9z"/>
<path fill="#a32d27" stroke="#152735" stroke-width="2.2" d="M11 26L15 12Q25 1 45 9L53 19l13 3-18 5-20-3z"/>
<path fill="#ff4e2d" d="M23 8q17-4 22 3l5 8-24 1z"/><path fill="#ffe299" d="M33 11h7l1 5h-8z"/>
<path fill="#152735" d="M21 29h9l24-2 2 5-2 5-6 1-3-6-2 6-9 1-4-7-9 1z"/><path stroke="#72b8ba" stroke-width="2" d="M34 32l5-1m10 0 3-1"/>
</g><circle cx="36" cy="36" r="33" fill="none" stroke="#ffefcd" stroke-width="2.4"/></svg>`
