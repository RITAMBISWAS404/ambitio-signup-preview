// Map stories: the right panel is a dotted world map. Each story is a student who went to a
// different country; the map flies to that country (zooming out and back in, van Wijk & Nuij
// smooth zoom), fills its dots in the brand red from the student's city outwards, and drops a
// round marker on the city. The student's card sits below, on the same rail as University stories.
//
// Map data: the land dots and per-country student heat from the Ambitio success page
// "dots-to-map" prototype (scripts/world-dots.js). A country's shape is found by flood-filling
// the dots that share its heat bin from the student's city (clip trims a neighbour that shares the bin).
// Students, universities, outcome lines and photos: the same prototype's student list (its draft
// is marked pending approval), one student per country. The line is their outcome, not a quote.

import { WORLD } from "./world-dots.js";

const STORIES = [
  { name: "Sravanth", uni: "University of Bristol", line: "A PhD at Bristol, sponsored by Rolls-Royce", avatar: "assets/map-stories/sravanth.jpg", place: "Bristol, United Kingdom", at: [-2.588, 51.455] },
  { name: "Aarsha", uni: "University of Würzburg", line: "A fully funded PhD at the University of Würzburg", avatar: "assets/map-stories/aarsha.jpg", place: "Würzburg, Germany", at: [9.953, 49.791] },
  { name: "Avantika", uni: "NYU Abu Dhabi", line: "BSc in Business at NYU Abu Dhabi", avatar: "assets/map-stories/avantika.jpg", place: "Abu Dhabi, United Arab Emirates", at: [54.377, 24.454], minW: 0.13 }, // small country: come in closer
  { name: "Sajid", uni: "Macquarie University", line: "From an MBA to a funded research path in Australia", avatar: "assets/map-stories/sajid.jpg", place: "Sydney, Australia", at: [151.113, -33.774] },
  { name: "Monisha", uni: "Tufts University", line: "International Law at Tufts’ Fletcher School", avatar: "assets/map-stories/monisha.jpg", place: "Boston, United States", at: [-71.119, 42.408] },
  { name: "Rishabh Joshi", uni: "University of Bordeaux", line: "A funded PhD in France, chosen from 5 offers", avatar: "assets/map-stories/rishabh.jpg", place: "Bordeaux, France", at: [-0.579, 44.838],
    clip: (lon, lat) => lon < 7.2 + (lat < 44.6 ? 0.5 : 0) }, // France and Italy share a heat bin
];

const DURATION = 7000;   // ms per story
const reduce = matchMedia("(prefers-reduced-motion: reduce)");

// ---------- geo ----------
const STEP = 1 / 300;
const geoY = (lat) => (1 - Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / Math.PI) / 2;
const toMap = ([lon, lat]) => [(lon + 180) / 360, geoY(lat) - WORLD.y0];
const lonOf = (x) => x * 360 - 180;
const latOf = (y) => (360 / Math.PI) * Math.atan(Math.exp(Math.PI * (1 - 2 * (y + WORLD.y0)))) - 90;

const bytes = Uint8Array.from(atob(WORLD.land), (c) => c.charCodeAt(0));
const M = bytes.length / 4;
const DX = new Float32Array(M), DY = new Float32Array(M), BIN = new Uint8Array(M);
const GRID = new Map();
{
  const dv = new DataView(bytes.buffer);
  for (let k = 0; k < M; k++) {
    const xi = dv.getUint16(k * 4, true), yi = dv.getUint8(k * 4 + 2);
    DX[k] = (xi + 0.5) * STEP; DY[k] = yi * STEP; BIN[k] = dv.getUint8(k * 4 + 3);
    GRID.set(xi * 512 + yi, k);
  }
}

// The dots of the student's country: nearest heat dot to the city, then a flood fill over
// neighbours in the same heat bin.
const countryOf = (s) => {
  const [px, py] = toMap(s.at);
  const cx = Math.round(px / STEP - 0.5), cy = Math.round(py / STEP);
  let start = -1, best = Infinity;
  for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) {
    const k = GRID.get((cx + i) * 512 + cy + j);
    if (k === undefined || !BIN[k]) continue;
    const d = (DX[k] - px) ** 2 + (DY[k] - py) ** 2;
    if (d < best) { best = d; start = k; }
  }
  if (start < 0) return [];
  const bin = BIN[start], seen = new Set([start]), queue = [start];
  while (queue.length) {
    const k = queue.pop();
    const xi = Math.round(DX[k] / STEP - 0.5), yi = Math.round(DY[k] / STEP);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const n = GRID.get((xi + i) * 512 + yi + j);
      if (n === undefined || seen.has(n) || BIN[n] !== bin) continue;
      if (s.clip && !s.clip(lonOf(DX[n]), latOf(DY[n]))) continue;
      seen.add(n); queue.push(n);
    }
  }
  return [...seen];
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

// Dot colours: warm grey land, a faint rose on every country Ambitio students study in, brand
// red for the current student's country.
const LAND = "rgb(214, 196, 190)";
const DEST = "rgb(232, 178, 172)";
const RED = [177, 6, 15], RED_EDGE = [214, 72, 64], DEST_RGB = [232, 178, 172];
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

const el = (tag, cls, attrs = {}) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  return n;
};

document.querySelectorAll("[data-map-stories]").forEach((root) => {
  const canvas = root.querySelector(".mapstories__map");
  const ctx = canvas.getContext("2d");
  const pin = root.querySelector(".mapstories__pin");
  const pinLabel = pin.querySelector(".mapstories__label");
  const rail = root.querySelector(".stories__rail");
  const dots = root.querySelector(".stories__dots");
  const n = STORIES.length;

  const shapes = STORIES.map((s) => {
    const ids = countryOf(s);
    const [px, py] = toMap(s.at);
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, far = 0;
    ids.forEach((k) => {
      x0 = Math.min(x0, DX[k]); x1 = Math.max(x1, DX[k]); y0 = Math.min(y0, DY[k]); y1 = Math.max(y1, DY[k]);
      far = Math.max(far, Math.hypot(DX[k] - px, DY[k] - py));
    });
    const dist = new Float32Array(ids.length);
    ids.forEach((k, i) => { dist[i] = Math.hypot(DX[k] - px, DY[k] - py) / (far || 1); });
    return { ids, dist, px, py, box: [x0, y0, x1, y1] };
  });

  // ---------- Cards and dots (same rail behaviour as University stories) ----------
  const slots = [];
  while (slots.length < Math.max(5, n)) slots.push(...STORIES.map((s, i) => i));
  const m = slots.length;
  const cards = slots.map((si, k) => {
    const s = STORIES[si];
    const card = el("figure", "story-card story-card--map", { role: "group", "aria-roledescription": "slide", "aria-label": `${si + 1} of ${n}` });
    const line = el("p", "story-card__line"); line.textContent = s.line;
    const author = el("figcaption", "story-card__author");
    const avatar = el("img", "story-card__avatar", { src: s.avatar, alt: "", width: "40", height: "40" });
    const who = el("span", "story-card__who");
    const name = el("span", "story-card__name"); name.textContent = s.name;
    const uni = el("span", "story-card__uni"); uni.textContent = s.uni;
    who.append(name, uni);
    author.append(avatar, who);
    card.append(line, author);
    card.addEventListener("click", () => { const o = offsetOf(k); if (o) go(cur + o, true); });
    rail.append(card);
    return card;
  });
  const dotEls = STORIES.map((s, i) => {
    const b = el("button", "stories__dot", { type: "button", "aria-label": `Show story ${i + 1} of ${n}: ${s.name}, ${s.place}` });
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
  // the student's city; never closer than a region, so a small country keeps its neighbours.
  const viewFor = (i) => {
    const sh = shapes[i];
    const [x0, y0, x1, y1] = sh.box;
    const aspect = area.w / Math.max(1, area.h);
    const w = Math.min(0.55, Math.max(STORIES[i].minW || 0.19, (x1 - x0 + STEP) * 2.3, (y1 - y0 + STEP) * 2.3 * aspect));
    const cx = (x0 + x1) / 2 * 0.7 + sh.px * 0.3, cy = (y0 + y1) / 2 * 0.7 + sh.py * 0.3;
    return [cx, cy, w];
  };

  const layout = () => {
    const r = root.getBoundingClientRect();
    const railTop = rail.getBoundingClientRect().top - r.top;
    W = r.width; H = Math.max(160, railTop + 56);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.style.height = `${H}px`;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    // The map area: the space above the cards, with a little air at the top.
    const top = 20, bottom = railTop - 20;
    area = { cx: W / 2, cy: (top + bottom) / 2, w: W, h: Math.max(80, bottom - top) };
    root.style.setProperty("--map-fade", `${Math.round(((railTop - 4) / H) * 100)}%`);
    if (story >= 0) { view = viewFor(story); fly = null; }
    draw(performance.now());
  };

  const project = (x, y, v, k) => [area.cx + (x - v[0]) * k, area.cy + (y - v[1]) * k];

  const draw = (now) => {
    if (!view || !W) return;
    if (fly) {
      const t = clamp01((now - fly.t0) / fly.dur);
      view = fly.f.at(easeInOut(t));
      if (t >= 1) { fly = null; root.classList.add("is-landed"); }
    }
    const v = view, k = area.w / v[2];
    const spacing = STEP * k;
    const r = Math.max(0.55, Math.min(5.2, spacing * 0.34));
    const pad = r * 2 + 4;
    const vx0 = v[0] - (area.cx + pad) / k, vx1 = v[0] + (W - area.cx + pad) / k;
    const vy0 = v[1] - (area.cy + pad) / k, vy1 = v[1] + (H - area.cy + pad) / k;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const active = new Set(story >= 0 ? shapes[story].ids : []);
    const leaving = new Set(prev >= 0 ? shapes[prev].ids : []);
    const leaveK = prev >= 0 ? 1 - easeOut(clamp01((now - prevAt) / 500)) : 0;
    const round = r > 1.1;
    const paint = (fill, pick) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      for (let i = 0; i < M; i++) {
        const x = DX[i], y = DY[i];
        if (x < vx0 || x > vx1 || y < vy0 || y > vy1 || !pick(i)) continue;
        const [sx, sy] = project(x, y, v, k);
        if (round) { ctx.moveTo(sx + r, sy); ctx.arc(sx, sy, r, 0, 6.2832); }
        else ctx.rect(sx - r, sy - r, r * 2, r * 2);
      }
      ctx.fill();
    };
    paint(LAND, (i) => !BIN[i] && !active.has(i) && !leaving.has(i));
    paint(DEST, (i) => BIN[i] && !active.has(i) && !(leaveK > 0 && leaving.has(i)));

    // The country we just left fades back to rose.
    if (leaveK > 0) {
      shapes[prev].ids.forEach((i) => {
        if (active.has(i)) return;
        const [sx, sy] = project(DX[i], DY[i], v, k);
        const c = mix(DEST_RGB, RED, leaveK);
        ctx.fillStyle = `rgb(${c})`;
        ctx.beginPath(); ctx.arc(sx, sy, r, 0, 6.2832); ctx.fill();
      });
    }

    // The current country fills in red, rippling out from the city once the map has landed.
    let rippling = false;
    if (story >= 0) {
      const sh = shapes[story];
      const since = now - shownAt;
      const [gx, gy] = project(sh.px, sh.py, v, k);
      const glow = easeOut(clamp01((since - 200) / 900));
      if (glow > 0) {
        const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, Math.max(60, spacing * 9));
        g.addColorStop(0, `rgba(242, 120, 110, ${0.28 * glow})`);
        g.addColorStop(1, "rgba(242, 120, 110, 0)");
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      }
      sh.ids.forEach((i, j) => {
        const d = sh.dist[j];
        const t = easeOut(clamp01((since - d * 700) / 520));
        if (t < 1) rippling = true;
        const [sx, sy] = project(DX[i], DY[i], v, k);
        const c = mix(DEST_RGB, mix(RED, RED_EDGE, d * 0.8), t);
        const pop = 1 + 0.45 * Math.sin(Math.PI * t);
        ctx.fillStyle = `rgb(${c})`;
        ctx.beginPath(); ctx.arc(sx, sy, r * pop, 0, 6.2832); ctx.fill();
      });
      pin.style.transform = `translate(${gx}px, ${gy}px)`;
    }

    const busy = fly || rippling || leaveK > 0;
    if (busy && !raf) raf = requestAnimationFrame(tick);
  };
  const tick = (now) => { raf = 0; draw(now); };

  const showStory = (i) => {
    if (i === story) return;
    const target = viewFor(i);
    prev = story; prevAt = performance.now();
    story = i;
    pinLabel.textContent = STORIES[i].place;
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
