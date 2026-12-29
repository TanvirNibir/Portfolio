// Each skill points at the projects (ids from projects.js) that use it.
export const skillGroups = [
  {
    title: 'Mobile and desktop',
    skills: [
      { name: 'Kotlin Multiplatform', in: ['opensound', 'weclean'] },
      { name: 'Compose Multiplatform', in: ['opensound', 'weclean'] },
      { name: 'Coroutines and Flow', in: ['opensound', 'weclean'] },
      { name: 'Ktor and Retrofit', in: ['weclean'] },
      { name: 'NFC', in: ['weclean'] },
      { name: 'Java and JavaFX', in: ['cafeteria-simulator'] },
    ],
  },
  {
    title: 'Web and backend',
    skills: [
      { name: 'JavaScript and React', in: ['metroeval', 'bookish'] },
      { name: 'Python and Flask', in: ['metroeval', 'coffee-machine'] },
      { name: 'Node.js and Express', in: ['bookish'] },
      { name: 'Go and PostgreSQL', in: ['weclean'] },
      { name: 'MongoDB', in: ['metroeval', 'bookish'] },
      { name: 'SQLAlchemy', in: ['coffee-machine'] },
      { name: 'Google Gemini API', in: ['metroeval', 'bookish'] },
    ],
  },
  {
    title: 'Testing and delivery',
    skills: [
      { name: 'kotlin.test and JUnit', in: ['opensound', 'weclean', 'cafeteria-simulator'] },
      { name: 'pytest', in: ['metroeval', 'coffee-machine'] },
      { name: 'Vitest', in: ['metroeval'] },
      { name: 'Docker', in: ['weclean', 'metroeval', 'coffee-machine'] },
      { name: 'GitHub Actions', in: ['opensound', 'weclean'] },
    ],
  },
]

// Shown as the floating bubbles, coloured by kind.
export const toolKinds = [
  { id: 'language', label: 'Languages', tools: ['Kotlin', 'Java', 'Python', 'JavaScript', 'Go'] },
  {
    id: 'framework',
    label: 'Frameworks',
    tools: ['Compose', 'React', 'Node.js', 'Express', 'Flask', 'Ktor', 'Retrofit'],
  },
  { id: 'data', label: 'Data and AI', tools: ['MongoDB', 'PostgreSQL', 'Firebase', 'Gemini'] },
  {
    id: 'tool',
    label: 'Everyday tools',
    tools: ['Docker', 'Git', 'GitHub', 'Vite', 'Postman', 'IntelliJ', 'VS Code', 'Cursor'],
  },
]
