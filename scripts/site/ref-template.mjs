// The website's shared header and footer, and the reference layout of the API page.
//
// applyChrome(html) puts the header and footer into a page; applyRef(html) also gives it a contents
// column built from its own h2/h3 (scripts/build-api-docs.mjs uses it for website/api.html). Both can
// run on their own output. Styles: website/styles.css and ref.css. Behaviour: website/site.js.
// data-needs="source" / "contact": website/build.mjs fills these in, or drops them.

export const HEADER = `<nav><div class="wrap nav-in" lang="fa" dir="rtl">
  <a class="brand" href="/" aria-label="یل">
    <svg class="brand-mark" viewBox="25 17 140 94" aria-hidden="true"><path d="M25 88 L67 25 Q72 17 83 17 H113 L72 88 Q67 97 55 97 H25 Z"/><path d="M76 111 L119 48 Q124 40 135 40 H165 L123 103 Q117 111 106 111 Z"/></svg><span class="brand-word">یل</span>
  </a>
  <div class="nav-quick">
    <a class="ql site" href="/#screens">داخل برنامه</a>
    <a class="ql site" href="/#features">امکانات</a>
    <a class="ql site" href="/#how">شروع کار</a>
    <a class="ql site" href="/#faq">پرسش‌ها</a>
    <a class="cta" href="/demo/">امتحان کن</a>
  </div>
  <button class="nav-toggle" id="navtoggle" aria-expanded="false" aria-controls="sitemenu" aria-label="منو">
    <span></span><span></span>
  </button>
</div></nav>

<!-- The header's links again, for the widths where the bar has room only for the logo. -->
<div class="navsheet" id="sitemenu" role="navigation" aria-label="صفحه‌ها" aria-hidden="true" lang="fa" dir="rtl">
  <div class="nl-rows">
    <a class="nl" href="/#screens">داخل برنامه</a>
    <a class="nl" href="/#features">امکانات</a>
    <a class="nl" href="/#how">شروع کار</a>
    <a class="nl" href="/#faq">پرسش‌ها</a>
  </div>
</div>`

export const FOOTER = `<footer><div class="wrap foot" lang="fa" dir="rtl">
  <span class="c">یل، نسخهٔ تغییریافتهٔ openGym · © 2026 Duarte Santos · <bdi>AGPL-3.0</bdi></span>
  <div class="links">
    <a href="/privacy.html">حریم خصوصی</a>
    <a data-needs="source" href="https://source.example" rel="noopener">کد منبع</a>
  </div>
</div></footer>`

export const REF_CSS = 'ref.css?v=5'

const MORE = [['/', 'Home'], ['/docs.html', 'Docs (Persian)'], ['/privacy.html', 'Privacy (Persian)']]
const strip = s => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
const slug = s => strip(s).toLowerCase().replace(/&[a-z]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48)

export function applyChrome(html) {
  return html
    .replace(/<nav><div class="wrap nav-in"[\s\S]*?<div class="navsheet"[\s\S]*?<\/div>\n<\/div>/, HEADER)
    .replace(/<footer>[\s\S]*?<\/footer>/, FOOTER)
}

/** The page's chapters: [{ id, label, subs: [{ id, label }] }], adding ids to headings that lack one. */
function chapters(body) {
  const used = new Set([...body.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]))
  const out = []
  let html = body
  // A heading without an id takes the id of the <section> it opens (the API page), else a slug.
  html = html.replace(/(<section[^>]*\sid="([^"]+)"[^>]*>\s*)?<(h[23])((?:\s[^>]*)?)>([\s\S]*?)<\/\3>/g, (all, sec, secId, tag, attrs, inner) => {
    if (/\sdata-toc="no"/.test(attrs)) return all
    let id = (attrs.match(/\sid="([^"]+)"/) || [])[1]
    let add = ''
    if (!id && secId && tag === 'h2') id = secId
    if (!id) {
      let base = slug(inner) || tag, n = 1; id = base
      while (used.has(id)) id = `${base}-${++n}`
      used.add(id); add = ` id="${id}"`
    }
    const label = (attrs.match(/\sdata-toc="([^"]+)"/) || [])[1] || strip(inner)
    if (tag === 'h2') out.push({ id, label, subs: [] })
    else if (out.length) out[out.length - 1].subs.push({ id, label })
    return add ? `${sec || ''}<${tag}${attrs}${add}>${inner}</${tag}>` : all
  })
  return { html, out }
}

const esc = s => s.replace(/"/g, '&quot;')

function tocNav(list, extra) {
  return `<nav class="ref-toc" aria-label="On this page">\n` + list.map(c =>
    `  <div class="ref-toc-group"><a class="ref-toc-a" href="#${c.id}">${c.label}</a>` +
    (c.subs.length ? `<div class="ref-toc-subs">${c.subs.map(s => `<a class="ref-toc-a ref-toc-sub" href="#${s.id}">${s.label}</a>`).join('')}</div>` : '') +
    `</div>\n`).join('') + (extra || '') + `</nav>`
}

function drawer(list) {
  return `<aside class="side" id="menu" aria-label="Contents" aria-hidden="true">
  <div class="side-top">
    <p class="side-title">Contents</p>
    <button class="rail-close" aria-label="Close contents"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button>
  </div>
  <p class="side-label">On this page</p>
` + list.map(c => `  <div class="side-group">\n    <a class="side-link" href="#${c.id}"><b>${c.label}</b></a>\n` +
    (c.subs.length ? `    <div class="side-subs">\n${c.subs.map(s => `      <a class="side-sub" href="#${s.id}">${s.label}</a>\n`).join('')}    </div>\n` : '') + `  </div>\n`).join('') +
  `  <p class="side-label">More</p>\n` + MORE.map(([h, t]) => `  <a class="side-link" href="${h}"><b>${t}</b></a>\n`).join('') + `</aside>`
}

/**
 * @param {string} html  a whole page
 * @param {{ extraClass?: string, tocExtra?: string }} [opt]  extraClass goes on the article
 *   (the API page keeps its own "api-main" rules); tocExtra is appended inside the contents column.
 */
export function applyRef(html, opt = {}) {
  const m = html.match(/<main id="main"[^>]*>([\s\S]*?)<\/main>/)
  if (!m) throw new Error('no <main id="main">')
  let body = m[1]
  // already a reference page: take the article's content back out (the toc is rebuilt)
  const art = body.match(/<article class="ref-doc[^"]*">([\s\S]*)<\/article>/)
  if (art) body = art[1]
  const { html: inner, out } = chapters(body)
  const cls = ['ref-doc', opt.extraClass || 'prose'].join(' ')
  const main = `<main id="main" class="wrap ref">\n${tocNav(out, opt.tocExtra)}\n<article class="${cls}">${inner.replace(/^\n*/, '\n')}</article>\n</main>`
  html = html.replace(m[0], main)
  html = html.replace(/<aside class="side"[^>]*>[\s\S]*?<\/aside>/, drawer(out))
  html = html.replace(/<body class="[^"]*">/, '<body class="topnav ref-page">')
  html = html.replace(/\n<link rel="stylesheet" href="[^"]*ref\.css\?v=\d+">/g, '')
  html = html.replace(/(<link rel="stylesheet" href="[^"]*styles\.css\?v=\d+">)/, `$1\n<link rel="stylesheet" href="${REF_CSS}">`)
  return applyChrome(html)
}
