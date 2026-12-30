# Architecture

A single page app without a server. Vite builds it into static files, and Vercel serves them.

```mermaid
flowchart LR
  content[src/content<br>words and facts] --> pages[src/pages]
  features[src/features<br>forest, demos, form] --> pages
  components[src/components] --> pages
  lib[src/lib] --> features & components
  pages --> app[src/app<br>routes]
  content --> plugin[config/page-meta.js]
  app --> build[(dist)]
  plugin --> build
  build --> vercel[Vercel]
```

## Folders

| Folder           | Belongs there                                                              | Does not                                    |
| :--------------- | :------------------------------------------------------------------------- | :------------------------------------------ |
| `src/app`        | Start of the app, routes, scroll position after a page change              | Anything a visitor sees                     |
| `src/pages`      | One component per route, putting parts in order                            | Logic of a demo or the forest               |
| `src/features`   | Something with its own logic: forest, project demos, contact form          | Parts used by several features              |
| `src/components` | Shared parts: header, footer, cover, links                                 | Words about a project                       |
| `src/content`    | Words, facts, links, names of pictures                                     | Markup                                      |
| `src/lib`        | Helpers without a look: sound, model loading, page changes, animation loop | Anything that knows about one feature       |
| `src/styles`     | Colours, type, shared styles, and the order in which all styles apply      | Styles of one feature: they live next to it |

Imports only go one way: pages use features and components, features use components and `lib`, and `lib` uses nothing else from the site.

## Pages

| Address         | Page           | Main parts                                     |
| :-------------- | :------------- | :--------------------------------------------- |
| `/`             | `HomePage`     | Forest, statement, facts, featured projects    |
| `/projects`     | `ProjectsPage` | Covers of all projects                         |
| `/projects/:id` | `ProjectPage`  | Cover, demo, points, screens, stories          |
| `/skills`       | `SkillsPage`   | Skills with a preview that follows the pointer |
| `/about`        | `AboutPage`    | Studies, timeline, photos                      |
| `/contact`      | `ContactPage`  | Mailbox and form                               |
| anything else   | `NotFoundPage` |                                                |

## Page changes

`useGo` in `src/lib` changes the page inside a view transition, and `PageLink` uses it for every internal link. When a link holds a cover, that picture grows into the big picture of the next page. Browsers without view transitions, and visitors who prefer less motion, get a normal page change.

React Router has an option for this too. It isn’t used here because it could restart its own transition over and over on the forest page, which updates all the time.

## Loading

The first file holds React and all pages. Everything with three.js comes on demand:

1. The page appears with its text, so it can be read at once.
2. `useForest` loads the scene, its two textures and the typeface, and draws the first frame.
3. The fox, the keys and the six objects follow one by one, in the order a visitor meets them.

`animateInView` runs the animation loops of the 3D scenes and the simulation, and stops them when they leave the screen.

## Styles

Plain CSS. The colours and sizes are variables at the top of `src/styles/base.css`. `src/styles/index.css` imports every file and so decides their order: shared styles first, then features and pages, and the rules for reduced motion last.

Class names say what something is, such as `forestIntro` or `cafeteriaTop`. States are data attributes, such as `data-on` or `data-sent`, so they are easy to see in the page and easy to test.

## Link previews

Chat apps and search engines often read a page without running its JavaScript. `config/page-meta.js` therefore writes an `index.html` for every page in `src/content/pages.js` after each build, with its title, description and preview picture, and a sitemap. Vercel serves these files before it applies the catch-all rule.

## Outside services

| Service    | Used for        | When it is down                                                |
| :--------- | :-------------- | :------------------------------------------------------------- |
| Open-Meteo | Live weather    | The live sky is calm and clear                                 |
| NOAA       | Northern lights | None in the live sky                                           |
| Web3Forms  | Contact form    | The message stays in the form, with a link to send it by email |

None of them needs a secret. The Web3Forms key in `profile.js` is public by design: it only allows sending a message to one address.
