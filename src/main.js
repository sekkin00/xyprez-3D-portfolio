import './style.css'
import { setupSky } from './atmosphere.js'
import { site } from './content.js'
import { loadRoom } from './loading.js'
import { createOverlay } from './overlay.js'

setupSky()
document.title = `${site.name} | ${site.title}`
const canvas = document.querySelector('canvas')
canvas.setAttribute('aria-label', site.roomDescription)

loadRoom(canvas).then(result => {
  if (!result) return
  const { hideHint, startInteraction } = result
  const openOverlay = createOverlay(hideHint)
  startInteraction({ hideHint, openOverlay })
})
