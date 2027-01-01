import { animate } from 'motion'

const desktop = matchMedia('(min-width: 920px)')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const toggle = document.querySelector<HTMLButtonElement>('#toggle')!
const list = document.querySelector<HTMLElement>('#coin-list')!
const dock = document.querySelector<HTMLElement>('.dock')!
let expanded = false
let transition: ReturnType<typeof animate> | undefined

function syncLayout() {
  transition?.stop()
  list.style.height = desktop.matches || expanded ? 'auto' : '0px'
  list.inert = !desktop.matches && !expanded
}

desktop.addEventListener('change', syncLayout)
reduced.addEventListener('change', syncLayout)
syncLayout()

export function setExpanded(open: boolean) {
  if (expanded === open) return
  expanded = open
  toggle.setAttribute('aria-expanded', String(open))
  if (desktop.matches) return

  transition?.stop()
  if (list.contains(document.activeElement)) toggle.focus({ preventScroll: true })
  list.inert = !open
  const start = list.offsetHeight
  const end = open ? list.scrollHeight : 0
  const from = window.scrollY
  const panelTop = toggle.getBoundingClientRect().top + from
  const bottom = list.getBoundingClientRect().top + from + end + 3 + dock.offsetHeight
  // Keep the heading visible on short screens, even if the rows need scrolling.
  const to = open ? Math.max(from, Math.min(panelTop - 12, bottom - innerHeight)) : from
  let follow = open
  const release = () => { follow = false }
  const listeners = new AbortController()
  for (const event of ['wheel', 'touchstart']) {
    window.addEventListener(event, release, { passive:true, signal:listeners.signal })
  }
  transition = animate(0, 1, {
    duration: reduced.matches ? 0 : 0.38,
    ease: [0.25, 0.8, 0.3, 1],
    onUpdate(progress) {
      list.style.height = (start + (end - start) * progress) + 'px'
      if (follow) window.scrollTo(0, from + (to - from) * progress)
    },
    onComplete() {
      listeners.abort()
      list.style.height = open ? 'auto' : '0px'
    },
    onStop() { listeners.abort() }
  })
}

toggle.onclick = () => setExpanded(!expanded)

export function pulse(element: Element) {
  if (!reduced.matches) {
    animate(element, { scale: [1, 1.09, 1] }, { duration: 0.23, ease: 'easeOut' })
  }
}
