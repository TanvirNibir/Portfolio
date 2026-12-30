# Content guide

Everything you can read about me and my projects is in [`src/content`](../src/content). After a change, run `npm test`: it checks that all pictures exist and all links between the files are right.

## Small updates

| To change                         | Edit                                                                                       |
| :-------------------------------- | :----------------------------------------------------------------------------------------- |
| Credits and grades, every term    | `studies` in `profile.js`                                                                  |
| Email, links, languages           | `profile` in `profile.js`                                                                  |
| CV                                | Replace `public/cv/Tanvir-Nibir-CV.pdf`. The file is public, so leave out the phone number |
| Skills                            | `skills.js`. Every skill names at least one project                                        |
| Timeline                          | `journey.js`                                                                               |
| Title or description of a page    | `pages.js`                                                                                 |
| Which projects lead the home page | `featured` in `projects.js`                                                                |

## Add a project

The example is a project with the id `northwind`.

**1. Screenshots.** Put them in `public/images/projects` as WebP. Real screens at their real size work best.

**2. Text.** Add it to `projects.js`:

```js
{
  id: 'northwind', // part of the address, small letters and dashes
  name: 'Northwind',
  year: 2027,
  line: 'One short line, seen in the forest and in lists',
  cover: 'northwind.webp',
  coverAlt: 'What the cover shows, for people who can’t see it',
  featured: false,
  summary: 'What it is, in one or two sentences.',
  detail: 'What your part was:',
  points: ['Something you built', 'Something else'],
  tech: ['Kotlin', 'Ktor'],
  code: 'https://github.com/TanvirNibir/northwind',
  screens: [
    {
      label: 'Home',
      image: 'northwind-home.webp',
      alt: 'What the screen shows',
      text: 'Why it matters.',
      width: 1440,
      height: 960,
    },
  ],
}
```

Optional: `story` (short pieces on how something works), `docs` (a link), `status` (one sentence), and `visual` (a demo, see below).

**3. Page details.** Add `/projects/northwind` to `pages.js`, with `image: '/images/covers/preview/northwind.jpg'`.

**4. Cover and object.** Write a scene and a model in `tools/renders`, as described in [its README](../tools/renders/README.md). The site needs:

| File                                         | Size         |
| :------------------------------------------- | :----------- |
| `public/images/covers/northwind.webp`        | 1800 × 1125  |
| `public/images/covers/small/northwind.webp`  | 900 × 562    |
| `public/images/covers/preview/northwind.jpg` | 1200 × 630   |
| `public/models/northwind.glb`                | below 100 KB |

**5. A place in the forest.** Add a line to `places` in `src/features/forest/scene/path.js`, 16.5 metres after the last one and on the other side of the path, and move `pathEnd` just as far. The walk now has one step more, so update everything that counts to six:

- `scene/index.js`: the two `ramp` calls between 6 and 7, for the dark at the end
- `scene/ground.js`: `LENGTH`, so the snow reaches far enough
- `Forest.jsx`: the title of the key counter, and the words for finding all keys
- `tests/e2e/site.spec.js`: the number of projects on the home page

**6. Skills.** Add the id to the skills you used.

`npm test` tells you what is still missing.

## Add a demo to a project

1. Make a folder in `src/features/projects`, with a component and its styles.
2. Import the styles in `src/styles/index.css`.
3. Add the component to `demos` in `src/pages/ProjectPage.jsx`, and its name as `visual` to the project.

Keep the logic in a file of its own, like `simulation.js` or `packet.js`. Then it can be tested without a browser.

## Add a page

1. Component in `src/pages`
2. Route in `src/app/App.jsx`
3. Title and description in `src/content/pages.js`
4. Link in `src/components/Header.jsx`, if it belongs in the menu

## Style of writing

Short, plain sentences. Say what something does, and leave out words like _innovative_ or _passionate_. Only claim what the code shows.
