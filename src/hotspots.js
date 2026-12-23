import { Box3, Vector3 } from 'three'
import { hoverConfig } from './hover.js'

const { scales } = hoverConfig

export const hotspots = [
  { name: 'HS_monitor_right', section: 'Project 1', action: 'project', cameraView: null, hoverScale: scales.monitor },
  { name: 'HS_monitor_left', section: 'Project 2', action: 'project', cameraView: null, hoverScale: scales.monitor },
  { name: 'HS_cork_board', section: 'Certifications', action: 'overlay', cameraView: null, hoverScale: scales.wall, wallAxis: 'z' },
  { name: 'HS_book', section: 'Skills', action: 'overlay', cameraView: null, hoverScale: scales.book },
  { name: 'HS_picture_frame', section: 'About Me', action: 'overlay', cameraView: null, hoverScale: scales.wall, wallAxis: 'x' },
  { name: 'HS_printer', section: 'Download Resume', action: 'download', cameraView: null },
  { name: 'HS_github_logo', section: 'GitHub', action: 'external', cameraView: null, hoverScale: scales.logo, wallAxis: 'z' },
  { name: 'HS_discord_logo', section: 'Discord', action: 'external', cameraView: null, hoverScale: scales.logo, wallAxis: 'z' },
  { name: 'HS_sign_about_button', section: 'About', action: 'overlay', cameraView: null, text: 'ABOUT(TEXT)', hoverScale: scales.sign },
  { name: 'HS_sign_projects_button', section: 'Projects', action: 'overlay', cameraView: null, text: 'PROJECT(TEXT)', hoverScale: scales.sign },
  { name: 'HS_sign_contact_button', section: 'Contact', action: 'overlay', cameraView: null, text: 'CONTACT(TEXT)', hoverScale: scales.sign },
]

const minSize = new Vector3(0.48, 0.5, 0.3)

export function findHotspots(room) {
  const nodes = new Map()
  room.updateMatrixWorld(true)
  room.traverse(node => {
    const name = node.userData.name || node.name
    if (name) nodes.set(name.toLowerCase(), node)
  })

  const targets = []
  for (const hotspot of hotspots) {
    const node = nodes.get(hotspot.name.toLowerCase())
    if (!node) {
      console.warn('Missing hotspot:', hotspot.name)
      continue
    }

    const parts = [node]
    const box = new Box3().setFromObject(node, true)
    if (hotspot.text) {
      const text = nodes.get(hotspot.text.toLowerCase())
      if (!text) {
        console.warn('Missing sign text:', hotspot.text)
      } else if (!node.getObjectById(text.id)) {
        parts.push(text)
        box.expandByObject(text, true)
      }
    }

    if (box.isEmpty()) {
      console.warn('Empty hotspot:', hotspot.name)
      continue
    }
    const center = box.getCenter(new Vector3())
    const size = box.getSize(new Vector3())
    // The shared minimum would widen the two neighboring logos too much.
    if (hotspot.name.endsWith('_logo')) size.multiplyScalar(1.09)
    else size.multiplyScalar(1.18).max(minSize)
    box.setFromCenterAndSize(center, size)
    targets.push({ hotspot, parts, box })
  }
  return targets
}
