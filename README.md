<div align="center">

# Tanvir Nibir

**A portfolio you walk through.** A birch forest in the Finnish winter, with a torch, a fox, and six projects along the path.

[**Open the site**](https://portfolio-pied-xi-xl1k3y25ca.vercel.app/)

[![Checks](https://github.com/TanvirNibir/Portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/TanvirNibir/Portfolio/actions/workflows/ci.yml)
![React 18](https://img.shields.io/badge/React-18-0b1015?logo=react)
![three.js](https://img.shields.io/badge/three.js-0.170-0b1015?logo=threedotjs)
![Vite 8](https://img.shields.io/badge/Vite-8-0b1015?logo=vite)
[![MIT licence](https://img.shields.io/badge/code-MIT-0b1015)](LICENSE)

<img src="docs/images/walk.webp" width="800" alt="Walking through a snowy birch forest at night, past two giant phones, a laptop and a pair of headphones">

</div>

## Contents

- [What is in it](#what-is-in-it)
- [Screens](#screens)
- [The projects](#the-projects)
- [Built with](#built-with)
- [Getting started](#getting-started)
- [Project structure](#project-structure)
- [How it works](#how-it-works)
- [Changing the content](#changing-the-content)
- [Tests and checks](#tests-and-checks)
- [Speed and accessibility](#speed-and-accessibility)
- [Putting it live](#putting-it-live)
- [Credits](#credits)
- [Licence](#licence)
- [About me](#about-me)

## What is in it

**The forest** (home page)

- Scrolling walks along a path, past a giant object for every project. Click one to open it.
- The pointer is a torch. On a phone it follows your finger, or the tilt of the phone.
- A fox walks ahead, waits at every project and looks back at you.
- You leave footprints, and dragging the mouse draws in the snow.
- The sky can be night, sunrise, day, or **live**: the real sun, weather and northern lights over Helsinki.
- Six lost keys hang in the trees. Finding all of them has a reward.
- Wind, footsteps and chimes are generated in the browser. There are no sound files, and sound starts off.

**The projects**

- Real screens and recordings of every app, not mockups.
- [OpenSound](https://portfolio-pied-xi-xl1k3y25ca.vercel.app/projects/opensound): 3D headphones you can turn, noise cancelling you can hear, and the exact bytes the app sends over Bluetooth.
- [Cafeteria Simulator](https://portfolio-pied-xi-xl1k3y25ca.vercel.app/projects/cafeteria-simulator): the Java simulation rebuilt for the browser. Change the settings and watch the queues grow.
- [MetroEval](https://portfolio-pied-xi-xl1k3y25ca.vercel.app/projects/metroeval): a case study, including how students might try to trick the grader and what stops them.

**The rest**

- A contact form that really sends, and a mailbox that raises its flag when it did.
- A skills page where every skill leads to the project it was used in.
- Its own title, description and preview picture for every page when a link is shared.

## Screens

|                                                                                                                 |                                                                                                            |
| :-------------------------------------------------------------------------------------------------------------: | :--------------------------------------------------------------------------------------------------------: |
|        ![Project page of WeClean, with two phones in the snow](docs/images/project.webp)<br>Project page        | ![3D headphones in front of sound waves](docs/images/opensound.webp)<br>OpenSound, with headphones to turn |
| ![Cafeteria simulation with long lines at the grill](docs/images/cafeteria.webp)<br>The cafeteria, at rush hour |        ![Contact page with a red mailbox in the snow](docs/images/contact.webp)<br>The contact page        |

<p align="center">
  <img src="docs/images/phone-1.webp" width="240" alt="The forest at night on a phone">
  <img src="docs/images/phone-2.webp" width="240" alt="WeClean at sunrise on a phone">
  <img src="docs/images/phone-3.webp" width="240" alt="The cafeteria simulator by day on a phone">
</p>

## The projects

| Project                                                                                               | What it is                                                         | Made with                                           |
| :---------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------- | :-------------------------------------------------- |
| [WeClean](https://github.com/Juan-Valen/facility-management-app/tree/Tanvir-Extra-Features-All-fixed) | Shifts, checklists, supplies and keys for cleaning teams, with NFC | Kotlin Multiplatform, Compose, Ktor, Go, PostgreSQL |
| [MetroEval](https://github.com/TanvirNibir/MetroEval)                                                 | A grader that asks students to explain their own code              | React, Flask, MongoDB, Google Gemini, Docker        |
| [OpenSound](https://github.com/TanvirNibir/opensound)                                                 | Controls Sony headphones without Sony’s app                        | Kotlin Multiplatform, Compose, Bluetooth RFCOMM     |
| [Cafeteria Simulator](https://github.com/mustah21/Java-simulator-project)                             | Shows where the queues of a student cafeteria build up             | Java, JavaFX, JUnit, Maven                          |
| [Bookish](https://github.com/TanvirNibir/Bookish-App)                                                 | A personal library with progress, notes and suggestions            | React, Node.js, Express, MongoDB, Google Gemini     |
| [Coffee Machine POS](https://github.com/TanvirNibir/Coffee_Machine)                                   | A till for a coffee shop, with receipts and an admin dashboard     | Python, Flask, SQLAlchemy, JavaScript               |

## Built with

| For               | Tool                                                                     | Why                                                             |
| :---------------- | :----------------------------------------------------------------------- | :-------------------------------------------------------------- |
| Pages             | [React 18](https://react.dev), [React Router 7](https://reactrouter.com) | A small site with a lot of interaction                          |
| Forest            | [three.js](https://threejs.org), own shaders                             | The sky, the snow and the footprints need more than ready parts |
| Scroll effects    | [Framer Motion](https://motion.dev)                                      | Pictures that drift and text that lights up while scrolling     |
| Page changes      | View Transitions                                                         | Built into the browser: a cover grows into its page             |
| Styles            | Plain CSS with variables                                                 | One look and few repeats, so a framework would only add weight  |
| Build             | [Vite](https://vite.dev)                                                 | Starts at once, and a small plugin writes the link previews     |
| Tests             | [Vitest](https://vitest.dev), [Playwright](https://playwright.dev)       | Logic in milliseconds, whole pages in a real browser            |
| Pictures, objects | [Blender](https://www.blender.org), driven by Python                     | A new screenshot only needs a new render, no work by hand       |
| Hosting           | [Vercel](https://vercel.com)                                             | Every push to `main` goes live                                  |

## Getting started

You need [Node.js](https://nodejs.org) 22.13 or newer (`nvm use` picks the right one).

```bash
git clone https://github.com/TanvirNibir/Portfolio.git
cd Portfolio
npm install
npm run dev
```

Then open http://localhost:5173. There is nothing to configure: no keys, no environment file, no database.

| Command            | What it does                                                 |
| :----------------- | :----------------------------------------------------------- |
| `npm run dev`      | Starts the site and updates it while you edit                |
| `npm run build`    | Builds the finished site into `dist/`                        |
| `npm run preview`  | Serves the finished build                                    |
| `npm run lint`     | Looks for mistakes with ESLint                               |
| `npm run format`   | Formats all files with Prettier                              |
| `npm test`         | Runs the unit tests                                          |
| `npm run test:e2e` | Builds the site and tests it in a browser, desktop and phone |
| `npm run check`    | Lint, format, unit tests and build. Run this before pushing  |

The first time, the browser tests need `npx playwright install chromium`.

## Project structure

Code is grouped by what it is for. Everything about the forest is in one folder, and so is everything about one demo, styles included.

```
├── config/              Vite plugin: link previews and sitemap
├── docs/                How it all works, in more detail
├── public/
│   ├── cv/              CV
│   ├── images/          Covers, screenshots, textures
│   └── models/          3D objects of the forest
├── src/
│   ├── app/             Start of the app, routes
│   ├── components/      Shared parts: header, footer, cover, links
│   ├── content/         All words and facts. Edit these to change the site
│   ├── features/
│   │   ├── contact/     Contact form
│   │   ├── forest/      Home page forest
│   │   │   └── scene/   The 3D world, one file per thing in it
│   │   ├── projects/    Galleries, and a demo per project
│   │   └── skills/      Preview that follows the pointer
│   ├── lib/             Sound, models, page changes, animation loop
│   ├── pages/           One file per page
│   └── styles/          Colours, type and shared styles
├── tests/
│   ├── unit/            Logic and content
│   └── e2e/             Whole pages in a browser
└── tools/renders/       Blender scripts for all pictures and objects
```

`@/` stands for `src/` in every import.

## How it works

Short version below. The long one is in the docs:

- [**Architecture**](docs/architecture.md): how the parts fit together, and the choices behind them
- [**The forest**](docs/forest.md): walking, sky, snow, fox, keys and how it stays fast
- [**Content guide**](docs/content.md): add a project, a skill or a page
- [**Pictures and models**](tools/renders/README.md): render them again
- [**Deployment**](docs/deployment.md): Vercel, own domain, contact form

**Walking.** The forest section is several screens tall and its canvas sticks to the window. The scroll position becomes a step from 0 to 7, and the step becomes a distance along the path. The camera slows down at every project, so stopping there feels natural.

**Live sky.** The height and direction of the sun are calculated from the clock. Clouds, snow, wind and temperature come from Open-Meteo, and the strength of the northern lights from NOAA. If either is down, the sky is calm and clear.

**Snow.** Footprints are stamped into a texture that covers the path, and the shader shades them as dents. The snow piles up around every trunk, and flakes light up inside the beam of the torch.

**Bytes.** The OpenSound demo builds the same frame as the real app: start byte, type, sequence, length, command, checksum, end byte. A test compares it with commands captured from Sony’s own app.

**Link previews.** Chat apps don’t run JavaScript. After every build, a small plugin writes an HTML file per page with the right title, description and picture.

## Changing the content

All words are in [`src/content`](src/content):

| File          | What is in it                                                             |
| :------------ | :------------------------------------------------------------------------ |
| `profile.js`  | Email, links, languages, credits and grades                               |
| `projects.js` | Every project: text, technologies, links, screens                         |
| `skills.js`   | Skills, and the projects they were used in                                |
| `journey.js`  | Timeline on the About page                                                |
| `pages.js`    | Title, description and preview of every page, and the address of the site |

The tests check that every picture exists and that every link between these files is right. The [content guide](docs/content.md) shows how to add a project from start to finish.

## Tests and checks

- **Unit tests** cover what can be wrong without looking wrong: the Bluetooth frames, the queue simulation, the position of the sun, the path, and all content.
- **Browser tests** open every page on a desktop and a phone, and fail on any error or sideways scrolling. They also use the demos and send the contact form, with the outside services replaced.
- **GitHub Actions** runs all of it on every push and pull request.

## Speed and accessibility

- three.js is by far the largest part. It loads after the page is readable, and only where it is used.
- Objects arrive in the order you meet them. All eight models together are under 0.5 MB, because their screens reuse the screenshots of the site.
- The forest only draws while it is on screen, and lowers its resolution when a device can’t keep up. Phones get fewer trees and snowflakes.
- Without WebGL, the home page still has the name, the introduction and links to every project.
- With _reduced motion_ switched on, the walk moves in steps, videos wait, and pages change at once.
- Everything can be reached with the keyboard, pictures are described, and a link skips the walk.

## Putting it live

Vercel builds and publishes every push to `main`. Other branches get their own preview address. See [docs/deployment.md](docs/deployment.md) for a new project, your own domain and the contact form.

## Credits

- Fox: [model](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/Fox) by PixelMannen (CC0), rigged and animated by tomkranis, converted to glTF by AsoboStudio and scurest (both [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). Compressed for this site, and its shading smoothed
- Weather: [Open-Meteo](https://open-meteo.com) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/))
- Northern lights: [NOAA Space Weather Prediction Center](https://www.swpc.noaa.gov)
- Typeface: [Schibsted Grotesk](https://github.com/schibsted/schibsted-grotesk) (SIL Open Font License)
- Icons: [Lucide](https://lucide.dev) (ISC)
- Contact form: [Web3Forms](https://web3forms.com)

WeClean and Cafeteria Simulator were built together with teammates at Metropolia.

## Licence

The code is under the [MIT licence](LICENSE), so feel free to learn from it and use it. My photos, my CV, the texts about me and the screenshots of the projects are not part of that licence. Please use your own.

## About me

I’m Tanvir, a software engineering student at Metropolia University of Applied Sciences in Finland, majoring in mobile development. I’m open to internships and part-time roles.

[Email](mailto:tanvir.nibir@metropolia.fi) · [LinkedIn](https://www.linkedin.com/in/tanvirnibir/) · [GitHub](https://github.com/TanvirNibir) · [CV](https://portfolio-pied-xi-xl1k3y25ca.vercel.app/cv/Tanvir-Nibir-CV.pdf)
