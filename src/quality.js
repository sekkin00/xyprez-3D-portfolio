// Respect the existing phone shadow budget even on fast phones.
export const quality = {
  fps: 30,
  desktopWidth: 1024,
  sampleMs: 3000,
  slowFps: 24,
  slowWindows: 2,
  levels: [
    { name: 'high', ratio: 2, phone: 1.5, shadow: 4096, smallShadow: 2048, birds: 5, leaves: 9, haze: 4 },
    { name: 'balanced', ratio: 1.5, phone: 1.15, shadow: 2048, smallShadow: 1024, birds: 3, leaves: 6, haze: 3 },
    { name: 'low', ratio: 0.85, phone: 0.85, shadow: 1024, smallShadow: 512, birds: 2, leaves: 4, haze: 2 },
  ],
}

export function pixelRatio(level) {
  const phone = matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) <= 600
  return Math.min(devicePixelRatio, phone ? level.phone : level.ratio)
}

export function monitorQuality(apply) {
  const { levels, sampleMs, slowFps, slowWindows } = quality
  // Missing hardware hints should never penalize a device.
  const cores = navigator.hardwareConcurrency || Infinity
  const memory = navigator.deviceMemory || Infinity
  let index = 0
  if (cores <= 4 || memory <= 4) index = 1
  if (cores <= 2 || memory <= 2) index = 2
  let start, frames, slow

  function reset() {
    start = undefined
    frames = 0
    slow = 0
  }

  function select() {
    reset()
    const level = levels[index]
    apply(level)
    if (import.meta.env.DEV) console.log('Quality level', level.name, 'pixel ratio', pixelRatio(level))
  }

  // Count rendered frames, excluding pauses and intentionally static views.
  function sample(now) {
    if (index === levels.length - 1) return
    if (start === undefined) {
      start = now
      return
    }
    frames++
    const duration = now - start
    if (duration < sampleMs) return
    slow = frames * 1000 / duration < slowFps ? slow + 1 : 0
    frames = 0
    start = now
    if (slow >= slowWindows) {
      index++
      select()
    }
  }

  select()
  document.addEventListener('visibilitychange', reset)
  return { sample, reset }
}
