import { readFile, writeFile } from 'node:fs/promises'
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { dedup, meshopt, prune, simplifyPrimitive, textureCompress, weld } from '@gltf-transform/functions'
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'
import sharp from 'sharp'

const source = 'source/room_full.glb'
const output = 'public/models/room.optimized.glb'
const specialNames = [
  'water', 'water_shadow', 'seabed_texture', 'Cube.004',
  'ABOUT(TEXT)', 'PROJECT(TEXT)', 'CONTACT(TEXT)',
]

// Use the PRD table so the script checks the same hotspot names as the site.
const prd = await readFile('PRD.md', 'utf8')
const hotspots = [...prd.matchAll(/^\| `(HS_\w+)`/gim)].map(match => match[1].toLowerCase())
if (!hotspots.length) throw new Error('Missing hotspot table in PRD.md')
const papers = Array.from({ length: 7 }, (_, i) => `hs_cert_0${i + 1}`)
const required = new Set([...hotspots, ...papers])
const screens = ['monitor_left_screen', 'monitor_right_screen']

function checkNames(root) {
  const names = root.listNodes().filter(node => node.getMesh()).map(node => node.getName())
  const lowerNames = names.map(name => name.toLowerCase())
  const missing = [
    ...[...required].filter(name => !lowerNames.includes(name)),
    ...screens.filter(screen => !lowerNames.some(name => name.includes(screen))),
    ...specialNames.filter(name => !names.includes(name)),
  ]
  if (missing.length) throw new Error(`Missing model nodes: ${missing.join(', ')}`)
}

function triangleCount(primitive) {
  return (primitive.getIndices() ?? primitive.getAttribute('POSITION')).getCount() / 3
}

await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready, MeshoptSimplifier.ready])
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'meshopt.encoder': MeshoptEncoder,
  'meshopt.decoder': MeshoptDecoder,
})
const document = await io.read(source)
const root = document.getRoot()
checkNames(root)
await document.transform(dedup(), prune({ keepLeaves: true }), weld())

// Dedup can make nodes share a mesh. Protect it if any of its users need it.
const protectedMeshes = new Set()
for (const node of root.listNodes()) {
  const name = node.getName()
  if (/^HS_/i.test(name) || specialNames.includes(name) || screens.some(s => name.toLowerCase().includes(s))) {
    protectedMeshes.add(node.getMesh())
  }
}

for (const mesh of root.listMeshes()) {
  if (protectedMeshes.has(mesh)) continue
  for (const primitive of mesh.listPrimitives()) {
    const triangles = triangleCount(primitive)
    if (triangles < 3000) continue
    // Preserve the narrow ridge and edges of the palm leaves.
    const palmLeaf = primitive.getMaterial()?.getName() === 'Material.094'
    const target = palmLeaf ? 12000 : Math.max(1200, Math.min(6500, triangles * 0.16))
    if (triangles <= target) continue
    simplifyPrimitive(primitive, {
      simplifier: MeshoptSimplifier,
      ratio: target / triangles,
      error: palmLeaf ? 0.00022 : 0.001,
      lockBorder: palmLeaf,
    })
  }
}

await document.transform(
  textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [2048, 2048], quality: 90 }),
  meshopt({ encoder: MeshoptEncoder, level: 'high', quantizePosition: 16 }),
)

// Decode and check the final bytes before replacing a working model.
const bytes = await io.writeBinary(document)
const result = (await io.readBinary(bytes)).getRoot()
checkNames(result)
let triangles = 0
for (const node of result.listNodes()) {
  for (const primitive of node.getMesh()?.listPrimitives() ?? []) {
    triangles += triangleCount(primitive)
  }
}
console.log(`${bytes.length} bytes, ${triangles} triangles, ${required.size + screens.length + specialNames.length} required nodes verified`)
if (bytes.length >= 10_000_000 || triangles >= 800_000) {
  throw new Error('Model exceeds the size or triangle budget. Output left unchanged.')
}
await writeFile(output, bytes)
