// Pick a whole number of display refreshes per draw (e.g. 144 / 2 = 72).
export function divisor(hz, target) {
  return Math.max(1, Math.round(hz / target))
}

export function createPacer() {
  let previous, ticks = 0
  let hz = 60
  const intervals = []

  function reset() {
    previous = undefined
    intervals.length = 0
    ticks = 0
  }

  function calibrate() {
    intervals.sort((a, b) => a - b)
    const median = intervals[Math.floor(intervals.length / 2)]
    // Refine the median for rounded timestamps. Exclude missed refreshes.
    const close = intervals.filter(ms => Math.abs(ms - median) <= median * 0.12)
    hz = Math.round(1000 * close.length / close.reduce((sum, ms) => sum + ms, 0))
  }

  function due(now, target) {
    const first = previous === undefined
    const gap = first ? 0 : now - previous
    previous = now
    // Sample every animation callback, including the ones we don't render.
    if (gap > 0 && intervals.length < 61) {
      intervals.push(gap)
      if (intervals.length === 61) calibrate()
    }
    // Count missed refreshes, but never queue catch-up frames.
    ticks += Math.max(1, Math.round(gap * hz / 1000))
    if (!first && ticks < divisor(hz, target)) return false
    ticks = 0
    return true
  }

  return { due, reset, get hz() { return hz } }
}
