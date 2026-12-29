// Behaviour for the Yal site: the header's navigation sheet, the contents
// drawer and its scrollspy. The page is complete without any of this running, and nothing here
// talks to another site.

/* ------------------------------------------------------- one panel controller
   The navigation sheet and the contents drawer are the same object with different
   contents: one opener, one close button, Escape, a tap outside, focus held inside
   while open and handed back to the opener on close. Writing it once is the only
   way the two of them can stay indistinguishable to a reader.

   Both are CLOSED in CSS, so a panel is shut on first paint whatever this script
   does, and nothing is read back from storage to reopen one. */
const FOCUSABLE = 'a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])'

function panel({ opener, panelEl, flag, closeBtn }) {
  if (!opener || !panelEl) return null
  const body = document.body
  let lastFocus = null

  const isOpen = () => body.classList.contains(flag)

  const set = open => {
    if (open === isOpen()) return
    if (open) lastFocus = document.activeElement
    // The panels hang from the bar's real bottom edge: on the home page the App Store
    // bar sits above it at the top of the page, and a notch can add a safe area.
    if (open) {
      const navEl = document.querySelector('nav')
      if (navEl) document.documentElement.style.setProperty('--nav-b', Math.max(0, Math.round(navEl.getBoundingClientRect().bottom)) + 'px')
    }
    body.classList.toggle(flag, open)
    opener.setAttribute('aria-expanded', String(open))
    panelEl.setAttribute('aria-hidden', String(!open))
    // The panel scrolls on its own; letting the page scroll behind it is the classic
    // menu bug where the reader loses their place on close.
    body.style.overflow = open ? 'hidden' : ''
    document.documentElement.style.overflow = open ? 'hidden' : ''
    if (open) {
      // The close button first: it is the answer to "how do I get out of this".
      const first = panelEl.querySelector(closeBtn) || panelEl.querySelector(FOCUSABLE)
      first && first.focus({ preventScroll: true })
    } else if (lastFocus && document.contains(lastFocus)) {
      lastFocus.focus({ preventScroll: true })
    }
  }

  opener.addEventListener('click', e => { e.stopPropagation(); set(!isOpen()) })
  panelEl.querySelector(closeBtn)?.addEventListener('click', () => set(false))
  // Tapping a link inside navigates, so the panel has to get out of the way,
  // in-page anchors especially, which do not reload anything.
  panelEl.addEventListener('click', e => { if (e.target.closest('a')) set(false) })
  // The scrim is body::after, so it has no element of its own to listen on. A click
  // that lands outside both the panel and its opener is a click on the scrim.
  document.addEventListener('click', e => {
    if (!isOpen()) return
    if (e.target.closest('#' + panelEl.id) || e.target.closest('#' + opener.id)) return
    set(false)
  })
  document.addEventListener('keydown', e => {
    if (!isOpen()) return
    if (e.key === 'Escape') { e.preventDefault(); set(false); return }
    if (e.key !== 'Tab') return
    // Focus trap: Tab cycles inside the open panel instead of wandering the page
    // behind the scrim, where nothing is clickable anyway.
    const items = [...panelEl.querySelectorAll(FOCUSABLE)].filter(el => el.offsetParent !== null)
    if (!items.length) return
    const first = items[0]
    const last = items[items.length - 1]
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
  })
  return { set, isOpen }
}

;(() => {
  const nav = panel({
    opener: document.querySelector('.nav-toggle'),
    panelEl: document.getElementById('sitemenu'),
    flag: 'menu-open',
    closeBtn: '.nl'          // the hamburger itself is the ✕; focus the first link
  })
  const toc = panel({
    opener: document.querySelector('.toc-btn'),
    panelEl: document.getElementById('menu'),
    flag: 'contents-open',
    closeBtn: '.rail-close'
  })
  // Only one at a time: opening either closes the other, so there is never a
  // question of which panel a tap outside belongs to.
  document.querySelector('.nav-toggle')?.addEventListener('click', () => toc?.set(false))
  document.querySelector('.toc-btn')?.addEventListener('click', () => nav?.set(false))
  // Growing past the header breakpoint puts the links back in the bar, which would
  // leave the page scroll-locked behind a sheet nobody can see.
  addEventListener('resize', () => { if (innerWidth >= 1000) nav?.set(false) })

  // On a wide screen the docs and API pages show the contents as a fixed column
  // (body.dock in styles.css). It is not a closed drawer there, so it must not be
  // hidden from screen readers either.
  const menu = document.getElementById('menu')
  const wide = matchMedia('(min-width: 1200px)')
  const syncDock = () => {
    if (!menu || !document.body.classList.contains('dock')) return
    if (wide.matches) { toc?.set(false); menu.setAttribute('aria-hidden', 'false') }
    else if (!document.body.classList.contains('contents-open')) menu.setAttribute('aria-hidden', 'true')
  }
  syncDock()
  wide.addEventListener?.('change', syncDock)

  // An earlier build remembered an open rail across visits. It no longer does, and
  // the stale key would otherwise sit in the browser forever.
  try { localStorage.removeItem('og_rail') } catch (e) {}
})()

/* --------------------------------------------------------------- you are here
   Marked at runtime rather than baked into each page: that is what lets all four
   pages ship the byte-identical header the whole site is built around. Only links
   to a page (not to a section of one) can be "the page you are on". */
;(() => {
  const here = location.pathname.replace(/\/index\.html$/, '/')
  document.querySelectorAll('.nav-quick .ql, .navsheet .nl').forEach(a => {
    const href = a.getAttribute('href') || ''
    if (href.includes('#') || /^https?:/.test(href)) return
    if (new URL(a.href).pathname.replace(/\/index\.html$/, '/') === here) {
      a.setAttribute('aria-current', 'page')
    }
  })
})()

/* ------------------------------------------------------------------- scrollspy
   The topic rail marks the section under the reader. Position math on scroll, not
   an IntersectionObserver: the sections differ wildly in height, and "the last
   heading that scrolled past a third of the screen" is the answer people expect. */
;(() => {
  const links = [...document.querySelectorAll('.side-link[href^="#"]')]
  if (!links.length) return
  const pairs = links
    .map(a => [document.getElementById(a.getAttribute('href').slice(1)), a])
    .filter(([t]) => t)
  if (!pairs.length) return
  let lit = null
  let raf = 0
  const spy = () => {
    raf = 0
    const y = scrollY + innerHeight * .33
    let cur = null
    for (const [t, a] of pairs) {
      if (t.getBoundingClientRect().top + scrollY <= y) cur = a
    }
    if (cur === lit) return
    lit?.classList.remove('on')
    ;(lit = cur)?.classList.add('on')
  }
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(spy) }, { passive: true })
  addEventListener('resize', spy)
  spy()
})()

/* ------------------------------------------------------- reference contents
   The contents column of the reference pages (ref.css): the same "last heading past a third
   of the screen" rule as the drawer above. Its chapter opens to show its sections; on long
   pages (many sections) only the chapter being read shows them, so the column stays short. */
;(() => {
  const toc = document.querySelector('.ref-toc')
  if (!toc) return
  const links = [...toc.querySelectorAll('.ref-toc-a[href^="#"]')]
  const pairs = links.map(a => [document.getElementById(a.getAttribute('href').slice(1)), a]).filter(([t]) => t)
  if (!pairs.length) return
  if (toc.querySelectorAll('.ref-toc-sub').length > 24) toc.classList.add('is-collapsing')
  let lit = null, raf = 0
  const spy = () => {
    raf = 0
    const y = scrollY + innerHeight * .33
    let cur = pairs[0][1]
    for (const [t, a] of pairs) if (t.getBoundingClientRect().top + scrollY <= y) cur = a
    if (cur === lit) return
    lit?.classList.remove('is-on')
    toc.querySelectorAll('.ref-toc-group.is-open').forEach(g => g.classList.remove('is-open'))
    ;(lit = cur).classList.add('is-on')
    cur.closest('.ref-toc-group')?.classList.add('is-open')
    // keep the lit entry in view inside the column
    const r = cur.getBoundingClientRect(), b = toc.getBoundingClientRect()
    if (r.top < b.top || r.bottom > b.bottom) toc.scrollTop += r.top - b.top - b.height / 3
  }
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(spy) }, { passive: true })
  addEventListener('resize', spy)
  spy()
})()

/* ------------------------------------------------------------ chapter groups
   Where a rail has chapters with subchapters (.side-group / .side-subs), the group
   being read unfolds and the others stay closed, so a long contents list is never
   a wall. A no-op on the pages whose rail is a flat list. */
;(() => {
  const groups = [...document.querySelectorAll('.side-group')]
  if (!groups.length) return
  const openGroup = g => groups.forEach(x => x.classList.toggle('open', x === g))
  groups.forEach(g => {
    g.querySelector('.side-link')?.addEventListener('click', () => openGroup(g))
  })
  const target = a => a && document.getElementById(a.getAttribute('href').slice(1))
  const chapPairs = groups
    .map(g => [target(g.querySelector('.side-link[href^="#"]')), g])
    .filter(([t]) => t)
  const subPairs = [...document.querySelectorAll('.side-sub[href^="#"]')]
    .map(a => [target(a), a])
    .filter(([t]) => t)
  let raf = 0
  const spy = () => {
    raf = 0
    const y = scrollY + innerHeight * .33
    let curG = null
    for (const [t, g] of chapPairs) if (t.getBoundingClientRect().top + scrollY <= y) curG = g
    if (curG && !curG.classList.contains('open')) openGroup(curG)
    let curS = null
    for (const [t, a] of subPairs) if (t.getBoundingClientRect().top + scrollY <= y) curS = a
    subPairs.forEach(([, a]) => a.classList.toggle('on', a === curS && !!curS && curS.closest('.side-group') === curG))
  }
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(spy) }, { passive: true })
  spy()
})()
