// Puts the shared header and footer (ref-template.mjs) into the hand-written pages:
//   node scripts/site/apply-template.mjs           rewrite website/*.html in place
//   node scripts/site/apply-template.mjs --check   fail if a page is not up to date
// website/api.html is written by scripts/build-api-docs.mjs, with the same header and footer.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { applyChrome } from './ref-template.mjs'

const web = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'website')
let stale = 0
for (const name of ['index.html', 'docs.html', 'privacy.html']) {
  const f = path.join(web, name)
  const before = fs.readFileSync(f, 'utf8')
  const after = applyChrome(before)
  if (after === before) continue
  if (process.argv.includes('--check')) { console.error(`${name} is not up to date: node scripts/site/apply-template.mjs`); stale++ } else { fs.writeFileSync(f, after); console.log(`${name} updated`) }
}
if (stale) process.exit(1)
