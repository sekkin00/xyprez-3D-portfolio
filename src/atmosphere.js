export const atmosphere = {
  sky: '#acd7f1',
  horizon: '#fffaf1',  // Shared by the gradient and distance fog.
  haze: '#fffdf6',     // Six-digit hex so the edges can fade to zero alpha.
  fogStart: 6,         // Scene units past the orbit target.
  fogEnd: 16,
  opacity: 0.54,
  driftSpeed: 0.085,   // Radians per second.
  driftRange: 1.6,
  // Add or remove a row to change the layer count. Each is [x, y, z, width, height].
  layers: [
    [-4, 8, 17, 23, 6],
    [7, 9, 20, 22, 7],
    [16, 7, 9, 26, 6],
    [20, 10, -3, 21, 7],
  ],
}

// The loading screen and transparent canvas share a zoom-independent sky.
export function setupSky() {
  const { sky, horizon } = atmosphere
  document.documentElement.style.setProperty('--sky', `linear-gradient(${sky}, ${horizon} 52%)`)
}

// Overlap soft puffs once, then reuse the small image on every layer.
export function createHazeCanvas() {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 128
  const context = canvas.getContext('2d')
  for (const [x, y, radius] of [[62, 73, 54], [119, 61, 61], [174, 72, 51], [211, 83, 42]]) {
    const puff = context.createRadialGradient(x, y, 0, x, y, radius)
    puff.addColorStop(0, atmosphere.haze)
    puff.addColorStop(1, atmosphere.haze + '00')
    context.fillStyle = puff
    context.fillRect(0, 0, canvas.width, canvas.height)
  }
  return canvas
}
