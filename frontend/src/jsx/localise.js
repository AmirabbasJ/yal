// The digits of a Persian page (lib/digits.ts), in the one place everything on it goes through:
// every element React makes. `{sets.length}`, `{w} kg` and a title="3 of 5" are all written with
// Latin digits in the components, and this turns them as the element is made, so no screen has
// to remember to. In any other language it hands the props back untouched.
//
// Only what is read is turned: the text directly inside an HTML or SVG element or a fragment, and the few
// attributes a screen reader says. Never a value, a style, a key, an SVG coordinate or a prop of
// a component, so nothing that is counted with can change.
//
// Left alone: code, pre, kbd, samp, textarea, and any element marked translate="no". Mark a code
// people copy or type somewhere else (a pairing code, an invite) that way.
import { Fragment } from 'react'
import { getLang } from '../lib/i18n-core.ts'
import { faDigits } from '../lib/digits.ts'

const RAW = new Set(['code', 'pre', 'kbd', 'samp', 'textarea', 'style', 'script'])
const ATTRS = ['aria-label', 'aria-valuetext', 'aria-description', 'title', 'placeholder', 'alt']
const isText = c => typeof c === 'string' || typeof c === 'number'

function text(children) {
  if (isText(children)) return faDigits(String(children))
  if (!Array.isArray(children)) return children
  let out = null
  for (let i = 0; i < children.length; i++) {
    const c = children[i]
    if (Array.isArray(c)) {
      const next = text(c)
      if (next !== c) (out ||= children.slice())[i] = next
      continue
    }
    if (!isText(c)) continue
    // Neighbours are read together: {1}RM is the word "1RM", {5}/{3}/{1} the programme. The whole
    // run goes into its first place and the others stay as empty ones, so no element after them
    // changes its position (React would mount it anew).
    let end = i, run = ''
    while (end < children.length && isText(children[end])) run += children[end++]
    const next = faDigits(run)
    if (next !== run) {
      out ||= children.slice()
      out[i] = next
      for (let k = i + 1; k < end; k++) out[k] = null
    }
    i = end - 1
  }
  return out || children
}

export function localise(type, props) {
  if ((typeof type !== 'string' && type !== Fragment) || !props || getLang() !== 'fa' || RAW.has(type) || props.translate === 'no') return props
  let out = null
  for (const a of ATTRS) {
    if (typeof props[a] !== 'string') continue
    const v = faDigits(props[a])
    if (v !== props[a]) (out ||= { ...props })[a] = v
  }
  // An <option> without a value hands its text to onChange: that one keeps it.
  if (props.children != null && !(type === 'option' && props.value === undefined)) {
    const c = text(props.children)
    if (c !== props.children) (out ||= { ...props }).children = c
  }
  return out || props
}
