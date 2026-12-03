// Check every advertised public page, including its HTML before JavaScript runs.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
const origin = process.argv[2]
const sitemap = origin
  ? await (await fetch(`${origin}/sitemap.xml`)).text()
  : await readFile('dist/sitemap.xml', 'utf8')
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1])
assert.ok(urls.length > 0, 'Sitemap has public URLs')
assert.equal(new Set(urls).size, urls.length, 'Sitemap URLs are unique')
const titles = new Set()
for (const url of urls) {
  const path = new URL(url).pathname
  let html
  if (origin) {
    const response = await fetch(`${origin}${path}`, { redirect: 'manual' })
    assert.equal(response.status, 200, `${path}: canonical page must not redirect`)
    assert.ok(!/noindex/i.test(response.headers.get('x-robots-tag') || ''), `${path}: HTTP noindex`)
    html = await response.text()
  } else {
    const file = path === '/' ? 'index.html' : path.endsWith('/') ? `${path.slice(1)}index.html` : `${path.slice(1)}.html`
    html = await readFile(`dist/${file}`, 'utf8')
  }
  const links = html.match(/<link\b[^>]*>/gi) || []
  const canonicals = links.filter(tag => /\brel=["']canonical["']/i.test(tag))
  assert.equal(canonicals.length, 1, `${path}: one canonical`)
  assert.equal(canonicals[0].match(/\bhref=["']([^"']+)/i)?.[1], url, `${path}: self canonical`)
  const robots = (html.match(/<meta\b[^>]*>/gi) || []).filter(tag => /\bname=["']robots["']/i.test(tag))
  assert.ok(!robots.some(tag => /noindex/i.test(tag)), `${path}: HTML noindex`)
  const title = html.match(/<title>(.*?)<\/title>/i)?.[1]
  assert.ok(title && !titles.has(title), `${path}: unique descriptive title`)
  titles.add(title)
}
console.log(`PASS: ${urls.length} ${origin ? 'live' : 'built'} sitemap pages have one self canonical, unique titles and no noindex${origin ? ' or redirects' : ''}. Google indexing is not implied.`)
