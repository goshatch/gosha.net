const daysOfWar = () => {
  const warStart = new Date('2022-02-24')
  const currentDate = new Date()

  return Math.round((currentDate - warStart) / (1000 * 60 * 60 * 24))
}

(function() {
  document.getElementById('war-days').innerHTML = `${daysOfWar()} days of war! `
})();

// Gallery slideshow: progressive enhancement over the stacked figures.
// Opt-in per project with `slideshow_enabled: true` frontmatter; desktop only.
// Without JS (or on mobile) the gallery stays a vertical stack.
(function() {
  if (!document.querySelector('main[data-slideshow]')) return
  // ponytail: checked once at load; resizing across the breakpoint needs a reload
  if (!matchMedia('(min-width: 768px) and (hover: hover)').matches) return

  const figures = g => [...g.querySelectorAll(':scope > figure')]
  const galleries = [...document.querySelectorAll('section.gallery:not(.mini):not(.col)')]
    .filter(g => figures(g).length > 1)

  const button = (className, textContent, ariaLabel) =>
    Object.assign(document.createElement('button'), { type: 'button', className, textContent, ariaLabel })

  // Absolute scrollLeft that centres figure f in gallery g. Absolute (not
  // scrollBy) so repeated calls are idempotent: Firefox stacks relative
  // scrolls onto ones still pending. Needs g to be the figures' offsetParent.
  const centre = (g, f) => f.offsetLeft + f.offsetWidth / 2 - g.clientWidth / 2

  // Index of the figure closest to the centre of the gallery.
  const current = g => {
    const dist = f => Math.abs(centre(g, f) - g.scrollLeft)
    const figs = figures(g)
    return figs.indexOf(figs.reduce((best, f) => dist(f) < dist(best) ? f : best))
  }

  const step = (g, dir) => {
    const target = figures(g)[current(g) + dir]
    if (target) g.scrollTo({ left: centre(g, target) })
  }

  galleries.forEach(g => {
    const viewer = document.createElement('div')
    viewer.className = 'gallery-viewer'
    g.before(viewer)

    const prev = button('gallery-prev', '←', 'Previous image')
    const next = button('gallery-next', '→', 'Next image')
    viewer.append(g, prev, next)

    // Mark the figure nearest the centre (CSS fades and blurs the rest);
    // no prev on the first figure, no next on the last.
    const update = () => {
      const figs = figures(g)
      const i = current(g)
      figs.forEach((f, j) => f.classList.toggle('is-current', j === i))
      const focused = document.activeElement
      prev.hidden = i === 0
      next.hidden = i === figs.length - 1
      // Hiding the focused button would drop focus to <body>; hand it over.
      if ((focused === prev || focused === next) && focused.hidden) (focused === prev ? next : prev).focus()
    }

    const first = g.querySelector('figure')
    const centreFirst = () => {
      g.scrollTo({ left: centre(g, first), behavior: 'instant' })
      update()
    }
    centreFirst()
    // The first figure's width changes when its image loads; Firefox
    // doesn't re-snap, so centre it again.
    const img = first.querySelector('img')
    if (img && !img.complete) img.addEventListener('load', centreFirst, { once: true })

    g.addEventListener('scroll', update, { passive: true })
    // Clicking a peeking neighbour brings it to the centre.
    g.addEventListener('click', e => {
      const f = e.target.closest('figure:not(.is-current)')
      if (f) g.scrollTo({ left: centre(g, f) })
    })
    prev.onclick = () => step(g, -1)
    next.onclick = () => step(g, 1)
  })

  document.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
    if (e.target.closest('input, textarea, select, [contenteditable]')) return
    // Only the slideshow under the middle of the viewport reacts.
    const mid = innerHeight / 2
    const g = [...document.querySelectorAll('.gallery-viewer > section.gallery')].find(g => {
      const r = g.getBoundingClientRect()
      return r.top < mid && r.bottom > mid
    })
    if (!g) return
    e.preventDefault()
    step(g, e.key === 'ArrowLeft' ? -1 : 1)
  })
})()
