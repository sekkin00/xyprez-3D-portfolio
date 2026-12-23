export const quality = {
  desktopWidth: 1024,
  sampleMs: 250,
  windowSize: 12,
  slowWindows: 2,
  cooldownMs: 10000,
  levels: [
    {
      name: 'high', ratio: 2, phone: 1.5, shadow: 4096, smallShadow: 2048,
      birds: 5, leaves: 9, haze: 4, active: 60, idle: 30, phoneActive: 45, phoneIdle: 24,
    },
    {
      name: 'balanced', ratio: 1.5, phone: 1.15, shadow: 2048, smallShadow: 1024,
      birds: 3, leaves: 6, haze: 3, active: 45, idle: 24, phoneActive: 30, phoneIdle: 20,
    },
    {
      name: 'low', ratio: 0.85, phone: 0.85, shadow: 1024, smallShadow: 512,
      birds: 2, leaves: 4, haze: 2, active: 30, idle: 20, phoneActive: 24, phoneIdle: 15,
    },
  ],
}

// Only read device settings at startup or on a real size/quality change.
export function displaySettings(level) {
  const phone = matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) <= 600
  return {
    ratio: Math.min(devicePixelRatio, phone ? level.phone : level.ratio),
    active: phone ? level.phoneActive : level.active,
    idle: phone ? level.phoneIdle : level.idle,
  }
}

export function monitorQuality(gl, apply) {
  // Missing hardware hints should never penalize a device.
  const cores = navigator.hardwareConcurrency || Infinity
  const memory = navigator.deviceMemory || Infinity
  let index = 0
  if (cores <= 4 || memory <= 4) index = 1
  if (cores <= 2 || memory <= 2) index = 2

  let nextSample = 0
  let samples = 0
  let overBudget = 0
  let slow = 0
  let timer = gl.getExtension('EXT_disjoint_timer_query_webgl2')
  let query
  let cpuMs

  function reset() {
    samples = overBudget = slow = 0
    if (query) gl.deleteQuery(query)
    query = null
    cpuMs = undefined
  }

  function select() {
    const level = quality.levels[index]
    apply(level)
    if (import.meta.env.DEV) console.log('Quality level', level.name, 'pixel ratio', displaySettings(level).ratio)
  }

  function record(now, workMs, budget) {
    if (workMs > budget * 1.1) overBudget++
    if (++samples < quality.windowSize) return

    // Require two bad windows. Use a lower threshold to stay in the slow state.
    const threshold = slow ? 0.6 : 0.75
    slow = overBudget / samples >= threshold ? slow + 1 : 0
    samples = overBudget = 0
    if (slow < quality.slowWindows) return

    // Only step down within a session. Ignore the cost of resizing the buffers.
    index++
    reset()
    nextSample = now + quality.cooldownMs
    select()
  }

  function measure(now, budget, render) {
    if (index === quality.levels.length - 1 || now < nextSample) return render()
    // Don't join two short runs separated by a dialog or static view.
    if (now - nextSample > 1000) reset()
    nextSample = now + quality.sampleMs

    // Read the previous sample before drawing. No blocking GPU readbacks,
    // and any change of pixel ratio happens before the new frame is drawn.
    if (cpuMs !== undefined) {
      let gpuMs = 0
      if (query) {
        if (!gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE)) return render()
        if (!gl.getParameter(timer.GPU_DISJOINT_EXT)) {
          gpuMs = gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6
        }
      }
      record(now, Math.max(cpuMs, gpuMs), budget)
      if (cpuMs === undefined) return render()
    }

    if (timer) {
      query ??= gl.createQuery()
      if (query) gl.beginQuery(timer.TIME_ELAPSED_EXT, query)
    }
    const start = performance.now()
    render()
    cpuMs = performance.now() - start
    if (query) gl.endQuery(timer.TIME_ELAPSED_EXT)
  }

  select()
  document.addEventListener('visibilitychange', reset)
  gl.canvas.addEventListener('webglcontextrestored', () => {
    timer = gl.getExtension('EXT_disjoint_timer_query_webgl2')
  })
  return { measure, reset }
}
