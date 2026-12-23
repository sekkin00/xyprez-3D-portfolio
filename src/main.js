import './style.css'
import { site } from './content.js'
import { loadRoom } from './loading.js'
import { createOverlay } from './overlay.js'

document.title = `${site.name} | ${site.title}`
const canvas = document.querySelector('canvas')
canvas.setAttribute('aria-label', site.roomDescription)

loadRoom(canvas).then(result => {
  if (!result) return
  const { hideHint, startInteraction } = result
  startInteraction(hotspot => {
    hideHint()
    console.log(hotspot.name)
  })
  const openOverlay = createOverlay(hideHint)

  if (import.meta.env.DEV) {
    const previews = ['about', 'project', 'projects', 'skills', 'certifications', 'contact']
    window.addEventListener('keydown', event => {
      if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return
      const type = previews[Number(event.key) - 1]
      if (type) openOverlay(type)
    })
  }
})
