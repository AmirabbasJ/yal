// The calendar the app shows its months in: Shamsi in Persian, Gregorian in every other language.
//
// Days are stored, synced and compared as Gregorian 'YYYY-MM-DD' everywhere; this module only
// cuts them into the months people see. A month is a key, 'YYYY-MM' in its own calendar:
// '2026-10', or '1405-07' for Mehr. A key says by its year which calendar it is in (nobody logs a
// workout in the Gregorian year 1405), so what is worked out from one never depends on the
// language having changed since. Keys of one calendar sort and compare as text.
//
// Anything kept in the profile under a month (S.challenges) stays on Gregorian keys.
import { DATE_LOCALES, getLang, t } from './i18n-core.ts'
import { persianDigits } from './digits.ts'
import { jalaliMonthLength, toGregorian, toJalali } from './jalali.ts'
import { isoOf, MONTHS, MONTHS_LONG, yearOf } from './format.ts'
import type { ISODate } from '../types/model.ts'

export type MonthKey = string
export { yearOf }

const pad = (n: number): string => String(n).padStart(2, '0')
const LAST_SHAMSI_YEAR = 1700

/** Whether months are Shamsi months right now. */
export const shamsi = (): boolean => getLang() === 'fa'

const partsOf = (key: MonthKey): { y: number; m: number; sh: boolean } => {
  const y = +key.slice(0, 4)
  return { y, m: +key.slice(5, 7), sh: y < LAST_SHAMSI_YEAR }
}
const keyOf = (y: number, m: number): MonthKey => String(y).padStart(4, '0') + '-' + pad(m)

/** A day as { y, m, d } of the calendar shown; m is 1 to 12. */
export function dateParts(iso: ISODate, sh: boolean = shamsi()): { y: number; m: number; d: number } {
  const y = +iso.slice(0, 4), m = +iso.slice(5, 7), d = +iso.slice(8, 10)
  // A day that is not one (an import gone wrong) stays what it says instead of throwing.
  return sh && y >= 1000 && m >= 1 && m <= 12 && d >= 1 ? toJalali(y, m, d) : { y, m, d }
}

/** The month a day is in. `like` asks in the calendar of that key instead of the language's. */
export function monthKey(iso: ISODate, like?: MonthKey): MonthKey {
  const sh = like ? partsOf(like).sh : shamsi()
  if (!sh || !/^\d{4}-\d{2}-\d{2}/.test(iso)) return iso.slice(0, 7)
  const p = dateParts(iso, true)
  return keyOf(p.y, p.m)
}

/** Day `d` of a month as the ISO day it is. */
export function dayIn(key: MonthKey, d: number): ISODate {
  const { y, m, sh } = partsOf(key)
  if (!sh) return key + '-' + pad(d)
  const g = toGregorian(y, m, d)
  return keyOf(g.y, g.m) + '-' + pad(g.d)
}

/** How many days a month has. */
export function monthLength(key: MonthKey): number {
  const { y, m, sh } = partsOf(key)
  return sh ? jalaliMonthLength(y, m) : new Date(y, m, 0).getDate()
}

/** The month `n` months later (earlier, for a negative n). */
export function shiftMonth(key: MonthKey, n: number): MonthKey {
  const { y, m } = partsOf(key)
  const i = y * 12 + (m - 1) + n
  return keyOf(Math.floor(i / 12), (((i % 12) + 12) % 12) + 1)
}

/** A month's first and last day. */
export const monthSpan = (key: MonthKey): { from: ISODate; to: ISODate } => ({ from: dayIn(key, 1), to: dayIn(key, monthLength(key)) })

/** The same day `n` months on, or that month's last day when it is shorter. */
export function addMonths(iso: ISODate, n: number): ISODate {
  const key = shiftMonth(monthKey(iso), n)
  return dayIn(key, Math.min(dateParts(iso).d, monthLength(key)))
}

/** 1 Farvardin or 1 January of the year a day is in. */
export const yearStart = (iso: ISODate): ISODate => dayIn(keyOf(yearOf(iso), 1), 1)

// A Shamsi month's name, from Intl: the 15th of it is well inside it.
const names = new Map<number, string>()
function shamsiName(m: number): string {
  let s = names.get(m)
  if (s === undefined) {
    const g = toGregorian(1405, m, 15)
    s = new Intl.DateTimeFormat(DATE_LOCALES.fa, { month: 'long' }).format(new Date(g.y, g.m - 1, g.d, 12))
    names.set(m, s)
  }
  return s
}

/** A month's name, "October" or "Oct" with `short` (Shamsi names have no short form). */
export function monthName(key: MonthKey, short: boolean = false): string {
  const { m, sh } = partsOf(key)
  return sh ? shamsiName(m) : t((short ? MONTHS : MONTHS_LONG)[m - 1]!)
}

/** A year as it is written: "2026", "۱۴۰۵". */
export const yearText = (y: number | string): string => (shamsi() ? persianDigits(y) : String(y))

/** A month with its year: "October 2026", "مهر ۱۴۰۵". */
export const monthTitle = (key: MonthKey, short: boolean = false): string => monthName(key, short) + ' ' + yearText(partsOf(key).y)

/** The twelve months of a year, as keys. */
export const monthsOfYear = (y: number): MonthKey[] => Array.from({ length: 12 }, (_, i) => keyOf(y, i + 1))

export const todayMonth = (now: Date = new Date()): MonthKey => monthKey(isoOf(now))
