import { afterEach, describe, expect, it } from 'vitest'
import { _setLangState } from './i18n-core.ts'
import { addMonths, dateParts, dayIn, monthKey, monthLength, monthSpan, monthTitle, shiftMonth, yearOf, yearStart } from './calendar.ts'
import { offeredMonth, monthLabel, monthRange, monthStats, storyMonths } from './month-story.js'
import { recapPeriod } from './recap-period.ts'
import { bucketsOf, reportRange } from './report.js'
import { monthLabel as challengeMonth } from './challenge-copy.js'
import { buildWidgetSnapshot } from './widgets.js'
import { applyWeekDefault, wantsSaturday } from './week-default.js'

afterEach(() => { _setLangState('en') })
const w = (d: string, prs: string[] = []) => ({ id: d, d, start: +new Date(d + 'T10:00:00'), end: +new Date(d + 'T11:00:00'), prs, entries: [{ id: '0025', target: { mode: 'reps' }, sets: [{ w: 60, r: 8, done: true }] }] })

describe('the calendar shown', () => {
  it('is the Gregorian one outside Persian', () => {
    expect(monthKey('2026-10-07')).toBe('2026-10')
    expect(monthSpan('2028-02')).toEqual({ from: '2028-02-01', to: '2028-02-29' })
    expect(shiftMonth('2026-01', -1)).toBe('2025-12')
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28')
    expect(monthTitle('2026-10')).toBe('October 2026')
    expect(yearStart('2026-10-07')).toBe('2026-01-01')
  })
  it('is the Shamsi one in Persian', () => {
    _setLangState('fa', {})
    expect(monthKey('2026-10-07')).toBe('1405-07')
    expect(dateParts('2026-10-07')).toEqual({ y: 1405, m: 7, d: 15 })
    expect(monthSpan('1405-07')).toEqual({ from: '2026-09-23', to: '2026-10-22' })
    expect(monthSpan('1403-12')).toEqual({ from: '2025-02-19', to: '2025-03-20' })
    expect([monthLength('1403-12'), monthLength('1404-12')]).toEqual([30, 29])
    expect(shiftMonth('1405-01', -1)).toBe('1404-12')
    expect(shiftMonth('1404-12', 13)).toBe('1406-01')
    // 31 Shahrivar, one month on: 30 Mehr
    expect(addMonths(dayIn('1405-06', 31), 1)).toBe(dayIn('1405-07', 30))
    expect(monthTitle('1405-07')).toBe('مهر ۱۴۰۵')
    expect([yearOf('2026-03-20'), yearOf('2026-03-21')]).toEqual([1404, 1405])
    expect(yearStart('2026-02-01')).toBe('2025-03-21')
    // a day that is not one is passed through
    expect(monthKey('nonsense')).toBe('nonsens')
  })
})

describe('what is counted by the month', () => {
  const S = { unit: 'kg', workouts: [w('2026-09-22', ['a']), w('2026-09-23', ['a']), w('2026-10-22', ['a', 'b']), w('2026-10-23', ['a'])] }
  it('follows the Shamsi month in Persian', () => {
    _setLangState('fa', {})
    expect(storyMonths(S)).toEqual(['1405-08', '1405-07', '1405-06'])
    expect(offeredMonth(S, '2026-10-25')).toBe('1405-07')
    expect(monthStats(S, '1405-07')).toMatchObject({ workouts: 2, prev: { ym: '1405-06', workouts: 1 } })
    expect(monthLabel('1405-07')).toBe('مهر ۱۴۰۵')
    expect(monthRange('1405-08', '2026-10-25' as never)).toEqual({ from: '2026-10-23', to: '2026-10-25' })
    expect(recapPeriod({ weekStart: 6 }, '2026-10-23')).toEqual({ kind: 'month', from: '2026-09-23', to: '2026-10-22', key: 'm:1405-07' })
    expect(recapPeriod({ weekStart: 6 }, '2026-10-01')).toBeNull()
    expect(reportRange('3m', { today: '2026-10-07' }).from).toBe('2026-07-07')
    expect(bucketsOf([], { from: '2026-03-01', to: '2026-10-07', days: 221 }, 6, S).buckets.map((b: { key: string }) => b.key).slice(0, 3)).toEqual(['2026-02-20', '2026-03-21', '2026-04-21'])
    expect(buildWidgetSnapshot(S, { today: '2026-10-22' }).records.month).toBe(3)
  })
  it('stays on the Gregorian month elsewhere, and for the challenges everywhere', () => {
    expect(storyMonths(S)).toEqual(['2026-10', '2026-09'])
    expect(recapPeriod({ weekStart: 1 }, '2026-10-01')).toMatchObject({ key: 'm:2026-09', from: '2026-09-01' })
    expect(buildWidgetSnapshot(S, { today: '2026-10-22' }).records.month).toBe(3)
    _setLangState('fa', {})
    expect(challengeMonth('2026-11')).toBe('نوامبر ۲۰۲۶')
  })
})

describe('the first day of the week', () => {
  it('becomes Saturday for a Persian profile that never picked one', () => {
    expect(wantsSaturday({ weekStart: 1 }, 'fa')).toBe(true)
    expect(wantsSaturday({ weekStart: 1 }, 'en')).toBe(false)
    expect(wantsSaturday({ weekStart: 1, edited: { weekStart: 5 } }, 'fa')).toBe(false)
    expect(wantsSaturday({ weekStart: 0 }, 'fa')).toBe(false)
    const s = { weekStart: 1 }
    applyWeekDefault(s)
    expect(s.weekStart).toBe(6)
  })
})
