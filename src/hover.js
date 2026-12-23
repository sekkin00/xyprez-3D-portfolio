import { Color, Group } from 'three'
import { gsap } from 'gsap'

const glow = new Color(0xffca79)

function prepareHover(room, target) {
  // Scale around the box center so a sign and its separate lettering move together.
  const pivot = new Group()
  target.box.getCenter(pivot.position)
  room.worldToLocal(pivot.position)
  room.add(pivot)
  for (const part of target.parts) pivot.attach(part)
  const homeY = pivot.position.y

  // Share clones within this hotspot only. Other objects keep their materials.
  const clones = new Map()
  function cloneMaterial(material) {
    if (!clones.has(material)) clones.set(material, material.clone())
    return clones.get(material)
  }
  pivot.traverse(mesh => {
    if (!mesh.isMesh) return
    mesh.material = Array.isArray(mesh.material)
      ? mesh.material.map(cloneMaterial)
      : cloneMaterial(mesh.material)
  })

  return function applyHover(amount, reduced) {
    const pop = reduced ? 0 : amount
    pivot.scale.setScalar(1 + 0.05 * pop)
    pivot.position.y = homeY + 0.05 * pop
    for (const [original, clone] of clones) {
      clone.emissive?.copy(original.emissive).lerp(glow, 0.4 * amount)
    }
  }
}

export function createHover(canvas, room, targets, requestRender) {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const effects = new Map()
  for (const target of targets) {
    effects.set(target, { amount: 0, apply: prepareHover(room, target) })
  }

  let active = null
  function animate(target, amount) {
    const effect = effects.get(target)
    gsap.to(effect, {
      amount,
      duration: motion.matches ? 0 : 0.22,
      ease: 'power2.out',
      overwrite: true,
      onUpdate() {
        effect.apply(effect.amount, motion.matches)
        requestRender()
      },
    })
  }

  motion.addEventListener('change', () => {
    if (active) animate(active, 1)
  })

  return function setHover(target) {
    if (active === target) return
    if (active) animate(active, 0)
    active = target
    if (active) animate(active, 1)
    canvas.style.cursor = active ? 'pointer' : ''
  }
}
