// Decorative SVGs inherit the control's color. Its text supplies the label.
const paths = {
  about: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2Z',
  projects: 'M2 7V5a2 2 0 0 1 2-2h5l3 3h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2ZM2 10h20',
  project: 'M4 4h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2V6q0-2 2-2ZM2 9h20M6 6.5h.1M9 6.5h.1',
  skills: 'M12 2 2 7l10 5 10-5ZM2 12l10 5 10-5M2 17l10 5 10-5',
  certification: 'M19 9a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM8 15l-1 7 5-3 5 3-1-7M9 9l2 2 4-4',
  email: 'M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2ZM3 7l9 6 9-6',
  external: 'M5 19 19 5M7 5h12v12',
  github: 'M12 1a11 11 0 0 0-3.48 21.44c.55.1.75-.24.75-.53v-2c-3.06.66-3.7-1.3-3.7-1.3-.5-1.27-1.22-1.61-1.22-1.61-1-.68.08-.67.08-.67 1.1.08 1.68 1.14 1.68 1.14.98 1.68 2.57 1.2 3.2.92.1-.71.38-1.2.7-1.47-2.44-.28-5.01-1.22-5.01-5.44 0-1.2.43-2.19 1.13-2.96-.11-.28-.49-1.4.11-2.92 0 0 .93-.3 3.03 1.13a10.6 10.6 0 0 1 5.52 0c2.1-1.43 3.02-1.13 3.02-1.13.6 1.52.23 2.64.11 2.92.71.77 1.14 1.76 1.14 2.96 0 4.23-2.58 5.16-5.03 5.43.39.34.75 1.02.75 2.05v2.95c0 .3.2.64.76.53A11 11 0 0 0 12 1Z',
  linkedin: 'M4 2h16q2 0 2 2v16q0 2-2 2H4q-2 0-2-2V4q0-2 2-2ZM5 9h3v10H5ZM6.5 4.5a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 1 0 0-3.4ZM10 9h3v1.4C14 8 19.5 8 19.5 13v6h-3v-5c0-3.2-3.5-3-3.5 0v5h-3Z',
  discord: 'M5 5q2-1 4.5-1.5l.7 1.5h3.6l.7-1.5Q17 4 19 5q4 6 4 12-2.6 2.2-6.1 3.2l-1.3-2 1.7-.9-.4-.4a13 13 0 0 1-9.8 0l-.4.4 1.7.9-1.3 2Q3.6 19.2 1 17 1 11 5 5Zm3.5 5a1.9 2.3 0 1 0 0 4.6 1.9 2.3 0 1 0 0-4.6Zm7 0a1.9 2.3 0 1 0 0 4.6 1.9 2.3 0 1 0 0-4.6Z',
}

export function icon(name) {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  const path = document.createElementNS(ns, 'path')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('aria-hidden', 'true')
  if (['github', 'linkedin', 'discord'].includes(name)) {
    svg.classList.add('brand')
    path.setAttribute('fill-rule', 'evenodd')
  }
  path.setAttribute('d', paths[name])
  svg.append(path)
  return svg
}
