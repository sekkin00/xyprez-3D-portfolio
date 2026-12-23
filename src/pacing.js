// Keep the fractional time from the last display refresh. A 144 Hz display
// needs both two- and three-refresh gaps to average 60 rendered frames/sec.
export function createPacer() {
  let previous
  let deadline
  let rate

  return function due(now, fps) {
    const interval = 1000 / fps
    if (previous === undefined || now - previous > 100) deadline = now
    else if (rate !== fps) deadline = previous + interval
    rate = fps

    const late = now - deadline
    if (late < -0.5) return false
    previous = now
    // Treat tiny differences as a match (including 59.94 Hz and rounded timestamps).
    // Otherwise carry the overshoot, dropping whole missed frames after stalls.
    const remainder = late % interval
    const aligned = remainder < 0.5 || interval - remainder < 0.5
    deadline = now + interval - (aligned ? 0 : remainder)
    return true
  }
}
