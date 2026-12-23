export const resumePath = 'resume.pdf'

export const site = {
  pageTitle: 'Interactive 3D Portfolio',
  description: 'Explore a cozy island room in 3D. Open the desk monitors to browse projects, read certifications on the cork board, and discover skills and contact links.',
  previewImage: 'images/portfolio-preview.jpg',
  previewAlt: 'A sunny island with palm trees, an open bedroom, two monitors and a wooden pier.',
  name: 'Your Name',
  title: '3D Portfolio',
  roomDescription: 'A cozy bedroom and a wooden sign on a small island.',
  loading: 'Loading room',
  loadError: 'The room couldn’t load. Please try again.',
  retry: 'Try again',
  touchHint: "Tap things in the room to explore. There's a sign outside the room, too.",
  restoring: 'The room is reconnecting. You can still explore the sections below.',
  hint: "Hover and click things in the room to explore. There's a sign outside the room, too.",
  help: '?',
  helpLabel: 'Show exploration tip',
}

export const labels = {
  resume: 'Resume',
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
  liveDemo: 'Live demo',
  details: 'View project',
  gallery: 'Project previews',
  previous: 'Previous preview',
  next: 'Next preview',
}

export const about = {
  bio: [
    'Hello, I’m Your Name. This sample introduction leaves room for a few lines about Your Course at Your School and the kinds of projects you enjoy making.',
    'Use this paragraph to tell the story behind a project. What was the first sketch like? Pick one decision, describe the options you tried, and explain what changed when someone used the first version.',
    'Finish with something you’d like to explore next. This could be a question from Your Class, a new tool on your list, or an idea for a collaboration.',
  ],
  facts: [
    { label: 'Based in', value: 'Your City' },
    { label: 'Studying', value: 'Your Course' },
    { label: 'Interested in', value: 'Your Interests' },
  ],
}

const images = {
  island: {
    src: 'portfolio-island.webp', width: 2400, height: 1200,
    alt: 'Open bedroom on a palm-lined island with a wooden sign and a pier',
  },
  day: {
    src: 'day.svg',
    alt: 'Illustrated green hills beside a lake in daylight',
  },
  sunset: { src: 'sunset.svg', alt: 'A coral sunset over the sea' },
  night: { src: 'night.svg', alt: 'A crescent moon above blue mountains' },
  dawn: { src: 'dawn.svg', alt: 'Sunrise over a misty valley with two hot air balloons' },
  coast: { src: 'coast.svg', alt: 'A red and cream lighthouse on a grassy headland' },
}

export const projects = [
  {
    title: 'Project One',
    summary: `Project One is a sample gallery of five illustrated landscapes. Follow the light from sunrise in a quiet valley to the last sliver of moon above the mountains.

The idea behind this fictional project is to show a whole day in a few simple shapes. Each scene starts with a different silhouette, such as the curve of a hill or the roof of a lighthouse. Small details give the eye a place to rest. Look for a reflection on the water or a balloon drifting above the trees.

The sample gallery keeps the illustrations in the same frame so it’s easy to compare them. Try moving from one scene to the next and watching how the sky changes the colors of the land below.`,
    tech: ['HTML', 'CSS', 'JavaScript'],
    screenshot: { src: 'project-one.svg', alt: 'Sample landscape gallery' },
    images: [images.dawn, images.day, images.coast, images.sunset, images.night],
    repository: 'https://example.com/project-one',
    demoUrl: '',
  },
  {
    title: 'Project Two',
    summary: `Project Two is a fictional color picker that turns a landscape into a small set of swatches. Each sample starts with a sky, a horizon and a foreground.

Imagine choosing a night scene for the cover of a travel journal. The mountains supply a deep blue for the title, the sky offers a softer shade for the page, and the moon adds a touch of cream for small details. A second version might use the warm tones of the same coast at sunset.

The previews pair an example palette with the illustrations that inspired it. Compare the lightest and darkest areas of each picture, then look for one accent color that could carry through to the next page of the journal.`,
    tech: ['JavaScript', 'SVG'],
    screenshot: { src: 'project-two.svg', alt: 'Sample color palette picker' },
    images: [
      { width: 960, height: 540, src: 'project-two.svg', alt: 'Sample palette with five swatches and a shade slider' },
      images.night, images.sunset, images.coast, images.day, images.dawn,
    ],
    repository: 'https://example.com/project-two',
    demoUrl: '',
  },
  {
    title: '3D Portfolio Website',
    summary: `Explore a tiny island with a bedroom built in Blender. In this interactive 3D portfolio, the desk monitors open projects and the papers on the cork board reveal certifications.

Three.js brings the room into the browser. Click a hotspot and GSAP glides the camera closer before an overlay opens. Close it and the camera returns to where you left it. Outside, white lines drift across the water, birds fly past the palms, and distant hills fade into the haze.

The site measures how long each frame takes and adjusts the rendering quality to keep movement smooth. On a phone, you can tap objects and pinch to zoom. Keyboard links reach every section, and a simple fallback page keeps the same content available when the browser cannot display the 3D room.`,
    tech: ['Blender', 'Three.js', 'Vite', 'GSAP', 'JavaScript', 'GitHub Pages'],
    screenshot: images.island,
    images: [
      images.island,
      {
        src: 'portfolio-desk.webp', width: 2400, height: 1200,
        alt: 'Two desk monitors showing a color palette and a landscape gallery',
      },
      {
        src: 'portfolio-board.webp', width: 2400, height: 1200,
        alt: 'Seven colorful certification papers pinned to the cork board',
      },
    ],
    repository: 'https://example.com',
    demoUrl: '',
  },
]

export const skills = [
  {
    title: 'Sample web skills',
    items: ['HTML', 'CSS', 'JavaScript', 'Three.js', 'Responsive layouts'],
  },
  {
    title: 'Sample design tools',
    items: ['Blender', 'Figma', 'Inkscape', 'Krita', 'Pen and paper'],
  },
  {
    title: 'Sample teamwork skills',
    items: ['Communication', 'Problem solving', 'Peer review', 'Presentations', 'Planning'],
  },
]

export const certifications = [
  {
    title: 'Certifications',
    items: [
      {
        id: 'certificate-one',
        title: 'Sample Certificate in Responsive Web Design and Accessible User Interfaces',
        issuer: 'Example Academy',
        date: 'Month YYYY',
        type: 'certification',
        description: 'A sample certificate for a course in web design.',
        image: { src: 'certificate-one.svg', alt: 'Sample certificate with a sage ribbon' },
      },
      {
        id: 'certificate-two',
        title: 'Sample Coding Basics',
        issuer: 'Example Institute',
        date: 'Month YYYY',
        type: 'certification',
        description: 'A sample certificate for a course in programming.',
        image: { src: 'certificate-two.svg', alt: 'Sample certificate with a coral ribbon' },
      },
      {
        id: 'certificate-three',
        title: 'Sample Introduction to Keyboard Navigation and Screen Reader Testing',
        issuer: 'Example School',
        date: 'Month YYYY',
        type: 'certification',
        description: 'A sample certificate for an introductory course in accessibility.',
        image: { src: 'certificate-one.svg', alt: 'Sample certificate with a sage ribbon' },
      },
      {
        id: 'certificate-four',
        title: 'Sample 3D Modeling',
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
        title: 'Sample Web Workshop',
        issuer: 'Example Training Center',
        date: 'Month YYYY',
        type: 'training',
        description: 'A sample workshop on building a simple web page.',
        image: { src: 'training.svg', alt: 'Sample training record with a checklist' },
      },
      {
        id: 'training-two',
        title: 'Sample Workshop on Lighting and Interaction for Three-Dimensional Scenes',
        issuer: 'Example Studio',
        date: 'Month YYYY',
        type: 'training',
        description: 'A sample training session on building an interactive scene.',
        image: { src: 'training.svg', alt: 'Sample training record with a checklist' },
      },
      {
        id: 'training-three',
        title: 'Sample Layout Testing',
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
        title: 'Sample Seminar on Presenting a Student Portfolio to a Design Team',
        issuer: 'Example University',
        date: 'Month YYYY',
        type: 'seminar',
        description: 'A sample seminar on presenting a portfolio.',
        image: { src: 'seminar.svg', alt: 'Sample seminar record with a presentation board' },
      },
      {
        id: 'seminar-two',
        title: 'Sample Color Theory',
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
