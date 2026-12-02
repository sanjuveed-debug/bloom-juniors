import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import { readFileSync } from 'node:fs'

test('analytics bootstrap excludes return profile IDs and URL fragments without changing routing or attribution', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
  const code = html.match(/<script id="bloom-analytics">([\s\S]*?)<\/script>/)[1]
  const href = 'https://bloomjuniors.com/?app=1&target=story&profile=private-child&utm_source=return_push#private-fragment'
  const context = { URL, location: { href }, document: { referrer: 'https://bloomjuniors.com/?profile=previous-child&app=1' } }
  context.window = context
  vm.runInNewContext(code, context)
  const setting = context.dataLayer.find(call => call[0] === 'set')[1]
  assert.equal(setting.page_location.includes('private-child'), false)
  assert.equal(setting.page_location.includes('private-fragment'), false)
  assert.ok(setting.page_location.includes('utm_source=return_push'))
  assert.ok(setting.page_location.includes('target=story'))
  assert.equal(setting.page_referrer.includes('previous-child'), false)
  assert.equal(context.location.href, href, 'the app still receives the unmodified destination')
  assert.ok(context.dataLayer.some(call => call[0] === 'config'))
})
