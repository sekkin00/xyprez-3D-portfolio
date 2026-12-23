// Development only. Measure rendered frames, not every animation callback.
export function createFrameStats(renderer, dialog) {
  const canvas = renderer.domElement
  const panel = document.createElement('pre')
  panel.id = 'frame-stats'
  panel.setAttribute('aria-hidden', 'true')
  panel.style.cssText = `
    position: fixed; top: var(--safe-y); left: var(--safe-x); z-index: 4;
    margin: 0; padding: var(--md); border: none; border-radius: var(--corner);
    background: var(--ink); color: var(--cream); font: 13px/1.5 monospace;
    pointer-events: none; white-space: pre-wrap; max-width: 90vw;
  `
  // Keep the readout above the native dialog and its blurred backdrop.
  if (panel.showPopover) {
    panel.popover = 'manual'
    dialog.addEventListener('toggle', () => {
      if (!dialog.open || !panel.isConnected) return
      panel.hidePopover()
      panel.showPopover()
    })
  }

  let previous, lastRate
  let refresh = 0
  const intervals = []

  function reset() {
    previous = undefined
    refresh = 0
    intervals.length = 0
  }

  window.addEventListener('keydown', event => {
    if (event.repeat || event.ctrlKey || event.altKey || event.metaKey) return
    if (event.key.toLowerCase() !== 'f' || event.target.isContentEditable) return
    reset()
    if (panel.isConnected) panel.remove()
    else {
      document.body.append(panel)
      panel.showPopover?.()
    }
  })
  document.addEventListener('visibilitychange', reset)
  dialog.addEventListener('close', reset)

  return function show(level, drawing, rate, hz, monitor) {
    if (!panel.isConnected) return
    if (lastRate !== rate) reset()
    lastRate = rate
    const now = performance.now()
    if (drawing && previous !== undefined) {
      intervals.push(now - previous)
      if (intervals.length > 120) intervals.shift()
    }
    previous = drawing ? now : undefined
    if (now < refresh) return
    refresh = now + 350

    const sorted = intervals.slice().sort((a, b) => a - b)
    const p99 = sorted[Math.ceil(sorted.length * 0.99) - 1] ?? 0
    const total = intervals.reduce((sum, ms) => sum + ms, 0)
    const fps = drawing && total ? 1000 * intervals.length / total : 0
    const last = drawing ? intervals.at(-1) ?? 0 : 0
    const work = monitor.workMs === undefined ? '--' : monitor.workMs.toFixed(2)
    panel.textContent = [
      `${fps.toFixed(1)} FPS   ${last.toFixed(1)} ms   p99 ${p99.toFixed(1)} ms`,
      `${level.name}   DPR ${renderer.getPixelRatio()}   ${canvas.width} × ${canvas.height}`,
      `${hz} Hz   cap ${rate.toFixed(1)} FPS   avg work ${work} ms`,
      monitor.reason,
    ].join('\n')
  }
}
