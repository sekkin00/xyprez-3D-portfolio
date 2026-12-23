import './style.css'
import { site } from './content.js'
import { loadRoom } from './loading.js'

document.title = `${site.name} | ${site.title}`
const canvas = document.querySelector('canvas')
canvas.setAttribute('aria-label', site.roomDescription)

loadRoom(canvas)
