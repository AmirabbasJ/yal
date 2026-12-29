// @vitest-environment happy-dom
// The Persian-only lock on (lib/app-lang.ts). The rest of the suite runs with it off.
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('./app-lang.ts', () => ({ APP_LANG: 'fa' }))

import { effectiveLang, rememberDefaultLang, rememberLangPick } from './default-lang.js'
import { setLang, getLang, t, exerciseNameFor } from './i18n.js'
import { EXIDX } from './exercises.ts'
import { api, passkeyError } from './api.js'
import { buildStarterPlan } from './starter.js'
import { STARTER_PLANS } from '../../../api/coach/core/starter-plans.js'
import { searchSettings } from '../views/settings-pages.js'
import { watchExtras } from './watch-sync.ts'
import { useStore, freshState } from '../store/useStore.js'
import LanguageChip from '../components/LanguageChip.jsx'
import { adminT } from './admin-i18n.js'
import extra from './fa-extra.ts'
import fa from '../locales/fa.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true
const PERSIAN = /[\u0600-\u06ff]/

beforeEach(async () => { localStorage.clear(); await setLang('fa') })
afterEach(() => { vi.unstubAllGlobals() })

describe('Persian only', () => {
  it('shows every copy in Persian: picked, synced, instance default, browser', () => {
    expect(effectiveLang({ lang: 'en' }, null, ['en-US'])).toBe('fa')
    expect(effectiveLang({ lang: 'de', langAuto: false }, { default_lang: 'fr' }, ['it'])).toBe('fa')
    rememberDefaultLang({ default_lang: 'fr' }); rememberLangPick('de')
    expect(effectiveLang({ lang: 'en', langAuto: true }, null, ['it'])).toBe('fa')
    expect(effectiveLang(null)).toBe('fa')
  })
  it('leaves the stored language alone', () => {
    const S = { ...freshState(), lang: 'en', langAuto: false }
    useStore.setState({ S })
    effectiveLang(S)
    expect(useStore.getState().S.lang).toBe('en')
  })
  it('loads Persian whatever setLang is asked for, and names exercises without the English', async () => {
    await setLang('en', true, true)
    expect(getLang()).toBe('fa')
    expect(document.documentElement.dir).toBe('rtl')
    expect(t('Something went wrong')).toBe(fa['Something went wrong'])
    const name = exerciseNameFor(EXIDX['0025'])
    expect(name).toMatch(PERSIAN)
    expect(name).not.toMatch(/[A-Za-z]/)
    expect(watchExtras(freshState()).lang).toBe('fa')
  })
  it('has no language to pick: no chip, no search hits', async () => {
    const host = document.createElement('div')
    const root = createRoot(host)
    await act(async () => { root.render(<LanguageChip />) })
    expect(host.innerHTML).toBe('')
    await act(async () => { root.unmount() })
    const titles = searchSettings('language', { langPick: false, nameLang: false }).map(h => h.title)
    for (const gone of ['Language', 'English exercise names', 'English names only']) expect(titles).not.toContain(gone)
    expect(t('Units & language')).not.toContain('زبان')
  })
  it('calls itself Yal, and openGym only where openGym is meant', () => {
    expect(t('Made with openGym')).toBe('ساخته شده با یل')
    expect(adminT('Routines library')).toMatch(PERSIAN)
    expect(t('openGym animation or other licensed stuff')).toContain('openGym')
  })
  it('names the starter routines in Persian', () => {
    for (const id of Object.keys(STARTER_PLANS)) {
      for (const r of buildStarterPlan(id).routines) expect(r.name, r.name).toMatch(PERSIAN)
    }
  })
  it('puts the server’s English into Persian, or says something general', async () => {
    const answer = (status, error) => vi.stubGlobal('fetch', async () => new Response(JSON.stringify({ error }), { status }))
    answer(401, 'not signed in')
    await expect(api('/api/me')).rejects.toMatchObject({ message: extra['not signed in'], status: 401, data: { error: 'not signed in' } })
    answer(500, 'some new sentence')
    await expect(api('/api/me')).rejects.toMatchObject({ message: fa['Something went wrong on the server.'] + ' (500)' })
    vi.stubGlobal('fetch', async () => { throw new TypeError('Failed to fetch') })
    await expect(api('/api/me')).rejects.toMatchObject({ name: 'TypeError', message: fa['Could not reach your server'] })
    expect(passkeyError(new DOMException('The operation is insecure.', 'SecurityError'), 'x')).toBe('x')
  })
  it('has a Persian text behind every extra entry', () => {
    for (const [k, v] of Object.entries(extra)) expect(v, k).toMatch(PERSIAN)
  })
})
