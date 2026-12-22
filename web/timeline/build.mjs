import { laCoverage } from './coverage.mjs'
import { build } from 'esbuild'
import { readFileSync, writeFileSync } from 'node:fs'
import { readRecords, payload } from '../records.mjs'
import { feature } from 'topojson-client'
const read = (p) => JSON.parse(readFileSync(p, 'utf8'))
const { rows, base } = readRecords('cases')
const cases = rows.map(({ id, date, county, role, title, group, note, files }) => ({
  id, date, county, role, title, group, note, files,
  coverage: county === 'Los Angeles' && files.length ? laCoverage(files) : undefined,
}))
const atlas = read('node_modules/us-atlas/counties-10m.json')
const geography = feature(atlas, atlas.objects.counties)
geography.features = geography.features.filter((f) => f.id.startsWith('06'))
const paths = cases.flatMap(row => row.files)
const result = await build({
  entryPoints: ['src/main.jsx'],
  bundle: true,
  write: false,
  outdir: 'dist',
  minify: true,
  legalComments: 'inline',
  jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"production"' },
  loader: { '.svg': 'dataurl', '.png': 'dataurl' },
})
const asset = (ext) => result.outputFiles.find((f) => f.path.endsWith(ext)).text
const page =
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Murrell through time · Court records</title><style>' +
  asset('.css') +
  '</style></head><body><div id="root"></div><script>window.records=' +
  payload({ cases, geography, base }) +
  ';' +
  asset('.js').replaceAll('</script', '<\\/script') +
  '</script></body></html>'
writeFileSync('../../docs/index.html', page.replace(/[ \t]+$/gm, ''))
console.log(
  cases.length +
    ' unique cases, ' +
    new Set(paths).size +
    ' sources, ' +
    Math.round(page.length / 1024) +
    ' KB',
)
