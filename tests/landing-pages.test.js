import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { LANDING_PAGES, pageHtml } from '../scripts/landing-pages.mjs'

const indexHtml = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
const sitemap = readFileSync(new URL('../public/sitemap.xml', import.meta.url), 'utf8')
const main = readFileSync(new URL('../src/main.jsx', import.meta.url), 'utf8')

for (const page of LANDING_PAGES) {
  test(`${page.path} gets its own title, description and canonical link`, () => {
    const html = pageHtml(indexHtml, page)
    const url = `https://bloomjuniors.com${page.path}`
    assert.equal(html.match(/<title>([^<]*)<\/title>/)[1], page.title.replace(/&/g, '&amp;'))
    assert.match(html, new RegExp(`<link rel="canonical" href="${url}" />`))
    assert.match(html, new RegExp(`<meta property="og:url" content="${url}" />`))
    assert.ok(!html.includes('<link rel="canonical" href="https://bloomjuniors.com/" />'), 'no longer points search engines at the homepage')
    assert.ok(html.includes(page.description.slice(0, 40)))
    assert.ok(page.title.length <= 70, `${page.path} title fits in a search result`)
    assert.ok(page.description.length <= 170, `${page.path} description fits in a search result`)
    assert.ok(page.title.includes('Bloom Juniors'), 'every title carries the brand name')
  })

  test(`${page.path} is listed in the sitemap`, () => {
    assert.ok(sitemap.includes(`<loc>https://bloomjuniors.com${page.path}</loc>`))
  })
}

test('every free sample page is a real route in the app', () => {
  for (const page of LANDING_PAGES.filter(item => item.path.startsWith('/play'))) {
    assert.ok(main.includes(`=== '${page.path}'`), `${page.path} is handled in main.jsx`)
  }
})
