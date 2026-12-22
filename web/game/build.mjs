import { build } from 'esbuild'
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs'
import { sections } from './src/party/story.js'
import { readRecords, payload } from '../records.mjs'
const data = readRecords()
const { outputFiles } = await build({
  entryPoints: ['src/app.js'],
  bundle: true,
  outdir: 'dist',
  write: false,
  minify: true,
  legalComments: 'inline',
  loader: { '.woff2': 'dataurl', '.woff': 'dataurl' },
})
const content = (ext) => outputFiles.find((f) => f.path.endsWith(ext)).text
const covers = Object.fromEntries(
  sections.map(([id]) => [
    id,
    'data:image/jpeg;base64,' + readFileSync('src/posters/' + id + '.jpg').toString('base64'),
  ]),
)
const html = readFileSync('src/page.html', 'utf8')
  .replace('/*STYLE*/', () => content('.css'))
  .replace('/*DATA*/', () => payload(data))
  .replace('/*COVERS*/', () => payload(covers))
  .replace('/*APP*/', () => content('.js').replaceAll('</script', '<\\/script'))
mkdirSync('dist', { recursive: true })
writeFileSync('dist/.nojekyll', '')
writeFileSync('dist/index.html', html)
console.log(
  data.rows.length +
    ' records · ' +
    new Set([...data.library, ...data.rows.flatMap((c) => c.files)]).size +
    ' files · ' +
    Math.round(html.length / 1024) +
    ' KiB',
)
