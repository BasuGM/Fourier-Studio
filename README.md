# Fourier Studio

![Node.js 22](https://img.shields.io/badge/Node.js-22-43853D?logo=nodedotjs&logoColor=white)
![Next.js 16](https://img.shields.io/badge/Next.js-16-111827?logo=nextdotjs&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-087EA4?logo=react&logoColor=white)
![TypeScript 5](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
[![Next.js CI](https://github.com/BasuGM/Fourier-Studio/actions/workflows/nextjs.yml/badge.svg?branch=main&event=push)](https://github.com/BasuGM/Fourier-Studio/actions/workflows/nextjs.yml)

**Draw with circles. Think in frequencies.** Move a slider and the picture changes immediately. Drawings, sounds, and pictures are processed in this browser.

- **Circles draw the path.** Each harmonic is one rotating circle. Together they trace a star, a butterfly, a letter, or a line you just drew.
- **The same link opens the same example.** A catalog shape and its harmonic count travel in the URL.
- **Frequencies are something you can remove.** Click a bar, quiet a tone, or keep only the coefficients that still look like the picture.

![The home page. A five-pointed star is drawn by rotating circles beside the title, and three idea cards start underneath.](docs/images/hero.png)

The home page. **Five-pointed star** is drawn beside the title with 48 circles, and the coral trail fades behind the pen. **Open the Studio** starts there. **Browse examples** opens the gallery. Under that are three short ideas, then featured shapes you can open with their own harmonic count.

## Quick start

Use npm and Node.js 22.

```sh
npm ci
npm run dev
```

Open [Fourier Studio locally](http://localhost:3000). Choose **Open the Studio**, or [open the five-pointed star](http://localhost:3000/studio/?example=star&harmonics=48).

## Screens

![The studio. Infinity is drawn by eight circles. Harmonics, trail, and playback sit in the side panel.](docs/images/studio.png)

The studio is a canvas and a panel. Draw a stroke, pick an example, or type a letter. Harmonics, speed, trail, smoothing, and direction rewrite the same path. The coral line fades behind the pen. Play, pause, step, and zoom sit on the canvas. Export writes a PNG, an SVG, or the coefficients as JSON or CSV. **Share** copies a link.

![The wave playground. A square-wave sum in coral, purple bars for the odd harmonics, and listen controls on the side.](docs/images/waves.png)

The wave playground adds sine waves, compares the sum with a classic shape, and plays a tone only after you ask.

![The frequency explorer. A noisy blue wave, its coral rebuild, and bars you can click to remove a frequency.](docs/images/frequency.png)

The frequency explorer shows one signal as a wave and as bars. Click a bar to take that frequency out.

![The image lab. A landscape, its magnitude spectrum, and a low-pass blur.](docs/images/images.png)

The image lab treats a picture as a wave in two directions. Smooth areas are slow changes. Edges are fast ones. An upload stays in this browser.

![The gallery. Category filters above cards for a circle, an ellipse, a triangle, a square, a pentagon, and a hexagon.](docs/images/gallery.png)

The gallery is the catalog: geometry, nature, objects, places, math, and letters. A card opens in the studio. Favorites stay on this device.

![Learn. Chapter 6, Drawing with epicycles, with a prediction to check and circles tracing a path.](docs/images/learn.png)

Learn is fifteen short chapters. The picture moves, then a question asks you to predict what changed, then the formula shows up.

![An experiment. Odd harmonics building toward a square wave.](docs/images/experiments.png)

Experiments are eleven single-idea demos, from the circle machine and a square wave to Gibbs overshoot, sampling, and sound.

![A challenge. Guess the drawing from a few circles. The choices are Star, Heart, Cat, and Square, and a hint stays closed.](docs/images/challenges.png)

Challenges are six short puzzles with a hint when you want one.

## One picture

A path is sampled by arc length, so a slow part of a sketch does not dominate. The discrete Fourier transform turns those samples into circles. Keeping more harmonics rebuilds sharper corners. The pen draws the sum and leaves a fading trail.

```mermaid
flowchart TD
    accTitle: How a drawing is reconstructed
    accDescr: A path is resampled by arc length and transformed. Selected harmonics become rotating circles. Their sum is the pen, and the trail fades behind it.
    path["Path"] --> samples["Arc-length samples"]
    samples --> dft["Discrete Fourier transform"]
    dft --> circles["Selected harmonics"]
    circles --> pen["Rotating circles"]
    pen --> trail["Fading trail"]
```

A positive frequency rotates one way. A negative frequency rotates the other. This is the DFT of a finite sample. [Resampling](src/engine/resample.ts) · [Transform](src/engine/dft.ts) · [Circles](src/engine/epicycles.ts)

<details>
<summary>What stays fixed when you share a piece</summary>

- **Example.** The catalog id, when the path came from the gallery. A drawing you made yourself stays in this browser.
- **Harmonics.** How many circles reconstruct the path.
- **The session.** Speed, trail, scale, smoothing, samples, and the layer switches are saved on this device and restored on the next visit.

[Studio schema](src/schema/studio.ts) · [Share link](src/components/studio-app.tsx) · [Saved session](src/stores/studio.ts)

</details>

## Places

| Route | What you can do |
| --- | --- |
| [`/`](http://localhost:3000/) | Cycling hero, three ideas, and featured examples. |
| [`/studio/`](http://localhost:3000/studio/) | Draw, load an example, tune the circles, and export. |
| [`/waves/`](http://localhost:3000/waves/) | Add sine waves and compare the sum. |
| [`/frequency/`](http://localhost:3000/frequency/) | Read a spectrum and remove a bar. |
| [`/images/`](http://localhost:3000/images/) | Blur, edge, and phase experiments on a picture. |
| [`/gallery/`](http://localhost:3000/gallery/) | Browse the catalog and open a shape in the studio. |
| [`/learn/`](http://localhost:3000/learn/) | Fifteen chapters, from a single wave to images and applications. |
| [`/learn/[slug]/`](http://localhost:3000/learn/what-is-a-wave/) | One chapter, a moving demo, and a prediction to check. |
| [`/experiments/`](http://localhost:3000/experiments/) | Eleven demonstrations. Each one makes a single idea visible. |
| [`/experiments/[slug]/`](http://localhost:3000/experiments/circle-machine/) | One demo, such as the circle machine or a square wave. |
| [`/challenges/`](http://localhost:3000/challenges/) | Six puzzles. Nothing here is a scoreboard. |
| [`/challenges/[slug]/`](http://localhost:3000/challenges/guess/) | One puzzle, with a hint when you want it. |
| [`/about/`](http://localhost:3000/about/) | The normalization, the joins, and what the lessons are counting. |

## Shareable views

A catalog link carries the shape. `example` is the catalog id and `harmonics` is the circle count. [The star with 48 circles](http://localhost:3000/studio/?example=star&harmonics=48) opens that reconstruction. A missing example falls back to the saved session, or to the star on a first visit.

**Share** copies those two fields. For a path you drew, typed, or imported, the notice says the drawing stays on this device. The harmonic count is still in the link.

## Interface

The home page is a title, one live canvas, three idea cards, and a grid of featured examples. From 1024px up, the header shows every section. Below that, it collapses to a menu. The studio keeps the canvas and the controls side by side from the `md` breakpoint up, and stacks them underneath on a narrow screen. Geist and Geist Mono carry the type.

Drawing is Canvas 2D. Favorites and the studio session stay in this browser. No account.

## Developer notes

<details>
<summary>Commands</summary>

- `npm run dev` starts the development server. `npm run build` writes the static site to `out/`.
- `npm run typecheck` generates route types, then runs `tsc --noEmit`. `npm run lint` runs ESLint.
- `npm test` runs the Vitest suite.

```sh
npm test
npm run typecheck
npm run build
```

</details>

<details>
<summary>Architecture</summary>

- **Routes.** `src/app/` is the App Router. The studio reads `example` and `harmonics` from the URL on the client, so the page can be prerendered.
- **Engines.** `src/engine/dft.ts` is the transform, checked against a direct sum. `src/engine/epicycles.ts` turns coefficients into circles. `src/engine/signals.ts` builds the wave playground. `src/engine/fft2d.ts` is the image lab.
- **State.** A Zustand store holds the open path and the studio controls. The snapshot is validated with Zod and kept in `localStorage` on this browser.
- **Paint.** `src/components/epicycle-stage.tsx` draws the circles and the fading trail.

</details>

<details>
<summary>GitHub Actions and Pages</summary>

[Next.js CI](https://github.com/BasuGM/Fourier-Studio/actions/workflows/nextjs.yml) runs typecheck, lint, unit tests, and a production build on pushes and pull requests to `main`.

The [Pages workflow](https://github.com/BasuGM/Fourier-Studio/actions/workflows/pages.yml) builds with the repository base path and deploys through the `github-pages` environment. Set the Pages source to **GitHub Actions** before the first deployment. The published address is `https://basugm.github.io/Fourier-Studio/`.

```sh
NEXT_PUBLIC_BASE_PATH=/Fourier-Studio npm run build
```

The static files land in `out/`. A normal `npm run build` exports the same site with no base path, for hosting at the domain root.

</details>
