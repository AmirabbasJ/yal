// @vitest-environment happy-dom
// The Persian app on screen: Shamsi month grids, Persian digits in whatever a component prints,
// Persian digits in and plain numbers out of a field.
import React, { act, useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import { useStore } from './store/useStore.js'
import { useUI } from './store/useUI.js'
import { setLang, t } from './lib/i18n.js'
import { calendarSheet } from './sheets.jsx'
import DateField from './components/DateField.jsx'
import LineChart from './components/LineChart.jsx'
import Heatmap from './components/Heatmap.jsx'
import { NativeNumber, NumberField } from './components/ui.jsx'

const mounted = []
let original
function mount(el) {
  const host = document.createElement('div')
  document.body.appendChild(host)
  const root = createRoot(host)
  mounted.push(root)
  act(() => root.render(el))
  return host
}
const top = () => { const s = useUI.getState().sheets.at(-1); return mount(s.render(() => useUI.getState().closeSheet(s.id))) }
const click = el => act(() => { el.click() })
const type = (input, value) => act(() => {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, value)
  input.dispatchEvent(new Event('input', { bubbles: true }))
})

beforeEach(async () => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  original = useStore.getState().S
  await setLang('fa')
  useUI.setState({ sheets: [] })
  useStore.setState(s => ({ S: { ...s.S, weekStart: 6, workouts: [] } }))
  document.body.innerHTML = ''
})
afterEach(async () => {
  act(() => { mounted.splice(0).forEach(r => r.unmount()) })
  useStore.setState({ S: original })
  await setLang('en')
})

describe('month grids', () => {
  it('the date picker walks Shamsi months and hands back the ISO day', () => {
    const onChange = vi.fn()
    const host = mount(<DateField value="2026-03-21" onChange={onChange} />)
    expect(host.querySelector('button').value).toBe('2026-03-21')
    expect(host.textContent).toContain('۱ فروردین ۱۴۰۵')
    click(host.querySelector('button'))
    const p = top()
    const title = () => p.querySelector('.datep-t').textContent
    const days = () => [...p.querySelectorAll('[data-iso]')]
    expect(title()).toBe('فروردین ۱۴۰۵')
    expect(days()).toHaveLength(31)
    // 1 Farvardin 1405 is a Saturday: the first column of a week that starts on one.
    expect(p.querySelector('.datep-grid').children[7]).toBe(days()[0])
    click(p.querySelector('.datep-head .iconbtn'))
    expect(title()).toBe('اسفند ۱۴۰۴')
    expect(days()).toHaveLength(29)
    expect(days().at(-1).dataset.iso).toBe('2026-03-20')
    expect(days().at(-1).textContent).toBe('۲۹')
    click(p.querySelector('[data-datep-title]'))
    expect(p.querySelector('[data-year]').dataset.year).toBe('1404')
    expect(p.querySelector('[data-month="0"]').textContent).toBe('فروردین')
    click(p.querySelectorAll('.datep-head .iconbtn')[0])
    click(p.querySelector('[data-month="11"]'))
    expect(title()).toBe('اسفند ۱۴۰۳')
    expect(days()).toHaveLength(30)
    click(days().at(-1))
    expect(onChange).toHaveBeenCalledWith('2025-03-20')
  })

  it('the training calendar counts the workouts of the Shamsi month', () => {
    const w = (id, d) => ({ id, d, start: +new Date(d + 'T10:00:00'), end: +new Date(d + 'T11:00:00'), name: id, entries: [] })
    useStore.setState(s => ({ S: { ...s.S, workouts: [w('a', '2026-09-22'), w('b', '2026-09-23'), w('c', '2026-10-22')] } }))
    calendarSheet('2026-10-07')
    const host = top()
    expect(host.querySelector('h3').textContent).toBe('مهر ۱۴۰۵')
    expect(host.querySelectorAll('button.cal-d')).toHaveLength(30)
    expect(host.querySelectorAll('button.cal-d.has')).toHaveLength(2)
    expect(host.textContent).not.toMatch(/[0-9]/)
    click(host.querySelector(`[aria-label="${t('Previous month')}"]`))
    expect(host.querySelector('h3').textContent).toBe('شهریور ۱۴۰۵')
    expect(host.querySelectorAll('button.cal-d')).toHaveLength(31)
  })

  it('chart axes and the heatmap name Shamsi months', () => {
    const at = d => +new Date(d + 'T12:00:00')
    const chart = mount(<LineChart points={['2026-08-01', '2026-09-15', '2026-10-30'].map((d, i) => ({ d, t: at(d), y: 80.5 + i }))} />)
    const ticks = [...chart.querySelectorAll('svg text')].map(x => x.textContent)
    expect(ticks).toEqual(expect.arrayContaining(['شهریور', 'مهر', 'آبان']))
    expect(ticks.join('')).not.toMatch(/[0-9]/)
    const months = [...mount(<Heatmap S={useStore.getState().S} />).querySelectorAll('.hm-months span')].map(x => x.textContent).filter(Boolean)
    expect(months.length).toBeGreaterThan(9)
    expect(['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند']).toEqual(expect.arrayContaining([...new Set(months)]))
  })
})

describe('what a component prints', () => {
  it('is in Persian digits, with names, codes and values left alone', () => {
    const n = 3
    const host = mount(<div title="3 of 5" data-n={n}>
      <b>{n}</b><i>{80.5} kg</i><u>{1}RM</u><s>{5}/{3}/{1}</s><code>{123}</code><em translate="no">12345678</em>
      <input readOnly value="12" placeholder="25:00" /><select><option value="7">7</option></select>
      <svg><text x="5">{12}</text></svg>
    </div>)
    const text = s => host.querySelector(s).textContent
    expect(['b', 'i', 'u', 's', 'code', 'em', 'option', 'text'].map(text)).toEqual(['۳', '۸۰٫۵ kg', '1RM', '5/3/1', '123', '12345678', '۷', '۱۲'])
    const div = host.firstChild
    expect([div.title, div.dataset.n]).toEqual(['۳ of ۵', '3'])
    expect([host.querySelector('input').value, host.querySelector('input').placeholder, host.querySelector('select').value, host.querySelector('text').getAttribute('x')]).toEqual(['12', '۲۵:۰۰', '7', '5'])
  })

  it('turns the text of a fragment, which has no element of its own', () => {
    const done = 0, planned = 3
    expect(mount(<p><>{done}{' / ' + planned} {'x'}</></p>).textContent).toBe('۰ / ۳ x')
  })

  it('keeps an element where it was when the text in front of it changes', () => {
    let set
    const Probe = () => { const [n, s] = useState(1); set = s; return <p>{n}{n > 1 ? ' x' : ''}<input /></p> }
    const host = mount(<Probe />)
    const input = host.querySelector('input')
    act(() => set(2))
    expect(host.textContent).toBe('۲ x')
    expect(host.querySelector('input')).toBe(input)
  })

  it('follows the language', async () => {
    await act(async () => { await setLang('en') })
    expect(mount(<b title="3">{80.5}</b>).innerHTML).toBe('<b title="3">80.5</b>')
  })
})

describe('number fields', () => {
  it('show Persian digits and hand over the number', () => {
    const seen = []
    const Field = () => { const [v, setV] = useState(60); return <NumberField value={v} onChange={x => { seen.push(x); setV(x) }} /> }
    const input = mount(<Field />).querySelector('input')
    expect(input.value).toBe('۶۰')
    let typed = ''
    act(() => input.focus())
    for (const key of '۸۰٫۵') { typed += key; type(input, typed); expect(input.value).toBe(typed) }
    expect(seen).toEqual([8, 80, 80, 80.5])
    type(input, '72/5')
    expect(input.value).toBe('۷۲٫۵')
    expect(seen.at(-1)).toBe(72.5)
  })

  it('the plain limits take them too', () => {
    const seen = []
    const Field = () => { const [v, setV] = useState('100'); return <NativeNumber value={v} min={1} max={9} onChange={e => { seen.push(e.target.value); setV(e.target.value) }} /> }
    const input = mount(<Field />).querySelector('input')
    expect(input.value).toBe('۱۰۰')
    type(input, '۲۵۰')
    expect(seen).toEqual(['250'])
    expect(input.value).toBe('۲۵۰')
  })
})
