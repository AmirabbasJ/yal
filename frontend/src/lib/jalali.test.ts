import { describe, expect, it } from 'vitest'
import { isLeapJalali, jalaliMonthLength, toGregorian, toJalali } from './jalali.ts'

const s = (p: { y: number; m: number; d: number }) => `${p.y}-${p.m}-${p.d}`

describe('Shamsi dates', () => {
  it('turns the year over at Nowruz, on 20 or 21 March', () => {
    expect(s(toJalali(2024, 3, 19))).toBe('1402-12-29')
    expect(s(toJalali(2024, 3, 20))).toBe('1403-1-1')
    expect(s(toJalali(2025, 3, 20))).toBe('1403-12-30')
    expect(s(toJalali(2025, 3, 21))).toBe('1404-1-1')
    expect(s(toJalali(2026, 3, 20))).toBe('1404-12-29')
    expect(s(toJalali(2026, 3, 21))).toBe('1405-1-1')
    expect(s(toGregorian(1403, 1, 1))).toBe('2024-3-20')
    expect(s(toGregorian(1405, 1, 1))).toBe('2026-3-21')
  })

  it('knows the leap years and the length of Esfand', () => {
    expect([1370, 1375, 1379, 1383, 1387, 1391, 1395, 1399, 1403, 1408, 1412].every(isLeapJalali)).toBe(true)
    expect([1400, 1401, 1402, 1404, 1405, 1406, 1407].some(isLeapJalali)).toBe(false)
    expect(jalaliMonthLength(1403, 12)).toBe(30)
    expect(jalaliMonthLength(1404, 12)).toBe(29)
    expect(jalaliMonthLength(1405, 6)).toBe(31)
    expect(jalaliMonthLength(1405, 7)).toBe(30)
  })

  it('agrees with Intl on every day from 1930 to 2085, there and back', () => {
    const f = new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn', { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'UTC' })
    const wrong: string[] = []
    for (let at = Date.UTC(1930, 0, 1, 12); at < Date.UTC(2086, 0, 1); at += 86400000) {
      const d = new Date(at)
      const p = Object.fromEntries(f.formatToParts(d).map(x => [x.type, x.value]))
      const g = { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() }
      const j = toJalali(g.y, g.m, g.d)
      if (s(j) !== `${parseInt(p.year!, 10)}-${p.month}-${p.day}` || s(toGregorian(j.y, j.m, j.d)) !== s(g)) wrong.push(s(g))
    }
    expect(wrong).toEqual([])
  })
})
