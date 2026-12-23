export const resumePath = 'resume.pdf'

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
  back: 'Back',
  paperHint: 'Click a paper to view it',
  viewAll: 'View all certifications',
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
    screenshot: { src: 'project-one.svg', alt: 'Sample landscape gallery' },
    images: [images.day, images.sunset, images.night],
    repository: 'https://example.com/project-one',
  },
  {
    title: 'Project Two',
    summary: 'A sample color palette picker inspired by the changing colors of the sky.',
    tech: ['JavaScript', 'SVG'],
    screenshot: { src: 'project-two.svg', alt: 'Sample color palette picker' },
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
      {
        id: 'certificate-one',
        title: 'Sample Certificate One',
        issuer: 'Example Academy',
        date: 'Month YYYY',
        type: 'certification',
        description: 'A sample certificate for a course in web design.',
        image: { src: 'certificate-one.svg', alt: 'Sample certificate with a sage ribbon' },
      },
      {
        id: 'certificate-two',
        title: 'Sample Certificate Two',
        issuer: 'Example Institute',
        date: 'Month YYYY',
        type: 'certification',
        description: 'A sample certificate for a course in programming.',
        image: { src: 'certificate-two.svg', alt: 'Sample certificate with a coral ribbon' },
      },
      {
        id: 'certificate-three',
        title: 'Sample Certificate Three',
        issuer: 'Example School',
        date: 'Month YYYY',
        type: 'certification',
        description: 'A sample certificate for an introductory course in accessibility.',
        image: { src: 'certificate-one.svg', alt: 'Sample certificate with a sage ribbon' },
      },
      {
        id: 'certificate-four',
        title: 'Sample Certificate Four',
        issuer: 'Example College',
        date: 'Month YYYY',
        type: 'certification',
        description: 'A sample certificate for a course in 3D modeling.',
        image: { src: 'certificate-two.svg', alt: 'Sample certificate with a coral ribbon' },
      },
    ],
  },
  {
    title: 'Trainings',
    items: [
      {
        id: 'training-one',
        title: 'Sample Training',
        issuer: 'Example Training Center',
        date: 'Month YYYY',
        type: 'training',
        description: 'A sample workshop on building a simple web page.',
        image: { src: 'training.svg', alt: 'Sample training record with a checklist' },
      },
      {
        id: 'training-two',
        title: 'Sample Training Two',
        issuer: 'Example Studio',
        date: 'Month YYYY',
        type: 'training',
        description: 'A sample training session on building an interactive scene.',
        image: { src: 'training.svg', alt: 'Sample training record with a checklist' },
      },
      {
        id: 'training-three',
        title: 'Sample Training Three',
        issuer: 'Example Lab',
        date: 'Month YYYY',
        type: 'training',
        description: 'A sample workshop on testing website layouts.',
        image: { src: 'training.svg', alt: 'Sample training record with a checklist' },
      },
    ],
  },
  {
    title: 'Seminars',
    items: [
      {
        id: 'seminar-one',
        title: 'Sample Seminar',
        issuer: 'Example University',
        date: 'Month YYYY',
        type: 'seminar',
        description: 'A sample seminar on presenting a portfolio.',
        image: { src: 'seminar.svg', alt: 'Sample seminar record with a presentation board' },
      },
      {
        id: 'seminar-two',
        title: 'Sample Seminar Two',
        issuer: 'Example Campus',
        date: 'Month YYYY',
        type: 'seminar',
        description: 'A sample seminar on choosing a color palette.',
        image: { src: 'seminar.svg', alt: 'Sample seminar record with a presentation board' },
      },
    ],
  },
]

// Paper numbers follow the order of the grouped list.
export const certificationItems = certifications.flatMap(group => group.items)

export const contact = {
  message: 'Have a question about a project? Send me an email or find me online.',
  email: 'your.name@example.com',
  links: {
    github: { label: 'GitHub', url: 'https://example.com' },
    linkedin: { label: 'LinkedIn', url: 'https://example.com' },
    discord: { label: 'Discord', url: 'https://example.com' },
  },
}
