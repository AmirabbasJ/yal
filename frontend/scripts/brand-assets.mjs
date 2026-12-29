#!/usr/bin/env node
/* The default icon and the splash screens, drawn from the mark in resources/icon.svg: the web app's and
 * the website's icons, the Android launcher's, the iPhone's, the Apple Watch's, the Garmin's and every splash.
 * The alternate icons are scripts/app-icons.mjs's, whose drawing this uses.
 *
 * Usage: node scripts/brand-assets.mjs   (after a change to resources/icon.svg, then app-icons.mjs) */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { DENSITIES, ROOT, draw, glyph, png, pngInfo, spansAt } from './app-icons.mjs'

const RES = 'android/app/src/main/res'
const BG = '#0c0e12', FG = '#A8EF27'
const icon = { bg: BG, fg: FG }
const mark = glyph()
const save = (rel, buf) => writeFileSync(join(ROOT, rel), buf)
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))

/** A `w` by `h` splash: the mark in the middle, its 512 grid 0.3 of the short side. */
function splash(w, h) {
  const k = 4, bg = rgb(BG), fg = rgb(FG)
  const unit = 512 / (Math.min(w, h) * 0.3)
  const out = Buffer.alloc(w * h * 3)
  for (let y = 0; y < h; y++) {
    const rows = Array.from({ length: k }, (_, s) => spansAt(mark.polygons, (y + (s + 0.5) / k - h / 2) * unit + 256))
    const blank = rows.every(r => !r.length)
    for (let x = 0; x < w; x++) {
      let on = 0
      if (!blank) for (const row of rows) for (let s = 0; s < k; s++) {
        const gx = (x + (s + 0.5) / k - w / 2) * unit + 256
        if (row.some(([a, b]) => gx >= a && gx < b)) on++
      }
      const a = on / (k * k), o = (y * w + x) * 3
      for (let c = 0; c < 3; c++) out[o + c] = Math.round(bg[c] + (fg[c] - bg[c]) * a)
    }
  }
  return png(w, h, out, 3)
}

save('public/icon-180.png', draw(icon, 180))
save('public/icon-512.png', draw(icon, 512))
for (const px of [48, 96, 180, 192, 512]) save(`../website/icon-${px}.png`, draw(icon, px))
// favicon.ico: one 48 px PNG in an ICO wrapper.
const fav = draw(icon, 48), ico = Buffer.alloc(22)
ico.writeUInt16LE(1, 2); ico.writeUInt16LE(1, 4)
ico[6] = 48; ico[7] = 48; ico.writeUInt16LE(1, 10); ico.writeUInt16LE(24, 12)
ico.writeUInt32LE(fav.length, 14); ico.writeUInt32LE(22, 18)
save('../website/favicon.ico', Buffer.concat([ico, fav]))
for (const [dpi, f] of Object.entries(DENSITIES)) {
  save(`${RES}/mipmap-${dpi}/ic_launcher.png`, draw(icon, Math.round(48 * f)))
  save(`${RES}/mipmap-${dpi}/ic_launcher_round.png`, draw(icon, Math.round(48 * f), { round: true }))
  save(`${RES}/mipmap-${dpi}/ic_launcher_foreground.png`, draw(icon, Math.round(108 * f)))
}
const big = draw(icon, 1024)
save('ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png', big)
save('ios/App/Watch/Assets.xcassets/AppIcon.appiconset/AppIcon-1024.png', big)
const garmin = 'garmin/resources/drawables/launcher_icon.png'
save(garmin, draw(icon, pngInfo(readFileSync(join(ROOT, garmin))).width))

const splashes = [
  ...readdirSync(join(ROOT, RES)).filter(d => d.startsWith('drawable')).map(d => `${RES}/${d}/splash.png`),
  ...readdirSync(join(ROOT, 'ios/App/App/Assets.xcassets/Splash.imageset')).filter(f => f.endsWith('.png')).map(f => 'ios/App/App/Assets.xcassets/Splash.imageset/' + f),
]
const drawn = new Map()
for (const rel of splashes) {
  const { width, height } = pngInfo(readFileSync(join(ROOT, rel)))
  const size = width + 'x' + height
  if (!drawn.has(size)) drawn.set(size, splash(width, height))
  save(rel, drawn.get(size))
}
console.log(`default icons and ${splashes.length} splash screens written`)
