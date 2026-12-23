// A glTF can share a material, texture or geometry between several meshes.
export function resourcesOf(root) {
  const resources = new Set()
  root.traverse(object => {
    if (object.geometry) resources.add(object.geometry)
    if (object.isInstancedMesh) resources.add(object)
    if (object.shadow) resources.add(object.shadow)
    const materials = Array.isArray(object.material) ? object.material : [object.material]
    for (const material of materials) {
      if (!material) continue
      resources.add(material)
      for (const value of Object.values(material)) {
        if (value?.isTexture) resources.add(value)
      }
    }
  })
  return resources
}

export function disposeUnused(resources, keep = new Set()) {
  const images = new Set()
  for (const item of keep) {
    if (item.isTexture) images.add(item.image)
  }
  for (const item of resources) {
    if (keep.has(item)) continue
    item.dispose()
    if (item.isTexture && !images.has(item.image)) item.image?.close?.()
  }
  resources.clear()
}
