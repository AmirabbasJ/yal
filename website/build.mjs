#!/usr/bin/env node
// Builds the website into dist/, ready for any static host:
//
//   SITE_ORIGIN=https://yal.example VITE_UPDATE_REPO=owner/repo CONTACT_EMAIL=me@example.com \\
//     node website/build.mjs [--no-demo]
//
// Copies website/, writes the real address, source repository and contact address into the pages
// (a line whose value is missing is left out) and builds the browser demo into dist/demo/. The demo
// needs `npm ci` in frontend/ and carries the 180 px exercise media only (catalogue/media/NOTICE.md).
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const out = path.join(root, 'dist')
const env = process.env
const origin = (env.SITE_ORIGIN || '').replace(/\/+$/, '')
const repo = env.VITE_UPDATE_REPO || ''
const contact = env.CONTACT_EMAIL || ''
for (const [name, value] of [['SITE_ORIGIN', origin], ['VITE_UPDATE_REPO', repo], ['CONTACT_EMAIL', contact]]) {
  if (!value) console.warn(`warning: ${name} is not set${name === 'VITE_UPDATE_REPO' ? ': the AGPL needs a link to the source before this goes public' : ''}`)
}

fs.rmSync(out, { recursive: true, force: true })
// Not part of the site: this script, the README and the sources of the routines library.
const skip = new Set(['build.mjs', 'README.md', 'routines'])
fs.cpSync(path.join(root, 'website'), out, { recursive: true, filter: f => !skip.has(path.relative(path.join(root, 'website'), f)) })

const fill = text => {
  if (origin) text = text.replaceAll('https://yal.example', origin)
  text = repo ? text.replaceAll('https://source.example', 'https://github.com/' + repo) : text.replace(/^.*data-needs="source".*\n/gm, '')
  return contact ? text.replaceAll('contact@yal.example', contact) : text.replace(/^.*data-needs="contact".*\n/gm, '')
}
for (const f of fs.readdirSync(out, { recursive: true })) {
  if (!/\.(html|xml|txt)$/.test(f)) continue
  const p = path.join(out, f)
  fs.writeFileSync(p, fill(fs.readFileSync(p, 'utf8')))
}
fs.copyFileSync(path.join(root, 'api/openapi.yaml'), path.join(out, 'openapi.yaml'))

if (!process.argv.includes('--no-demo')) {
  const run = (cmd, args, opt = {}) => execFileSync(cmd, args, { stdio: 'inherit', cwd: root, ...opt })
  run('npx', ['vite', 'build', '--outDir', path.join(out, 'demo'), '--emptyOutDir'], { cwd: path.join(root, 'frontend'), env: { ...env, VITE_DEMO: '1' } })
  run('node', ['scripts/catalogue/stage-media.mjs', path.join(out, 'demo')])
}
console.log('website in dist/')
