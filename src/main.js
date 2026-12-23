import './style.css'
import { site } from './content.js'
import { createScene } from './scene.js'

document.title = site.title
const canvas = document.querySelector('canvas')
canvas.setAttribute('aria-label', site.roomDescription)

createScene(canvas)
