export const site = {
  name: 'Your Name',
  title: '3D Portfolio',
  roomDescription: 'A cozy bedroom and a wooden sign on a small island.',
  loading: 'Loading room',
  loadError: 'The room couldn’t load. Please try again.',
  retry: 'Try again',
  hint: "Hover and click things in the room to explore. There's a sign outside the room, too.",
  help: '?',
  helpLabel: 'Show exploration tip',
}

export const labels = {
  about: 'About me',
  projects: 'Projects',
  skills: 'Skills',
  certifications: 'Certifications & training',
  contact: 'Contact',
  close: 'Close dialog',
  repository: 'Repository',
  details: 'View project',
  gallery: 'Project previews',
  previous: 'Previous preview',
  next: 'Next preview',
}

export const about = {
  bio: 'I’m a student at Your School. This is a space for a short introduction about what I’m learning and what I like to build.',
  facts: [
    { label: 'Based in', value: 'Your City' },
    { label: 'Studying', value: 'Your Course' },
    { label: 'Interested in', value: 'Your Interests' },
  ],
}

const images = {
  day: { src: 'day.svg', alt: 'Illustrated green hills beside a lake in daylight' },
  sunset: { src: 'sunset.svg', alt: 'A coral sunset over the sea' },
  night: { src: 'night.svg', alt: 'A crescent moon above blue mountains' },
}

export const projects = [
  {
    title: 'Project One',
    summary: 'A sample gallery of illustrated landscapes, from morning light to sunset.',
    tech: ['HTML', 'CSS', 'JavaScript'],
    images: [images.day, images.sunset, images.night],
    repository: 'https://example.com/project-one',
  },
  {
    title: 'Project Two',
    summary: 'A sample color palette picker inspired by the changing colors of the sky.',
    tech: ['JavaScript', 'SVG'],
    images: [images.night, images.sunset, images.day],
    repository: 'https://example.com/project-two',
  },
]

export const skills = [
  { title: 'Technical', items: ['HTML', 'CSS', 'JavaScript', 'Three.js', 'Blender'] },
  { title: 'Other', items: ['Communication', 'Teamwork', 'Problem solving'] },
]

export const certifications = [
  {
    title: 'Certifications',
    items: [
      { title: 'Sample Certificate One', issuer: 'Example Academy', date: 'Month YYYY' },
      { title: 'Sample Certificate Two', issuer: 'Example Institute', date: 'Month YYYY' },
    ],
  },
  {
    title: 'Trainings',
    items: [
      { title: 'Sample Training', issuer: 'Example Training Center', date: 'Month YYYY' },
    ],
  },
  {
    title: 'Seminars',
    items: [
      { title: 'Sample Seminar', issuer: 'Example University', date: 'Month YYYY' },
    ],
  },
]

export const contact = {
  message: 'Have a question about a project? Send me an email or find me online.',
  email: 'your.name@example.com',
  links: [
    { label: 'GitHub', url: 'https://example.com/github' },
    { label: 'LinkedIn', url: 'https://example.com/linkedin' },
    { label: 'Discord', url: 'https://example.com/discord' },
  ],
}
