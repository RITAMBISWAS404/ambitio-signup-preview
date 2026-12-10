# Ambitio map stories

A dotted world map with student testimonials. Each card is one student's story. The map flies to their country. Their city's dot lands, and the country fills in brand red outwards from it. The dot then opens into a round flag pin on a frosted collar, with the city label.

When the story ends, the pin closes back into the dot. The dot zips along a string to the next city as the map flies there, and the cycle repeats. A slow pulse and twinkle keep the country alive, and the map keeps easing in, so the panel is never completely still.

It is plain HTML, CSS and a JavaScript module. There is no framework and nothing to install. The whole package is about 0.8 MB, and most of that is the logo images.

Live reference: <https://ritambiswas404.github.io/ambitio-signup-preview/handoff/ambitio-map-stories/>

---

## What's in the folder

```
ambitio-map-stories/
├── map-stories-standalone.html   one file, everything inline: double-click to open, works offline
├── index.html                    demo page using the source files (needs a local server)
├── src/
│   ├── map-stories.js            the component (ES module): mountMapStories(), DEFAULTS, FLAGS
│   ├── map-stories.css           all styles, scoped under .ams
│   ├── stories.js                the testimonials (edit this to change content)
│   └── world-dots.js             map data: land dots and per-country student heat (~87 KB)
└── assets/                       avatars (40×40) and university logos
```

- **Just to see it:** open `map-stories-standalone.html`. It's generated from `src/`, so make changes there, not in this file.
- **To build with it:** use `src/` and `assets/`.

---

## Quick start

### 1. Preview the source version

ES modules don't load from `file://`, so serve the folder:

```bash
cd ambitio-map-stories
python3 -m http.server 8000      # or: npx serve
```

Then open <http://localhost:8000>.

### 2. Drop it into a page (plain HTML)

```html
<link href="https://fonts.googleapis.com/css2?family=Host+Grotesk:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/map-stories/src/map-stories.css">

<section data-ams aria-label="Where our students went"></section>

<script type="module" src="/map-stories/src/map-stories.js"></script>
```

- **Auto-mount:** every element with `data-ams` is mounted automatically. The element can be empty, because the component builds its own inside.
- **Manual mount:** use `data-ams="manual"` to skip auto-mount and mount it yourself (see the next section).

Image paths in `src/stories.js` are relative to the page that shows the map (`assets/...`). If you serve the assets from somewhere else, update those paths, or pass your own `stories` (see below).

### 3. Mount it from code (React, Next.js, Vue and others)

```js
import { mountMapStories } from "./map-stories/src/map-stories.js";
import "./map-stories/src/map-stories.css";

const api = mountMapStories(element, { duration: 8000 });
// later: api.destroy();
```

React / Next.js:

```jsx
"use client";
import { useEffect, useRef } from "react";
import "@/components/map-stories/map-stories.css";

export default function MapStories(props) {
  const ref = useRef(null);
  useEffect(() => {
    let api;
    import("@/components/map-stories/map-stories.js").then(({ mountMapStories }) => {
      api = mountMapStories(ref.current, props);   // props: { stories, duration, ... }
    });
    return () => api?.destroy();
  }, []);
  return <section ref={ref} data-ams="manual" aria-label="Where our students went" />;
}
```

- **Next.js:** it must run on the client (it uses `canvas`, `matchMedia` and `ResizeObserver`), hence the dynamic import inside `useEffect`. Put the images under `public/` and point the story paths there (for example `/stories/ritvik.jpg`).
- **Destroy on unmount:** `destroy()` stops all timers and animation frames and clears the element, so it's safe with React Strict Mode's double mount.

---

## Sizing and layout

The component is a block that fills the width it's given.

| Variable | Default | |
|---|---|---|
| `--ams-height` | `640px` | height on wider screens |
| `--ams-height-compact` | `780px` | height on phones (≤600px viewport); the quotes run long on a narrow card |
| `--ams-radius` | `24px` | corner radius |
| `--ams-bg` / `--ams-border` | `#f5f5f5` / `#ececec` | panel fill and border |

```css
#map-stories { --ams-height: 600px; }
```

- **Map area:** the map uses the space above the cards. The script measures where the cards start and frames each country in what's left, so any height works. Below about 520px, the map gets cramped.
- **Card width:** follows the component's own width (container queries), not the viewport. At 560px wide and below, cards get narrower, and at 440px and below, the phone layout applies. So it adapts correctly in a two-column landing section, a sidebar or full width.

---

## Options and API

`mountMapStories(element, options)` returns `{ next, prev, show(i), pause, play, destroy }`. The auto-mounted instance is on `element.__ams`.

| Option | Default | |
|---|---|---|
| `stories` | `src/stories.js` | the list of stories (format below) |
| `autoplay` | `true` | advance on a timer; pausing on hover/focus is always on |
| `label` | `"Where our students went"` | `aria-label` if the element has none |
| `duration` | `8000` | ms per story, including the journey to the next country |
| `collapse` | `560` | ms the map holds while the pin closes back into a dot |
| `shrinkAt` | `380` | ms into that when the disc hands the dot back to the map |
| `openAt` | `1000` | ms after landing when the dot starts to open into the pin |
| `grow` | `200` | ms for the dot to grow to the handover size |
| `settleFast` / `settleSlow` | `650` / `7000` | time constants of the slow zoom-in after landing |
| `settleZoom` | `0.12` | how much closer the slow zoom-in goes (log scale) |
| `pulseStart` / `pulse` / `wave` | `2400` / `5200` / `0.68` | first pulse after landing, gap between pulses, share of each gap the ring spends moving |

Defaults are exported as `DEFAULTS`. Keep `collapse`, `shrinkAt` and `openAt` in step with the CSS transition timings in `map-stories.css` section 3 if you change them.

---

## Stories

`src/stories.js` exports `STORIES`, one object per card:

```js
{
  name: "Ritvik Foujdar",
  uni: "University of Cambridge",
  quote: "For an admit as competitive as Cambridge MBA, ...",
  avatar: "assets/ritvik.jpg",                       // 40×40, shown round
  logos: [{ src: "assets/logo-cambridge-judge.png", alt: "University of Cambridge Judge Business School" }],
  places: [{ at: [0.119, 52.205], label: "Cambridge, United Kingdom", flag: "gb" }],
}
```

- **`places`:** one or two cities. `at` is `[longitude, latitude]`. With two cities, both countries fill and each label goes on its outer side.
- **`logos`:** one or two. Two are drawn smaller, side by side.
- **`flag`:** a key of `FLAGS` in `map-stories.js`. Included: `gb`, `us`, `de`, `nl`, `ch`.
- **Adding a flag:** add a square SVG string under a new key. If the SVG uses ids (`clipPath` and so on), write them as `...-ID`; the script makes them unique per pin.
- **Order:** the order is the play order. Avoid putting two stories from the same country back to back, because the flight between them is too short to read.

**Content status:** the six testimonials are from the live website cards (Figma "Website" page), which are marked "confirm before use". Confirm each with the team, and check the university logos are cleared for use, before shipping.

### Countries: what the map can fill

A country's shape comes from the map data. It is a flood fill over the dots that share the city's student-heat bin. So a story's country fills correctly only if it is in the data:

> USA, UK, Germany, Netherlands, Australia, France, Ireland, Italy, Singapore, Canada, New Zealand, Spain, Switzerland, Czechia, UAE, Hong Kong, India, Poland, Austria

**Neighbours in the same bin:** bins group countries by student count, so neighbours in the same bin merge (for example Switzerland and Austria). Trim the extra country with `clip`, a function of longitude and latitude that keeps a dot when it returns `true`:

```js
{ at: [8.548, 47.376], label: "Zürich, Switzerland", flag: "ch", clip: (lon) => lon < 10.4 }   // drop Austria
```

**A country not in the list:** it needs new map data (`world-dots.js` comes from the success page "dots-to-map" prototype).

---

## How the motion works

All timings are in ms. Everything below is in `map-stories.js` unless it says CSS.

**One story, from the moment the previous one ends:**

1. **Close (0 to 560, map holds still).**
   - The city label fades (140).
   - The frosted collar shrinks away (260).
   - The flag closes towards its centre (a circular `clip-path`, 240).
   - The white disc shrinks back into a red dot of the handover size (290, from 90).
   - At 380 the disc disappears and the canvas draws the same dot underneath, pixel for pixel. The canvas then shrinks it onto the map's own dot grid by 560.
2. **Journey (950 to 2200, scaled to distance).**
   - The map flies with a smooth zoom out and in (van Wijk & Nuij 2003, ρ = 1.3).
   - The flight's timing is a firm ease-in-out that lands still moving, so there's no dead frame.
   - At the same time, a red dot the size of a map dot leaves the departure city along a quadratic arc lifted to the north, with a soft glow and a fading trail behind it.
3. **Land.**
   - The travelling dot lands exactly on the destination's own map dot, which turns red with a small bounce. The trail runs into the city (380).
   - The country fills from that dot outwards: each dot turns red after a delay proportional to its distance (up to 900), easing in over 750 with a slight swell.
4. **Open (from 1000 after landing).**
   - The canvas grows the city dot to the handover size, at least 7px radius (200).
   - The DOM disc appears over it at exactly that size and colour. It grows into the white ring with a slight overshoot (560) and turns white.
   - The flag opens from the centre (480, from 160).
   - The frosted collar spreads behind it (760, from 220).
   - The label arrives (600, from 560).
5. **Alive (from 2400 after landing).**
   - Every 5200, a ring of light leaves the city. It moves fast and then slows (exponential ease-out), widening and fading as it goes. Dots warm in colour as it passes and grow only about 6%.
   - The pin's halo breathes with the ring.
   - Each red dot also twinkles slowly in brightness, on its own phase and tempo (3.2 to 6 s).
   - Meanwhile the map keeps zooming in towards the city on two decaying exponentials: a quick one carrying the flight's speed, and a slow one still moving when the progress bar fills.

**Why the dot is drawn on the canvas:** while it is a dot, the pin is drawn by the canvas as the map dot it is, so its size and position can't differ from its neighbours. The map draws two dot grids, the source and a 1.5× grid that fades in as the map comes close. The pin dot follows both and glides between them during the crossfade. A DOM element takes over only at a size where a handover is invisible. Once the disc covers it, the canvas dot steps aside so the collar's backdrop blur never picks up red.

**Other details:**
- **Pin fades:** no element fades a whole pin group's opacity. An ancestor with opacity below 1 cuts off `backdrop-filter`, and the collar's blur would pop in late.
- **Easing:** UI uses `cubic-bezier(0.23, 1, 0.32, 1)` (strong ease-out); the card rail uses `cubic-bezier(0.2, 0, 0, 1)`.
- **Pager:** the current dot stretches into a 32px track and fills over `duration`. It pauses with the carousel.

---

## Behaviour and accessibility

- **Pausing:** autoplay pauses on mouse hover, on keyboard focus inside, and while the tab is hidden. It resumes from where it stopped.
- **Navigation:** arrow keys go to the previous and next story, a horizontal swipe on the cards also works, and a side card can be clicked to go to it. The pager dots are buttons with descriptive labels.
- **Screen readers:** the root is a carousel (`aria-roledescription`) with a label. The cards are slides, off-screen cards are `inert`, and the map is decorative (`aria-hidden`).
- **Reduced motion** (`prefers-reduced-motion`): no autoplay, no flights or journeys. The map jumps to each country, the pin appears without the morph, and the cards crossfade.

## Performance

- **Rendering:** one `<canvas>`, redrawn with `requestAnimationFrame` only while something moves. Animation stops when the tab is hidden.
- **Culling:** only dots inside the view are drawn, in batched paths.
- **Resolution:** the device pixel ratio is capped at 2.
- **Map data:** it's decoded once at load, and country shapes are computed once per mount.
- **DOM:** the elements are the cards, the pins (a few elements each), and the pager.

## Browser support

Current Chrome, Edge, Safari (16+) and Firefox. It uses `backdrop-filter`, container queries, `clip-path: circle()`, CSS masks and `ResizeObserver`. Where `backdrop-filter` is missing, the collar and label fall back to translucent white.

## Brand notes

- **Colour:** red (`#B1060F`) is the accent and is used only for the student's country, the travelling dot and the progress fill. The land is neutral grey.
- **Typeface:** Host Grotesk.
- **Copy:** sentence case, no em or en dashes, "program" not "programme".
