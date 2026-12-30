# The forest

The opening of the home page. `Forest.jsx` has the words and buttons, `useForest.js` connects the scene to the page, and `scene/` holds the 3D world. The scene knows nothing about React.

```mermaid
flowchart TD
  F[Forest.jsx<br>words, buttons, keys found] --> H[useForest.js<br>scroll, pointer, tilt]
  F --> S[skies.js<br>chosen or live sky]
  S --> L[finland.js<br>sun, weather, northern lights]
  H -->|step and pointer| I[scene/index.js]
  S -->|setSky| I
  I --> W[walker] & K[sky, lights] & G[ground, snowfall, trees] & P[places, keys, fox, name]
```

## Files in `scene/`

| File          | What it does                                                   |
| :------------ | :------------------------------------------------------------- |
| `index.js`    | Builds the scene and draws a frame. Start reading here         |
| `path.js`     | Shape of the path, and where every project stands              |
| `walker.js`   | The visitor: position, view, steps                             |
| `lights.js`   | Torch, and the light of sun and sky                            |
| `looks.js`    | Colours of the sky for every height of the sun                 |
| `sky.js`      | Sky dome with sun, clouds, stars and northern lights           |
| `ground.js`   | Shape of the ground, and the texture that remembers footprints |
| `pen.js`      | Drawing in the snow                                            |
| `snowfall.js` | Falling snow, brighter inside the torch beam                   |
| `trees.js`    | Where the birches stand, and drawing them all at once          |
| `places.js`   | The big objects, their videos, and which one was clicked       |
| `keys.js`     | The lost keys                                                  |
| `fox.js`      | The fox                                                        |
| `name.js`     | The name between the trees                                     |

## Walking

Scrolling through the section gives a step from 0 to 7:

| Step   | Where                                                |
| :----- | :--------------------------------------------------- |
| 0      | The name                                             |
| 1 to 6 | A project                                            |
| 7      | The dark at the end, in the colour of the page below |

`walkedAt` in `path.js` turns the step into metres. Between two places it speeds up and slows down again, with a short rest at both ends, so most scroll positions show a project properly. A test makes sure that scrolling down never walks backwards.

The path itself is a formula, once in JavaScript and once in the shader of the ground. They have to stay the same.

## Sky

A sky is described by six values:

| Value     | Meaning                          |
| :-------- | :------------------------------- |
| `height`  | Height of the sun, in degrees    |
| `azimuth` | Direction of the sun, in degrees |
| `clouds`  | 0 to 1                           |
| `snowing` | Whether it snows                 |
| `wind`    | Speed of the wind, in km/h       |
| `aurora`  | Northern lights, 0 to 1          |

Night, Sunrise and Day are fixed sets in `skies.js`. Live works them out: `sunAt` calculates the sun over Helsinki from the time, every minute, and the rest comes from Open-Meteo and NOAA when the page opens. The scene glides from one sky to the next.

The scene also reports how light it is. Above a limit, the text on top turns dark, so it stays readable in daylight.

## Snow

- **Tracks.** Every footprint is stamped into a texture that covers the path. The material of the ground reads it and shades the prints as dents. Because the texture stays, so do the tracks: walk back and you see your own.
- **Drifts.** Snow is higher around every trunk. This is part of the shape of the ground.
- **Flakes.** They are points that move in the shader, and they light up inside the beam of the torch.

## Trees

`plantTrees` places them with a fixed random seed, so the forest is the same on every visit. It keeps the path and the objects free. All trunks are drawn together. The bark is a texture made by `tools/renders/textures.py`.

## Objects

One GLB file for each project in `public/models`, named after the project id. A material called `screen:bookish-shelf.webp` shows `public/images/projects/bookish-shelf.webp`, so a new screenshot appears in the forest without touching the model. MetroEval and the cafeteria play their recording while you stand in front of them.

## Keys

One for each place, hung so that it can be seen from there: on the free side of a wide screen, or at the edge of a tall one. They glint when the torch passes over them. Which ones were found is kept in the browser of the visitor and never sent anywhere.

## Staying fast

- Only drawn while the section is on screen
- Resolution goes down in steps when frames take longer than 30 ms for a while
- Phones: fewer trees and flakes, coarser ground, smaller textures and shadows
- Objects far from the visitor are hidden
- Models are simple and compressed with meshopt

## Without the forest

If WebGL doesn’t work, the canvas stays empty and all words, buttons and links remain. With reduced motion, the walk jumps from place to place, and videos don’t play by themselves.
