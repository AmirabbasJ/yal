import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { APP_NAME, MARK_BOX, MARK_PATHS, brandPack, brandText, traceMark } from './brand.ts'
import fa from '../locales/fa.js'

const paths = (file) => [...readFileSync(file, 'utf8').matchAll(/<path[^>]*? d="([^"]+)"/g)].map(m => m[1])

describe('the mark', () => {
  it('is the same in the logo file, the icon, the boot screen and the app', () => {
    for (const file of ['../assets/brand/yal-mark.svg', 'resources/icon.svg', 'index.html']) expect(paths(file), file).toEqual(MARK_PATHS)
  })
  it('traces onto a canvas, inside its box', () => {
    const pts = []
    const add = (...n) => { pts.push(n.slice(-2)) }
    const pen = { beginPath() {}, closePath() {}, moveTo: add, lineTo: add, quadraticCurveTo: add }
    for (const d of MARK_PATHS) traceMark(pen, d)
    const [x, y, w, h] = MARK_BOX, xs = pts.map(p => p[0]), ys = pts.map(p => p[1])
    expect([Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]).toEqual([x, y, x + w, y + h])
  })
})

describe('the name', () => {
  it('replaces openGym in Persian', () => {
    expect(brandText('Made with openGym', 'ساخته شده با openGym')).toBe('ساخته شده با ' + APP_NAME)
    expect(brandText('“Log my weight in openGym”', '«Log my weight in openGym»')).toBe('«Log my weight in Yal»')
  })
  it('keeps the real folder name and what is about openGym itself', () => {
    expect(brandText('x', 'openGym در Documents/openGym')).toBe(APP_NAME + ' در Documents/openGym')
    expect(brandText('openGym animation or other licensed stuff', 'انیمیشن openGym')).toContain('openGym')
  })
  it('leaves only a handful of sentences with the old name', () => {
    const left = Object.values(brandPack(fa)).filter(v => typeof v === 'string' && v.replaceAll('Documents/openGym', '').includes('openGym'))
    expect(left.length).toBeLessThan(2)
  })
})
