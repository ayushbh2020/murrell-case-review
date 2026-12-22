export function laCoverage(files) {
  const pdfs = files.filter((p) => p.endsWith('.pdf') && !p.includes('/County search results/'))
  const summaries = pdfs.filter((p) => p.endsWith(' - Case summary.pdf')).length
  const count = pdfs.length - summaries
  return { count, kind: count ? 'Filing or preview' : summaries ? 'Summary only' : 'Index only' }
}
