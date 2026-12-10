// Map stories: the right panel is a dotted world map. Each card is a student's testimonial;
// the map flies to the country they went to (zooming out and back in, van Wijk & Nuij smooth
// zoom), fills it in the brand red from their city outwards, and pins the city with a round
// flag marker. The card rail is the same as University stories.
//
// Map data: the land dots and per-country student heat from the Ambitio success page
// "dots-to-map" prototype (scripts/world-dots.js), drawn at twice its density: each source dot
// becomes up to four, kept where a smoothed (bilinear) land mask says land, so coasts and borders
// read finer. A country's shape is found by flood-filling the source dots that share its heat
// bin from the city (clip trims a neighbour that shares the bin), then smoothed the same way.
// Testimonials, photos and logos: the live website testimonial cards (Figma "Website" page,
// marked "confirm before use"), one country each.

import { WORLD } from "./world-dots.js";

const STORIES = [
  {
    name: "Ritvik Foujdar", uni: "University of Cambridge",
    quote: "For an admit as competitive as Cambridge MBA, the margin for error is extremely small. Ambitio helped me position my profile with clear strategy, strong narrative, and sharp execution. Every decision felt deliberate, data backed, and aligned with the school’s expectations.",
    avatar: "assets/stories/ritvik.jpg",
    logos: [{ src: "assets/stories/logo-cambridge-judge.png", alt: "University of Cambridge Judge Business School" }],
    places: [{ at: [0.119, 52.205], label: "Cambridge, United Kingdom", flag: "gb" }],
  },
  {
    name: "Hiranmai Mohan", uni: "Stanford University",
    quote: "The Ambitio team is very helpful in terms of preparation for exams (GRE/TOEFL) and provides content on a daily basis. In terms of counselling services also, they follow up regularly and give a plan of action for each scenario/timeline for university applications and clear doubts effectively.",
    avatar: "assets/stories/hiranmai.jpg",
    logos: [{ src: "assets/stories/logo-stanford.png", alt: "Stanford University" }],
    places: [{ at: [-122.17, 37.427], label: "Stanford, United States", flag: "us" }],
  },
  {
    name: "Ankita Sarda", uni: "Max Planck Institute for Terrestrial Microbiology",
    quote: "Applying for a PhD felt overwhelming after a previous unsuccessful attempt. Ambitio supported me with supervisor shortlisting, proposal refinement, and strategic outreach, turning a complex research application into a structured process. That clarity and depth of guidance helped me secure my PhD admit.",
    avatar: "assets/stories/ankita.jpg",
    logos: [{ src: "assets/stories/logo-max-planck.png", alt: "Max Planck Institute for Terrestrial Microbiology" }],
    places: [{ at: [8.77, 50.81], label: "Marburg, Germany", flag: "de" }],
  },
  {
    name: "Aadrit Aggarwal", uni: "Purdue University and NYU",
    quote: "Applying late while working full-time felt overwhelming. Ambitio personalised every SOP and application based on each university’s requirements, not templates. Even after admits, they supported me with loans and visa steps. Truly student-first guidance throughout.",
    avatar: "assets/stories/aadrit.jpg",
    logos: [{ src: "assets/stories/logo-purdue.png", alt: "Purdue University" }, { src: "assets/stories/logo-nyu.png", alt: "New York University" }],
    places: [
      { at: [-86.921, 40.424], label: "West Lafayette, United States", flag: "us" },
      { at: [-73.997, 40.73], label: "New York, United States", flag: "us" },
    ],
  },
  {
    name: "Aishwarya", uni: "University of Essex",
    quote: "PhD applications are rigorous and technical, and I wasn’t sure how to approach them alone. Ambitio helped me identify my scholarship potential and guided me through supervisor outreach and proposal strategy, leading to my PhD admit.",
    avatar: "assets/stories/aishwarya.jpg",
    logos: [{ src: "assets/stories/logo-essex.png", alt: "University of Essex" }],
    places: [{ at: [0.947, 51.877], label: "Colchester, United Kingdom", flag: "gb" }],
  },
  {
    name: "Raunak Gupta", uni: "ETH Zürich and TU Delft",
    quote: "For a niche field like Environmental Science, Ambitio’s personalised shortlisting and application guidance made all the difference. I received admits from almost every university I applied to, even while managing college and a startup.",
    avatar: "assets/stories/raunak.jpg",
    logos: [{ src: "assets/stories/logo-eth-zurich.png", alt: "ETH Zürich" }, { src: "assets/stories/logo-tu-delft.png", alt: "TU Delft" }],
    places: [
      { at: [8.548, 47.376], label: "Zürich, Switzerland", flag: "ch", clip: (lon) => lon < 10.4 }, // Austria shares the bin
      { at: [4.373, 52.0], label: "Delft, Netherlands", flag: "nl" },
    ],
  },
];

// Round flags for the city pins (drawn square, the pin crops them to a circle).
const FLAGS = {
  gb: '<svg viewBox="15 0 30 30"><clipPath id="uj-ID"><path d="M30,15h30v15zv15h-30zh-30v-15zv-15h30z"/></clipPath><path d="M0,0v30h60v-30z" fill="#012169"/><path d="M0,0L60,30M60,0L0,30" stroke="#fff" stroke-width="6"/><path d="M0,0L60,30M60,0L0,30" clip-path="url(#uj-ID)" stroke="#C8102E" stroke-width="4"/><path d="M30,0v30M0,15h60" stroke="#fff" stroke-width="10"/><path d="M30,0v30M0,15h60" stroke="#C8102E" stroke-width="6"/></svg>',
  us: '<svg viewBox="0 0 26 26"><rect width="26" height="26" fill="#fff"/>' + [0, 2, 4, 6, 8, 10, 12].map((i) => `<rect y="${i * 2}" width="26" height="2" fill="#B22234"/>`).join("") + '<rect width="12" height="14" fill="#3C3B6E"/>' + [[3, 3], [7, 3], [5, 6], [3, 9], [7, 9], [5, 12]].map(([x, y]) => `<circle cx="${x + 0.5}" cy="${y - 0.5}" r="0.9" fill="#fff"/>`).join("") + "</svg>",
  de: '<svg viewBox="0 0 30 30"><rect width="30" height="10"/><rect y="10" width="30" height="10" fill="#DD0000"/><rect y="20" width="30" height="10" fill="#FFCE00"/></svg>',
  nl: '<svg viewBox="0 0 30 30"><rect width="30" height="10" fill="#AE1C28"/><rect y="10" width="30" height="10" fill="#fff"/><rect y="20" width="30" height="10" fill="#21468B"/></svg>',
  ch: '<svg viewBox="0 0 32 32"><rect width="32" height="32" fill="#DA291C"/><rect x="13" y="6" width="6" height="20" fill="#fff"/><rect x="6" y="13" width="20" height="6" fill="#fff"/></svg>',
};

const DURATION = 8000;   // ms per story
// The pin's journey: the flag closes back into a dot (COLLAPSE), the dot zips along a string to
// the next city as the map flies, lands, the country fills out from it, and OPEN_AT ms after
// landing the dot opens into the flag again.
// The dot itself is always drawn on the canvas, as the map dot it is. Only at a handover size
// (HAND px radius, well above the map's dots) does a DOM disc take over, cover it exactly and
// carry on into the flag's white ring; closing, the disc shrinks back to that size and hands
// the dot back to the canvas, which shrinks it onto its grid.
const COLLAPSE = 560;      // ms the map holds while the pin closes
const SHRINK_AT = 380;     // ms into that when the DOM disc has handed back
const OPEN_AT = 1000;      // ms after landing when the dot starts to grow
const GROW = 200;          // ms for the canvas dot to grow to the handover size
// Motion. Arrival is one exponential curve: the flight comes in fast and hands its speed to a
// settle that keeps zooming in, slower and slower, for as long as the story is on screen.
const SETTLE_FAST = 650;   // ms: time constant of the quick part of the settle (absorbs the flight's speed)
const SETTLE_SLOW = 7000;  // ms: time constant of the long, slow part
const SETTLE_ZOOM = 0.12;  // how much closer (log scale) the slow part takes the map
// Life in the country, after Stripe's and GitHub's dot globes and Apple-style location pulses:
//  - a twinkle: every red dot slowly shifts in brightness on its own phase and tempo (colour only);
//  - a ring of light: from the city, fast then slowing (exponential ease-out), widening and
//    fading as it goes (opacity falls as the ring grows), with the pin's halo in step.
const PULSE_START = 2400;  // ms after landing: the flag and its label are fully in by then
const PULSE = 5200;        // ms from one ring to the next
const WAVE = 0.68;         // share of each cycle the ring spends travelling
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const expoOut = (t) => (1 - Math.exp(-3.4 * t)) / (1 - Math.exp(-3.4));
const reduce = matchMedia("(prefers-reduced-motion: reduce)");

// ---------- geo ----------
const STEP = 1 / 300;
const geoY = (lat) => (1 - Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / Math.PI) / 2;
const toMap = ([lon, lat]) => [(lon + 180) / 360, geoY(lat) - WORLD.y0];
const lonOf = (x) => x * 360 - 180;
const latOf = (y) => (360 / Math.PI) * Math.atan(Math.exp(Math.PI * (1 - 2 * (y + WORLD.y0)))) - 90;

// Source dots on a 300-wide grid: cell (xi, yi) sits at ((xi + 0.5) * STEP, yi * STEP).
const bytes = Uint8Array.from(atob(WORLD.land), (c) => c.charCodeAt(0));
const SRC = bytes.length / 4;
const SX = new Uint16Array(SRC), SY = new Uint16Array(SRC), BIN = new Uint8Array(SRC);
const GRID = new Map();   // xi * 512 + yi -> source index
let NX = 0, NY = 0;
{
  const dv = new DataView(bytes.buffer);
  for (let k = 0; k < SRC; k++) {
    SX[k] = dv.getUint16(k * 4, true); SY[k] = dv.getUint8(k * 4 + 2); BIN[k] = dv.getUint8(k * 4 + 3);
    GRID.set(SX[k] * 512 + SY[k], k);
    NX = Math.max(NX, SX[k] + 1); NY = Math.max(NY, SY[k] + 1);
  }
}
const key = (xi, yi) => xi * 512 + yi;
// Bilinear sample of a 0/1 cell field at fractional cell coordinates (u, v).
const sample = (has, u, v) => {
  const i = Math.floor(u), j = Math.floor(v), tx = u - i, ty = v - j;
  const a = has(i, j), b = has(i + 1, j), c = has(i, j + 1), d = has(i + 1, j + 1);
  return (a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + d * tx) * ty;
};
const isLand = (i, j) => (GRID.has(key(i, j)) ? 1 : 0);

// Two levels of detail: the source grid (for the world view) and a 2x grid (when zoomed in).
const level = (f) => {
  const xs = [], ys = [], us = [], vs = [];
  if (f === 1) {
    for (let k = 0; k < SRC; k++) { us.push(SX[k]); vs.push(SY[k]); }
  } else {
    for (let fx = 0; fx < NX * f; fx++) for (let fy = -1; fy < NY * f + 1; fy++) {
      const u = (fx + 0.5) / f - 0.5, v = (fy - (f - 1) / 2) / f;
      if (sample(isLand, u, v) > 0.5) { us.push(u); vs.push(v); }
    }
  }
  us.forEach((u, i) => { xs.push((u + 0.5) * STEP); ys.push(vs[i] * STEP); });
  return { f, X: Float32Array.from(xs), Y: Float32Array.from(ys), U: Float32Array.from(us), V: Float32Array.from(vs), N: xs.length };
};
// The source grid for the world view, and a 1.5x grid that fades in as the map comes close:
// between the sparse source (too coarse up close) and 2x (which read as busy).
const LEVELS = [level(1), level(1.5)];

// The source cells of a place's country: nearest heat dot to the city, then a flood fill over
// neighbours in the same heat bin.
const countryCells = (p) => {
  const [px, py] = toMap(p.at);
  const cx = Math.round(px / STEP - 0.5), cy = Math.round(py / STEP);
  let start = -1, best = Infinity;
  for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) {
    const k = GRID.get(key(cx + i, cy + j));
    if (k === undefined || !BIN[k]) continue;
    const d = (cx + i - px / STEP + 0.5) ** 2 + (cy + j - py / STEP) ** 2;
    if (d < best) { best = d; start = k; }
  }
  const cells = new Set();
  if (start < 0) return cells;
  const bin = BIN[start], queue = [start];
  cells.add(key(SX[start], SY[start]));
  while (queue.length) {
    const k = queue.pop();
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const xi = SX[k] + i, yi = SY[k] + j, n = GRID.get(key(xi, yi));
      if (n === undefined || cells.has(key(xi, yi)) || BIN[n] !== bin) continue;
      if (p.clip && !p.clip(lonOf((xi + 0.5) * STEP), latOf(yi * STEP))) continue;
      cells.add(key(xi, yi)); queue.push(n);
    }
  }
  return cells;
};

// Smooth zoom between two views [cx, cy, width] (van Wijk & Nuij 2003, as in d3-interpolate):
// a long hop pulls out to show the world on the way, a short one barely leaves the ground.
const flight = (p0, p1, rho = 1.3) => {
  const [ux0, uy0, w0] = p0, [ux1, uy1, w1] = p1;
  const dx = ux1 - ux0, dy = uy1 - uy0, d2 = dx * dx + dy * dy, rho2 = rho * rho;
  if (d2 < 1e-12) {
    const S = Math.log(w1 / w0) / rho;
    return { S, at: (t) => [ux0 + t * dx, uy0 + t * dy, w0 * Math.exp(rho * t * S)] };
  }
  const d1 = Math.sqrt(d2);
  const b0 = (w1 * w1 - w0 * w0 + rho2 * rho2 * d2) / (2 * w0 * rho2 * d1);
  const b1 = (w1 * w1 - w0 * w0 - rho2 * rho2 * d2) / (2 * w1 * rho2 * d1);
  const r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0), r1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1);
  const S = (r1 - r0) / rho;
  return {
    S,
    at: (t) => {
      const s = t * S, u = (w0 / (rho2 * d1)) * (Math.cosh(r0) * Math.tanh(rho * s + r0) - Math.sinh(r0));
      return [ux0 + u * dx, uy0 + u * dy, (w0 * Math.cosh(r0)) / Math.cosh(rho * s + r0)];
    },
  };
};

// No small hops: when the next story is close to this one (another city in Europe, say), the
// camera does not just slide over. It pulls right out over the ocean and comes back in, so every
// change of story is a real journey. Log zoom bulges out to WIDE on a sine; the centre swings out
// to sea and back while it travels.
const HOP_NEAR = 0.16, HOP_WIDE = 0.62, HOP_SWING = 0.11;
const journey = (p0, p1) => {
  const [x0, y0, w0] = p0, [x1, y1, w1] = p1;
  if (Math.hypot(x1 - x0, y1 - y0) >= HOP_NEAR) return flight(p0, p1);
  const lw0 = Math.log(w0), lw1 = Math.log(w1), H = Math.max(0, Math.log(HOP_WIDE / Math.max(w0, w1)));
  const sx = ((x0 + x1) / 2 > 0.5 ? -1 : 1) * HOP_SWING;   // out to sea: west of Europe, east of the Americas
  return {
    S: 2.7,
    at: (t) => {
      const e = t * t * t * (t * (6 * t - 15) + 10), b = Math.sin(Math.PI * t);
      return [x0 + (x1 - x0) * e + sx * b, y0 + (y1 - y0) * e + 0.02 * b, Math.exp(lw0 + (lw1 - lw0) * t + H * b)];
    },
  };
};

// Flight timing: starts from rest, ends still moving (slope 1), so the settle can take over.
// Flight timing: a firm ease-in-out that still lands moving a little (end slope 0.35), so the
// settle picks up without a still frame.
const arrive = (t) => 3 * t * t - 2 * t * t * t + 0.35 * (t * t * t - t * t);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const clamp01 = (v) => Math.min(1, Math.max(0, v));
// How far the fine dots have faded in at a given map scale (px per map unit), and a dot's radius.
const fineKAt = (k) => (LEVELS[1] ? clamp01(((STEP / LEVELS[1].f) * k - 3) / 1.6) : 0);
const dotR = (li, k) => Math.max(0.55, Math.min(5.2, (STEP / LEVELS[li].f) * k * 0.34));
// A story's pins at a level blend: on the visible dots, gliding between the two grids as they
// crossfade (at either end exactly on a dot).
const pinsAt = (sh, fk) => sh.levels[0].pins.map((a, j) => {
  const b = sh.levels[LEVELS[1] ? 1 : 0].pins[j];
  return [a[0] + (b[0] - a[0]) * fk, a[1] + (b[1] - a[1]) * fk];
});

// Neutral grey land; the brand red is kept for the student's country only.
const LAND = "#bdbdbd";
const LAND_RGB = [189, 189, 189], RED = [177, 6, 15], RED_EDGE = [206, 52, 46], GLOW = [238, 112, 98], DEEP = [132, 4, 12];
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

const el = (tag, cls, attrs = {}) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  return n;
};

// Per story and level: the dots of its country (or countries), each with its distance from the
// nearest city (0..1) for the ripple, and the box that frames them.
const SHAPES = STORIES.map((s) => {
  const cells = new Set();
  s.places.forEach((p) => countryCells(p).forEach((c) => cells.add(c)));
  const inCountry = (i, j) => (cells.has(key(i, j)) ? 1 : 0);
  const pins = s.places.map((p) => toMap(p.at));
  const levels = LEVELS.map((L) => {
    const ids = [];
    for (let i = 0; i < L.N; i++) {
      const ok = L.f === 1 ? cells.has(key(L.U[i], L.V[i])) : sample(inCountry, L.U[i], L.V[i]) > 0.5;
      if (ok) ids.push(i);
    }
    // Each pin sits on a real dot of this level: the country's dot nearest the city.
    const snapped = pins.map(([qx, qy]) => {
      let best = [qx, qy], bd = Infinity;
      ids.forEach((i) => { const d = Math.hypot(L.X[i] - qx, L.Y[i] - qy); if (d < bd) { bd = d; best = [L.X[i], L.Y[i]]; } });
      return best;
    });
    const near = ids.map((i) => Math.min(...snapped.map(([qx, qy]) => Math.hypot(L.X[i] - qx, L.Y[i] - qy))));
    const far = Math.max(1e-6, ...near);
    const pinSet = new Set(snapped.map(([qx, qy]) => ids.find((i) => L.X[i] === qx && L.Y[i] === qy)).filter((i) => i !== undefined));
    return { ids, dist: Float32Array.from(near, (d) => d / far), raw: Float32Array.from(near), far, set: new Set(ids), pins: snapped, pinSet };
  });
  const L = LEVELS[0], ids = levels[0].ids;
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  ids.forEach((i) => { x0 = Math.min(x0, L.X[i]); x1 = Math.max(x1, L.X[i]); y0 = Math.min(y0, L.Y[i]); y1 = Math.max(y1, L.Y[i]); });
  const cx = pins.reduce((a, p) => a + p[0], 0) / pins.length, cy = pins.reduce((a, p) => a + p[1], 0) / pins.length;
  return { levels, pins, box: [x0, y0, x1, y1], city: [cx, cy] };
});

document.querySelectorAll("[data-map-stories]").forEach((root) => {
  const canvas = root.querySelector(".mapstories__map");
  const ctx = canvas.getContext("2d");
  const pinLayer = root.querySelector(".mapstories__pins");
  const rail = root.querySelector(".stories__rail");
  const dots = root.querySelector(".stories__dots");
  const n = STORIES.length;

  // City pins: a round flag in a white ring, a soft halo, the city under it. One group per story.
  const pinGroups = STORIES.map((s, si) => {
    const g = el("div", "mapstories__group");
    const pins = s.places.map((p, pi) => {
      const pin = el("div", "mapstories__pin");
      pin.innerHTML = `<i class="mapstories__halo"></i><i class="mapstories__collar"></i><i class="mapstories__core"></i><b class="mapstories__flag">${(FLAGS[p.flag] || "").replaceAll("ID", `${si}-${pi}`)}</b>`;
      // One city: the label sits under the pin. Two cities: each label goes on its outer side
      // (west pin to the left, east pin to the right), so the pair never overlaps.
      const west = Math.min(...s.places.map((q) => q.at[0]));
      const side = s.places.length < 2 ? "" : p.at[0] === west ? " mapstories__label--left" : " mapstories__label--right";
      const label = el("span", `mapstories__label${side}`); label.textContent = p.label;
      pin.append(label);
      g.append(pin);
      return pin;
    });
    pinLayer.append(g);
    return { g, pins, halos: pins.map((pin) => pin.querySelector(".mapstories__halo")), labels: pins.map((pin) => pin.querySelector(".mapstories__label")) };
  });

  // ---------- Cards and dots (same rail behaviour as University stories) ----------
  const slots = [];
  while (slots.length < Math.max(5, n)) slots.push(...STORIES.map((s, i) => i));
  const m = slots.length;
  const cards = slots.map((si, k) => {
    const s = STORIES[si];
    const card = el("figure", "story-card", { role: "group", "aria-roledescription": "slide", "aria-label": `${si + 1} of ${n}` });
    const quote = el("blockquote", "story-card__quote");
    quote.textContent = `“${s.quote}”`;
    const author = el("figcaption", "story-card__author");
    const avatar = el("img", "story-card__avatar", { src: s.avatar, alt: "", width: "40", height: "40" });
    const who = el("span", "story-card__who");
    const name = el("span", "story-card__name"); name.textContent = s.name;
    const uni = el("span", "story-card__uni"); uni.textContent = s.uni;
    who.append(name, uni);
    const logos = el("span", `story-card__logos${s.logos.length > 1 ? " story-card__logos--pair" : ""}`);
    s.logos.forEach((l) => logos.append(el("img", "story-card__logo", { src: l.src, alt: l.alt })));
    author.append(avatar, who, logos);
    card.append(quote, author);
    card.addEventListener("click", () => { const o = offsetOf(k); if (o) go(cur + o, true); });
    rail.append(card);
    return card;
  });
  const dotEls = STORIES.map((s, i) => {
    const b = el("button", "stories__dot", { type: "button", "aria-label": `Show story ${i + 1} of ${n}: ${s.name}, ${s.places.map((p) => p.label).join(" and ")}` });
    b.addEventListener("click", () => goToStory(i, true));
    dots.append(b);
    return b;
  });

  // ---------- Map view ----------
  let W = 0, H = 0, dpr = 1, area = { cx: 0, cy: 0, w: 0, h: 0 };
  let view = null;            // [cx, cy, width] in map units
  let fly = null;             // { f, t0, dur }
  let story = -1, prev = -1, shownAt = 0, prevAt = 0;
  let rest = null, landedAt = 0;  // the landed view, and when we landed (for the settle and the breath)
  let settle = { a: 0 };          // the quick part of the settle, sized from the flight's last speed
  let arc = null;                 // the string the dot travels along: { a, b, c } in map units
  let leaving = -1;               // the story whose pin is closing back into a dot
  let lastDot = "";               // the handover disc's scale, as last set
  let leftAt = 0;                 // when the leaving pin started to close
  let raf = 0;

  // The view for a story: its country fills the map area with air around it, nudged towards
  // the city; never closer than a region, so a small country keeps its neighbours.
  const viewFor = (i) => {
    const sh = SHAPES[i];
    const [x0, y0, x1, y1] = sh.box;
    const aspect = area.w / Math.max(1, area.h);
    // Closest zoom: dots about 12.5px apart, whatever the panel width; a small country (a few
    // dozen dots) comes a little closer so its red still reads around the pin.
    const gap = sh.levels[0].ids.length < 40 ? 16 : 12.5;
    const minW = Math.min(0.17, (area.w * STEP) / gap);
    const w = Math.min(0.5, Math.max(minW, (x1 - x0 + STEP) * 1.8, (y1 - y0 + STEP) * 1.8 * aspect));
    return [(x0 + x1) / 2 * 0.7 + sh.city[0] * 0.3, (y0 + y1) / 2 * 0.7 + sh.city[1] * 0.3, w];
  };

  const layout = () => {
    const r = root.getBoundingClientRect();
    const railTop = rail.getBoundingClientRect().top - r.top;
    W = r.width; H = Math.max(160, railTop + 56);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.style.height = `${H}px`;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    const top = 20, bottom = railTop - 20;   // the space above the cards
    area = { cx: W / 2, cy: (top + bottom) / 2, w: W, h: Math.max(80, bottom - top) };
    root.style.setProperty("--map-fade", `${Math.round(((railTop - 4) / H) * 100)}%`);
    if (story >= 0) { view = rest = viewFor(story); fly = null; }
    draw(performance.now());
  };

  const draw = (now) => {
    if (!view || !W) return;
    if (fly && now >= fly.t0) {   // (before t0 the map holds while the flag closes)
      const t = clamp01((now - fly.t0) / fly.dur);
      view = fly.f.at(arrive(t));
      if (t >= 1) {
        // Hand the flight's zoom speed (log width per ms) to the settle, so there is no still frame.
        const e = 0.002, a = fly.f.at(arrive(1 - e))[2], b = fly.f.at(1)[2];
        const speed = Math.max(0, Math.log(a / b) / (e * fly.dur)) - SETTLE_ZOOM / SETTLE_SLOW;
        settle = { a: Math.min(0.1, Math.max(0, speed * SETTLE_FAST)) };
        fly = null; landedAt = shownAt = now; root.classList.add("is-landed");
      }
    }
    const live = !reduce.matches;
    // The settle: zoom in towards the city on two decaying exponentials, a quick one carrying the
    // flight's speed and a long one that is still (just) moving when the progress bar fills.
    if (!fly && rest && live) {
      const t = now - landedAt;
      const g = settle.a * (1 - Math.exp(-t / SETTLE_FAST)) + SETTLE_ZOOM * (1 - Math.exp(-t / SETTLE_SLOW));
      const sc = Math.exp(-g);
      const [cx, cy] = SHAPES[story].city;
      view = [cx + (rest[0] - cx) * sc, cy + (rest[1] - cy) * sc, rest[2] * sc];
    }
    const v = view, k = area.w / v[2];
    const px = (x) => area.cx + (x - v[0]) * k, py = (y) => area.cy + (y - v[1]) * k;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // Fine dots fade in over the source ones as the map comes in close.
    const fineSpacing = LEVELS[1] ? (STEP / LEVELS[1].f) * k : 0;
    const fineK = fineKAt(k);
    // The pin dot matches the map's dots: same place, same size.
    const rVis = dotR(0, k) * (1 - fineK) + (LEVELS[1] ? dotR(1, k) * fineK : 0);
    const HAND = Math.max(7, rVis + 2.5);
    const handS = ((HAND * 2) / 34).toFixed(4);
    if (handS !== lastDot) { root.style.setProperty("--hand", handS); lastDot = handS; }
    const leaveK = prev >= 0 ? 1 - easeOut(clamp01((now - prevAt) / 500)) : 0;
    const since = now - shownAt;
    let rippling = false;
    // Twinkle and ring start once the flag is in, and fade up over a second.
    const sincePulse = !fly && live && story >= 0 ? now - landedAt - PULSE_START : -1;
    const phase = sincePulse >= 0 ? (sincePulse % PULSE) / PULSE : -1;

    LEVELS.forEach((L, li) => {
      const alpha = li === 0 ? 1 - fineK : fineK;
      if (alpha <= 0.01) return;
      ctx.globalAlpha = alpha;
      const spacing = (STEP / L.f) * k;
      const r = Math.max(0.55, Math.min(5.2, spacing * 0.34));
      const round = r > 0.8;
      const pad = r * 2 + 4;
      const vx0 = v[0] - (area.cx + pad) / k, vx1 = v[0] + (W - area.cx + pad) / k;
      const vy0 = v[1] - (area.cy + pad) / k, vy1 = v[1] + (H - area.cy + pad) / k;
      const act = story >= 0 ? SHAPES[story].levels[li] : null;
      const old = prev >= 0 && leaveK > 0 ? SHAPES[prev].levels[li] : null;
      const dot = (x, y, rr) => {
        const sx = px(x), sy = py(y);
        if (round) { ctx.moveTo(sx + rr, sy); ctx.arc(sx, sy, rr, 0, 6.2832); }
        else ctx.rect(sx - rr, sy - rr, rr * 2, rr * 2);
      };

      ctx.fillStyle = LAND;
      ctx.beginPath();
      for (let i = 0; i < L.N; i++) {
        const x = L.X[i], y = L.Y[i];
        if (x < vx0 || x > vx1 || y < vy0 || y > vy1) continue;
        if ((act && act.set.has(i)) || (old && old.set.has(i))) continue;
        dot(x, y, r);
      }
      ctx.fill();

      // The country we just left fades back to grey.
      if (old) {
        ctx.fillStyle = `rgb(${mix(LAND_RGB, RED, leaveK)})`;
        ctx.beginPath();
        old.ids.forEach((i) => { if ((!act || !act.set.has(i)) && !(prev === leaving && old.pinSet.has(i))) dot(L.X[i], L.Y[i], r); });
        ctx.fill();
      }

      // The current country fills in red, rippling out from the city as the map lands.
      if (act) {
        const run = phase >= 0 && phase < WAVE ? phase / WAVE : -1;   // 0..1 while the ring travels
        const front = run >= 0 ? expoOut(run) * (act.far * k + spacing * 6) : -1e9;
        const band = Math.max(16, spacing * 2.5) * (1 + 1.6 * Math.max(0, run));  // the ring softens as it widens
        const ringK = run >= 0 ? Math.pow(1 - run, 1.6) : 0;                      // and fades as it grows
        const life = sincePulse >= 0 ? clamp01(sincePulse / 1200) : 0;            // twinkle fades up
        act.ids.forEach((i, j) => {
          if (act.pinSet.has(i)) return;   // the city dot is drawn on its own, below
          const d = act.dist[j];
          const t = easeOut(clamp01((since - d * 900) / 750));
          if (t < 1) rippling = true;
          let c = mix(RED, RED_EDGE, d * 0.8);
          if (life > 0) {
            const tw = Math.sin((now / (3200 + hash(i) * 2800)) * 6.2832 + hash(i + 7) * 6.2832) * life;
            c = tw > 0 ? mix(c, GLOW, 0.2 * tw) : mix(c, DEEP, -0.16 * tw);
          }
          const b = ringK > 0 ? Math.exp(-(((act.raw[j] * k - front) / band) ** 2)) * ringK : 0;
          if (b > 0.02) c = mix(c, GLOW, 0.55 * b);
          ctx.fillStyle = `rgb(${mix(LAND_RGB, c, t)})`;
          ctx.beginPath(); dot(L.X[i], L.Y[i], r * (1 + 0.18 * Math.sin(Math.PI * t) + 0.06 * b)); ctx.fill();
        });
      }
    });
    ctx.globalAlpha = 1;

    // The city dots. g = 0: each grid's own dot, in place, at that grid's size and fade. g = 1:
    // one dot at the pin, HAND px, fully opaque, where the DOM disc takes over.
    const pinDot = (sh, j, col, g, bounce) => {
      const P = pinsAt(sh, fineK)[j];
      LEVELS.forEach((L, li) => {
        const a = li === 0 ? 1 - fineK : fineK;
        const al = a + (1 - a) * g;
        if (al <= 0.01) return;
        const q = sh.levels[li].pins[j];
        const x = px(q[0] + (P[0] - q[0]) * g), y = py(q[1] + (P[1] - q[1]) * g);
        const rl = dotR(li, k) * bounce, rr = rl + (HAND - rl) * g;
        ctx.globalAlpha = al; ctx.fillStyle = col; ctx.beginPath();
        if (rr > 0.8) ctx.arc(x, y, rr, 0, 6.2832); else ctx.rect(x - rr, y - rr, rr * 2, rr * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    };
    // The pin we are leaving: held at the handover size while the disc closes, then shrinking
    // back onto the grid, then fading to grey with its country.
    if (leaving >= 0) {
      const hold = fly && now < fly.t0;
      if (hold || leaveK > 0) {
        const tl = now - leftAt;
        const g = hold ? (tl < SHRINK_AT ? 1 : 1 - easeOut(clamp01((tl - SHRINK_AT) / (COLLAPSE - SHRINK_AT)))) : 0;
        const col = hold ? "#B1060F" : `rgb(${mix(LAND_RGB, RED, leaveK)})`;
        // (Not while the collar is still fading: its blur would pick up the red under the disc.)
        if (!hold || tl >= 240) SHAPES[leaving].pins.forEach((_, j) => pinDot(SHAPES[leaving], j, col, g, 1));
      }
    }
    // The pin we are on: grey until the dot lands on it, then red with the same little bounce as
    // its neighbours, then growing to the handover size.
    if (story >= 0) {
      const sh = SHAPES[story];
      const tl = !fly ? now - landedAt : -1;
      const g = tl < 0 ? 0 : live ? easeOut(clamp01((tl - OPEN_AT) / GROW)) : 1;
      const bounce = tl < 0 || !live ? 1 : 1 + 0.18 * Math.sin(Math.PI * easeOut(clamp01(tl / 750)));
      const col = tl < 0 ? LAND : "#B1060F";
      // Once the disc has covered it, the dot steps aside, so the collar's blur stays clean.
      const covered = tl >= 0 && (!live || tl > OPEN_AT + GROW + 60);
      if (!covered) sh.pins.forEach((_, j) => pinDot(sh, j, col, g, bounce));
      if (tl >= 0 && tl < OPEN_AT + GROW) rippling = true;
    }

    // The string: the dot zips from the last city to the next along a lifted arc, its trail
    // fading behind it; on landing the trail runs into the city and the pin takes the dot over.
    if (arc && live) {
      const flying = fly && now >= fly.t0;
      const ft = flying ? clamp01((now - fly.t0) / fly.dur) : 1;
      const head = flying ? arrive(ft) : 1;
      const tail = fly ? (flying ? Math.max(0, head - 0.45) : 0) : 0.55 + 0.45 * easeOut(clamp01((now - landedAt) / 380));
      if (fly && !flying) { /* holding: nothing yet */ }
      else if (tail < 1) {
        const N = 36, pts = [];
        for (let s2 = 0; s2 <= N; s2++) {
          const u = tail + ((head - tail) * s2) / N, w = 1 - u;
          pts.push([px(w * w * arc.a[0] + 2 * w * u * arc.c[0] + u * u * arc.b[0]), py(w * w * arc.a[1] + 2 * w * u * arc.c[1] + u * u * arc.b[1])]);
        }
        ctx.lineCap = "round"; ctx.lineWidth = 1.6;
        for (let s2 = 1; s2 <= N; s2++) {
          ctx.strokeStyle = `rgba(177, 6, 15, ${(0.8 * (s2 / N) ** 1.5).toFixed(3)})`;
          ctx.beginPath(); ctx.moveTo(pts[s2 - 1][0], pts[s2 - 1][1]); ctx.lineTo(pts[s2][0], pts[s2][1]); ctx.stroke();
        }
        if (flying) {
          const [hx, hy] = pts[N];
          const gr = Math.max(8, rVis * 3);
          const glow = ctx.createRadialGradient(hx, hy, 0, hx, hy, gr);
          glow.addColorStop(0, "rgba(206, 52, 46, 0.4)"); glow.addColorStop(1, "rgba(206, 52, 46, 0)");
          ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(hx, hy, gr, 0, 6.2832); ctx.fill();
          ctx.fillStyle = "#B1060F"; ctx.beginPath(); ctx.arc(hx, hy, Math.max(1.5, rVis), 0, 6.2832); ctx.fill();
        }
        rippling = true;
      } else arc = null;
    }

    // The closing pin keeps following the map until it has become a dot.
    if (leaving >= 0) {
      pinsAt(SHAPES[leaving], fineK).forEach(([x, y], j) => {
        pinGroups[leaving].pins[j].style.transform = `translate(${px(x)}px, ${py(y)}px)`;
        pinGroups[leaving].halos[j].style.opacity = "0";
      });
    }

    if (story >= 0) {
      const grp = pinGroups[story];
      const open = !fly && (!live || now - landedAt >= OPEN_AT + GROW);
      if (grp.g.classList.contains("is-open") !== open) grp.g.classList.toggle("is-open", open);
      const hs = phase >= 0 && open ? Math.min(1, phase / WAVE) : 1;
      pinsAt(SHAPES[story], fineK).forEach(([x, y], j) => {
        const sx = px(x);
        grp.pins[j].style.transform = `translate(${sx}px, ${py(y)}px)`;
        // Keep the city label inside the panel.
        const lab = grp.labels[j], lw = lab.offsetWidth;
        const l0 = lab.classList.contains("mapstories__label--left") ? sx - 32 - lw : lab.classList.contains("mapstories__label--right") ? sx + 32 : sx - lw / 2;
        const shift = Math.min(0, W - 10 - (l0 + lw)) + Math.max(0, 10 - l0);
        lab.style.translate = `${Math.round(shift)}px 0`;
        grp.halos[j].style.transform = `scale(${1 + 2.2 * expoOut(hs)})`;
        grp.halos[j].style.opacity = hs < 1 ? (0.8 * Math.pow(1 - hs, 1.6) * Math.min(1, hs * 12)).toFixed(3) : "0";
      });
    }

    const breathing = live && story >= 0 && !document.hidden;
    if ((fly || rippling || leaveK > 0 || breathing) && !raf) raf = requestAnimationFrame(tick);
  };
  const tick = (now) => { raf = 0; draw(now); };

  const showStory = (i) => {
    if (i === story) return;
    const now = performance.now();
    const target = rest = viewFor(i);
    // Only a pin that has landed closes into a dot and travels; an interrupted flight just turns.
    const settled = story >= 0 && !fly && !reduce.matches;
    arc = null;
    if (settled) {
      // The string runs between the nearest pair of pins, lifted towards the north.
      let best = null, bd = Infinity;
      const fromPins = pinsAt(SHAPES[story], fineKAt(area.w / view[2]));
      const toPins = pinsAt(SHAPES[i], fineKAt(area.w / target[2]));
      fromPins.forEach((a) => toPins.forEach((b) => {
        const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d < bd) { bd = d; best = [a, b]; }
      }));
      const [a, b] = best;
      let nx = -(b[1] - a[1]), ny = b[0] - a[0];
      if (ny > 0) { nx = -nx; ny = -ny; }
      const len = Math.hypot(nx, ny) || 1;
      arc = { a, b, c: [(a[0] + b[0]) / 2 + (nx / len) * bd * 0.28, (a[1] + b[1]) / 2 + (ny / len) * bd * 0.28] };
    }
    leaving = settled ? story : -1;
    leftAt = now;
    prev = story;
    story = i;
    pinGroups.forEach((p, j) => {
      p.g.classList.toggle("is-current", j === i);
      p.g.classList.toggle("is-leaving", j === leaving);
      if (j !== i) p.g.classList.remove("is-open");
    });
    root.classList.remove("is-landed");   // the closing pin runs on .is-leaving, not on this
    if (!view || reduce.matches) {
      view = target; fly = null; settle = { a: 0 };
      shownAt = landedAt = prevAt = now;
      root.classList.add("is-landed");
    } else {
      const f = journey(view, target);
      const dur = Math.min(2200, Math.max(950, Math.abs(f.S) * 1000 * 0.8));
      fly = { f, t0: now + (settled ? COLLAPSE : 0), dur };
      prevAt = fly.t0;          // the old country stays red while its flag closes
      shownAt = Infinity;       // the new one fills from the dot once it lands
    }
    cancelAnimationFrame(raf); raf = 0;
    draw(performance.now());
    if (fly || !reduce.matches) raf = requestAnimationFrame(tick);
  };

  // ---------- Carousel ----------
  let cur = 0;
  let timer = 0, started = 0, left = DURATION, hold = false;
  const storyOf = (slot) => slots[((slot % m) + m) % m];
  const offsetOf = (k) => {
    const half = Math.floor(m / 2);
    return ((k - cur + m + half) % m) - half;
  };

  const render = () => {
    const si = storyOf(cur);
    cards.forEach((c, k) => {
      const o = offsetOf(k);
      c.style.setProperty("--o", o);
      c.classList.toggle("is-current", o === 0);
      c.classList.toggle("is-side", Math.abs(o) === 1);
      c.classList.toggle("is-away", Math.abs(o) > 1);
      c.inert = o !== 0;
      c.setAttribute("aria-hidden", o !== 0 ? "true" : "false");
    });
    dotEls.forEach((d, i) => {
      d.classList.toggle("is-current", i === si);
      d.setAttribute("aria-current", i === si ? "true" : "false");
      d.classList.remove("is-running");
    });
    void dots.offsetWidth;   // restart the progress fill
    dotEls[si].classList.add("is-running");
    showStory(si);
  };

  const schedule = () => {
    clearTimeout(timer);
    const stop = hold || document.hidden || reduce.matches;
    root.classList.toggle("is-paused", stop);
    if (stop) return;
    started = performance.now();
    timer = setTimeout(() => { left = DURATION; go(cur + 1); }, left);
  };
  const freeze = () => {
    if (!root.classList.contains("is-paused")) left = Math.max(400, left - (performance.now() - started));
    clearTimeout(timer);
  };
  const go = (slot, user = false) => {
    cur = ((slot % m) + m) % m;
    render();
    left = DURATION;
    if (user) root.classList.add("was-touched");
    schedule();
  };
  const goToStory = (i, user) => {
    let best = cur, bestD = Infinity;
    slots.forEach((si, k) => { if (si === i) { const d = Math.abs(offsetOf(k)); if (d < bestD) { bestD = d; best = k; } } });
    go(best, user);
  };

  const setHold = (v) => { if (hold === v) return; if (v) freeze(); hold = v; schedule(); };
  root.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") setHold(true); });
  root.addEventListener("pointerleave", () => setHold(root.contains(document.activeElement)));
  root.addEventListener("focusin", () => setHold(true));
  root.addEventListener("focusout", () => setTimeout(() => setHold(root.matches(":hover") || root.contains(document.activeElement)), 0));
  document.addEventListener("visibilitychange", () => { if (document.hidden) freeze(); schedule(); });
  reduce.addEventListener?.("change", schedule);

  root.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); go(cur + 1, true); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1, true); }
  });
  let sx = null, sy = 0;
  rail.addEventListener("pointerdown", (e) => { sx = e.clientX; sy = e.clientY; });
  rail.addEventListener("pointerup", (e) => {
    if (sx === null) return;
    const dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(cur + (dx < 0 ? 1 : -1), true);
  });

  root.style.setProperty("--dur", `${DURATION}ms`);
  new ResizeObserver(() => layout()).observe(root);
  layout();
  render();
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add("is-live")));
  setTimeout(() => root.classList.add("is-live"), 300);
  schedule();
});
