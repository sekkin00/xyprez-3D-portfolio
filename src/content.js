export const resumePath = "resume.pdf";

export const site = {
  pageTitle: "Interactive 3D Portfolio",
  description:
    "Explore a cozy island room in 3D. Open the desk monitors to browse projects, read certifications on the cork board, and discover skills and contact links.",
  previewImage: "images/portfolio-preview.jpg",
  previewAlt:
    "A sunny island with palm trees, an open bedroom, two monitors and a wooden pier.",
  name: "Welcome to my 3D Portfolio!",
  title: "3D Portfolio",
  roomDescription: "A cozy bedroom and a wooden sign on a small island.",
  loading: "Loading room",
  loadError: "The room couldn’t load. Please try again.",
  retry: "Try again",
  touchHint:
    "Tap things in the room to explore. There's a sign outside the room, too.",
  restoring:
    "The room is reconnecting. You can still explore the sections below.",
  hint: "Hover and click things in the room to explore. There's a sign outside the room, too.",
  help: "?",
  helpLabel: "Show exploration tip",
};

export const labels = {
  resume: "Resume",
  about: "About me",
  projects: "Projects",
  skills: "Skills",
  certifications: "Certifications & training",
  back: "Back",
  paperHint: "Click a paper to view it",
  viewAll: "View all certifications",
  contact: "Contact",
  close: "Close dialog",
  repository: "Repository",
  liveDemo: "Live demo",
  details: "View project",
  gallery: "Project previews",
  previous: "Previous preview",
  next: "Next preview",
};

export const about = {
  bio: [
    "Hi, I'm Xyprez Lee!(Sekkin), a Computer Science student who likes making things that feel alive. I enjoy digital art, 3D modeling, and web development, and I'm interested in game development, where all of these come together.",
    "What I like most is taking an idea and turning it into something people can explore. A flat page can share information, but a small world with its own colors, movement, and little details can make someone want to stay a while. I'm still learning, and each project is a chance to try something new and get a bit better.",
    "This little room is one of those experiments. Make yourself at home, click around, and see what you find. When you're done, the sign outside can point you to my projects or how to reach me.",
  ],
  facts: [
    { label: "Based in", value: "Mabalacat City, Pampanga, Philippines" },
    { label: "Studying", value: "Computer Science" },
    {
      label: "Interested in",
      value: "Web Development, 3D Modeling, and Game Development",
    },
  ],
};

const images = {
  island: {
    src: "portfolio-island.webp",
    width: 2400,
    height: 1200,
    alt: "Open bedroom on a palm-lined island with a wooden sign and a pier",
  },
  day: {
    src: "day.svg",
    alt: "Illustrated green hills beside a lake in daylight",
  },
  sunset: { src: "sunset.svg", alt: "A coral sunset over the sea" },
  night: { src: "night.svg", alt: "A crescent moon above blue mountains" },
  dawn: {
    src: "dawn.svg",
    alt: "Sunrise over a misty valley with two hot air balloons",
  },
  coast: {
    src: "coast.svg",
    alt: "A red and cream lighthouse on a grassy headland",
  },
};

export const projects = [
  {
    title: "Ever-Hardware POS",
    summary: `Running several stores is a whole adventure. Ever Hardware POS is a web-based point of sale system that keeps sales, inventory, transactions and branches in one organized place, with separate access for owners and cashiers.

It also has an AI chatbot to lend a hand and demand forecasting to help keep shelves stocked.

I built it as my capstone project with Laravel, React, Inertia.js, Tailwind CSS and PostgreSQL, and I'm still polishing a few things.`,
    tech: ["PHP", "MySQL", "Laravel", "React", "Inertia.js", "Tailwind CSS"],
    screenshot: { src: "project-one.svg", alt: "Sample landscape gallery" },
    images: [
      images.dawn,
      images.day,
      images.coast,
      images.sunset,
      images.night,
    ],
    repository: "https://github.com/sekkin00/Ever-Hardware-Web-System",
    demoUrl: "",
  },
  {
    title: "Online Barangay Document Processing",
    summary: `Barangay Document Processing is a web app that lets residents request barangay documents online, without having to visit the barangay hall in person. 

    Each request goes through a simple workflow: a clerk reviews it, and an admin gives the final approval. Once approved, the document is sent to the resident online. 

    Admins can also update the content of the residents' homepage through a built-in content management tool, so no code changes are needed.`,
    tech: ["PHP", "MySQL", "HTML", "CSS", "JavaScript"],
    screenshot: { src: "project-two.svg", alt: "Sample color palette picker" },
    images: [
      {
        width: 960,
        height: 540,
        src: "project-two.svg",
        alt: "Sample palette with five swatches and a shade slider",
      },
      images.night,
      images.sunset,
      images.coast,
      images.day,
      images.dawn,
    ],
    repository:
      "https://github.com/sekkin00/Online-Baragay-Document-Processing.git",
    demoUrl: "",
  },
  {
    title: "3D Portfolio Website",
    summary: `Explore a tiny island with a bedroom built in Blender. In this interactive 3D portfolio, the desk monitors open projects and the papers on the cork board reveal certifications.

Three.js brings the room into the browser. Click a hotspot and GSAP glides the camera closer before an overlay opens. Close it and the camera returns to where you left it. Outside, white lines drift across the water, birds fly past the palms, and distant hills fade into the haze.

The site measures how long each frame takes and adjusts the rendering quality to keep movement smooth. On a phone, you can tap objects and pinch to zoom. Keyboard links reach every section, and a simple fallback page keeps the same content available when the browser cannot display the 3D room.`,
    tech: ["Blender", "Three.js", "Vite", "GSAP", "JavaScript", "GitHub Pages"],
    screenshot: images.island,
    images: [
      images.island,
      {
        src: "portfolio-desk.webp",
        width: 2400,
        height: 1200,
        alt: "Two desk monitors showing a color palette and a landscape gallery",
      },
      {
        src: "portfolio-board.webp",
        width: 2400,
        height: 1200,
        alt: "Seven colorful certification papers pinned to the cork board",
      },
    ],
    repository: "https://github.com/sekkin00/xyprez-3D-portfolio",
    demoUrl: "",
  },
];

export const skills = [
  {
    title: "Sample web skills",
    items: [
      "PHP",
      "Python",
      "SQL",
      "Node.js",
      "HTML",
      "CSS",
      "JavaScript",
      "Three.js",
      "Git",
      "Responsive layouts",
    ],
  },
  {
    title: "Sample design tools",
    items: [
      "Blender",
      "Figma",
      "Photoshop",
      "Clip Studio Paint",
      "Capcut",
      "Canva",
      "Pen and paper",
    ],
  },
  {
    title: "Technical skills",
    items: [
      "Microsoft Word",
      "Microsoft Excel",
      "MIcrosoft PowerPoint",
      "Microsoft power BI",
      "Vs Code",
      "Antigravity",
    ],
  },
];

export const certifications = [
  {
    title: "Certifications",
    items: [
      {
        id: "certificate-one",
        title: "Blender 3D: Basics and Essentials",
        issuer: "Holy Angel University",
        date: "2023",
        type: "Training",
        description:
          "Certification for completing a course in Blender 3D basics and essentials.",
        image: {
          src: "certificate-one.svg",
          alt: "Sample certificate with a sage ribbon",
        },
      },
      {
        id: "certificate-two",
        title: "Google AI Essentials",
        issuer: "Google",
        date: "2026",
        type: "Certification",
        description:
          "Covers the fundamentals of artificial intelligence and generative AI, with practical applications in productivity, problem-solving, and effective AI prompting.",
        image: {
          src: "certificate-two.svg",
          alt: "Sample certificate with a coral ribbon",
        },
      },
      {
        id: "certificate-three",
        title: "Google AI professional",
        issuer: "Google",
        date: "2026",
        type: "Certification",
        description:
          "Focuses on applying AI tools to real-world professional tasks, including workflow improvement, content creation, data analysis, and productivity enhancement.",
        image: {
          src: "certificate-one.svg",
          alt: "Sample certificate with a sage ribbon",
        },
      },
      {
        id: "certificate-four",
        title: "Python Essentials 1 ",
        issuer: "Cisco Networking Academy",
        date: "2026",
        type: "Certification",
        description:
          "Provides an introduction to Python programming, covering basic syntax, variables, data types, control structures, and fundamental programming concepts.",
        image: {
          src: "certificate-two.svg",
          alt: "Sample certificate with a coral ribbon",
        },
      },
    ],
  },
  {
    title: "Trainings",
    items: [
      {
        id: "training-one",
        title: "Linux Essentials",
        issuer: "Cisco Networking Academy",
        date: "2026",
        type: "training",
        description:
          "Introduces Linux fundamentals, including command-line operations, file management, user administration, and basic system operations.",
        image: {
          src: "training.svg",
          alt: "Sample training record with a checklist",
        },
      },
      {
        id: "training-two",
        title: "CCNA: Switching, Routing, and Wireless Essentials",
        issuer: "Cisco Networking Academy",
        date: "2026",
        type: "training",
        description:
          "Covers essential networking concepts, including switching, routing, wireless connectivity, and basic network configuration and troubleshooting.",
        image: {
          src: "training.svg",
          alt: "Sample training record with a checklist",
        },
      },
      {
        id: "training-three",
        title: "CCNA: Enterprise Networking, Security, and Automation ",
        issuer: "Cisco Networking Academy",
        date: "2026",
        type: "training",
        description:
          "Focuses on enterprise network design, security fundamentals, network automation, and advanced routing technologies.",
        image: {
          src: "training.svg",
          alt: "Sample training record with a checklist",
        },
      },
    ],
  },
];

// Paper numbers follow the order of the grouped list.
export const certificationItems = certifications.flatMap(
  (group) => group.items,
);

export const contact = {
  message:
    "Have a question about a project? Send me an email or find me online.",
  email: "xyprezlee@gmail.com",
  links: {
    github: { label: "GitHub", url: "https://github.com/sekkin00" },
    linkedin: {
      label: "LinkedIn",
      url: "https://www.linkedin.com/in/xyprez-lee-3765ba41a/",
    },
    discord: {
      label: "Discord",
      url: "https://discord.com/users/396892317773987842",
    },
  },
};
