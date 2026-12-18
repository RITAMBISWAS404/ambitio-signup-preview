// The Atlas, final (prototype settings: Right panel, Atlas final): the computer signup's right half.
// The design team's Atlas map, built the way their file builds it: MapLibre with OpenFreeMap's
// tiles in the Atlas's "ambitio" colours (white land, a soft grey sea, grey borders, roads in a
// light grey that only show as the map comes closer, dashed state lines in the US and Australia,
// no place names). The world view is the map alone. Picking a destination flies there on the
// Atlas's path (a long arc that lifts out and settles in), with a red trail from India (or from
// the last place) that fades in behind its head; on landing the cities with an offer turn into red
// dots, India gets its ring, and the universities' logos come in on small tags.
// Ours on top of it: the numbers above change with the place (students and universities there),
// the top is tighter so the map has more room, and it walks through the destinations on its own
// (hovering holds it; a click picks one until the pointer leaves).
//
// States to try: ?atlas=nomap (or no internet) shows the panel when the map cannot draw.
import { ATLAS, DEST_MORE } from "./atlas-data.js?v=149";

const root = document.querySelector("[data-atlasf]");
const MAPLIBRE = "https://unpkg.com/maplibre-gl@6.21.0/dist/maplibre-gl.mjs";
const TILES = "https://tiles.openfreemap.org/planet";
const RED = "#B1060F";

// ---------- The map's look: the Atlas's "ambitio" palette, layer for layer ----------
const C = {
  land: "#FFFFFF", water: "#F1F1F1", cover: "#FFFFFF", park: "#FFFFFF", ice: "#FFFFFF",
  coast: "#9E9E9E", border: "#9E9E9E", borderOpacity: 0.7, borderWidth: 0.4, state: "#E6E6E6", river: "#F1F1F1",
  road: "#E4E4E4", roadMajor: "#D8D8D8", motorwayOpacity: 0.5, primaryOpacity: 0.3, roadScale: 0.7,
};
const poly = (pts) => ({ type: "Polygon", coordinates: [[...pts, pts[0]]] });
// Where state lines show: the lower 48 of the US, and Australia.
const US48 = poly([[-125.2,48.5],[-123.2,49.06],[-95.2,49.06],[-94.9,49.45],[-94.5,48.75],[-89.6,48.1],[-87,47.6],[-84.6,46.6],[-83.5,45.6],[-82.4,43.2],[-83,42.1],[-79,42.8],[-79,43.4],[-76.5,43.7],[-75,45.02],[-71.5,45.06],[-70.8,45.4],[-70.1,46.7],[-69.2,47.46],[-68.3,47.4],[-67.8,47.08],[-67.78,45.7],[-67.4,45.1],[-66.8,44.7],[-65,43],[-69,40],[-73,38],[-75,34],[-78,31],[-79,27],[-79,24],[-83,24],[-86,27.5],[-90,28],[-94,28],[-97,25.5],[-99.1,26.3],[-100.1,27.5],[-101.1,29.4],[-102.4,29.75],[-103.1,28.95],[-104.5,29.6],[-106.5,31.7],[-108.2,31.74],[-108.2,31.3],[-111.07,31.3],[-114.8,32.45],[-117.12,32.5],[-118.5,32],[-121,33.3],[-123,36],[-124.8,40],[-125.2,43]]);
const AUS = poly([[112.5,-44.8],[154.8,-44.8],[154.8,-10.4],[112.5,-10.4]]);
const byZoom = (a, b, s = 1) => ["interpolate", ["linear"], ["zoom"], 3.2, a * s, 9, b * s];
const STYLE = {
  version: 8,
  name: "Ambitio atlas (ambitio)",
  sources: { omt: { type: "vector", url: TILES, attribution: "© OpenMapTiles © OpenStreetMap contributors" } },
  layers: [
    { id: "background", type: "background", paint: { "background-color": C.land } },
    { id: "landcover", type: "fill", source: "omt", "source-layer": "landcover", filter: ["in", ["get", "class"], ["literal", ["wood", "grass"]]], paint: { "fill-color": C.cover, "fill-opacity": 1 } },
    { id: "ice", type: "fill", source: "omt", "source-layer": "landcover", filter: ["==", ["get", "class"], "ice"], paint: { "fill-color": C.ice } },
    { id: "park", type: "fill", source: "omt", "source-layer": "park", paint: { "fill-color": C.park, "fill-opacity": 1 } },
    { id: "water", type: "fill", source: "omt", "source-layer": "water", paint: { "fill-color": C.water } },
    { id: "coast", type: "line", source: "omt", "source-layer": "water", paint: { "line-color": C.coast, "line-width": ["interpolate", ["linear"], ["zoom"], 1, 0.5, 6, 0.8, 10, 1] } },
    { id: "river", type: "line", source: "omt", "source-layer": "waterway", minzoom: 4.5, filter: ["==", ["get", "class"], "river"], paint: { "line-color": C.river, "line-width": ["interpolate", ["linear"], ["zoom"], 4.5, 0.4, 9, 1.2] } },
    { id: "state-border", type: "line", source: "omt", "source-layer": "boundary", minzoom: 3.5, filter: ["all", ["==", ["get", "admin_level"], 4], ["!=", ["get", "maritime"], 1], ["any", ["within", US48], ["within", AUS]]], paint: { "line-color": C.state, "line-width": 0.6, "line-dasharray": [3, 2] } },
    { id: "country-border", type: "line", source: "omt", "source-layer": "boundary", filter: ["all", ["==", ["get", "admin_level"], 2], ["==", ["get", "maritime"], 0]], paint: { "line-color": C.border, "line-opacity": C.borderOpacity, "line-width": ["interpolate", ["linear"], ["zoom"], 3, C.borderWidth, 8, C.borderWidth * 1.6] } },
    { id: "road-primary", type: "line", source: "omt", "source-layer": "transportation", minzoom: 4, filter: ["==", ["get", "class"], "primary"], paint: { "line-color": C.road, "line-opacity": C.primaryOpacity, "line-width": byZoom(0.4, 0.7, C.roadScale) } },
    { id: "road-trunk", type: "line", source: "omt", "source-layer": "transportation", minzoom: 3, filter: ["in", ["get", "class"], ["literal", ["motorway", "trunk"]]], paint: { "line-color": C.roadMajor, "line-opacity": C.motorwayOpacity, "line-width": byZoom(0.5, 0.9, C.roadScale) } },
  ],
};

// ---------- Web Mercator in world units (0 to 1), and the Atlas's curves ----------
const mx = (lon) => (lon + 180) / 360;
const my = (lat) => (1 - Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / Math.PI) / 2;
const lonOf = (x) => x * 360 - 180;
const latOf = (y) => (Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) * 180) / Math.PI;
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smooth = (t) => t * t * (3 - 2 * t);
const cubicOut = (t) => 1 - Math.pow(1 - t, 3);
const expoOut = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
// The Atlas's flight ease: a smooth start, and it still has a little speed as it arrives, which
// the landing then soaks up.
const fl = (t) => 3 * t * t - 2 * t * t * t + 0.35 * (t * t * t - t * t);
// van Wijk and Nuij's smooth zoom and pan (rho 1.3, as the Atlas flies). A camera is [x, y, w]:
// its centre in world units and how much of the world shows across the map.
const flight = (p0, p1, rho = 1.3) => {
  const [x0, y0, w0] = p0, [x1, y1, w1] = p1, dx = x1 - x0, dy = y1 - y0, d2 = dx * dx + dy * dy, r2 = rho * rho;
  if (d2 < 1e-12) {
    const S = Math.log(w1 / w0) / rho;
    return { S, at: (s) => [x0 + s * dx, y0 + s * dy, w0 * Math.exp(rho * s * S)] };
  }
  const d = Math.sqrt(d2);
  const b0 = (w1 * w1 - w0 * w0 + r2 * r2 * d2) / (2 * w0 * r2 * d);
  const b1 = (w1 * w1 - w0 * w0 - r2 * r2 * d2) / (2 * w1 * r2 * d);
  const z0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0);
  const S = (Math.log(Math.sqrt(b1 * b1 + 1) - b1) - z0) / rho;
  return {
    S,
    at: (s) => {
      const t = s * S, u = (w0 / (r2 * d)) * (Math.cosh(z0) * Math.tanh(rho * t + z0) - Math.sinh(z0));
      return [x0 + u * dx, y0 + u * dy, (w0 * Math.cosh(z0)) / Math.cosh(rho * t + z0)];
    },
  };
};

if (root) {
  const D = ATLAS.dests;
  const byId = new Map(D.map((d) => [d.id, d]));
  const HOME = ATLAS.home.at;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const list = root.querySelector("[data-atlasf-list]");
  const box = root.querySelector(".atlasf__map");
  const mapEl = box.querySelector(".atlasf__gl");

  // ---------- The numbers: the world's, or the place's ----------
  const big = root.querySelector("[data-n=big]"), word = root.querySelector("[data-n=word]");
  const unisEl = root.querySelector("[data-n=unis]"), where = root.querySelector("[data-n=where]");
  const figures = (id) => {
    const d = id && byId.get(id);
    return d
      ? { big: d.students, word: "students", unis: d.unis, where: ` in ${DEST_MORE[id].place}` }
      : { big: ATLAS.countries, word: "countries", unis: ATLAS.universities, where: "" };
  };
  // Counting from the number shown to the next, on the same curve as the map; each keeps the width
  // of its widest figure, so nothing beside it shifts.
  const counts = new Map();
  const countTo = (el, to, delay) => {
    const from = Number(el.textContent) || 0;
    cancelAnimationFrame(counts.get(el));
    if (reduce.matches || from === to) { el.textContent = to; return; }
    const t0 = performance.now() + delay, ms = 900;
    const step = (now) => {
      const t = clamp01((now - t0) / ms);
      el.textContent = Math.round(from + (to - from) * expoOut(t));
      if (t < 1) counts.set(el, requestAnimationFrame(step));
    };
    counts.set(el, requestAnimationFrame(step));
  };
  // A word changes by fading out and rising back in; if the place changes again meanwhile, the
  // last one asked for is the one that shows.
  const want = new Map();
  const swapText = (el, text, delay) => {
    const busy = want.has(el);
    want.set(el, text);
    if (busy) return;
    if (el.textContent === text) { want.delete(el); return; }
    if (reduce.matches) { el.textContent = text; want.delete(el); return; }
    el.animate([{ opacity: 1, translate: "0 0" }, { opacity: 0, translate: "0 -4px" }], { duration: 140, delay, easing: "ease-in", fill: "forwards" })
      .finished.then(() => {
        el.textContent = want.get(el);
        want.delete(el);
        el.animate([{ opacity: 0, translate: "0 6px" }, { opacity: 1, translate: "0 0" }], { duration: 420, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "forwards" });
      });
  };
  const showFigures = (id, delay = 120) => {
    const f = figures(id);
    countTo(big, f.big, delay); countTo(unisEl, f.unis, delay + 60);
    swapText(word, f.word, delay); swapText(where, f.where, delay);
  };

  // ---------- The list ----------
  list.innerHTML = D.map((d, i) => `
    <li style="--i:${i + 3}">
      <button type="button" class="atlasf__row" data-dest="${d.id}" aria-pressed="false">
        <span class="atlasf__flags">${d.flags.map((f) => `<img src="assets/atlas/flags/${f}.svg" alt="" width="24" height="24">`).join("")}</span>
        <span class="atlasf__name">${d.name}</span>
        <b class="atlasf__count">${d.students}</b>
      </button>
    </li>`).join("");
  const rows = [...list.querySelectorAll(".atlasf__row")];

  // The first count, as the panel comes in.
  big.textContent = "0"; unisEl.textContent = "0";
  const firstCount = () => { countTo(big, ATLAS.countries, 260); countTo(unisEl, ATLAS.universities, 320); };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(firstCount); else firstCount();

  // ---------- Error: no map ----------
  const noMap = () => {
    if (root.classList.contains("is-nomap")) return;
    root.classList.add("is-nomap");
    box.insertAdjacentHTML("beforeend", `<p class="atlasf__nomap">The map could not load here. The numbers above are still right.</p>`);
  };

  // ---------- Moving between destinations (works with or without the map) ----------
  const HOLD = 5600, WORLD_HOLD = 3400;
  let cur = null, timer = 0, waiting = false;
  const paused = { hover: false, hidden: document.hidden, off: false, pick: false };
  const isPaused = () => paused.hover || paused.hidden || paused.off || paused.pick;
  const schedule = (ms) => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (isPaused()) { waiting = true; return; }
      const i = cur ? D.findIndex((d) => d.id === cur) : -1;
      go(i + 1 < D.length ? D[i + 1].id : null, "auto");
    }, ms);
  };
  const resume = () => { if (waiting && !isPaused()) { waiting = false; schedule(1400); } };
  let fly = null;        // set once the map is ready: (id, how) => void
  function go(id, how) {
    if (id === cur) return;
    cur = id;
    rows.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.dest === id)));
    clearTimeout(timer); waiting = false;
    // The numbers leave with the map: after its short pause when it leaves a place.
    const wait = fly ? fly(id, how) || 0 : 0;
    showFigures(id, wait + 120);
    if (!fly) schedule(id ? HOLD : WORLD_HOLD);
  }
  const landed = () => { if (!paused.pick) schedule(cur ? HOLD : WORLD_HOLD); };

  rows.forEach((b) => b.addEventListener("click", (e) => { paused.pick = true; go(b.dataset.dest, e.detail === 0 ? "key" : "pick"); }));
  root.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") paused.hover = true; });
  root.addEventListener("pointerleave", () => {
    paused.hover = false;
    if (paused.pick) { paused.pick = false; schedule(HOLD); }
    resume();
  });
  root.addEventListener("focusout", (e) => { if (!root.contains(e.relatedTarget) && paused.pick && !paused.hover) { paused.pick = false; schedule(HOLD); } });
  document.addEventListener("visibilitychange", () => { paused.hidden = document.hidden; resume(); });
  new ResizeObserver(() => { const r = box.getBoundingClientRect(); paused.off = !r.width || !r.height; resume(); }).observe(box);
  schedule(WORLD_HOLD + 600);

  // ---------- The map ----------
  const start = async () => {
    if (new URLSearchParams(location.search).get("atlas") === "nomap") return noMap();
    // The map is built only once its panel shows (a computer, with this panel picked): phones never
    // load it, and a map made at no size never draws.
    const hasSize = () => box.clientWidth > 40 && box.clientHeight > 80;
    if (!hasSize()) await new Promise((res) => { const ro = new ResizeObserver(() => { if (hasSize()) { ro.disconnect(); res(); } }); ro.observe(box); });
    let ml;
    try { ml = await import(MAPLIBRE); } catch { return noMap(); }
    let map;
    try {
      map = new ml.Map({
        container: mapEl, style: STYLE, center: [20, 25], zoom: 0.6, interactive: false,
        attributionControl: { compact: false }, fadeDuration: 0, renderWorldCopies: false, pixelRatio: Math.min(2, devicePixelRatio || 1),
      });
    } catch { return noMap(); }
    let ready = false;
    map.on("error", () => { if (!ready) noMap(); });
    if (new URLSearchParams(location.search).get("atlas") === "debug") window.atlasMap = map;   // for checking in the console

    // The layers the Atlas adds over the map: the cities of the place picked, as red dots.
    const none = { type: "FeatureCollection", features: [] };
    const W = () => mapEl.clientWidth || 1, H = () => mapEl.clientHeight || 1;
    // The clear part of the map: under the faded top edge.
    const EDGE = 40;
    // The world: every destination in view, inside the clear part with 8px to spare.
    const worldCam = () => {
      const x0 = mx(-128), x1 = mx(178), y0 = my(64), y1 = my(-46);
      const k = Math.max(1, Math.min((W() - 16) / (x1 - x0), (H() - EDGE - 16) / (y1 - y0)));
      return [(x0 + x1) / 2, (y0 + y1) / 2, W() / k];
    };
    // A place: centred on its most central city, close enough that all its cities sit inside the
    // map with room to spare (the Atlas keeps 96px on its full-screen map; this smaller map keeps a
    // tenth of its size, 40 to 96px, so a place comes as close as it does there), and never closer
    // than zoom 9.
    const pts = (id) => DEST_MORE[id].cities.map(([lon, lat]) => [mx(lon), my(lat)]);
    const middle = (id) => {
      const p = pts(id), cx = p.reduce((s, q) => s + q[0], 0) / p.length, cy = p.reduce((s, q) => s + q[1], 0) / p.length;
      return p.reduce((b, q) => (Math.hypot(q[0] - cx, q[1] - cy) < Math.hypot(b[0] - cx, b[1] - cy) ? q : b));
    };
    const placeCam = (id) => {
      const K = W(), M = Math.max(40, Math.min(96, Math.round(Math.min(K, H()) * 0.1)));
      const hx = Math.max(40, K / 2 - M), hy = Math.max(40, (H() - EDGE) / 2 - M), m = middle(id);
      let need = 1e-9;
      pts(id).forEach((q) => { need = Math.max(need, (Math.abs(q[0] - m[0]) * K) / hx, (Math.abs(q[1] - m[1]) * K) / hy); });
      const z = Math.min(9, Math.max(Math.log2(K / (512 * need)), 1.2));
      return [m[0], m[1], K / (512 * 2 ** z), z];
    };
    // Show a camera, with its point in the middle of the clear part (below the faded edge).
    const sized = () => mapEl.clientWidth > 40 && mapEl.clientHeight > EDGE + 40;
    const show = ([x, y, w]) => {
      if (!sized() || !(w > 0)) return;   // hidden (another panel, or a phone): nothing to frame
      const K = W(), z = Math.max(Math.log2(K / (512 * w)), Math.log2(H() / 512) + 0.004), k = 512 * 2 ** z;
      const cy = y - EDGE / 2 / k;
      map.jumpTo({ center: [lonOf(x), latOf(cy)], zoom: z, bearing: 0, pitch: 0 });
    };
    let cam = null;           // the camera now, [x, y, w]

    // The trail: a red line along a curve that bends north, from where the map was to where it is
    // going; its head glows while it flies, and once it lands the tail draws in after it.
    const trailCv = document.createElement("canvas");
    trailCv.className = "atlasf__trail";
    let trail = null;
    const drawTrail = (now) => {
      const g = trailCv.getContext("2d"), w = W(), h = H(), dpr = Math.min(2, devicePixelRatio || 1);
      if (trailCv.width !== Math.round(w * dpr) || trailCv.height !== Math.round(h * dpr)) {
        trailCv.width = Math.round(w * dpr); trailCv.height = Math.round(h * dpr);
        trailCv.style.width = `${w}px`; trailCv.style.height = `${h}px`;
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      if (!trail || now < trail.t0) return !!trail;
      const p = clamp01((now - trail.t0) / trail.dur);
      const head = trail.landedAt != null ? 1 : fl(p);
      const tail = trail.landedAt != null ? 0.55 + 0.45 * cubicOut(Math.min(1, (now - trail.landedAt) / 380)) : Math.max(0, head - 0.45);
      if (tail >= 1) { trail = null; return false; }
      const { a, b, c } = trail, P = [];
      for (let i = 0; i <= 36; i++) {
        const s = tail + ((head - tail) * i) / 36, u = 1 - s;
        const x = u * u * a[0] + 2 * u * s * c[0] + s * s * b[0], y = u * u * a[1] + 2 * u * s * c[1] + s * s * b[1];
        P.push(map.project([lonOf(x), latOf(y)]));
      }
      g.lineCap = "round"; g.lineWidth = 1.6;
      for (let i = 1; i <= 36; i++) {
        g.strokeStyle = `rgba(177, 6, 15, ${(0.8 * (i / 36) ** 1.5).toFixed(3)})`;
        g.beginPath(); g.moveTo(P[i - 1].x, P[i - 1].y); g.lineTo(P[i].x, P[i].y); g.stroke();
      }
      if (trail.landedAt == null) {
        const e = P[36], glow = g.createRadialGradient(e.x, e.y, 0, e.x, e.y, 14);
        glow.addColorStop(0, "rgba(206, 52, 46, 0.4)"); glow.addColorStop(1, "rgba(206, 52, 46, 0)");
        g.fillStyle = glow; g.beginPath(); g.arc(e.x, e.y, 14, 0, 6.2832); g.fill();
        g.fillStyle = RED; g.beginPath(); g.arc(e.x, e.y, 3.8, 0, 6.2832); g.fill();
      }
      return true;
    };

    // India: a red ring with its name, shown with a place (not on the world view), and only while
    // the map is wide enough to see it.
    const homeEl = document.createElement("div");
    homeEl.innerHTML = `<div class="atlasf__home" data-vis="0"><i></i><span>${ATLAS.home.name}</span></div>`;
    const homeIn = homeEl.firstChild;
    const homeShow = () => {
      const on = !!cur && map.getZoom() < 5.2;
      if (homeIn.dataset.vis !== (on ? "1" : "0")) homeIn.dataset.vis = on ? "1" : "0";
      const x = map.project(HOME).x, tag = homeIn.querySelector("span");
      homeIn.dataset.flip = x + 12 + tag.offsetWidth > W() - 12 ? "1" : "0";
    };

    // ---------- Logo tags (the Atlas's sizes and spots) ----------
    const tagHost = document.createElement("div");
    tagHost.className = "atlas__tags atlasf__tags";
    tagHost.dataset.on = "0";
    const logos = new Map();
    const loadLogo = (slug) => {
      if (!logos.has(slug)) logos.set(slug, new Promise((res) => {
        const im = new Image();
        im.onload = () => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => res(im));
        im.onerror = () => res(null);
        setTimeout(() => res(im.complete && im.naturalWidth > 0 ? im : null), 4000);
        im.src = `assets/atlas/logos/${slug}.png`;
      }));
      return logos.get(slug);
    };
    const even = (v) => Math.round(v / 2) * 2;
    const sizeOf = (narrow, ar, maxW) => {
      const U = narrow ? 0.85 : 1;
      let lh = (ar >= 2.2 ? 24 : ar >= 1.4 ? 30 : 34) * U, lw = lh * ar;
      if (lw > 132 * U) { lw = 132 * U; lh = lw / ar; }
      if (maxW && lw > maxW) { lw = maxW; lh = lw / ar; }
      lw = Math.max(lw, 24 * U);
      return { lw: Math.round(lw), lh: Math.round(lh), w: even(lw + 24), h: even(lh + 16) };
    };
    const spots = (x, y, w, h, g) => {
      const q = Math.max(10, w / 2 - 16);
      return [["b", x - w / 2, y - g - h], ["t", x - w / 2, y + g], ["l", x + g, y - h / 2], ["r", x - g - w, y - h / 2],
        ["b", x - w / 2 - q, y - g - h], ["b", x - w / 2 + q, y - g - h], ["t", x - w / 2 - q, y + g], ["t", x - w / 2 + q, y + g]]
        .map(([d, l, t]) => ({ d, l, t, r: l + w, b: t + h, cx: x - l }));
    };
    let tagToken = 0, placed = [];
    const hideTags = () => { tagToken++; tagHost.dataset.on = "0"; };
    const moveTags = () => placed.forEach((p) => {
      const q = map.project(p.c.t.at);
      p.el.style.transform = `translate(${(q.x + p.dx).toFixed(1)}px, ${(q.y + p.dy).toFixed(1)}px)`;
    });
    const placeTags = async (animate) => {
      const token = ++tagToken, d = byId.get(cur);
      if (!d) return;
      const items = await Promise.all(d.tags.map(async (t) => ({ t, im: await loadLogo(t.logo) })));
      if (token !== tagToken || cur !== d.id) return;
      const w = W(), h = H(), clear = { l: 12, t: EDGE, r: w - 20, b: h - 14 };
      const narrow = w < 520, max = w < 420 ? 4 : w < 560 ? 6 : 9;
      const dots = DEST_MORE[d.id].cities.map((ll) => map.project(ll));
      const cands = items.filter((it) => it.im).map((it) => { const q = map.project(it.t.at); return { ...it, x: q.x, y: q.y }; })
        .filter((c) => c.x >= clear.l + 4 && c.x <= clear.r - 4 && c.y >= clear.t + 4 && c.y <= clear.b - 4);
      const out = [];
      for (const c of cands) {
        if (out.length >= max) break;
        const g = sizeOf(narrow, c.t.ar, c.im.naturalWidth / 2);
        for (const strict of [true, false]) {
          const s = spots(c.x, c.y, g.w, g.h, 7).find((s) => s.l >= 16 && s.r <= clear.r && s.t >= clear.t && s.b <= Math.min(clear.b, h - 16)
            && !out.some((p) => s.l < p.r + 6 && s.r > p.l - 6 && s.t < p.b + 6 && s.b > p.t - 6)
            && !(strict && dots.some((o) => Math.hypot(o.x - c.x, o.y - c.y) > 1 && o.x > s.l - 5 && o.x < s.r + 5 && o.y > s.t - 5 && o.y < s.b + 5)));
          if (s) { out.push({ ...s, g, c }); break; }
        }
      }
      tagHost.textContent = "";
      placed = out.map((p, i) => {
        const el = document.createElement("div");
        el.className = "atlas__tag";
        el.dataset.dir = p.d;
        el.style.cssText = `width:${p.g.w}px;height:${p.g.h}px;--cx:${p.cx.toFixed(1)}px;--d:${animate ? i * 40 : 0}ms`;
        const im = document.createElement("img");
        im.src = p.c.im.src; im.alt = ""; im.width = p.g.lw; im.height = p.g.lh;
        el.append(im);
        tagHost.append(el);
        return { ...p, el, dx: p.l - p.c.x, dy: p.t - p.c.y };
      });
      moveTags();
      tagHost.dataset.on = "1";
    };

    // ---------- What a place shows once the map is there ----------
    const showPlace = (id) => {
      map.getSource("cities").setData(id ? { type: "FeatureCollection", features: DEST_MORE[id].cities.map((ll) => ({ type: "Feature", properties: {}, geometry: { type: "Point", coordinates: ll } })) } : none);
      map.setLayoutProperty("cities-dot", "visibility", id ? "visible" : "none");
      homeShow();
    };

    // ---------- The flight ----------
    let raf = 0, run = 0, landedOnce = false, flying = false, prevId = null;
    const frame = (fn) => { cancelAnimationFrame(raf); raf = requestAnimationFrame(fn); };
    fly = (id, how) => {
      const token = ++run;
      hideTags();
      if (!ready) { landed(); return 0; }     // the map takes the place as it loads
      const to = id ? placeCam(id) : worldCam();
      const toCam = to.slice(0, 3);
      // Reduced motion, a key, or a map not yet ready: no flight; the map is simply there.
      if (!cam || reduce.matches || how === "key") {
        cancelAnimationFrame(raf); flying = false; trail = null; drawTrail(0);
        cam = toCam; show(cam); showPlace(id);
        if (reduce.matches && how !== "key") mapEl.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 280, easing: "ease-out" });
        landedOnce = !!id; prevId = id;
        if (id) setTimeout(() => token === run && placeTags(false), 120);
        landed();
        return 0;
      }
      const from = cam, now = performance.now();
      // The flight ends a little wider than the place (by more for a closer place), then settles in.
      const lift = id ? Math.max(0.3, Math.min(0.85, to[3] - 1.7)) : 0;
      const end = [toCam[0], toCam[1], toCam[2] * Math.exp(lift)];
      const f = flight(from, end);
      const short = Math.abs(f.S) < 1.1;
      // A short hop lifts out a little more, so it still reads as a flight.
      const peak = Math.max(...[0, 0.25, 0.5, 0.75].map((s) => f.at(s)[2]));
      const bump = short ? Math.max(0, 0.55 - Math.log(Math.max(1, peak / Math.max(from[2], toCam[2])))) : 0;
      const at = (s) => { const v = f.at(s); return bump ? [v[0], v[1], v[2] * Math.exp(bump * Math.sin(Math.PI * s) ** 2)] : v; };
      const dur = Math.min(2200, Math.max(short ? 1250 : 950, Math.abs(f.S) * 800));
      // Leaving a place: its tags go first.
      const t0 = now + (landedOnce && prevId ? 560 : 0);
      // The trail: from India (or the last place's middle) to this place's middle (or home).
      const a = prevId ? middle(prevId) : [mx(HOME[0]), my(HOME[1])];
      const b = id ? middle(id) : [mx(HOME[0]), my(HOME[1])];
      const dist = Math.max(0.02, Math.hypot(b[0] - a[0], b[1] - a[1]));
      let nx = -(b[1] - a[1]), ny = b[0] - a[0];
      if (ny > 0) { nx = -nx; ny = -ny; }
      const nl = Math.hypot(nx, ny) || 1;
      trail = { a, b, c: [(a[0] + b[0]) / 2 + (nx / nl) * dist * 0.28, (a[1] + b[1]) / 2 + (ny / nl) * dist * 0.28], t0, dur, landedAt: null };
      landedOnce = false; flying = true;
      if (!id) showPlace(null);
      let landAt = 0, vel = 0;
      const tick = (t) => {
        if (token !== run) return;
        let v;
        if (t < t0) v = at(0);
        else if (t < t0 + dur) v = at(fl((t - t0) / dur));
        else {
          if (!landAt) {
            landAt = t;
            // The speed of the zoom as it arrives, in log width per ms, carried into the landing.
            const e = 0.002;
            vel = (Math.log(at(1)[2]) - Math.log(at(fl(1 - e))[2])) / (e * dur);
            trail.landedAt = t;
            landedOnce = !!id;
            showPlace(id);
            if (id) setTimeout(() => token === run && placeTags(true), 300);
            prevId = id;
          }
          // A critically damped settle (about 90 ms), from the wider end to the place.
          const dt = t - landAt, x0 = Math.log(end[2]) - Math.log(toCam[2]), k = Math.exp(-dt / 90);
          v = [toCam[0], toCam[1], toCam[2] * Math.exp((x0 + (vel + x0 / 90) * dt) * k)];
          if (!id) v = toCam;
        }
        cam = v; show(v);
        const more = drawTrail(t);
        if (!landAt || t - landAt < 450 || more) raf = requestAnimationFrame(tick);
        else { cam = toCam; show(cam); flying = false; landed(); }
      };
      frame(tick);
      return t0 - now;
    };

    map.on("load", () => {
      map.addSource("cities", { type: "geojson", data: none });
      map.addLayer({ id: "cities-dot", type: "circle", source: "cities", layout: { visibility: "none" }, paint: { "circle-radius": 2.5, "circle-color": RED } });
      const host = map.getCanvasContainer();
      host.parentNode.append(trailCv, tagHost);
      new ml.Marker({ element: homeEl, anchor: "center" }).setLngLat(HOME).addTo(map);
      ready = true;
      cam = cur ? placeCam(cur).slice(0, 3) : worldCam();
      prevId = cur;
      show(cam); showPlace(cur);
      if (cur) placeTags(false);
      map.once("idle", () => root.classList.add("is-mapped"));
    });
    map.on("move", () => { moveTags(); homeShow(); });
    // A new size: the map takes its view again (a flight in progress keeps going).
    new ResizeObserver(() => {
      if (!sized()) return;
      map.resize();
      if (!ready) return;
      if (!flying) {
        cam = cur ? placeCam(cur).slice(0, 3) : worldCam();
        show(cam);
        if (cur) placeTags(false);
      }
    }).observe(mapEl);
  };
  start();
}
