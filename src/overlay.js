import { about, certificationItems, certifications, contact, labels, projects, site, skills } from './content.js'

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
    facts.append(element('dt', '', fact.label), element('dd', '', fact.value))
  }
  section.append(element('h3', '', site.name), element('p', '', about.bio), facts)
  return section
}

function previewImage(image) {
  const img = element('img')
  img.src = `${import.meta.env.BASE_URL}images/${image.src}`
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

  if (images.length > 1) {
    for (const direction of ['previous', 'next']) {
      const button = element('button', 'round-button ' + direction)
      button.setAttribute('aria-label', labels[direction])
      button.addEventListener('click', () => {
        const current = Math.round(strip.scrollLeft / strip.clientWidth)
        const step = direction === 'next' ? 1 : -1
        const index = (current + step + images.length) % images.length
        strip.scrollTo({ left: index * strip.clientWidth })
      })
      frame.append(button)
    }
  }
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
  card.append(element('p', '', project.summary), tags(project.tech))
  const actions = element('div', 'actions')
  if (showDetails) {
    const button = element('button', '', labels.details)
    button.setAttribute('aria-label', `${labels.details} — ${project.title}`)
    button.addEventListener('click', showDetails)
    actions.append(button)
  }
  actions.append(link(labels.repository, project.repository))
  card.append(actions)
  return card
}

function certificationView(item) {
  const section = element('section', 'certification')
  const meta = element('div', 'credential-meta')
  meta.append(tags([item.type]), element('span', '', item.issuer), element('span', 'date', item.date))
  section.append(previewImage(item.image), meta, element('p', '', item.description))
  return section
}

function credentials(items) {
  const list = element('ul', 'credentials')
  for (const item of items) {
    const row = element('li')
    row.append(element('strong', '', item.title), element('span', '', item.issuer),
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
  const links = element('div', 'actions')
  for (const profile of Object.values(contact.links)) links.append(link(profile.label, profile.url))
  section.append(element('p', '', contact.message), link(contact.email, 'mailto:' + contact.email), links)
  return section
}

export function createOverlay(onOpen) {
  const dialog = document.querySelector('#overlay')
  const title = dialog.querySelector('h2')
  const body = dialog.querySelector('.overlay-body')
  const close = dialog.querySelector('.close')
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
