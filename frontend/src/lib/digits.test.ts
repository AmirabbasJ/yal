import { afterEach, describe, expect, it } from 'vitest'
import { faDigits, faHtml, latinDigits, readTyped } from './digits.ts'
import { _setLangState, locDigits, t, tn } from './i18n-core.ts'
import { canonicalNumber, localiseNumber } from './number-input.js'
import { fmtDate, fmtDateRange, fmtNum, fmtVol } from './format.ts'
import { parseClock } from './calculators.js'
import { parseWeightList } from './dumbbells.ts'
import { normalizeTempo } from './tempo.js'
import { readTypedWorkout } from './typed-workout.js'
import { checkTyped } from './checkin-typed.js'

afterEach(() => { _setLangState('en') })

describe('faDigits', () => {
  it.each([
    ['80.5 kg', '۸۰٫۵ kg'], ['25 × 10', '۲۵ × ۱۰'], ['1,234.5', '۱٬۲۳۴٫۵'], ['12:05', '۱۲:۰۵'], ['8–12', '۸–۱۲'],
    ['100kg', '۱۰۰kg'], ['45s', '۴۵s'], ['3-1-1-0', '۳-۱-۱-۰'], ['روز ۲۴ام از 30', 'روز ۲۴ام از ۳۰'], ['24ام', '۲۴ام'], ['(5)', '(۵)'], ['50%', '۵۰%'],
  ])('%s', (a, b) => {
    expect(faDigits(a)).toBe(b)
    expect(faDigits(b)).toBe(b)
  })
  it.each(['1RM', 'e1RM', 'MP3', '5/3/1', '5/3/1:', '5x5', '60x8', 'v1.4.7', '1.4.7', '192.168.1.20:11434', 'localhost:3000',
    'https://gym.example.com:8443/a/1', 'me2@example.com', 'claude-opus-5-6', 'NTAG213', '2026-10-07', '{0} / {1}', '#a3e635'])('leaves %s', s => {
    expect(faDigits(s)).toBe(s)
  })
  it('turns the text of a page and not its tags', () => {
    expect(faHtml('<td class="w2" style="width:40%">12 &amp; 3</td><b>1RM 80.5</b>')).toBe('<td class="w2" style="width:40%">۱۲ &amp; ۳</td><b>1RM ۸۰٫۵</b>')
  })
})

describe('in the app', () => {
  it('turns what t() fills in, in Persian only', () => {
    expect(t('{0} of {1}', 3, 5.5)).toBe('3 of 5.5')
    _setLangState('fa', {})
    expect(t('{0} of {1}', 3, 5.5)).toBe('۳ of ۵٫۵')
    expect(t('Page {0} of {1}')).toBe('Page {0} of {1}')
    expect(tn('{0} set', '{0} sets', 12)).toBe('۱۲ sets')
    expect(locDigits('1RM 100')).toBe('1RM ۱۰۰')
    _setLangState('ar', {})
    expect(t('{0} of {1}', 3, 5.5)).toBe('3 of 5.5')
    expect(locDigits('100')).toBe('100')
  })
  it('writes numbers and dates the Persian way', () => {
    _setLangState('fa', {})
    expect(fmtNum(1234.5)).toBe('۱٬۲۳۴٫۵')
    expect(fmtVol(8055, 'kg')).toContain('۸٬۰۵۵ kg')
    expect(fmtDate('2026-10-07')).toBe('۱۵ مهر')
    expect(fmtDate('2026-10-07', true, true)).toBe('چهارشنبه ۱۵ مهر ۱۴۰۵')
    expect(fmtDate('nonsense', true, true)).toBe('Invalid Date')
    // One Gregorian year, two Shamsi ones: the year is said.
    expect(fmtDateRange('2026-03-20', '2026-03-22', false, new Date(2026, 3, 1))).toBe('۲۹ اسفند ۱۴۰۴ – ۲ فروردین ۱۴۰۵')
    // Two Gregorian years, one Shamsi one: it is not.
    expect(fmtDateRange('2026-12-30', '2027-01-02', false, new Date(2027, 0, 5))).toBe('۹ دی – ۱۲ دی')
  })
})

describe('what is typed', () => {
  const fa = 'fa-IR-u-ca-persian-nu-arabext'
  it.each([
    ['۷۲٫۵', '72.5'], ['٧٢٫٥', '72.5'], ['72.5', '72.5'], ['72,5', '72.5'], ['۷۲/۵', '72.5'], ['۷۲،۵', '72.5'], ['۷۲٬۵', '72.5'],
    ['۷۲.۵', '72.5'], ['۱۰۰', '100'], ['۱۰۰٫', '100.'], ['', ''], ['٫۵', '.5'], ['۸۰٫۵ کیلو', '80.5'], ['۷۲٫۵٫۳', '72.53'],
  ])('a weight typed as %s', (raw, out) => {
    expect(canonicalNumber(raw, { locale: fa })).toBe(out)
  })
  it.each([
    ['۱٬۲۳۴٫۵', '1234.5'], ['۱٬۲۳۴', '1234'], ['1,234', '1234'], ['۱۲٫۵۰۰', '12.500'], ['۷۲/۵', '72.5'], ['۱٬۲۳۴٬۵۶۷', '1234567'], ['1.234,5', '1234.5'], ['۷۲٬۵', '72.5'],
  ])('a weight pasted as %s', (raw, out) => {
    expect(canonicalNumber(raw, { bulk: true, locale: fa })).toBe(out)
  })
  it('reads back every weight a field shows', () => {
    for (let n = 0; n <= 4000; n++) {
      const v = String(n / 8)
      const shown = localiseNumber(v, fa)
      expect(shown).not.toMatch(/[0-9.]/)
      expect(Number(canonicalNumber(shown, { locale: fa }))).toBe(n / 8)
      expect(Number(canonicalNumber(shown, { bulk: true, locale: fa }))).toBe(n / 8)
    }
  })
  it('leaves the other languages alone', () => {
    expect(canonicalNumber('72/5', { locale: 'en-GB' })).toBe('725')
    expect(canonicalNumber('72،5', { locale: 'ar-u-nu-latn' })).toBe('725')
    expect(localiseNumber('72.5', 'ar-u-nu-latn')).toBe('72.5')
  })
  it('in the text fields that are read as numbers', () => {
    expect(latinDigits('۱۲٣')).toBe('123')
    expect(readTyped('۶۲٫۵x۶، ۸')).toBe('62.5x6, 8')
    expect(parseClock('۲۵:۰۰')).toBe(1500)
    expect(parseClock('۴٫۵')).toBe(270)
    expect(parseWeightList('۵، ۱۱٫۳، ۱۸٫۱')).toEqual([5, 11.3, 18.1])
    expect(normalizeTempo('۳۱۱۰')).toBe('3-1-1-0')
    expect(readTypedWorkout('Bench press ۶۲٫۵x۶')[0]).toMatchObject({ name: 'Bench press', sets: readTypedWorkout('Bench press 62.5x6')[0]!.sets })
    expect(checkTyped('۴۰۰۶۳۸۱۳۳۳۹۳۱', 'ean13')).toEqual({ ok: true, value: '4006381333931' })
  })
})
