import { site } from './content.js'

function setupHint() {
  const help = document.querySelector('#help')
  const hint = help.querySelector('#hint')
  const button = help.querySelector('button')
  let timer

  function hideHint() {
    clearTimeout(timer)
    hint.classList.remove('visible')
    hint.setAttribute('aria-hidden', 'true')
  }

  function showHint() {
    clearTimeout(timer)
    hint.removeAttribute('aria-hidden')
    hint.classList.add('visible')
    timer = setTimeout(hideHint, 10_000)
  }

  hint.textContent = site.hint
  button.textContent = site.help
  button.setAttribute('aria-label', site.helpLabel)
  button.addEventListener('click', showHint)
  document.addEventListener('click', event => {
    if (!button.contains(event.target)) hideHint()
  })
  help.hidden = false
  showHint()
  return hideHint
}

export async function loadRoom(canvas) {
  const screen = document.querySelector('#loading')
  const progress = screen.querySelector('progress')
  const percent = screen.querySelector('.percent')
  const status = screen.querySelector('[role="status"]')
  screen.querySelector('h1').textContent = site.name
  status.textContent = site.loading
  progress.setAttribute('aria-label', site.loading)

  function updateProgress({ loaded, total }) {
    // Without a Content-Length header, leave the native bar indeterminate.
    if (!total) return
    progress.value = loaded / total
    percent.textContent = Math.floor(progress.value * 100) + '%'
  }

  try {
    // Start the minimum display time alongside the download.
    const minimumTime = new Promise(resolve => setTimeout(resolve, 650))
    const { createScene } = await import('./scene.js')
    const { startInteraction } = await createScene(canvas, updateProgress)
    progress.value = 1
    percent.textContent = '100%'
    await minimumTime
    screen.classList.add('leaving')
    await Promise.allSettled(screen.getAnimations().map(animation => animation.finished))
    screen.remove()
    return { hideHint: setupHint(), startInteraction }
  } catch (error) {
    console.error(error)
    progress.hidden = true
    percent.textContent = ''
    status.textContent = site.loadError
    const retry = screen.querySelector('button')
    retry.textContent = site.retry
    retry.hidden = false
    retry.addEventListener('click', () => location.reload())
  }
}
