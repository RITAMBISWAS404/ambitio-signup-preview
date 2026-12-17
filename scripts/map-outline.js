// Map stories, outline version: the same story panel as map-stories.js, on a real map. Each
// card is a student's testimonial; the map flies to the country they went to (van Wijk & Nuij
// smooth zoom, then a slow exponential settle), the city's red dot lands, the country floods red
// outwards from it, and the dot opens into a round flag pin. When the story ends the pin closes
// back into the dot, the red drains back into it, and the dot zips along a string to the next
// city as the map flies there.
//
// Map data: Natural Earth 1:50m country outlines (public domain), scripts/world-outline.js,
// drawn as grey land with the panel showing through as hairline borders.
// Testimonials, photos and logos: the live website testimonial cards (Figma "Website" page,
// marked "confirm before use"), one country each.

import { OUTLINE } from "./world-outline.js";
import { GLOBE_DOTS } from "./world-globe-dots.js";

// In this order so that the map never hops between neighbours where it can help it: Europe and
// the United States take turns. Four of the six are in Europe, so two hops stay inside it; those
// are the farthest pairs (Germany to the east of England, the Netherlands and Switzerland back to
// Cambridge), never England to England.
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
    name: "Aishwarya", uni: "University of Essex",
    quote: "PhD applications are rigorous and technical, and I wasn’t sure how to approach them alone. Ambitio helped me identify my scholarship potential and guided me through supervisor outreach and proposal strategy, leading to my PhD admit.",
    avatar: "assets/stories/aishwarya.jpg",
    logos: [{ src: "assets/stories/logo-essex.png", alt: "University of Essex" }],
    places: [{ at: [0.947, 51.877], label: "Colchester, United Kingdom", flag: "gb" }],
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

const DURATION = 6500;   // ms per story (8000 felt slow, 5500 left the country no time to rest)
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
const expoOut = (t) => (1 - Math.exp(-3.4 * t)) / (1 - Math.exp(-3.4));
const reduce = matchMedia("(prefers-reduced-motion: reduce)");

// ---------- geo ----------
const geoY = (lat) => (1 - Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / Math.PI) / 2;
const toMap = ([lon, lat]) => [(lon + 180) / 360, geoY(lat) - OUTLINE.y0];

// Country outlines (scripts/world-outline.js), decoded once into Path2D shapes in map units.
const COUNTRIES = (() => {
  const bytes = Uint8Array.from(atob(OUTLINE.data), (c) => c.charCodeAt(0));
  const Q = OUTLINE.q;
  let p = 0;
  const read = () => {
    let n = 0, s = 0, b;
    do { b = bytes[p++]; n |= (b & 0x7f) << s; s += 7; } while (b & 0x80);
    return (n >>> 1) ^ -(n & 1);
  };
  return OUTLINE.countries.map((c) => {
    const path = new Path2D(), rings = [];
    c.r.forEach((len) => {
      const pts = new Float64Array(len * 2);
      let x = 0, y = 0;
      for (let i = 0; i < len; i++) {
        x += read(); y += read();
        pts[i * 2] = x / Q; pts[i * 2 + 1] = y / Q;
        if (i) path.lineTo(pts[i * 2], pts[i * 2 + 1]); else path.moveTo(pts[0], pts[1]);
      }
      path.closePath();
      rings.push(pts);
    });
    return { name: c.name, path, rings };
  });
})();
const LAND_PATH = new Path2D();
COUNTRIES.forEach((c) => LAND_PATH.addPath(c.path));
const BY_NAME = new Map(COUNTRIES.map((c) => [c.name, c]));
const COUNTRY_OF = { gb: "United Kingdom", us: "United States of America", de: "Germany", nl: "Netherlands", ch: "Switzerland" };

const inRing = (pts, x, y) => {
  let inside = false;
  for (let i = 0, j = pts.length - 2; i < pts.length; j = i, i += 2) {
    const xi = pts[i], yi = pts[i + 1], xj = pts[j], yj = pts[j + 1];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};
const ringBox = (pts) => {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (let i = 0; i < pts.length; i += 2) {
    x0 = Math.min(x0, pts[i]); x1 = Math.max(x1, pts[i]); y0 = Math.min(y0, pts[i + 1]); y1 = Math.max(y1, pts[i + 1]);
  }
  return [x0, y0, x1, y1];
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

// Between two stories the camera zooms out only as far as the distance asks: a hop across the
// Atlantic pulls back to show the ocean, a hop inside Europe barely lifts (van Wijk's smooth zoom,
// above). The view it lands on is sized to the country (viewFor), so a big country sits further
// out than a small one. Nothing zooms once it has landed.
const journey = (p0, p1) => flight(p0, p1, 1.2);

// Flight timing: a firm ease-in-out that still lands moving a little (end slope 0.35), so the
// settle picks up without a still frame.
const arrive = (t) => 3 * t * t - 2 * t * t * t + 0.35 * (t * t * t - t * t);
// Atlas instead comes fully to rest as it lands (a smooth ease-in-out, flat at both ends), so the
// map is still from the moment the dot touches down.
const arriveStill = (t) => t * t * t * (t * (6 * t - 15) + 10);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp01 = (v) => Math.min(1, Math.max(0, v));

// Neutral grey land with the panel showing through as hairline borders; the brand red is kept
// for the student's country only.
const BG = "#f5f5f5", LAND = "#dcdcdc";
const RED = [177, 6, 15], RED_EDGE = [206, 52, 46], GLOW = [238, 112, 98];
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const rgba = (c, a) => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a.toFixed(3)})`;
// The city dot: the size of a dot on the dotted map, so the journey reads the same.
const DOT = 4.5;
const REVEAL = 1300;       // ms for the red to spread from the city across the country
const DRAIN = 820;         // ms for it to drain back into the city when the story ends

const el = (tag, cls, attrs = {}) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  return n;
};

// Per story: its country (or countries) as one shape, the cities, the box that frames the part
// of each country that holds its city (so Alaska or an overseas island never widens the view),
// and how far the red has to spread from the nearest city to reach the far edge.
const NEAR = 0.09;   // map units (about 32 degrees): parts of a country further from every city stay grey
const SHAPES = STORIES.map((s) => {
  const pins = s.places.map((p) => toMap(p.at));
  const path = new Path2D();
  const used = new Set();
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, far = 0;
  const pbox = [Infinity, Infinity, -Infinity, -Infinity];   // every ring drawn (for the dots)
  s.places.forEach((p, j) => {
    const c = BY_NAME.get(p.country || COUNTRY_OF[p.flag]);
    if (!c) return;
    const [qx, qy] = pins[j];
    // Only the rings near the story's cities turn red (no overseas territories on another
    // continent), and the view frames the ring that holds this city.
    c.rings.forEach((r) => {
      if (used.has(r)) return;
      const b = ringBox(r), cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2;
      const near = inRing(r, qx, qy) || pins.some(([px, py]) => Math.hypot(cx - px, cy - py) < NEAR);
      if (!near) return;
      used.add(r);
      pbox[0] = Math.min(pbox[0], b[0]); pbox[1] = Math.min(pbox[1], b[1]); pbox[2] = Math.max(pbox[2], b[2]); pbox[3] = Math.max(pbox[3], b[3]);
      path.moveTo(r[0], r[1]);
      for (let i = 2; i < r.length; i += 2) path.lineTo(r[i], r[i + 1]);
      path.closePath();
      for (let i = 0; i < r.length; i += 2) far = Math.max(far, Math.min(...pins.map(([px, py]) => Math.hypot(r[i] - px, r[i + 1] - py))));
    });
    let ring = c.rings.find((r) => inRing(r, qx, qy));
    if (!ring) {   // a coastal city just off the simplified shore: the nearest ring
      let bd = Infinity;
      c.rings.forEach((r) => { const b = ringBox(r), d = Math.hypot((b[0] + b[2]) / 2 - qx, (b[1] + b[3]) / 2 - qy); if (d < bd) { bd = d; ring = r; } });
    }
    const b = ringBox(ring);
    x0 = Math.min(x0, b[0]); y0 = Math.min(y0, b[1]); x1 = Math.max(x1, b[2]); y1 = Math.max(y1, b[3]);
  });
  const cx = pins.reduce((a, p) => a + p[0], 0) / pins.length, cy = pins.reduce((a, p) => a + p[1], 0) / pins.length;
  return { path, pins, box: [x0, y0, x1, y1], pbox, city: [cx, cy], far };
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
      // Atlas: the university's logo on a white tag above the dot, as on the success page's map.
      // One city: the label sits under the pin. Two cities: each label (and each logo tag) goes
      // on its outer side (west pin to the left, east pin to the right), so the pair never overlaps.
      const west = Math.min(...s.places.map((q) => q.at[0]));
      const side = s.places.length < 2 ? "" : p.at[0] === west ? " mapstories__label--left" : " mapstories__label--right";
      const logo = s.logos[pi] || s.logos[0];
      if (logo) {
        const tag = el("b", `mapstories__tag${side.replace(/label/, "tag")}`);
        tag.innerHTML = `<img src="${logo.src}" alt="">`;
        pin.append(tag);
      }
      const label = el("span", `mapstories__label${side}`); label.textContent = p.label;
      pin.append(label);
      g.append(pin);
      return pin;
    });
    pinLayer.append(g);
    return { g, pins, halos: pins.map((pin) => pin.querySelector(".mapstories__halo")), labels: pins.map((pin) => pin.querySelector(".mapstories__label")) };
  });

  // Two universities whose logo tags would touch at this zoom: the southern one moves under its
  // dot (and both stop leaning sideways), so the tags never overlap.
  const untangle = (grp) => {
    const tags = grp.pins.map((pin) => pin.querySelector(".mapstories__tag")).filter(Boolean);
    if (tags.length < 2) return;
    tags.forEach((t) => t.classList.remove("mapstories__tag--below", "is-centred"));
    const [a, b] = tags.map((t) => t.getBoundingClientRect());
    const hit = a.left < b.right + 8 && b.left < a.right + 8 && a.top < b.bottom + 8 && b.top < a.bottom + 8;
    if (!hit) return;
    const ys = grp.pins.map((pin) => pin.getBoundingClientRect().top);
    tags.forEach((t) => t.classList.add("is-centred"));
    tags[ys[0] > ys[1] ? 0 : 1].classList.add("mapstories__tag--below");
  };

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
  // Arrows either side of the dots, for anyone who wants to read every story at their own pace.
  const arrow = (dir) => {
    const b = el("button", `stories__arrow stories__arrow--${dir < 0 ? "prev" : "next"}`, { type: "button", "aria-label": dir < 0 ? "Previous story" : "Next story" });
    b.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${dir < 0 ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"}"/></svg>`;
    b.addEventListener("click", () => go(cur + dir, true));
    return b;
  };
  dots.prepend(arrow(-1));
  dots.append(arrow(1));

  // ---------- Map view ----------
  let W = 0, H = 0, dpr = 1, area = { cx: 0, cy: 0, w: 0, h: 0 };
  let view = null;            // [cx, cy, width] in map units
  let fly = null;             // { f, t0, dur }
  let story = -1, prev = -1, shownAt = 0, prevAt = 0;
  let rest = null, landedAt = 0;  // the landed view, and when we landed (for the settle and the breath)
  let settle = { a: 0 };          // the quick part of the settle, sized from the flight's last speed
  let arcs = [];                  // the strings the dot travels along, one per city it lands on: { a, b, c } in map units
  let fromHome = false;           // Atlas: the first journey starts in India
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
    // About a third closer than before: the country fills more of the map, and a small one
    // still keeps a little of its neighbours around it.
    const w = Math.min(0.36, Math.max(0.036, (x1 - x0) * 1.5, (y1 - y0) * 1.5 * aspect));
    return [(x0 + x1) / 2 * 0.7 + sh.city[0] * 0.3, (y0 + y1) / 2 * 0.7 + sh.city[1] * 0.3, w];
  };

  const layout = () => {
    const r = root.getBoundingClientRect();
    const railTop = rail.getBoundingClientRect().top - r.top + (parseFloat(getComputedStyle(rail).paddingTop) || 0);   // the cards' top
    W = r.width; H = Math.max(160, railTop + 56);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.style.height = `${H}px`;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    const top = 20, bottom = railTop - 20;   // the space above the cards
    area = { cx: W / 2, cy: (top + bottom) / 2, w: W, h: Math.max(80, bottom - top) };
    root.style.setProperty("--map-fade", `${Math.round(((railTop - 4) / H) * 100)}%`);
    // A resize keeps a flight going (it is in map units); otherwise the view snaps to the new size.
    if (story >= 0) { rest = viewFor(story); if (!fly) view = rest; }
    draw(performance.now());
  };

  // ---------- Map styles ----------
  // One controller, two looks, picked by data-map-style on the panel. The flight, the pin, the
  // string and the cards are the same in both.
  //   globe     a light dotted globe; the student's country lights up dot by dot in red
  //   redprint  an editorial blueprint on light paper: grid, outlined land, the country
  //             hatched in red, with small region and coordinate notes
  const STYLE = root.dataset.mapStyle || "redprint";
  // Atlas has no flag disc to grow, so its logo tag comes in soon after landing, and its flights
  // and settle are shorter: the logo stays on screen for most of each story.
  const ATLAS = STYLE === "atlas";
  const OPEN = ATLAS ? 320 : OPEN_AT + GROW;
  const PULSE_AT = ATLAS ? 700 : PULSE_START;
  // Atlas holds still once the dot lands: the flight eases to a stop and the map does not keep
  // zooming in, so the only movement is the dots spreading and then the pulse.
  const CREEP = ATLAS ? 0 : SETTLE_ZOOM;
  const glide = ATLAS ? arriveStill : arrive;
  const discs = (sh, R, m) => { ctx.beginPath(); sh.pins.forEach(([x, y]) => { const [a, b] = m.P(x, y); ctx.moveTo(a + R, b); ctx.arc(a, b, R, 0, 6.2832); }); };
  const clipCountry = (sh, m) => { m.toMapT(); ctx.clip(sh.path); m.toPx(); };
  const graticule = (m, step, color) => {
    ctx.strokeStyle = color; ctx.lineWidth = 1; ctx.beginPath();
    for (let lon = -180; lon <= 180; lon += step) {
      const x = Math.round(m.px((lon + 180) / 360)) + 0.5;
      if (x > 0 && x < W) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
    }
    for (let lat = -80; lat <= 80; lat += step) {
      const y = Math.round(m.py(geoY(lat) - OUTLINE.y0)) + 0.5;
      if (y > 0 && y < H) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
    }
    ctx.stroke();
  };

  // Globe dots: unit vectors for projecting, and for each story the dots of its country (only the
  // part near the cities, as in SHAPES).
  let GD = null;
  if (STYLE === "globe") {
    const bin = atob(GLOBE_DOTS.data), n = GLOBE_DOTS.n, dv = new DataView(new ArrayBuffer(bin.length));
    for (let i = 0; i < bin.length; i++) dv.setUint8(i, bin.charCodeAt(i));
    const X = new Float32Array(n), Y = new Float32Array(n), Z = new Float32Array(n), C = new Uint8Array(n);
    const MX = new Float32Array(n), MY = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const lon = dv.getInt16(i * 5, true) / 100, lat = dv.getInt16(i * 5 + 2, true) / 100;
      const l = (lon * Math.PI) / 180, p = (lat * Math.PI) / 180;
      X[i] = Math.cos(p) * Math.cos(l); Y[i] = Math.cos(p) * Math.sin(l); Z[i] = Math.sin(p); C[i] = dv.getUint8(i * 5 + 4);
      [MX[i], MY[i]] = toMap([lon, lat]);
    }
    const test = document.createElement("canvas").getContext("2d");
    const own = STORIES.map((s, si) => {
      const ids = new Set(s.places.map((p) => COUNTRIES.indexOf(BY_NAME.get(p.country || COUNTRY_OF[p.flag]))));
      const out = [];
      for (let i = 0; i < n; i++) if (ids.has(C[i]) && test.isPointInPath(SHAPES[si].path, MX[i], MY[i])) out.push(i);
      return Int32Array.from(out);
    });
    GD = { n, X, Y, Z, own, SX: new Float32Array(n), SY: new Float32Array(n), D: new Float32Array(n) };
  }
  // The orthographic view for a map view: centred on the view's centre; the radius matches the
  // flat map's scale there, capped so it always reads as a globe.
  // Dot size follows the zoom: about 30% of the dot spacing, so a close-up stays a clear dot grid.
  const globeDot = (R) => Math.max(1.1, Math.min(3.4, R * 0.0026));
  const globeView = (v, k) => {
    const l0 = v[0] * 2 * Math.PI - Math.PI, p0 = Math.atan(Math.sinh(Math.PI * (1 - 2 * (v[1] + OUTLINE.y0))));
    const R = Math.min(k / (2 * Math.PI * Math.cos(p0)), Math.max(area.w, area.h) * 2.2);
    const cl = Math.cos(l0), sl = Math.sin(l0), cp = Math.cos(p0), sp = Math.sin(p0), cx = area.cx, cy = area.cy;
    const proj = (x, y, z) => {
      const x1 = x * cl + y * sl, y1 = -x * sl + y * cl;
      return [cx + R * y1, cy - R * (cp * z - sp * x1), sp * z + cp * x1];
    };
    const P = (mx, my) => {
      const l = mx * 2 * Math.PI - Math.PI, p = Math.atan(Math.sinh(Math.PI * (1 - 2 * (my + OUTLINE.y0))));
      return proj(Math.cos(p) * Math.cos(l), Math.cos(p) * Math.sin(l), Math.sin(p));
    };
    return { R, cx, cy, proj, P };
  };

  const STYLES = {
    globe: {
      globe: true, ink: [177, 6, 15],
      land(m) {
        const { R, cx, cy, proj } = m.G, g = GD;
        // the sphere: near-black, lit softly from the upper right
        const sh = ctx.createRadialGradient(cx + R * 0.45, cy - R * 0.5, 0, cx, cy, R);
        sh.addColorStop(0, "#ffffff"); sh.addColorStop(0.6, "#fbfbfb"); sh.addColorStop(1, "#eeeeee");
        ctx.fillStyle = sh; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.2832); ctx.fill();
        ctx.strokeStyle = "rgba(0, 0, 0, 0.09)"; ctx.lineWidth = 1; ctx.stroke();
        // the dots, fading towards the limb (four batches by brightness)
        const r = globeDot(R);
        const paths = [new Path2D(), new Path2D(), new Path2D(), new Path2D()];
        for (let i = 0; i < g.n; i++) {
          const [sx, sy, d] = proj(g.X[i], g.Y[i], g.Z[i]);
          g.SX[i] = sx; g.SY[i] = sy; g.D[i] = d;
          if (d < 0.04 || sx < -4 || sy < -4 || sx > W + 4 || sy > H + 4) continue;
          const b = d > 0.6 ? 3 : d > 0.35 ? 2 : d > 0.15 ? 1 : 0;
          paths[b].moveTo(sx + r, sy); paths[b].arc(sx, sy, r, 0, 6.2832);
        }
        [0.07, 0.13, 0.2, 0.26].forEach((a, b) => { ctx.fillStyle = `rgba(0, 0, 0, ${a})`; ctx.fill(paths[b]); });
      },
      country(m, sh, R, Rmax, moving, alpha) {
        const g = GD, ids = g.own[SHAPES.indexOf(sh)], P = sh.pins.map(([x, y]) => m.P(x, y));
        const r0 = globeDot(m.G.R);
        let far = 1;
        for (const i of ids) far = Math.max(far, Math.min(...P.map(([a, b]) => Math.hypot(g.SX[i] - a, g.SY[i] - b))));
        const reach = R >= Rmax ? Infinity : (R / Rmax) * (far + 30);
        ctx.globalAlpha = alpha;
        for (const i of ids) {
          if (g.D[i] < 0.04) continue;
          const d = Math.min(...P.map(([a, b]) => Math.hypot(g.SX[i] - a, g.SY[i] - b)));
          const f = reach === Infinity ? 1 : clamp01((reach - d) / 26);
          if (f <= 0) continue;
          const c = mix(GLOW, mix(RED, RED_EDGE, 0.7 * (d / far)), easeOut(f));
          const rr = r0 * 1.3 * (moving ? 1 + 0.9 * Math.sin(Math.PI * f) : 1);
          ctx.fillStyle = `rgb(${c})`; ctx.beginPath(); ctx.arc(g.SX[i], g.SY[i], rr, 0, 6.2832); ctx.fill();
        }
        ctx.globalAlpha = 1;
        sh._far = far;
      },
      pulse(m, sh, run, ringK) {
        const g = GD, ids = g.own[SHAPES.indexOf(sh)], P = sh.pins.map(([x, y]) => m.P(x, y));
        const r0 = globeDot(m.G.R);
        const front = expoOut(run) * ((sh._far || 100) + 30), band = 10 + 18 * run;
        for (const i of ids) {
          if (g.D[i] < 0.04) continue;
          const d = Math.min(...P.map(([a, b]) => Math.hypot(g.SX[i] - a, g.SY[i] - b)));
          const b = Math.exp(-(((d - front) / band) ** 2)) * ringK;
          if (b < 0.04) continue;
          ctx.fillStyle = rgba(GLOW, 0.9 * b); ctx.beginPath(); ctx.arc(g.SX[i], g.SY[i], r0 * 1.3 * (1 + 0.6 * b), 0, 6.2832); ctx.fill();
        }
      },
      over() {},
    },

    redprint: {
      land(m) {
        graticule(m, 10, "rgba(0, 0, 0, 0.05)");
        m.toMapT();
        ctx.fillStyle = "rgba(0, 0, 0, 0.035)"; ctx.fill(LAND_PATH);
        ctx.strokeStyle = "rgba(0, 0, 0, 0.2)"; ctx.lineWidth = 0.8 / m.k; ctx.lineJoin = "round"; ctx.stroke(LAND_PATH);
        m.toPx();
      },
      country(m, sh, R, Rmax, moving, alpha) {
        const t = R >= Rmax ? 1 : Math.max(0, R / Rmax);
        ctx.save(); clipCountry(sh, m); ctx.globalAlpha = alpha;
        if (R < Rmax) { discs(sh, Math.max(0, R), m); ctx.clip(); }
        ctx.fillStyle = rgba(RED, 0.06); ctx.fillRect(0, 0, W, H);
        const gap = 5, o = ((m.px(0) + m.py(0)) % gap + gap) % gap;   // hatching, fixed to the map
        ctx.strokeStyle = rgba(RED, 0.75); ctx.lineWidth = 1; ctx.beginPath();
        for (let s = o - H; s < W; s += gap) { ctx.moveTo(s, 0); ctx.lineTo(s + H, H); }
        ctx.stroke();
        ctx.restore();
        ctx.save(); ctx.globalAlpha = alpha * Math.min(1, t * 1.4);
        m.toMapT(); ctx.strokeStyle = rgba(RED, 1); ctx.lineWidth = 1.3 / m.k; ctx.lineJoin = "round"; ctx.stroke(sh.path);
        ctx.restore(); m.toPx();
        if (moving && R > 0) { ctx.strokeStyle = rgba(RED, 0.45); ctx.lineWidth = 1; discs(sh, R, m); ctx.stroke(); }
      },
      pulse(m, sh, run, ringK, Rmax) {
        const front = expoOut(run) * (Rmax + 50);
        ctx.strokeStyle = rgba(RED, 0.45 * ringK); ctx.lineWidth = 1; discs(sh, front, m); ctx.stroke();
      },
      over() {},
    },

    // Atlas: the map from the success stories page ("Our impact"). White land on a light grey
    // ground with hairline borders, no tint. The journey is the same as the other looks: it opens
    // on India, the dot flies on a string to each student's city while the map zooms in, and the
    // university's logo opens over the pin.
    atlas: {
      // The dots spread from where the pin lands at one steady pace, over 2.4s.
      fillMs: 2400,
      fillEase: (t) => t,
      land(m) {
        m.toMapT();
        ctx.fillStyle = "#ffffff"; ctx.fill(LAND_PATH);
        ctx.strokeStyle = "rgba(33, 33, 33, 0.14)"; ctx.lineWidth = 0.8 / m.k; ctx.lineJoin = "round"; ctx.stroke(LAND_PATH);
        m.toPx();
      },
      // The country being visited, filled with dots (see pulseFill below). The dots are drawn on
      // their own layer, spreading from the city when the dot lands and fading out when the story
      // moves on.
      country(m, sh, R, Rmax, moving, alpha) {
        if (R <= 0.5) return;
        // Leaving, the dots simply fade where they are (no shrinking back into the city).
        if (!moving && R < Rmax) { alpha *= R / Rmax; R = Infinity; }
        fit(fx); fxc.setTransform(1, 0, 0, 1, 0, 0); fxc.clearRect(0, 0, fx.width, fx.height);
        fxc.setTransform(dpr, 0, 0, dpr, 0, 0);
        pulseFill(fxc, m, sh, Rmax, R);
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = alpha; ctx.drawImage(fx, 0, 0); ctx.restore();
        m.toPx();
      },
      pulse() {},
      over(m, now) {
        // Home: a white ring in red with a soft halo and an "India" tag, as on the success page,
        // while the first journey leaves from it; it fades once the dot has landed.
        if (!fromHome || story < 0) return;
        const alpha = fly ? 1 : 1 - clamp01((now - landedAt) / 600);
        if (alpha <= 0) return;
        const [hx, hy] = m.P(HOME[0], HOME[1]);
        if (hx < -60 || hy < -60 || hx > W + 60 || hy > H + 60) return;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = rgba(RED, 0.15); ctx.beginPath(); ctx.arc(hx, hy, 11, 0, 6.2832); ctx.fill();
        ctx.fillStyle = "#ffffff"; ctx.strokeStyle = rgba(RED, 1); ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(hx, hy, 5, 0, 6.2832); ctx.fill(); ctx.stroke();
        ctx.font = '500 12px "Host Grotesk", sans-serif';
        const label = "India", tw = ctx.measureText(label).width, bw = tw + 16, bh = 24, bx0 = hx - bw / 2, by0 = hy + 14;
        ctx.save();
        ctx.shadowColor = "rgba(33, 33, 33, 0.12)"; ctx.shadowBlur = 8; ctx.shadowOffsetY = 1;
        ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.roundRect(bx0, by0, bw, bh, 6); ctx.fill();
        ctx.restore();
        ctx.fillStyle = "#212121"; ctx.textBaseline = "middle"; ctx.fillText(label, bx0 + 8, by0 + bh / 2 + 0.5);
        ctx.globalAlpha = 1;
      },
    },
  };
  const HOME = toMap([77.21, 28.61]);   // New Delhi: where the routes start
  // ---------- The visited country (Atlas) ----------
  // Each look draws onto its own layer (fx), in screen pixels, then the layer is laid on the map.
  const fx = document.createElement("canvas"), fxc = fx.getContext("2d");
  const fit = (c) => { if (c.width !== canvas.width || c.height !== canvas.height) { c.width = canvas.width; c.height = canvas.height; } };
  const onMap = (c, m) => c.setTransform(dpr * m.k, 0, 0, dpr * m.k, dpr * (area.cx - m.v[0] * m.k), dpr * (area.cy - m.v[1] * m.k));
  const onPx = (c) => c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const clipIn = (c, m, sh) => { c.save(); onMap(c, m); c.clip(sh.path); onPx(c); };
  const edge = (c, m, sh, colour, width) => { c.save(); onMap(c, m); c.strokeStyle = colour; c.lineWidth = width / m.k; c.lineJoin = "round"; c.stroke(sh.path); c.restore(); };
  // ---------- The fill: dots ----------
  // Fine red dots across the whole country, a little larger and deeper at the city. When the
  // pin lands the dots appear from that point outwards at one steady pace: each one fades in
  // softly as the front reaches it, with no popping or growing. Then the country pulses: every few
  // seconds a faint ring of slightly larger dots leaves the city. When the story moves on they
  // fade out. Nothing else moves.
  // The dots are drawn in 8 shades (and, while spreading, 6 steps of fade), so a frame is a few
  // dozen fills at most however many dots there are.
  //
  // Where the dots sit: a honeycomb (each row shifted half a step, so every dot has six equal
  // neighbours), laid on the land once per country at the zoom it lands at, so the dots stay put
  // on the land as the view settles. Every dot is whole, never cut by the coast: a dot is kept when
  // any of 7 points across its cell is land, sits at the middle of those land points, and is
  // smaller the less of its cell is land (as in halftone printing). So the coast, thin
  // peninsulas and small islands are traced by smaller dots instead of sliced ones. (After the
  // dotted-map library's diagonal grid and halftone mode, and ArcGIS keeping a whole symbol when
  // its centre is inside the shape.)
  const LATTICE = 6;   // px between neighbouring dots at the landing zoom
  const HEX = [[0, 0], ...[0, 1, 2, 3, 4, 5].map((n) => [Math.cos((n * Math.PI) / 3) * 0.42, Math.sin((n * Math.PI) / 3) * 0.42])];
  const lattices = new WeakMap();
  const latticeFor = (sh, k, fresh) => {
    const had = lattices.get(sh);
    if (had && (!fresh || Math.abs(Math.log(k / had.k)) < 0.3)) return had;
    const G = LATTICE / k, rowH = (G * Math.sqrt(3)) / 2;
    const [x0, y0, x1, y1] = sh.pbox;
    // The land as a mask, two mask pixels to a screen pixel (at most 2400 across).
    const S = Math.min(2 * k, 2400 / Math.max(x1 - x0, y1 - y0));
    const mw = Math.ceil((x1 - x0) * S) + 3, mh = Math.ceil((y1 - y0) * S) + 3;
    const mk = document.createElement("canvas"); mk.width = mw; mk.height = mh;
    const mc = mk.getContext("2d", { willReadFrequently: true });
    mc.setTransform(S, 0, 0, S, 1 - x0 * S, 1 - y0 * S); mc.fill(sh.path);
    const A = mc.getImageData(0, 0, mw, mh).data;
    const land = (x, y) => {
      const i = Math.round((x - x0) * S + 1), j = Math.round((y - y0) * S + 1);
      return i >= 0 && j >= 0 && i < mw && j < mh && A[(j * mw + i) * 4 + 3] > 127;
    };
    const X = [], Y = [], F = [];
    for (let j = Math.floor(y0 / rowH) - 1; j * rowH <= y1 + rowH; j++) {
      const y = j * rowH, off = ((j % 2) + 2) % 2 ? G / 2 : 0;
      for (let i = Math.floor((x0 - off) / G) - 1; i * G + off <= x1 + G; i++) {
        const x = i * G + off;
        let n = 0, sx = 0, sy = 0;
        for (const [dx, dy] of HEX) { const qx = x + dx * G, qy = y + dy * G; if (land(qx, qy)) { n++; sx += qx; sy += qy; } }
        if (!n) continue;
        X.push(sx / n); Y.push(sy / n); F.push(0.5 + 0.5 * Math.sqrt(n / HEX.length));
      }
    }
    const L = { k, X: Float32Array.from(X), Y: Float32Array.from(Y), F: Float32Array.from(F) };
    lattices.set(sh, L);
    return L;
  };
  const restAt = new WeakMap();
  const restFor = (sh, R, Rmax) => {
    if (R < Rmax) { restAt.delete(sh); return -1; }
    if (!restAt.has(sh)) restAt.set(sh, performance.now());
    return performance.now() - restAt.get(sh);
  };
  const SOFT = 120;  // px: how wide the soft front is
  const dotField = (c, m, sh, Rmax, R, { look }) => {
    const growing = R < Rmax, front = (R / Rmax) * (Rmax + SOFT);
    const L = latticeFor(sh, m.k, growing);
    const zs = Math.min(1, m.k / L.k);   // zooming out (leaving), the dots shrink with the land
    const pins = sh.pins.map(([x, y]) => m.P(x, y));
    const N = 8, FA = 6, shades = Array.from({ length: N * FA }, () => new Path2D());
    for (let i = 0; i < L.X.length; i++) {
      const X = m.px(L.X[i]), Y = m.py(L.Y[i]);
      if (X < -8 || Y < -8 || X > W + 8 || Y > H + 8) continue;
      let d = Infinity; for (const [px, py] of pins) d = Math.min(d, Math.hypot(X - px, Y - py));
      let f = FA - 1;
      if (growing) {
        let a = clamp01((front - d) / SOFT);
        a = a * a * (3 - 2 * a);
        f = Math.round(a * (FA - 1));
        if (f === 0) continue;
      }
      const [r0, v] = look(Math.max(0, 1 - d / (Rmax * 1.15)), d);
      const r = r0 * L.F[i] * zs;
      const k = Math.min(N - 1, Math.max(0, Math.round(v * (N - 1))));
      const path = shades[k * FA + f];
      path.moveTo(X + r, Y); path.arc(X, Y, r, 0, 6.2832);
    }
    const p = growing ? clamp01(R / Rmax) : 1;   // the tint, warmth and border come in with the dots
    // Under the dots: the faintest red tint, and a soft warmth around the city.
    clipIn(c, m, sh);
    c.fillStyle = rgba(RED, 0.025 * p); c.fillRect(0, 0, W, H);
    const glow = Math.max(40, Rmax * 0.45);
    pins.forEach(([px, py]) => {
      const g = c.createRadialGradient(px, py, 0, px, py, glow);
      g.addColorStop(0, rgba(RED, 0.06 * p)); g.addColorStop(1, rgba(RED, 0));
      c.fillStyle = g; c.fillRect(px - glow, py - glow, glow * 2, glow * 2);
    });
    c.restore();
    // The dots themselves are not clipped: each one is whole.
    shades.forEach((path, i) => {
      const k = Math.floor(i / FA), f = i % FA;
      if (f) { c.fillStyle = rgba(RED, (0.12 + 0.4 * (k / (N - 1))) * (f / (FA - 1))); c.fill(path); }
    });
    edge(c, m, sh, rgba(RED, 0.24 * p), 1);
  };

  // The pulse: just after the country has filled, and then every 5.2s, a faint ring of slightly
  // larger dots travels out from the city, fast then slowing, fading as it goes.
  const pulseFill = (c, m, sh, Rmax, R) => {
    const rest = restFor(sh, R, Rmax);
    const run = rest < 300 || reduce.matches ? 1 : (((rest - 300) / PULSE) % 1) / WAVE;
    const ring = expoOut(Math.min(1, run)) * (Rmax + 40);
    const life = run < 1 ? Math.pow(1 - run, 1.4) * Math.min(1, run * 8) : 0;
    // Every dot is at least 1.8px across, so the whole country reads as dotted; towards the city
    // they grow to about 3.4px and deepen, like a halftone gradient.
    dotField(c, m, sh, Rmax, R, { look: (near, d) => {
      const base = Math.pow(near, 1.2), swell = life ? life * Math.exp(-(((d - ring) / 30) ** 2)) : 0;
      return [0.9 + 0.8 * base + 0.55 * swell, 0.34 + 0.42 * base + 0.3 * swell];
    } });
  };

  const ST = STYLES[STYLE] || STYLES.redprint;
  // Blueprint: the place and its coordinates, set small in the top left corner like a printed atlas.
  const meta = STYLE === "redprint" ? root.appendChild(el("div", "mapstories__meta")) : null;
  let metaFor = -1;
  const setMeta = (i, visible) => {
    if (!meta) return;
    if (i !== metaFor && i >= 0) {
      metaFor = i;
      const s = STORIES[i];
      const names = [...new Set(s.places.map((p) => p.label.split(", ").pop()))].join(", ");
      const fmt = ([lon, lat]) => `${Math.abs(lat).toFixed(2)}° ${lat >= 0 ? "N" : "S"}, ${Math.abs(lon).toFixed(2)}° ${lon >= 0 ? "E" : "W"}`;
      meta.innerHTML = `<b>${names}</b>${s.places.map((p) => `<span>${fmt(p.at)}</span>`).join("")}`;
    }
    meta.classList.toggle("is-on", visible);
  };
  const INK = ST.ink || [177, 6, 15], INKS = `rgb(${INK})`;

  const draw = (now) => {
    if (!view || !W) return;
    if (fly && now >= fly.t0) {   // (before t0 the map holds while the flag closes)
      const t = clamp01((now - fly.t0) / fly.dur);
      view = fly.f.at(glide(t));
      if (t >= 1) {
        // Hand the flight's zoom speed (log width per ms) to the settle, so there is no still frame.
        const e = 0.002, a = fly.f.at(glide(1 - e))[2], b = fly.f.at(1)[2];
        const speed = Math.max(0, Math.log(a / b) / (e * fly.dur)) - CREEP / SETTLE_SLOW;
        settle = { a: Math.min(0.1, Math.max(0, speed * SETTLE_FAST)) };
        fly = null; landedAt = shownAt = now; root.classList.add("is-landed");
      }
    }
    const live = !reduce.matches;
    // The settle: zoom in towards the city on two decaying exponentials, a quick one carrying the
    // flight's speed and a long one that is still (just) moving when the progress bar fills.
    if (!fly && rest && live) {
      const t = now - landedAt;
      const g = settle.a * (1 - Math.exp(-t / SETTLE_FAST)) + CREEP * (1 - Math.exp(-t / SETTLE_SLOW));
      const sc = Math.exp(-g);
      const [cx, cy] = SHAPES[story].city;
      view = [cx + (rest[0] - cx) * sc, cy + (rest[1] - cy) * sc, rest[2] * sc];
    }
    const v = view, k = area.w / v[2];
    const px = (x) => area.cx + (x - v[0]) * k, py = (y) => area.cy + (y - v[1]) * k;
    const toPx = () => ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const toMapT = () => ctx.setTransform(dpr * k, 0, 0, dpr * k, dpr * (area.cx - v[0] * k), dpr * (area.cy - v[1] * k));

    toPx();
    ctx.clearRect(0, 0, W, H);

    const HAND = Math.max(7, DOT + 2.5);
    const handS = ((HAND * 2) / 34).toFixed(4);
    if (handS !== lastDot) { root.style.setProperty("--hand", handS); lastDot = handS; }
    const leaveK = prev >= 0 ? 1 - easeOut(clamp01((now - prevAt) / 500)) : 0;
    const since = now - shownAt;
    let rippling = false;
    const sincePulse = !fly && live && story >= 0 ? now - landedAt - PULSE_AT : -1;
    const phase = sincePulse >= 0 ? (sincePulse % PULSE) / PULSE : -1;

    const G = ST.globe ? globeView(v, k) : null;
    const P = G ? G.P : (x, y) => [px(x), py(y), 1];
    const m = { k, v, px, py, P, G, toPx, toMapT };
    ST.land(m);

    // The country we are leaving: its red drains back into the city while the pin closes into
    // the dot (an interrupted flight just fades it).
    if (prev >= 0) {
      const sh = SHAPES[prev], Rmax = sh.far * k + 24;
      if (prev === leaving && live) {
        const dt = clamp01((now - leftAt) / DRAIN);
        if (dt < 1) { ST.country(m, sh, Rmax * (1 - easeInOut(dt)), Rmax, false, 1); rippling = true; }
      } else if (leaveK > 0) ST.country(m, sh, Infinity, Rmax, false, leaveK);
    }

    // The current country: the red spreads out from the city once the dot lands, then rests,
    // with a pulse leaving the city every few seconds.
    if (story >= 0 && since >= 0) {
      const sh = SHAPES[story], Rmax = sh.far * k + 24;
      const t = live ? (ST.fillEase || easeOut)(clamp01(since / (ST.fillMs || REVEAL))) : 1;
      if (t < 1) rippling = true;
      ST.country(m, sh, t >= 1 ? Infinity : t * Rmax, Rmax, t < 1, 1);
      if (t >= 1 && sincePulse >= 0 && phase < WAVE) {
        const run = phase / WAVE, life = clamp01(sincePulse / 1200);
        ST.pulse(m, sh, run, Math.pow(1 - run, 1.6) * life, Rmax);
      }
    }

    ST.over(m, now);
    setMeta(story, story >= 0 && !fly);
    toPx();

    // The city dot: DOT px on the map, growing to the handover size (HAND) where the DOM disc
    // takes over; closing, the disc hands back at HAND and the dot shrinks to DOT.
    const cityDot = (sh, col, g, bounce) => {
      const r0 = DOT * bounce, rr = r0 + (HAND - r0) * g;
      ctx.fillStyle = col;
      sh.pins.forEach(([x, y]) => { const [a, b] = P(x, y); ctx.beginPath(); ctx.arc(a, b, rr, 0, 6.2832); ctx.fill(); });
    };
    if (leaving >= 0) {
      const hold = fly && now < fly.t0;
      if (hold) {
        const tl = now - leftAt;
        const g = tl < SHRINK_AT ? 1 : 1 - easeOut(clamp01((tl - SHRINK_AT) / (COLLAPSE - SHRINK_AT)));
        // (Not while the collar is still fading: its blur would pick up the red under the disc.)
        if (tl >= 240) cityDot(SHAPES[leaving], INKS, g, 1);
      }
    }
    if (story >= 0) {
      const sh = SHAPES[story];
      const tl = !fly ? now - landedAt : -1;
      if (tl >= 0) {
        const g = live ? easeOut(clamp01((tl - OPEN_AT) / GROW)) : 1;
        const bounce = !live || ATLAS ? 1 : 1 + 0.22 * Math.sin(Math.PI * easeOut(clamp01(tl / 750)));
        // Once the disc has covered it, the dot steps aside, so the collar's blur stays clean.
        const covered = !live || tl > OPEN + 60;
        if (!covered) cityDot(sh, INKS, g, bounce);
        if (tl < OPEN) rippling = true;
      }
    }

    // The strings: the dot zips from the last city to the next along a lifted arc, its trail
    // fading behind it; on landing the trail runs into the city and the pin takes the dot over.
    // When the next story has two cities, two strings leave together, one to each.
    if (arcs.length && live) {
      const flying = fly && now >= fly.t0;
      const ft = flying ? clamp01((now - fly.t0) / fly.dur) : 1;
      const head = flying ? glide(ft) : 1;
      const tail = fly ? (flying ? Math.max(0, head - 0.45) : 0) : 0.55 + 0.45 * easeOut(clamp01((now - landedAt) / 380));
      if (fly && !flying) { /* holding: nothing yet */ }
      else if (tail < 1) {
        for (const arc of arcs) {
          const N = 64, pts = [];
          for (let s2 = 0; s2 <= N; s2++) {
            const u = tail + ((head - tail) * s2) / N, w = 1 - u;
            pts.push(P(w * w * arc.a[0] + 2 * w * u * arc.c[0] + u * u * arc.b[0], w * w * arc.a[1] + 2 * w * u * arc.c[1] + u * u * arc.b[1]));
          }
          const [tx, ty] = pts[0], [ex, ey] = pts[N];
          const ink = ctx.createLinearGradient(tx, ty, ex, ey);
          ink.addColorStop(0, rgba(INK, 0)); ink.addColorStop(0.45, rgba(INK, 0.22)); ink.addColorStop(1, rgba(INK, 0.9));
          ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.lineWidth = 2; ctx.strokeStyle = ink;
          ctx.beginPath(); ctx.moveTo(tx, ty);
          for (let s2 = 1; s2 <= N; s2++) ctx.lineTo(pts[s2][0], pts[s2][1]);
          ctx.stroke();
          if (flying) {
            const [hx, hy] = pts[N];
            const gr = DOT * 3;
            const glow = ctx.createRadialGradient(hx, hy, 0, hx, hy, gr);
            glow.addColorStop(0, rgba(INK, 0.4)); glow.addColorStop(1, rgba(INK, 0));
            ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(hx, hy, gr, 0, 6.2832); ctx.fill();
            ctx.fillStyle = INKS; ctx.beginPath(); ctx.arc(hx, hy, DOT, 0, 6.2832); ctx.fill();
          }
        }
        rippling = true;
      } else arcs = [];
    }

    // The closing pin keeps following the map until it has become a dot.
    if (leaving >= 0) {
      SHAPES[leaving].pins.forEach(([x, y], j) => {
        const [a, b] = P(x, y);
        pinGroups[leaving].pins[j].style.transform = `translate(${a}px, ${b}px)`;
        pinGroups[leaving].halos[j].style.opacity = "0";
      });
    }

    if (story >= 0) {
      const grp = pinGroups[story];
      const open = !fly && (!live || now - landedAt >= OPEN);
      if (grp.g.classList.contains("is-open") !== open) {
        grp.g.classList.toggle("is-open", open);
        if (open) untangle(grp);
      }
      const hs = phase >= 0 && open ? Math.min(1, phase / WAVE) : 1;
      SHAPES[story].pins.forEach(([x, y], j) => {
        const [sx, sy] = P(x, y);
        grp.pins[j].style.transform = `translate(${sx}px, ${sy}px)`;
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
    // A string between two points, lifted towards the north.
    const lift = (a, b) => {
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      let nx = -(b[1] - a[1]), ny = b[0] - a[0];
      if (ny > 0) { nx = -nx; ny = -ny; }
      const len = Math.hypot(nx, ny) || 1;
      return { a, b, c: [(a[0] + b[0]) / 2 + (nx / len) * d * 0.28, (a[1] + b[1]) / 2 + (ny / len) * d * 0.28] };
    };
    // Only a pin that has landed closes into a dot and travels; an interrupted flight just turns.
    const settled = story >= 0 && !fly && !reduce.matches;
    arcs = [];
    // One string to each city of the next story, from the nearest city of this one (so one dot
    // flying to a story with two universities splits into two strings), lifted towards the north.
    const nearest = (from, b) => from.reduce((x, y) => (Math.hypot(y[0] - b[0], y[1] - b[1]) < Math.hypot(x[0] - b[0], x[1] - b[1]) ? y : x));
    if (settled) arcs = SHAPES[i].pins.map((b) => lift(nearest(SHAPES[story].pins, b), b));
    // Atlas: the journey starts in India. The map opens on it, then the dot flies from there to
    // the first student's city on the string.
    fromHome = false;
    if (ATLAS && story < 0 && !reduce.matches) {
      arcs = SHAPES[i].pins.map((b) => lift(HOME, b));
      view = [HOME[0], HOME[1], 0.16];
      fromHome = true;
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
      const dur = Math.min(2200, Math.max(950, Math.abs(f.S) * 800));
      fly = { f, t0: now + (settled ? (ATLAS ? 280 : COLLAPSE) : fromHome ? 700 : 0), dur };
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
