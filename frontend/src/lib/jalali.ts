// The Shamsi (Jalali, solar Hijri) calendar, as arithmetic: which Shamsi day a Gregorian day is,
// the other way round, how long a month is and which years are leap. The words (month names,
// weekdays) come from Intl; this is what a month grid needs and Intl cannot do.
//
// The leap years are those of Birashk's and Borkowski's break table (the algorithm most Persian
// calendars use), checked in jalali.test.ts day by day against Intl's own Persian calendar. Months
// are 1 to 12 here, as people count them: 1 is Farvardin.

export interface YMD { y: number; m: number; d: number }

// Years where the run of 33-year leap cycles starts anew.
const BREAKS = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178]
const div = (a: number, b: number): number => Math.trunc(a / b)
const mod = (a: number, b: number): number => a - div(a, b) * b

/** Where Shamsi year `jy` stands: years since its last leap year (0 = leap), and Nowruz as a day of March. */
function yearInfo(jy: number): { leap: number; gy: number; march: number } {
  const gy = jy + 621
  let leapJ = -14, jp = BREAKS[0]!, jump = 0
  if (!Number.isInteger(jy) || jy < jp || jy >= BREAKS[BREAKS.length - 1]!) throw new RangeError('Shamsi year out of range: ' + jy)
  for (const jm of BREAKS.slice(1)) {
    jump = jm - jp
    if (jy < jm) break
    leapJ += div(jump, 33) * 8 + div(mod(jump, 33), 4)
    jp = jm
  }
  let n = jy - jp
  leapJ += div(n, 33) * 8 + div(mod(n, 33) + 3, 4)
  if (mod(jump, 33) === 4 && jump - n === 4) leapJ++
  const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150
  const march = 20 + leapJ - leapG
  if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33
  let leap = mod(mod(n + 1, 33) - 1, 4)
  if (leap === -1) leap = 4
  return { leap, gy, march }
}

const DAY = 86400000
// Days since 1970-01-01, on UTC so no clock change can shift one. setUTCFullYear, because
// Date.UTC reads the years 0 to 99 as 1900 to 1999.
const dayNumber = (y: number, m: number, d: number): number => Math.round(new Date(0).setUTCFullYear(y, m - 1, d) / DAY)

export const isLeapJalali = (jy: number): boolean => yearInfo(jy).leap === 0

/** Days in a Shamsi month: 31 for the first six, 30 for the next five, Esfand 29 or 30. */
export const jalaliMonthLength = (jy: number, jm: number): number => (jm <= 6 ? 31 : jm <= 11 ? 30 : isLeapJalali(jy) ? 30 : 29)

/** A Gregorian day (month 1 to 12) as a Shamsi one. */
export function toJalali(gy: number, gm: number, gd: number): YMD {
  const day = dayNumber(gy, gm, gd)
  let jy = gy - 621
  let start = dayNumber(gy, 3, yearInfo(jy).march)
  if (day < start) { jy--; start = dayNumber(gy - 1, 3, yearInfo(jy).march) }
  const n = day - start
  return n < 186 ? { y: jy, m: div(n, 31) + 1, d: mod(n, 31) + 1 } : { y: jy, m: div(n - 186, 30) + 7, d: mod(n - 186, 30) + 1 }
}

/** A Shamsi day as a Gregorian one (month 1 to 12). A day past the month's end runs on into the next. */
export function toGregorian(jy: number, jm: number, jd: number): YMD {
  const { gy, march } = yearInfo(jy)
  const before = jm <= 7 ? (jm - 1) * 31 : 186 + (jm - 7) * 30
  const g = new Date((dayNumber(gy, 3, march) + before + jd - 1) * DAY)
  return { y: g.getUTCFullYear(), m: g.getUTCMonth() + 1, d: g.getUTCDate() }
}
