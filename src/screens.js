import { assetUrl } from './assets.js'
import { Float32BufferAttribute, MathUtils, MeshBasicMaterial, SRGBColorSpace, TextureLoader, Vector3 } from 'three'
import { projects } from './projects.js'

// Rotation is clockwise in degrees. Use 0, 90, 180 or 270.
const orientation = {
  monitor_right_screen: { flipX: false, flipY: false, rotate: 0 },
  monitor_left_screen: { flipX: false, flipY: false, rotate: 0 },
}

function mapCorners(mesh) {
  // The export collapses all four UVs onto one row. Work on a private copy.
  const geometry = mesh.geometry.clone()
  const positions = geometry.getAttribute('position')
  const corners = []
  for (let i = 0; i < positions.count; i++) {
    const point = new Vector3().fromBufferAttribute(positions, i).applyMatrix4(mesh.matrixWorld)
    corners.push({ i, point })
  }

  // Viewed from the room (-Z), larger world X is the left edge.
  corners.sort((a, b) => b.point.y - a.point.y)
  const leftFirst = (a, b) => b.point.x - a.point.x
  const top = corners.slice(0, 2).sort(leftFirst)
  const bottom = corners.slice(2).sort(leftFirst)
  const uv = new Float32BufferAttribute(new Float32Array(8), 2)
  uv.setXY(top[0].i, 0, 0)
  uv.setXY(top[1].i, 1, 0)
  uv.setXY(bottom[0].i, 0, 1)
  uv.setXY(bottom[1].i, 1, 1)
  geometry.setAttribute('uv', uv)
  mesh.geometry = geometry
  return top[0].point.distanceTo(top[1].point) / top[0].point.distanceTo(bottom[0].point)
}

function fitScreen(map, aspect, { flipX, flipY, rotate }) {
  // Center-crop the longer dimension, swapping axes for a quarter turn.
  const imageAspect = map.image.width / map.image.height
  const ratio = (rotate % 180 ? 1 / aspect : aspect) / imageAspect
  map.colorSpace = SRGBColorSpace
  map.flipY = false
  map.center.set(0.5, 0.5)
  map.rotation = MathUtils.degToRad(rotate)
  map.repeat.set(Math.min(1, ratio) * (flipX ? -1 : 1), Math.min(1, 1 / ratio) * (flipY ? -1 : 1))
}

export async function setupScreens(targets) {
  const loader = new TextureLoader()
  await Promise.all(targets.map(async ({ hotspot, screen }) => {
    if (!screen) return
    const image = projects[hotspot.projectIndex].screenshot
    try {
      const map = await loader.loadAsync(assetUrl(`images/${image.src}`))
      fitScreen(map, mapCorners(screen), orientation[hotspot.screen])
      screen.material = new MeshBasicMaterial({ map, toneMapped: false, fog: false })
    } catch (error) {
      console.warn('Could not display screenshot on', hotspot.name, error)
    }
  }))
}
