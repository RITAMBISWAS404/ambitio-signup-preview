// Map stories · Lab. An experimental take on Map stories (map-stories.js), kept separate.
// Same stories, map data, smooth zoom and card rail; what changes is the craft of the map:
//  - Depth of field: land dots shrink and lighten with distance from the destination, so the
//    eye lands on the country first (a halftone falloff, drawn in a few batched sizes).
//  - Journey arc: each hop draws a fine red comet from the last student's city to the next.
//  - Glass bead: the pin is a small lens. Inside it the map is redrawn magnified with a gentle
//    barrel bulge (refraction), under a specular rim; the flag sits in the middle. It arrives
//    on a damped spring (about 8% overshoot), from 0.86 scale, never from zero.
//  - Sonar: a ring of light leaves the city, fast then slowing, and carries faintly past the
//    border into the grey land before fading; the red dots also twinkle in brightness.
//  - Cursor lens: on a mouse, dots near the pointer swell and darken a touch, following a
//    smoothed pointer (not tied to it directly).
//  - Caption: an index and the country, swapped with a short blur crossfade.
// Easing: Emil Kowalski's strong ease-out cubic-bezier(0.23, 1, 0.32, 1) for UI; reduced motion
// keeps opacity and colour, drops flights, arcs, pulses and the cursor lens.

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

const DURATION = 7000;   // ms per story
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
    const near = ids.map((i) => Math.min(...pins.map(([px, py]) => Math.hypot(L.X[i] - px, L.Y[i] - py))));
    const far = Math.max(1e-6, ...near);
    return { ids, dist: Float32Array.from(near, (d) => d / far), raw: Float32Array.from(near), far, set: new Set(ids) };
  });
  const L = LEVELS[0], ids = levels[0].ids;
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  ids.forEach((i) => { x0 = Math.min(x0, L.X[i]); x1 = Math.max(x1, L.X[i]); y0 = Math.min(y0, L.Y[i]); y1 = Math.max(y1, L.Y[i]); });
  const cx = pins.reduce((a, p) => a + p[0], 0) / pins.length, cy = pins.reduce((a, p) => a + p[1], 0) / pins.length;
  return { levels, pins, box: [x0, y0, x1, y1], city: [cx, cy] };
});

// ---------- Lab motion ----------
const BEAD = 28;            // lens radius, px (desktop); 24 on a phone
const LENS_M = 1.5;         // lens magnification at the centre
const LAB_PULSE_START = 2300, LAB_PULSE = 6200, LAB_WAVE = 0.7;
// Damped spring step response, t in ms (zeta 0.62: about 8% overshoot, settled in ~0.8s).
const spring = (t) => {
  if (t <= 0) return 0;
  const w = 8.7, z = 0.62, wd = w * Math.sqrt(1 - z * z), s = t / 1000;
  return 1 - Math.exp(-z * w * s) * (Math.cos(wd * s) + ((z * w) / wd) * Math.sin(wd * s));
};
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const NEAR = [176, 176, 176], FAR = [220, 220, 220], INK = [120, 120, 120];
const BUCKETS = 6;
const fine = matchMedia("(hover: hover) and (pointer: fine)");
const splitLabel = (label) => { const i = label.indexOf(", "); return i < 0 ? [label, ""] : [label.slice(0, i), label.slice(i + 2)]; };
const countriesOf = (s) => [...new Set(s.places.map((p) => splitLabel(p.label)[1]))].join(" and ");

document.querySelectorAll("[data-map-lab]").forEach((root) => {
  const canvas = root.querySelector(".mapstories__map");
  const ctx = canvas.getContext("2d");
  const pinLayer = root.querySelector(".mapstories__pins");
  const rail = root.querySelector(".stories__rail");
  const dots = root.querySelector(".stories__dots");
  const caption = root.querySelector(".maplab__caption");
  const n = STORIES.length;

  // Pins: a glass bead (rim + flag, scaled by the spring in draw) and the city label.
  const pinGroups = STORIES.map((s, si) => {
    const g = el("div", "maplab__group");
    const pins = s.places.map((p, pi) => {
      const pin = el("div", "maplab__pin");
      const west = Math.min(...s.places.map((q) => q.at[0]));
      const side = s.places.length < 2 ? "" : p.at[0] === west ? " maplab__label--left" : " maplab__label--right";
      const [city, country] = splitLabel(p.label);
      pin.innerHTML = `<span class="maplab__bead"><i class="maplab__rim"></i><b class="maplab__flag">${(FLAGS[p.flag] || "").replaceAll("ID", `l${si}-${pi}`)}</b></span>` +
        `<span class="maplab__label${side}"><b>${city}</b>${country ? ` <span>${country}</span>` : ""}</span>`;
      g.append(pin);
      return pin;
    });
    pinLayer.append(g);
    return { g, pins, beads: pins.map((p) => p.querySelector(".maplab__bead")), labels: pins.map((p) => p.querySelector(".maplab__label")) };
  });

  // Caption: index and country, one line per story.
  const capEls = STORIES.map((s, i) => {
    const c = el("span", "maplab__cap");
    c.innerHTML = `<b>${String(i + 1).padStart(2, "0")}</b><i></i><span>${countriesOf(s)}</span>`;
    caption.append(c);
    return c;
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
  let W = 0, H = 0, dpr = 1, area = { cx: 0, cy: 0, w: 0, h: 0 }, bead = BEAD;
  let view = null, fly = null;
  let story = -1, prev = -1, shownAt = 0, prevAt = 0;
  let rest = null, landedAt = 0, settle = { a: 0 };
  let arc = null;             // { a, b, c } in map units, with the flight it rides on
  let raf = 0;
  // Cursor lens: target and smoothed pointer, and its strength (fades in and out).
  const ptr = { tx: 0, ty: 0, x: 0, y: 0, on: 0, k: 0 };

  const viewFor = (i) => {
    const sh = SHAPES[i];
    const [x0, y0, x1, y1] = sh.box;
    const aspect = area.w / Math.max(1, area.h);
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
    bead = W < 420 ? 24 : BEAD;
    root.style.setProperty("--bead", `${bead}px`);
    canvas.style.height = `${H}px`;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    const top = 44, bottom = railTop - 20;   // room for the caption above
    area = { cx: W / 2, cy: (top + bottom) / 2, w: W, h: Math.max(80, bottom - top) };
    root.style.setProperty("--map-fade", `${Math.round(((railTop - 4) / H) * 100)}%`);
    if (story >= 0) { view = rest = viewFor(story); fly = null; }
    draw(performance.now());
  };

  // A point on the journey arc (quadratic, lifted to the north by a share of its length).
  const arcAt = (A, t) => {
    const u = 1 - t;
    return [u * u * A.a[0] + 2 * u * t * A.c[0] + t * t * A.b[0], u * u * A.a[1] + 2 * u * t * A.c[1] + t * t * A.b[1]];
  };

  const draw = (now) => {
    if (!view || !W) return;
    const live = !reduce.matches;
    let flyT = 1;
    if (fly) {
      flyT = clamp01((now - fly.t0) / fly.dur);
      view = fly.f.at(arrive(flyT));
      if (flyT >= 1) {
        const e = 0.002, a = fly.f.at(arrive(1 - e))[2], b = fly.f.at(1)[2];
        const speed = Math.max(0, Math.log(a / b) / (e * fly.dur)) - SETTLE_ZOOM / SETTLE_SLOW;
        settle = { a: Math.min(0.1, Math.max(0, speed * SETTLE_FAST)) };
        fly = null; landedAt = now; root.classList.add("is-landed");
      }
    }
    if (!fly && rest && live) {
      const t = now - landedAt;
      const g = settle.a * (1 - Math.exp(-t / SETTLE_FAST)) + SETTLE_ZOOM * (1 - Math.exp(-t / SETTLE_SLOW));
      const sc = Math.exp(-g);
      const [cx, cy] = SHAPES[story].city;
      view = [cx + (rest[0] - cx) * sc, cy + (rest[1] - cy) * sc, rest[2] * sc];
    }
    const v = view, k = area.w / v[2];
    const PX = (x) => area.cx + (x - v[0]) * k, PY = (y) => area.cy + (y - v[1]) * k;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const fineSpacing = (STEP / LEVELS[1].f) * k;
    const fineK = clamp01((fineSpacing - 3) / 1.6);
    const leaveK = prev >= 0 ? 1 - easeOut(clamp01((now - prevAt) / 500)) : 0;
    const since = now - shownAt;
    let rippling = false;
    const sincePulse = !fly && live && story >= 0 ? now - landedAt - LAB_PULSE_START : -1;
    const phase = sincePulse >= 0 ? (sincePulse % LAB_PULSE) / LAB_PULSE : -1;
    const run = phase >= 0 && phase < LAB_WAVE ? phase / LAB_WAVE : -1;
    const ringK = run >= 0 ? Math.pow(1 - run, 1.5) : 0;
    const life = sincePulse >= 0 ? clamp01(sincePulse / 1200) : 0;

    const sh = story >= 0 ? SHAPES[story] : null;
    const pinsS = sh ? sh.pins.map(([x, y]) => [PX(x), PY(y)]) : [];
    // Focus for the depth of field: the destination, or the middle while nothing is chosen.
    const fx = pinsS.length ? pinsS.reduce((a, p) => a + p[0], 0) / pinsS.length : area.cx;
    const fy = pinsS.length ? pinsS.reduce((a, p) => a + p[1], 0) / pinsS.length : area.cy;
    const R0 = Math.max(W, H) * 0.22, R1 = Math.max(W, H) * 0.78;

    // The pointer follows on a soft spring, so the lens glides rather than sticks.
    ptr.k += ((live && fine.matches ? ptr.on : 0) - ptr.k) * 0.12;
    ptr.x += (ptr.tx - ptr.x) * 0.18; ptr.y += (ptr.ty - ptr.y) * 0.18;
    const PR = 84;

    // The bead (lens) entrance, on the spring.
    const beadT = !fly && sh ? (live ? spring(now - landedAt - 120) : 1) : 0;

    // Draw the dots of one level through a mapping (the map itself, or a lens).
    const paint = (li, alpha, lens) => {
      const L = LEVELS[li];
      const spacing = (STEP / L.f) * k;
      const r = Math.max(0.55, Math.min(5.2, spacing * 0.34));
      const round = r > 0.8 || lens;
      const act = sh ? sh.levels[li] : null;
      const old = prev >= 0 && leaveK > 0 ? SHAPES[prev].levels[li] : null;
      // Screen position (and radius scale) of a map point, through the lens if any.
      let pos;
      if (lens) {
        const Rs = lens.R / lens.M;
        pos = (x, y, out) => {
          const sx = PX(x), sy = PY(y), ox = sx - lens.x, oy = sy - lens.y, d = Math.hypot(ox, oy);
          if (d > Rs + r) return false;
          const q = Math.min(1, d / Rs), g = (lens.M * (1 + 0.24 * q * q)) / 1.24;
          out[0] = lens.x + ox * g; out[1] = lens.y + oy * g; out[2] = g; return true;
        };
      } else {
        const pad = r * 3 + 4;
        const vx0 = v[0] - (area.cx + pad) / k, vx1 = v[0] + (W - area.cx + pad) / k;
        const vy0 = v[1] - (area.cy + pad) / k, vy1 = v[1] + (H - area.cy + pad) / k;
        pos = (x, y, out) => {
          if (x < vx0 || x > vx1 || y < vy0 || y > vy1) return false;
          out[0] = PX(x); out[1] = PY(y); out[2] = 1; return true;
        };
      }
      const shape = (p, sx, sy, rr) => {
        if (round) { p.moveTo(sx + rr, sy); p.arc(sx, sy, rr, 0, 6.2832); } else p.rect(sx - rr, sy - rr, rr * 2, rr * 2);
      };
      // Where the sonar ring is, in screen px from the nearest pin.
      const far = act ? act.far * k : 0;
      const front = run >= 0 ? expoOut(run) * (far * 1.9 + spacing * 8) : -1e9;
      const band = Math.max(16, spacing * 2.6) * (1 + 1.5 * Math.max(0, run));
      const pinD = (sx, sy) => { let d = Infinity; for (const p of pinsS) d = Math.min(d, Math.hypot(sx - p[0], sy - p[1])); return d; };

      ctx.globalAlpha = alpha;
      const out = [0, 0, 1];
      const paths = Array.from({ length: BUCKETS }, () => new Path2D());
      const solo = [];
      for (let i = 0; i < L.N; i++) {
        if ((act && act.set.has(i)) || (old && old.set.has(i))) continue;
        if (!pos(L.X[i], L.Y[i], out)) continue;
        const sx = out[0], sy = out[1], g = out[2];
        let w = lens ? 1 : 1 - smooth(R0, R1, Math.hypot(sx - fx, sy - fy));
        if (!live) w = 1;
        const bkt = Math.round(w * (BUCKETS - 1));
        let extra = 0, dark = 0;
        if (ringK > 0 && !lens) {
          const dp = pinD(sx, sy);
          if (dp > far * 0.6) {
            const b = Math.exp(-(((dp - front) / band) ** 2)) * ringK * Math.exp(-((Math.max(0, dp - far) / (far * 0.9 + 40)) ** 2));
            if (b > 0.03) dark = 0.45 * b;
          }
        }
        if (ptr.k > 0.01 && !lens) {
          const dc = Math.hypot(sx - ptr.x, sy - ptr.y);
          if (dc < PR) { const c = (1 - dc / PR) ** 2 * ptr.k; extra = 0.55 * c; dark = Math.max(dark, 0.5 * c); }
        }
        const wq = bkt / (BUCKETS - 1);
        const rr = r * g * (0.58 + 0.42 * wq);
        if (extra > 0.02 || dark > 0.02) solo.push(sx, sy, rr * (1 + extra), wq, dark);
        else shape(paths[bkt], sx, sy, rr);
      }
      paths.forEach((p, b) => { ctx.fillStyle = `rgb(${mix(FAR, NEAR, b / (BUCKETS - 1))})`; ctx.fill(p); });
      for (let j = 0; j < solo.length; j += 5) {
        ctx.fillStyle = `rgb(${mix(mix(FAR, NEAR, solo[j + 3]), INK, solo[j + 4])})`;
        ctx.beginPath(); shape(ctx, solo[j], solo[j + 1], solo[j + 2]); ctx.fill();
      }

      // The country we just left fades back to grey.
      if (old && !lens) {
        ctx.fillStyle = `rgb(${mix(NEAR, RED, leaveK)})`;
        const p = new Path2D();
        old.ids.forEach((i) => { if ((!act || !act.set.has(i)) && pos(L.X[i], L.Y[i], out)) shape(p, out[0], out[1], r); });
        ctx.fill(p);
      }

      // The country: fills from the city, twinkles, and lights up as the ring passes.
      if (act) {
        act.ids.forEach((i, j) => {
          if (!pos(L.X[i], L.Y[i], out)) return;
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
          ctx.fillStyle = `rgb(${mix(NEAR, c, t)})`;
          ctx.beginPath(); shape(ctx, out[0], out[1], r * out[2] * (1 + 0.18 * Math.sin(Math.PI * t) + 0.06 * b)); ctx.fill();
        });
      }
      ctx.globalAlpha = 1;
    };

    [0, 1].forEach((li) => { const a = li === 0 ? 1 - fineK : fineK; if (a > 0.01) paint(li, a, null); });

    // Journey arc: the comet rides the flight, then its tail runs into the city.
    if (arc && live) {
      const head = fly ? clamp01(arrive(flyT) * 1.04) : 1;
      const tail = fly ? Math.max(0, head - 0.5) : clamp01(0.5 + easeOut(clamp01((now - landedAt) / 650)) * 0.5);
      if (tail < 1) {
        const N = 40, pts = [];
        for (let s = 0; s <= N; s++) { const p = arcAt(arc, tail + ((head - tail) * s) / N); pts.push([PX(p[0]), PY(p[1])]); }
        ctx.lineCap = "round"; ctx.lineWidth = 1.6;
        for (let s = 1; s <= N; s++) {
          ctx.strokeStyle = `rgba(177, 6, 15, ${(0.85 * (s / N) ** 1.6).toFixed(3)})`;
          ctx.beginPath(); ctx.moveTo(pts[s - 1][0], pts[s - 1][1]); ctx.lineTo(pts[s][0], pts[s][1]); ctx.stroke();
        }
        if (fly) {
          const [hx, hy] = pts[N];
          const glow = ctx.createRadialGradient(hx, hy, 0, hx, hy, 10);
          glow.addColorStop(0, "rgba(206, 52, 46, 0.45)"); glow.addColorStop(1, "rgba(206, 52, 46, 0)");
          ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(hx, hy, 10, 0, 6.2832); ctx.fill();
          ctx.fillStyle = "#B1060F"; ctx.beginPath(); ctx.arc(hx, hy, 2.4, 0, 6.2832); ctx.fill();
        }
        rippling = true;
      } else arc = null;
    }

    // Glass beads: the map redrawn magnified inside each lens, on a pale glass tint.
    if (sh && beadT > 0.001) {
      const sc = 0.86 + 0.14 * beadT, op = clamp01(beadT * 1.4);
      pinsS.forEach(([x, y]) => {
        const R = bead * sc;
        ctx.save();
        ctx.globalAlpha = op;
        ctx.beginPath(); ctx.arc(x, y, R, 0, 6.2832); ctx.clip();
        const bg = ctx.createRadialGradient(x, y - R * 0.3, R * 0.1, x, y, R);
        bg.addColorStop(0, "#fdfdfd"); bg.addColorStop(1, "#ececec");
        ctx.fillStyle = bg; ctx.fillRect(x - R, y - R, R * 2, R * 2);
        [0, 1].forEach((li) => { const a = li === 0 ? 1 - fineK : fineK; if (a > 0.01) paint(li, a * op, { x, y, R, M: LENS_M }); });
        ctx.restore();
      });
    }

    // Pins follow the map; the bead scales on the spring; labels stay inside the panel.
    if (sh) {
      const grp = pinGroups[story];
      const glow = run >= 0 ? Math.sin(Math.PI * Math.min(1, run * 2.2)) * 0.9 : 0;
      pinsS.forEach(([x, y], j) => {
        grp.pins[j].style.transform = `translate(${x}px, ${y}px)`;
        const b = grp.beads[j];
        b.style.opacity = clamp01(beadT * 1.4).toFixed(3);
        b.style.transform = `scale(${(0.86 + 0.14 * beadT).toFixed(4)})`;
        b.style.setProperty("--glow", glow.toFixed(3));
        const lab = grp.labels[j], lw = lab.offsetWidth, off = bead + 10;
        const l0 = lab.classList.contains("maplab__label--left") ? x - off - lw : lab.classList.contains("maplab__label--right") ? x + off : x - lw / 2;
        lab.style.translate = `${Math.round(Math.min(0, W - 10 - (l0 + lw)) + Math.max(0, 10 - l0))}px 0`;
      });
    }

    const busy = live && !document.hidden && (fly || story >= 0);
    if ((fly || rippling || leaveK > 0 || busy) && !raf) raf = requestAnimationFrame(tick);
  };
  const tick = (now) => { raf = 0; draw(now); };

  const showStory = (i) => {
    if (i === story) return;
    const target = rest = viewFor(i);
    // The arc: from the last city to the nearest pin of the next story.
    if (story >= 0 && !reduce.matches) {
      const to = SHAPES[i].pins, from = SHAPES[story].pins;
      let best = null, bd = Infinity;
      from.forEach((a) => to.forEach((b) => { const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d < bd) { bd = d; best = [a, b]; } }));
      const [a, b] = best, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      let nx = -(b[1] - a[1]), ny = b[0] - a[0];
      if (ny > 0) { nx = -nx; ny = -ny; }   // lift towards the north
      const len = Math.hypot(nx, ny) || 1;
      arc = { a, b, c: [mx + (nx / len) * bd * 0.32, my + (ny / len) * bd * 0.32] };
    }
    prev = story; prevAt = performance.now();
    if (prev >= 0) pinGroups[prev].beads.forEach((b) => { b.style.opacity = "0"; b.style.transform = "scale(0.9)"; });
    story = i;
    pinGroups.forEach((p, j) => p.g.classList.toggle("is-current", j === i));
    capEls.forEach((c, j) => c.classList.toggle("is-current", j === i));
    root.classList.remove("is-landed");
    if (!view || reduce.matches) {
      view = target; fly = null; settle = { a: 0 };
      shownAt = landedAt = performance.now();
      root.classList.add("is-landed");
    } else {
      const f = journey(view, target);
      const dur = Math.min(2200, Math.max(950, Math.abs(f.S) * 1000 * 0.8));
      fly = { f, t0: performance.now(), dur };
      shownAt = fly.t0 + dur * 0.8;
    }
    cancelAnimationFrame(raf); raf = 0;
    draw(performance.now());
    if (fly || !reduce.matches) raf = requestAnimationFrame(tick);
  };

  // Cursor lens (mouse only): the pointer in canvas space.
  root.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const r = canvas.getBoundingClientRect();
    ptr.tx = e.clientX - r.left; ptr.ty = e.clientY - r.top;
    const inside = ptr.ty < rail.getBoundingClientRect().top - r.top - 8;
    if (inside && ptr.on === 0) { ptr.x = ptr.tx; ptr.y = ptr.ty; }
    ptr.on = inside ? 1 : 0;
    if (!raf) raf = requestAnimationFrame(tick);
  });
  root.addEventListener("pointerleave", () => { ptr.on = 0; });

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
    void dots.offsetWidth;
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
  document.addEventListener("visibilitychange", () => { if (document.hidden) freeze(); else if (!raf) raf = requestAnimationFrame(tick); schedule(); });
  reduce.addEventListener?.("change", schedule);

  root.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); go(cur + 1, true); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1, true); }
  });
  let swX = null, swY = 0;
  rail.addEventListener("pointerdown", (e) => { swX = e.clientX; swY = e.clientY; });
  rail.addEventListener("pointerup", (e) => {
    if (swX === null) return;
    const dx = e.clientX - swX, dy = e.clientY - swY; swX = null;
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
