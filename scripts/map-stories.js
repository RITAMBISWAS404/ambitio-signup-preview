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
  gb: '<svg viewBox="15 0 30 30"><clipPath id="uj-t"><path d="M30,15h30v15zv15h-30zh-30v-15zv-15h30z"/></clipPath><path d="M0,0v30h60v-30z" fill="#012169"/><path d="M0,0L60,30M60,0L0,30" stroke="#fff" stroke-width="6"/><path d="M0,0L60,30M60,0L0,30" clip-path="url(#uj-t)" stroke="#C8102E" stroke-width="4"/><path d="M30,0v30M0,15h60" stroke="#fff" stroke-width="10"/><path d="M30,0v30M0,15h60" stroke="#C8102E" stroke-width="6"/></svg>',
  us: '<svg viewBox="0 0 26 26"><rect width="26" height="26" fill="#fff"/>' + [0, 2, 4, 6, 8, 10, 12].map((i) => `<rect y="${i * 2}" width="26" height="2" fill="#B22234"/>`).join("") + '<rect width="12" height="14" fill="#3C3B6E"/>' + [[3, 3], [7, 3], [5, 6], [3, 9], [7, 9], [5, 12]].map(([x, y]) => `<circle cx="${x + 0.5}" cy="${y - 0.5}" r="0.9" fill="#fff"/>`).join("") + "</svg>",
  de: '<svg viewBox="0 0 30 30"><rect width="30" height="10"/><rect y="10" width="30" height="10" fill="#DD0000"/><rect y="20" width="30" height="10" fill="#FFCE00"/></svg>',
  nl: '<svg viewBox="0 0 30 30"><rect width="30" height="10" fill="#AE1C28"/><rect y="10" width="30" height="10" fill="#fff"/><rect y="20" width="30" height="10" fill="#21468B"/></svg>',
  ch: '<svg viewBox="0 0 32 32"><rect width="32" height="32" fill="#DA291C"/><rect x="13" y="6" width="6" height="20" fill="#fff"/><rect x="6" y="13" width="20" height="6" fill="#fff"/></svg>',
};

const DURATION = 7000;   // ms per story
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
const LEVELS = [level(1), level(2)];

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

const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const clamp01 = (v) => Math.min(1, Math.max(0, v));

// Neutral grey land; the brand red is kept for the student's country only.
const LAND = "#bdbdbd";
const LAND_RGB = [189, 189, 189], RED = [177, 6, 15], RED_EDGE = [206, 52, 46];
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
    return { ids, dist: Float32Array.from(near, (d) => d / far), set: new Set(ids) };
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
  const pinGroups = STORIES.map((s) => {
    const g = el("div", "mapstories__group");
    const pins = s.places.map((p) => {
      const pin = el("div", "mapstories__pin");
      pin.innerHTML = `<i class="mapstories__halo"></i><b class="mapstories__flag">${FLAGS[p.flag] || ""}</b>`;
      const label = el("span", "mapstories__label"); label.textContent = p.label;
      pin.append(label);
      g.append(pin);
      return pin;
    });
    pinLayer.append(g);
    return { g, pins };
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
  let raf = 0;

  // The view for a story: its country fills the map area with air around it, nudged towards
  // the city; never closer than a region, so a small country keeps its neighbours.
  const viewFor = (i) => {
    const sh = SHAPES[i];
    const [x0, y0, x1, y1] = sh.box;
    const aspect = area.w / Math.max(1, area.h);
    // Closest zoom: fine dots about 5.5px apart, whatever the panel width.
    const minW = Math.min(0.19, (area.w * STEP) / 2 / 5.5);
    const w = Math.min(0.55, Math.max(minW, (x1 - x0 + STEP) * 2.3, (y1 - y0 + STEP) * 2.3 * aspect));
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
    if (story >= 0) { view = viewFor(story); fly = null; }
    draw(performance.now());
  };

  const draw = (now) => {
    if (!view || !W) return;
    if (fly) {
      const t = clamp01((now - fly.t0) / fly.dur);
      view = fly.f.at(easeInOut(t));
      if (t >= 1) { fly = null; root.classList.add("is-landed"); }
    }
    const v = view, k = area.w / v[2];
    const px = (x) => area.cx + (x - v[0]) * k, py = (y) => area.cy + (y - v[1]) * k;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // Fine dots fade in over the source ones as the map comes in close.
    const fineSpacing = (STEP / 2) * k;
    const fineK = clamp01((fineSpacing - 2.6) / 1.4);
    const leaveK = prev >= 0 ? 1 - easeOut(clamp01((now - prevAt) / 500)) : 0;
    const since = now - shownAt;
    let rippling = false;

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
        old.ids.forEach((i) => { if (!act || !act.set.has(i)) dot(L.X[i], L.Y[i], r); });
        ctx.fill();
      }

      // The current country fills in red, rippling out from the city as the map lands.
      if (act) {
        act.ids.forEach((i, j) => {
          const d = act.dist[j];
          const t = easeOut(clamp01((since - d * 700) / 520));
          if (t < 1) rippling = true;
          ctx.fillStyle = `rgb(${mix(LAND_RGB, mix(RED, RED_EDGE, d * 0.8), t)})`;
          ctx.beginPath(); dot(L.X[i], L.Y[i], r * (1 + 0.45 * Math.sin(Math.PI * t))); ctx.fill();
        });
      }
    });
    ctx.globalAlpha = 1;

    if (story >= 0) {
      SHAPES[story].pins.forEach(([x, y], j) => {
        pinGroups[story].pins[j].style.transform = `translate(${px(x)}px, ${py(y)}px)`;
      });
    }

    if ((fly || rippling || leaveK > 0) && !raf) raf = requestAnimationFrame(tick);
  };
  const tick = (now) => { raf = 0; draw(now); };

  const showStory = (i) => {
    if (i === story) return;
    const target = viewFor(i);
    prev = story; prevAt = performance.now();
    story = i;
    pinGroups.forEach((p, j) => p.g.classList.toggle("is-current", j === i));
    root.classList.remove("is-landed");
    if (!view || reduce.matches) {
      view = target; fly = null;
      shownAt = performance.now();
      root.classList.add("is-landed");
    } else {
      const f = flight(view, target);
      const dur = Math.min(2600, Math.max(1100, Math.abs(f.S) * 1000 * 0.95));
      fly = { f, t0: performance.now(), dur };
      shownAt = fly.t0 + dur * 0.82;  // the red starts to fill just before touchdown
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
    dotEls.forEach((d, i) => { d.classList.toggle("is-current", i === si); d.setAttribute("aria-current", i === si ? "true" : "false"); });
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

  new ResizeObserver(() => layout()).observe(root);
  layout();
  render();
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add("is-live")));
  setTimeout(() => root.classList.add("is-live"), 300);
  schedule();
});
