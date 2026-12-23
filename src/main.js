import './style.css'
import { setupSky } from './atmosphere.js'
import { labels, resumePath, site } from './content.js'
import { loadRoom } from './loading.js'

setupSky()
document.title = `${site.name} | ${site.title}`
const description = document.createElement('meta')
description.name = 'description'
description.content = site.roomDescription
document.head.append(description)
const canvas = document.querySelector('canvas')
canvas.setAttribute('aria-label', site.roomDescription)
const sections = document.querySelector('#sections')
const list = sections.querySelector('ul')
const retry = sections.querySelector('button')
sections.querySelector('h1').textContent = site.name
retry.textContent = site.retry
retry.addEventListener('click', () => location.reload())

let overlay
let hideHint
function prepareOverlay() {
  overlay ??= import('./overlay.js').then(module => module.createOverlay(() => hideHint?.()))
  return overlay
}

async function openOverlay(type, index) {
  const open = await prepareOverlay()
  open(type, index)
}

// One set of controls serves both keyboard navigation and the 2D fallback.
for (const type of ['about', 'projects', 'skills', 'certifications', 'contact', 'resume']) {
  const item = document.createElement('li')
  const link = document.createElement('a')
  link.className = 'external'
  link.textContent = labels[type]
  if (type === 'resume') {
    link.href = import.meta.env.BASE_URL + resumePath
    link.download = resumePath
  } else {
    link.href = '#' + type
    link.setAttribute('aria-haspopup', 'dialog')
    link.addEventListener('click', event => {
      event.preventDefault()
      openOverlay(type)
    })
  }
  item.append(link)
  list.append(item)
}

function fallback(message) {
  document.body.classList.toggle('fallback', Boolean(message))
  sections.querySelector('p').textContent = message ?? ''
  retry.hidden = !message
  hideHint?.()
}

loadRoom(canvas, fallback).then(result => {
  if (!result) return
  hideHint = result.hideHint
  result.startInteraction({ hideHint, openOverlay })
  // Warm the small overlay chunk before the first camera glide finishes.
  const warm = () => prepareOverlay().catch(() => { overlay = null })
  if (window.requestIdleCallback) window.requestIdleCallback(warm, { timeout: 1500 })
  else setTimeout(warm, 100)
  if (document.querySelector('dialog').open) hideHint()
})
