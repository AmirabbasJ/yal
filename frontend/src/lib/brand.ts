// The name and mark of this app: Yal (یل), a modified version of openGym by Duarte Santos (NOTICE.md).
//
// The packs, keys and code keep saying openGym, so upstream changes still merge. The name people
// read is swapped where Persian is loaded (lib/i18n.js, lib/admin-i18n.js) by brandText below;
// api/app-lang.js is the server's half.
export const APP_NAME = 'یل'
export const APP_NAME_LATIN = 'Yal'

// The AGPL wants the source of the version people actually use: build with VITE_UPDATE_REPO=owner/repo
// (docker-compose.yml passes it on from .env) and the source, guide, bug and update links go there.
// Without it there is nowhere right to send anyone, so those links are left out.
export const SOURCE_REPO: string = import.meta.env?.VITE_UPDATE_REPO || ''
export const SOURCE_URL = SOURCE_REPO ? 'https://github.com/' + SOURCE_REPO : ''
/** A guide in the source repository, e.g. docUrl('docs/CALENDAR.md'); '' without one. */
export const docUrl = (path: string) => (SOURCE_URL ? SOURCE_URL + '/blob/main/' + path : '')

// The address written on shared pictures and printouts, e.g. "yal.example". Empty: none is shown.
export const SITE: string = import.meta.env?.VITE_SITE || ''

/** The mark's own green. The app's default accent stays #a3e635. */
export const MARK_COLOR = '#A8EF27'
/** The mark, as in assets/brand/yal-mark.svg and resources/icon.svg (brand.test.js compares them). */
export const MARK_PATHS: readonly string[] = [
  'M25 88 L67 25 Q72 17 83 17 H113 L72 88 Q67 97 55 97 H25 Z',
  'M76 111 L119 48 Q124 40 135 40 H165 L123 103 Q117 111 106 111 Z',
]
/** The box around the mark: x, y, width, height. */
export const MARK_BOX = [25, 17, 140, 94] as const

type Pen = Pick<CanvasRenderingContext2D, 'beginPath' | 'moveTo' | 'lineTo' | 'quadraticCurveTo' | 'closePath'>
/** One of MARK_PATHS on a canvas (absolute M, L, H, Q and Z are all it uses). */
export function traceMark(ctx: Pen, d: string) {
  let x = 0, y = 0
  ctx.beginPath()
  for (const [, cmd, rest] of d.matchAll(/([MLHQZ])([^MLHQZ]*)/g)) {
    const n = (rest || '').trim().split(/\s+/).map(Number)
    if (cmd === 'Z') { ctx.closePath(); continue }
    const [a = 0, b = 0] = n
    if (cmd === 'H') x = a
    else [x = 0, y = 0] = n.slice(-2)
    if (cmd === 'M') ctx.moveTo(x, y)
    else if (cmd === 'Q') ctx.quadraticCurveTo(a, b, x, y)
    else ctx.lineTo(x, y)
  }
}

// Whom the exercise media is licensed to: that sentence is about openGym and keeps the name.
const UPSTREAM = /licensed stuff/

/** A translated string with this app's name in it. `key` is its English source. */
export function brandText(key: string, value: string): string {
  if (!value.includes('openGym') || UPSTREAM.test(key)) return value
  // A sentence without Persian letters is a phrase to say in English.
  if (!/[\u0600-\u06ff]/.test(value)) return value.replaceAll('openGym', APP_NAME_LATIN)
  return value
    .replaceAll('openGym Offline', APP_NAME + ' آفلاین')
    .replace(/(Documents\/)?openGym/g, (m, folder) => (folder ? m : APP_NAME))   // the folder's real name
}

/** A whole pack through brandText (nested groups included). */
export function brandPack<T extends object>(pack: T): T {
  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(pack)) {
    out[k] = typeof v === 'string' ? brandText(k, v)
      : v && typeof v === 'object' && !Array.isArray(v) ? brandPack(v) : v
  }
  return out as T
}
