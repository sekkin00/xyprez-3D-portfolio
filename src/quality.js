import { divisor } from './pacing.js'

export const quality = {
  desktopWidth: 1024,
  warmupMs: 1500,
  cooldownMs: 10000,
  sampleMs: 500,
  slowMs: 3000,
  calmMs: 15000,
  slowFraction: 0.7,
  calmFraction: 0.35,
  fastIdleMs: 6,
  levels: [
    {
      name: 'high', ratio: 2, phone: 1.5, shadow: 4096, smallShadow: 2048,
      birds: 5, leaves: 9, haze: 4, active: 60, idle: 30, phoneActive: 60, phoneIdle: 30,
    },
    {
      name: 'balanced', ratio: 1.5, phone: 1.15, shadow: 2048, smallShadow: 1024,
      birds: 3, leaves: 6, haze: 3, active: 60, idle: 30, phoneActive: 30, phoneIdle: 20,
    },
    {
      name: 'low', ratio: 0.85, phone: 0.85, shadow: 1024, smallShadow: 512,
      birds: 2, leaves: 4, haze: 2, active: 30, idle: 20, phoneActive: 30, phoneIdle: 20,
    },
  ],
}

function isMobile() {
  return matchMedia('(pointer: coarse), (hover: none) and (max-width: 600px)').matches
}

export function displaySettings(level) {
  const phone = isMobile()
  return {
    ratio: Math.min(devicePixelRatio, phone ? level.phone : level.ratio),
    active: phone ? level.phoneActive : level.active,
    idle: phone ? level.phoneIdle : level.idle,
    phone,
  }
}

export function monitorQuality(apply) {
  const { levels, sampleMs, slowMs, calmMs } = quality
  const choice = new URLSearchParams(location.search).get('quality')
  const forced = levels.findIndex(level => level.name === choice)
  const mobile = isMobile()
  let index = forced >= 0 ? forced : mobile ? 1 : 0
  let lastChange = -Infinity
  let reason
  let fastIdle = false
  let workMs, readyAt, previous, previousBudget, batch
  let slowSince
  let calm = 0
  const recent = []
  // Remember the work that led to a promotion, in case that level proves too heavy.
  let promotedFrom
  const retryLimit = [Infinity, Infinity]

  function reset() {
    readyAt = previous = workMs = batch = undefined
    slowSince = undefined
    calm = 0
    recent.length = 0
  }

  function select(next, now, why) {
    if (next > index && promotedFrom !== undefined && now - lastChange < calmMs * 2) {
      retryLimit[index] = promotedFrom * 0.6
    }
    promotedFrom = next < index ? workMs : undefined
    index = next
    lastChange = now
    fastIdle = false
    reset()
    apply(levels[index])
    if (import.meta.env.DEV) {
      reason = why
      console.log('Quality level', levels[index].name, reason)
    }
  }

  // Half-second batches smooth privacy timer jitter. Compare frame gaps to
  // their intended budgets so a deliberate idle cap never looks like lag.
  function evaluate(now, hz) {
    recent.push(batch)
    if (recent.length > slowMs / sampleMs) recent.shift()
    const sum = key => recent.reduce((total, part) => total + part[key], 0)
    workMs = sum('work') / sum('frames')
    const frameMs = sum('elapsed') / sum('frames')
    const budget = sum('budget') / sum('frames')
    const full = recent.length === slowMs / sampleMs
    const late = frameMs > budget * 1.2

    if (full && index === 0 && !mobile) {
      // A small dead band prevents toggling around the 6 ms threshold.
      fastIdle = !late && workMs < quality.fastIdleMs - (fastIdle ? 0 : 0.5)
    }
    if (forced >= 0) return

    const higher = levels[index - 1]
    if (higher) {
      const target = mobile ? higher.phoneActive : higher.active
      const nextBudget = 1000 * divisor(hz, target) / hz
      const limit = Math.min(quality.calmFraction * nextBudget, retryLimit[index - 1])
      const comfortable = batch.work < limit * batch.frames && batch.elapsed < batch.budget * 1.08
      calm = comfortable ? calm + batch.elapsed : 0
    }
    // Start the clock after the first slow batch, not partway through it.
    const slow = batch.work > quality.slowFraction * batch.budget || batch.elapsed > batch.budget * 1.2
    if (slow) slowSince ??= now
    else slowSince = undefined
    if (!full || now - lastChange < quality.cooldownMs) return

    const sustained = slowSince !== undefined && now - slowSince >= slowMs
    const details = import.meta.env.DEV
      ? `${workMs.toFixed(1)} ms work, ${frameMs.toFixed(1)}/${budget.toFixed(1)} ms frame`
      : ''
    if (index < levels.length - 1 && sustained && (late || workMs > quality.slowFraction * budget)) {
      select(index + 1, now, import.meta.env.DEV ? `Slow ${slowMs / 1000}s, ${details}` : '')
    } else if (higher && calm >= calmMs) {
      select(index - 1, now, import.meta.env.DEV ? `Calm ${calmMs / 1000}s, ${details}` : '')
    }
  }

  function measure(now, rate, hz, render) {
    if (now - previous > 1000) reset()
    readyAt ??= now + quality.warmupMs
    if (now < readyAt) return render()

    if (batch) {
      batch.elapsed += now - previous
      batch.budget += previousBudget
      if (batch.elapsed >= sampleMs) {
        evaluate(now, hz)
        batch = undefined
        if (readyAt === undefined) return render() // Level just changed.
      }
    }
    batch ??= { frames: 0, elapsed: 0, work: 0, budget: 0 }
    previous = now
    previousBudget = 1000 / rate
    const start = performance.now()
    render()
    batch.work += performance.now() - start
    batch.frames++
  }

  const initial = forced >= 0 ? 'URL override' : mobile ? 'Mobile default' : 'Desktop default'
  select(index, -Infinity, import.meta.env.DEV ? initial : '')
  return {
    measure, reset,
    get fastIdle() { return fastIdle },
    get workMs() { return workMs },
    get reason() { return reason },
  }
}
