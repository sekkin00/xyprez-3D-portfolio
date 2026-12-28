import { assetUrl } from './assets.js'
import { about, certificationItems, certifications, contact, labels, site, skills } from './content.js'
import { projects } from './projects.js'
import { icon } from './icons.js'

function element(tag, className, text) {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text) node.textContent = text
  return node
}

function link(label, url) {
  const anchor = element('a', 'external', label)
  anchor.href = url
  anchor.target = '_blank'
  anchor.rel = 'noopener noreferrer'
  anchor.append(icon('external'))
  return anchor
}

function tags(items) {
  const list = element('ul', 'tags')
  for (const item of items) list.append(element('li', '', item))
  return list
}

function aboutView() {
  const section = element('section', 'about')
  const facts = element('dl', 'facts')
  for (const fact of about.facts) {
    const pair = element('div')
    pair.append(element('dt', '', fact.label), element('dd', '', fact.value))
    facts.append(pair)
  }
  section.append(element('h3', '', site.name), ...about.bio.map(text => element('p', '', text)), facts)
  return section
}

function previewImage(image, width = 600, height = 300) {
  const img = element('img')
  img.loading = 'lazy'
  img.decoding = 'async'
  img.width = image.width ?? width
  img.height = image.height ?? height
  img.src = assetUrl(`images/${image.src}`)
  img.alt = image.alt
  return img
}

function gallery(images) {
  const frame = element('div', 'gallery')
  const strip = element('div', 'previews')
  strip.tabIndex = 0
  strip.setAttribute('role', 'region')
  strip.setAttribute('aria-label', labels.gallery)
  for (const image of images) strip.append(previewImage(image))
  frame.append(strip)

  if (images.length < 2) return frame

  const controls = element('div', 'gallery-controls')
  const dots = element('div', 'dots')
  const current = () => Math.round(strip.scrollLeft / strip.clientWidth)
  function goTo(index) {
    const next = (index + images.length) % images.length
    strip.scrollTo({ left: next * strip.clientWidth })
  }

  function arrow(direction, step) {
    const button = element('button', 'round-button ' + direction)
    button.setAttribute('aria-label', labels[direction])
    button.addEventListener('click', () => goTo(current() + step))
    return button
  }
  images.forEach((image, index) => {
    const dot = element('button')
    dot.setAttribute('aria-label', `${index + 1} — ${image.alt}`)
    dot.setAttribute('aria-current', String(index === 0))
    dot.addEventListener('click', () => goTo(index))
    dots.append(dot)
  })
  controls.append(arrow('previous', -1), dots, arrow('next', 1))
  frame.append(controls)

  // Follow swipes too, so the indicator always matches the visible image.
  strip.addEventListener('scroll', () => {
    const index = current()
    Array.from(dots.children).forEach((dot, i) => dot.setAttribute('aria-current', String(i === index)))
  })
  frame.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    goTo(current() + (event.key === 'ArrowLeft' ? -1 : 1))
  })
  return frame
}

// Both views use the same project data and repository link.
function projectCard(project, showDetails) {
  const card = element('article', 'project-card')
  if (showDetails) {
    card.append(previewImage(project.images[0]), element('h3', '', project.title))
  } else {
    card.append(gallery(project.images))
  }
  const paragraphs = project.summary.split('\n\n')
  const copy = element('div', 'summary')
  for (const text of showDetails ? paragraphs.slice(0, 1) : paragraphs) {
    copy.append(element('p', '', text))
  }
  card.append(copy, tags(project.tech))
  const actions = element('div', 'actions')
  if (showDetails) {
    const button = element('button', '', labels.details)
    button.setAttribute('aria-label', `${labels.details} — ${project.title}`)
    button.addEventListener('click', showDetails)
    actions.append(button)
  }
  actions.append(link(labels.repository, project.repository))
  if (project.demoUrl?.trim()) actions.append(link(labels.liveDemo, project.demoUrl))
  card.append(actions)
  return card
}

const certificatePreviews = {
  'google ai essentials': 'Google_AI_Essentials',
  'google ai professional': 'Google_AI',
  'python essentials 1': 'PythonEssentials1Update20260728-21-xdajwn',
  'linux essentials': 'LinuxEssentialsUpdate20261101-20-j5ncwx',
  'ccna: switching, routing, and wireless essentials': 'CCNA Switching, Routing, and Wireless Essentials',
  'ccna: enterprise networking, security, and automation': 'CCNA Enterprise Networking, Security, and Automation',
}

function certificateImage(item) {
  const title = item.title.trim()
  const file = certificatePreviews[title.toLowerCase()]
  if (!file) return previewImage(item.image, 640, 440)
  return previewImage({ src: `certifications/${file}.png`, alt: title }, 1584, 1224)
}

function certificationView(item) {
  const section = element('section', 'certification')
  const meta = element('div', 'credential-meta')
  meta.append(tags([item.type]), element('h3', '', item.issuer), element('span', 'date', item.date),
    element('p', '', item.description))
  section.append(certificateImage(item), meta)
  return section
}

function credentials(items) {
  const list = element('ul', 'credentials')
  for (const item of items) {
    const row = element('li')
    row.append(certificateImage(item), element('strong', '', item.title), element('span', '', item.issuer),
      element('span', 'date', item.date))
    list.append(row)
  }
  return list
}

function groups(data, renderList) {
  const container = element('div', 'groups')
  for (const group of data) {
    const section = element('section')
    section.append(element('h3', '', group.title), renderList(group.items))
    container.append(section)
  }
  return container
}

function contactView() {
  const section = element('section', 'contact')
  section.append(element('p', '', contact.message))
  const email = { label: contact.email, url: 'mailto:' + contact.email }
  for (const [name, profile] of Object.entries({ email, ...contact.links })) {
    const row = link(profile.label, profile.url)
    row.prepend(icon(name))
    section.append(row)
  }
  return section
}

export function createOverlay(onOpen) {
  const dialog = document.querySelector('#overlay')
  const title = dialog.querySelector('h2')
  const body = dialog.querySelector('.overlay-body')
  const close = dialog.querySelector('.close')
  const badge = element('span', 'badge')
  title.before(badge)
  close.setAttribute('aria-label', labels.close)

  // Include long text-only views in the Tab order for keyboard scrolling.
  function updateScrollFocus() {
    body.tabIndex = body.scrollHeight > body.clientHeight ? 0 : -1
  }
  new ResizeObserver(updateScrollFocus).observe(body)

  const views = {
    about: aboutView,
    project: index => projectCard(projects[index]),
    projects() {
      const grid = element('div', 'project-grid')
      projects.forEach((project, index) => {
        grid.append(projectCard(project, () => open('project', index)))
      })
      return grid
    },
    skills: () => groups(skills, tags),
    certifications: () => groups(certifications, credentials),
    certification: index => certificationView(certificationItems[index]),
    contact: contactView,
  }

  function open(type, index = 0) {
    dialog.dataset.view = type
    const symbol = { contact: 'email', certifications: 'certification' }[type] ?? type
    badge.replaceChildren(icon(symbol))
    if (type === 'project') title.textContent = projects[index].title
    else if (type === 'certification') title.textContent = certificationItems[index].title
    else title.textContent = labels[type]
    body.replaceChildren(views[type](index))
    body.scrollTop = 0
    if (!dialog.open) {
      onOpen()
      // Native modal dialogs handle Escape, background inertness and focus return.
      dialog.showModal()
    }
    updateScrollFocus()
    close.focus({ preventScroll: true })
  }

  close.addEventListener('click', () => dialog.close())
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close()
  })

  // Release gallery nodes and listeners once the closing transition ends.
  dialog.addEventListener('close', async () => {
    await Promise.allSettled(dialog.getAnimations().map(animation => animation.finished))
    if (!dialog.open) body.replaceChildren()
  })

  // Wrap Tab at the boundaries, including dialogs with only a close button.
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return
    const stops = dialog.querySelectorAll('button, a[href], [tabindex="0"]')
    const first = stops[0]
    const last = stops[stops.length - 1]
    if (document.activeElement === (event.shiftKey ? first : last)) {
      event.preventDefault()
      const next = event.shiftKey ? last : first
      next.focus()
    }
  })

  return open
}
