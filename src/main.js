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
async function openOverlay(type, index) {
  // Load the gallery and icons only on the first visit to a section.
  overlay ??= import('./overlay.js').then(module => module.createOverlay(() => hideHint?.()))
  const open = await overlay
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
  if (document.querySelector('dialog').open) hideHint()
})
