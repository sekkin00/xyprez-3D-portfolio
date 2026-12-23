import { Box3, Vector3 } from 'three'
import { contact, resumePath } from './content.js'
import { hoverConfig } from './hover.js'

const { scales } = hoverConfig

// Leave view null for auto-framing, or replace "view: null" with the output of C.
export const hotspots = [
  { name: 'HS_monitor_right', section: 'Project 1', action: 'overlay', overlay: 'project', projectIndex: 0,
    view: null, hoverScale: scales.monitor },
  { name: 'HS_monitor_left', section: 'Project 2', action: 'overlay', overlay: 'project', projectIndex: 1,
    view: null, hoverScale: scales.monitor },
  { name: 'HS_cork_board', section: 'Certifications', action: 'overlay', overlay: 'certifications',
    view: null, hoverScale: scales.wall, wallAxis: 'z' },
  { name: 'HS_book', section: 'Skills', action: 'overlay', overlay: 'skills',
    view: null, hoverScale: scales.book },
  { name: 'HS_picture_frame', section: 'About Me', action: 'overlay', overlay: 'about',
    view: null, hoverScale: scales.wall, wallAxis: 'x' },
  { name: 'HS_printer', section: 'Download Resume', action: 'download', url: resumePath, view: null },
  { name: 'HS_github_logo', section: 'GitHub', action: 'external', url: contact.links.github.url,
    view: null, hoverScale: scales.logo, wallAxis: 'z' },
  { name: 'HS_discord_logo', section: 'Discord', action: 'external', url: contact.links.discord.url,
    view: null, hoverScale: scales.logo, wallAxis: 'z' },
  { name: 'HS_sign_about_button', section: 'About', action: 'overlay', overlay: 'about',
    view: null, text: 'ABOUT(TEXT)', hoverScale: scales.sign },
  { name: 'HS_sign_projects_button', section: 'Projects', action: 'overlay', overlay: 'projects',
    view: null, text: 'PROJECT(TEXT)', hoverScale: scales.sign },
  { name: 'HS_sign_contact_button', section: 'Contact', action: 'overlay', overlay: 'contact',
    view: null, text: 'CONTACT(TEXT)', hoverScale: scales.sign },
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
    let labelCenter
    if (hotspot.text) {
      const text = nodes.get(hotspot.text.toLowerCase())
      if (!text) {
        console.warn('Missing sign text:', hotspot.text)
      } else {
        // The post extends below the board, so aim at its lettering.
        const labelBox = new Box3().setFromObject(text, true)
        labelCenter = labelBox.getCenter(new Vector3())
        if (!node.getObjectById(text.id)) {
          parts.push(text)
          box.union(labelBox)
        }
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
    targets.push({ hotspot, parts, box, labelCenter })
  }
  return targets
}
