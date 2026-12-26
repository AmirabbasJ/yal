// The Persian-only app (lib/app-lang.ts) is Persian and right to left in the HTML itself, so there
// is no first paint in another direction, whatever a saved profile or the browser says.
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const read = f => readFileSync(new URL('../../' + f, import.meta.url), 'utf8')

describe('direction before the app loads', () => {
  it('is in the markup, and the boot script does not touch it', () => {
    const html = read('index.html')
    expect(html).toMatch(/<html lang="fa" dir="rtl">/)
    expect(html.match(/<script>([\s\S]*?)<\/script>/)[1]).not.toMatch(/documentElement/)
  })
  it('is in the manifest too', () => {
    expect(JSON.parse(read('public/manifest.json'))).toMatchObject({ lang: 'fa', dir: 'rtl' })
  })
})
