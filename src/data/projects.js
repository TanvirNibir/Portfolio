// `featured` projects get a large panel and also appear on the home page. `accent` colours a project everywhere.
// Give a project `screens` (files in public/images/projects) or a custom `visual` from ProjectCard.jsx.
const metroEvalSize = { width: 1280, height: 800 }
const webAppSize = { width: 1440, height: 960 }

export const projects = [
  {
    id: 'weclean',
    name: 'WeClean',
    accent: '#2dd4bf',
    featured: true,
    visual: 'weclean',
    summary:
      'One app for cleaning teams: shifts, checklists, supplies and keys, on Android and iOS from a single Kotlin code base.',
    detail:
      'Built with two teammates at Metropolia. My part was the mobile app and the server endpoints behind it:',
    points: [
      'Shared Compose screens and logic for Android and iOS',
      'NFC key rings that workers scan to check out and return',
      'Offline mode that queues work and sends it when the phone reconnects',
      'Manager, supervisor and worker roles, checked on the server',
      'English and Finnish, in light and dark',
    ],
    tech: ['Kotlin Multiplatform', 'Compose', 'Ktor', 'Retrofit', 'NFC', 'Go', 'PostgreSQL', 'Docker'],
    code: 'https://github.com/Juan-Valen/facility-management-app/tree/Tanvir-Extra-Features-All-fixed',
  },
  {
    id: 'metroeval',
    name: 'MetroEval',
    accent: '#fb9a5b',
    featured: true,
    summary: 'AI feedback on student code that also checks whether the student understands it.',
    detail: 'A grader that only reads the code can be fooled. This one asks the student. I built it alone:',
    points: [
      'Three questions about the exact code a student handed in, typed or spoken',
      'Bug hunts, flashcards and mock exams made from their own mistakes',
      'Early warnings for teachers before grades drop',
      'Tested against prompt injection hidden in student work',
    ],
    tech: ['React', 'Flask', 'MongoDB', 'Google Gemini', 'Docker'],
    code: 'https://github.com/TanvirNibir/MetroEval',
    caseStudy: '/projects/metroeval',
    screens: [
      {
        label: 'Feedback',
        image: 'metroeval-feedback.webp',
        alt: 'MetroEval feedback page with practice tools for a submission',
        text: 'Every review comes with exercises built from that submission.',
        ...metroEvalSize,
      },
      {
        label: 'Explain your code',
        image: 'metroeval-explain.webp',
        alt: 'MetroEval asking three questions about a student’s own function',
        text: 'Three questions about this exact code, answered by typing or speaking.',
        ...metroEvalSize,
      },
      {
        label: 'Bug hunt',
        image: 'metroeval-bug-hunt.webp',
        alt: 'MetroEval bug hunt with numbered lines of Python',
        text: 'The AI hides a bug in the student’s own code. They click the broken line.',
        ...metroEvalSize,
      },
      {
        label: 'Early warning',
        image: 'metroeval-warning.webp',
        alt: 'MetroEval teacher view listing students at risk',
        text: 'Teachers see who is drifting, and who could not explain their work.',
        ...metroEvalSize,
      },
      {
        label: 'AI tutor',
        image: 'metroeval-tutor.webp',
        alt: 'MetroEval tutor in rubber duck mode asking a question back',
        text: 'Rubber duck mode asks before it tells.',
        ...metroEvalSize,
      },
    ],
  },
  {
    id: 'opensound',
    name: 'OpenSound',
    accent: '#b69cff',
    featured: true,
    visual: 'packet',
    summary:
      'An open-source companion app for Sony headphones on Android and desktop. No account, no tracking.',
    detail: 'Sony does not document how its headphones talk to the phone, so I worked it out:',
    points: [
      'Captured the Bluetooth traffic of a WH-ULT900N and documented the packet format',
      'Wrote the codec and checked its framing rules against 656 captured frames',
      'Built a fake headset, so the rest can be tested without the hardware',
    ],
    status:
      'In development. The protocol, Android transport and domain layers are written; the app screens come next.',
    tech: ['Kotlin Multiplatform', 'Compose', 'Coroutines', 'Bluetooth RFCOMM', 'GitHub Actions'],
    code: 'https://github.com/TanvirNibir/opensound',
  },
  {
    id: 'cafeteria-simulator',
    name: 'Cafeteria Simulator',
    accent: '#6cb2ff',
    summary: 'A discrete event simulation that shows where the queues build up in a student cafeteria.',
    detail:
      'Built in a team at Metropolia. I wrote the service points, the tracking of customers turned away, and the live statistics.',
    points: [
      'Meal stations, cashiers, self-service and coffee, each with its own queue',
      'Live charts of queue length and how busy each station is',
      'Adjustable arrivals, service times and queue capacity, with CSV export',
    ],
    tech: ['Java', 'JavaFX', 'JUnit', 'Maven'],
    code: 'https://github.com/mustah21/Java-simulator-project',
    docs: 'https://mustah21.github.io/Java-simulator-project/',
    screens: [
      {
        label: 'Simulation',
        image: 'cafeteria-run.webp',
        video: 'cafeteria-run.mp4',
        alt: 'Cafeteria Simulator running, with customers moving between stations and live charts',
        text: 'A real run, sped up. Each dot is a customer.',
        width: 1200,
        height: 700,
      },
    ],
  },
  {
    id: 'bookish',
    name: 'Bookish',
    accent: '#6ee7a0',
    summary: 'A personal library with reading progress, notes, reviews and AI book suggestions.',
    detail: 'A full-stack app with its own API and accounts:',
    points: [
      'Shelves for books to read, in progress and finished',
      'Notes and photos for every book, with search',
      'Suggestions from Google Gemini based on your shelf',
      'Sign-in with JWT, and PDF export of the whole shelf',
    ],
    tech: ['React', 'Node.js', 'Express', 'MongoDB', 'Google Gemini'],
    code: 'https://github.com/TanvirNibir/Bookish-App',
    screens: [
      {
        label: 'Bookshelf',
        image: 'bookish-shelf.webp',
        alt: 'Bookish bookshelf with twelve books and their reading status',
        text: 'Every book shows where you are with it.',
        ...webAppSize,
      },
      {
        label: 'Notes',
        image: 'bookish-notes.webp',
        alt: 'Bookish notes and pictures page for the book Emma',
        text: 'Notes on one side, pictures on the other.',
        ...webAppSize,
      },
      {
        label: 'Home',
        image: 'bookish-home.webp',
        alt: 'Bookish home page',
        text: 'The first thing a visitor sees.',
        ...webAppSize,
      },
    ],
  },
  {
    id: 'coffee-machine',
    name: 'Coffee Machine POS',
    accent: '#f5c451',
    summary: 'A point-of-sale system for a coffee shop, with a cart, receipts and an admin dashboard.',
    detail: 'It started as a console exercise and grew into a full web app:',
    points: [
      'Search, categories and a cart for dine-in or take-away',
      'Coins, cash or card, with change and a printable receipt',
      'Stock that goes down with every order',
      'Dashboard with revenue, inventory, menu editing and sales reports',
    ],
    tech: ['Python', 'Flask', 'SQLAlchemy', 'JavaScript'],
    code: 'https://github.com/TanvirNibir/Coffee_Machine',
    screens: [
      {
        label: 'Ordering',
        image: 'coffee-pos.webp',
        alt: 'Coffee Machine order screen with a menu and a three-item cart',
        text: 'Menu on the left, the customer’s order on the right.',
        ...webAppSize,
      },
      {
        label: 'Receipt',
        image: 'coffee-receipt.webp',
        alt: 'Coffee Machine receipt after a completed order',
        text: 'A printable receipt after payment.',
        ...webAppSize,
      },
      {
        label: 'Admin',
        image: 'coffee-admin.webp',
        alt: 'Coffee Machine admin dashboard with revenue, orders and inventory',
        text: 'Revenue, orders and stock at a glance.',
        ...webAppSize,
      },
    ],
  },
]

export const featured = projects.filter((p) => p.featured)
export const technologies = [...new Set(projects.flatMap((p) => p.tech))]
