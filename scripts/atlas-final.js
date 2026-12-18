// The Atlas, final (prototype settings: Right panel, Atlas final): the computer signup's right half.
// The design team's Atlas map, built the way their file builds it: MapLibre with OpenFreeMap's
// tiles in the Atlas's "ambitio" colours (white land, a soft grey sea, grey borders, roads in a
// light grey that only show as the map comes closer, dashed state lines in the US and Australia,
// no place names). The world view is the map alone. Picking a destination flies there on the
// Atlas's path (a long arc that lifts out and settles in), with a red trail from India (or from
// the last place) that fades in behind its head; on landing the cities with an offer turn into red
// dots, India gets its ring, and the universities' logos come in on small tags. The map repeats
// sideways and never zooms out past the poles, so it never shows an empty edge.
// With it, the words: our first Atlas's numbers and list, or one of the ways after it (prototype
// settings: Atlas top, scripts/atlas-tops.js). Each version can ask the map for a little more or less
// (top.map): a dot for every city with an offer out at the world (worldDots), dotted routes from India
// to each country (routes), the place's dots rippling out from where the trail lands (ripple), the
// countries named at a place (labels), or no logo tags (tags: false) when the words show the
// universities themselves. The map walks through the steps on its own (hovering holds it; a click picks one until
// the pointer leaves), and tells the top how each flight goes, so the numbers move with the map.
//
// States to try: ?atlas=nomap (or no internet) shows the panel when the map cannot draw.
import { ATLAS, DEST_MORE, CITIES, ROUTES } from "./atlas-data.js?v=177";
import { TOPS, DEFAULT_TOP } from "./atlas-tops.js?v=177";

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
// The date line: the tiles split the sea there, so a coastline runs down it by New Zealand. A line
// in the sea's own grey covers it, from the Southern Ocean up to the Aleutians.
const DATELINE = { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: [[180, -60], [180, 50]] } };
// Everything south of 60°S (Antarctica, where no one studies), painted in the sea's grey, so the world
// view ends in sea instead of a white block.
const SOUTH = { type: "Feature", properties: {}, geometry: poly([[-180, -60], [180, -60], [180, -85.06], [-180, -85.06]]) };
// The countries each destination holds, named on the map at a place (labels): a spot inside each
// country, clear of its cities, and its students (the Atlas's routes from India, ROUTES[k]).
const NAMES = {
  USA: [["United States", -98.6, 39.2, 0]],
  UK: [["United Kingdom", -4.4, 57.3, 1]],
  Germany: [["Germany", 10.4, 51.6, 2]],
  "Rest of Europe": [["Netherlands", 5.8, 53, 3], ["France", 2.4, 46.4, 5], ["Ireland", -8.6, 53.7, 6], ["Italy", 12.3, 43, 7], ["Spain", -4.2, 41.4, 11],
    ["Switzerland", 8.1, 46.7, 12], ["Czechia", 16, 49.4, 13], ["Poland", 18.6, 52.3, 16], ["Austria", 14.2, 47.4, 17]],
  "Asia and Oceania": [["Australia", 134, -25, 4], ["Singapore", 103.82, 4.5, 8], ["New Zealand", 171.5, -43, 10], ["UAE", 54.4, 27.5, 14], ["Hong Kong", 114.17, 25.5, 15]],
  Americas: [["Canada", -79.5, 45.6, 9]],
};
const byZoom = (a, b, s = 1) => ["interpolate", ["linear"], ["zoom"], 3.2, a * s, 9, b * s];
const STYLE = {
  version: 8,
  name: "Ambitio atlas (ambitio)",
  sources: { omt: { type: "vector", url: TILES, attribution: "© OpenMapTiles © OpenStreetMap contributors" }, south: { type: "geojson", data: SOUTH }, dateline: { type: "geojson", data: DATELINE } },
  layers: [
    { id: "background", type: "background", paint: { "background-color": C.land } },
    { id: "landcover", type: "fill", source: "omt", "source-layer": "landcover", filter: ["in", ["get", "class"], ["literal", ["wood", "grass"]]], paint: { "fill-color": C.cover, "fill-opacity": 1 } },
    { id: "ice", type: "fill", source: "omt", "source-layer": "landcover", filter: ["==", ["get", "class"], "ice"], paint: { "fill-color": C.ice } },
    { id: "park", type: "fill", source: "omt", "source-layer": "park", paint: { "fill-color": C.park, "fill-opacity": 1 } },
    { id: "water", type: "fill", source: "omt", "source-layer": "water", paint: { "fill-color": C.water } },
    { id: "coast", type: "line", source: "omt", "source-layer": "water", paint: { "line-color": C.coast, "line-width": ["interpolate", ["linear"], ["zoom"], 1, 0.5, 6, 0.8, 10, 1] } },
    { id: "south", type: "fill", source: "south", paint: { "fill-color": C.water } },
    { id: "dateline", type: "line", source: "dateline", paint: { "line-color": C.water, "line-width": 3 } },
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
  const topEl = root.querySelector(".atlasf__top");
  const box = root.querySelector(".atlasf__map");
  const mapEl = box.querySelector(".atlasf__gl");

  // ---------- Error: no map ----------
  const noMap = () => {
    if (root.classList.contains("is-nomap")) return;
    root.classList.add("is-nomap");
    box.insertAdjacentHTML("beforeend", `<p class="atlasf__nomap">The map could not load here. The numbers are still right.</p>`);
  };

  // ---------- The top, and the walk through its steps (works with or without the map) ----------
  // The top (prototype settings: Atlas top, scripts/atlas-tops.js) gives the steps: the world, a
  // destination, or a student and where they got in. Each step holds, then the next one comes; the
  // hold pauses while the pointer is over the panel or after a click (until the pointer leaves),
  // and picks up where it was, so a top's progress bar can stop and go on with it.
  const HOLD = 5600, WORLD_HOLD = 2600;
  let cur = null, si = -1, top = null, steps = [];
  const paused = { hover: false, hidden: document.hidden, off: false, pick: false };
  const isPaused = () => paused.hover || paused.hidden || paused.off || paused.pick;
  let timer = 0, left = 0, since = 0, armed = false;
  const holdOf = (i) => (i >= 0 && steps[i].hold) || (i >= 0 && steps[i].dest ? HOLD : WORLD_HOLD);
  const next = () => { timer = 0; armed = false; go((si + 1) % steps.length, "auto"); };
  const run = () => {
    if (!armed || timer || isPaused()) return;
    since = performance.now();
    timer = setTimeout(next, left);
  };
  const hold = () => {
    if (!timer) return;
    clearTimeout(timer); timer = 0;
    left = Math.max(250, left - (performance.now() - since));
  };
  const sync = () => { if (isPaused()) hold(); else run(); top?.pause?.(isPaused()); };
  const schedule = (ms) => { clearTimeout(timer); timer = 0; armed = true; left = ms; top?.hold?.(ms); sync(); };
  let fly = null;        // set once the map is ready: (id, how) => void
  let refit = () => {};  // set once the map is ready: frames the map again
  function go(i, how) {
    if (i === si) return;
    si = i;
    clearTimeout(timer); timer = 0; armed = false;
    const id = i >= 0 ? steps[i].dest : null;
    const flies = id !== cur && !!fly;
    cur = id;
    // The map says when its flight leaves and how long it takes ({ wait, dur }), so the top's words
    // can leave, roll over and land with it.
    const t = flies ? fly(id, how) : { wait: 0, dur: 0 };
    top.show(i, how, t);
    if (!flies) landed();
  }
  function landed() {
    top.landed?.(si);
    if (paused.pick) top.hold?.(-1); else schedule(holdOf(si));
  }
  // A click on a step in the top: go there and stay until the pointer leaves the panel.
  const pick = (i, e) => {
    paused.pick = true; sync();
    if (i === si) { top.hold?.(-1); return; }
    go(i, e && e.detail === 0 ? "key" : "pick");
  };
  const unpick = () => { paused.pick = false; schedule(holdOf(si)); };

  root.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { paused.hover = true; sync(); } });
  root.addEventListener("pointerleave", () => {
    paused.hover = false;
    if (paused.pick) unpick(); else sync();
  });
  root.addEventListener("focusout", (e) => { if (!root.contains(e.relatedTarget) && paused.pick && !paused.hover) unpick(); });
  document.addEventListener("visibilitychange", () => { paused.hidden = document.hidden; sync(); });
  new ResizeObserver(() => { const r = box.getBoundingClientRect(); paused.off = !r.width || !r.height; sync(); }).observe(box);

  // Which top: the settings' pick, and again whenever it changes. The map stays where it is and
  // goes on from the new top's first step.
  // The top's words sit on the map; it says which part of the map they leave clear (clear()).
  const ctx = { root, el: topEl, box, D, byId, ATLAS, MORE: DEST_MORE, reduce, pick, refit: () => refit() };
  const mount = (kind) => {
    top?.destroy?.();
    const k = TOPS[kind] ? kind : DEFAULT_TOP;
    topEl.className = `atlasf__top atop atop--${k}`;
    topEl.textContent = "";
    root.dataset.top = k;
    top = TOPS[k](ctx);
    steps = top.steps;
    root.dataset.layout = top.layout || "top";
    requestAnimationFrame(() => refit());
  };
  const feat = () => top?.map || {};
  let fresh = () => {};   // set once the map is ready: shows what the new top asks the map for
  mount(document.body.dataset.atop);
  si = top.start ?? 0;
  cur = si >= 0 ? steps[si].dest : null;
  top.show(si, "intro", { wait: 0, dur: 0 });   // the first look: the count rolls up from nothing
  schedule(holdOf(si) + 300);
  addEventListener("proto:atop", (e) => {
    clearTimeout(timer); timer = 0; armed = false; paused.pick = false;
    mount(e.detail);
    si = -2;
    go(top.start ?? 0, "auto");
    fresh();
  });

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
        attributionControl: false, fadeDuration: 0, renderWorldCopies: true, pixelRatio: Math.min(2, devicePixelRatio || 1),
      });
    } catch { return noMap(); }
    let ready = false;
    map.on("error", () => { if (!ready) noMap(); });
    if (new URLSearchParams(location.search).get("atlas") === "debug") window.atlasMap = map;   // for checking in the console

    // The layers the Atlas adds over the map: the cities of the place picked, as red dots.
    const none = { type: "FeatureCollection", features: [] };
    const W = () => mapEl.clientWidth || 1, H = () => mapEl.clientHeight || 1;
    // The clear part of the map: what the top leaves uncovered (its words on the map, or a card
    // floating on it), measured as a flight starts and whenever the map is framed again.
    let edges = { t: 40, b: 40, l: 40, r: 40, k: null };
    const measure = () => { edges = { t: 40, b: 40, l: 40, r: 40, k: null, ...(top?.clear?.() || {}) }; };
    const ET = () => edges.t, EB = () => edges.b, EL = () => edges.l, ER = () => edges.r;
    // The world: every destination in view, inside the clear part with 8px to spare.
    // When the panel is too narrow for all of them (the map never zooms out past the poles), the
    // world starts at the American west coast and runs as far east as it fits.
    const worldCam = () => {
      const x0 = mx(-128), x1 = mx(178), y0 = my(64), y1 = my(-46);
      const k = Math.max(1, Math.min((W() - EL() - ER() - 16) / (x1 - x0), (H() - ET() - EB() - 16) / (y1 - y0)));
      const kk = Math.max(k, H() * 1.003);
      const cx = kk > k ? x0 + (W() / 2 - EL() - 8) / kk : (x0 + x1) / 2;
      return [cx, (y0 + y1) / 2, W() / k];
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
      const hx = Math.max(40, (K - EL() - ER()) / 2 - M), hy = Math.max(40, (H() - ET() - EB()) / 2 - M), m = middle(id);
      let need = 1e-9;
      pts(id).forEach((q) => { need = Math.max(need, (Math.abs(q[0] - m[0]) * K) / hx, (Math.abs(q[1] - m[1]) * K) / hy); });
      const z = Math.min(9, Math.max(Math.log2(K / (512 * need)), 1.2));
      return [m[0], m[1], K / (512 * 2 ** z), z];
    };
    // Show a camera, with its point in the middle of the clear part (away from the words' fade).
    const sized = () => mapEl.clientWidth > EL() + ER() + 40 && mapEl.clientHeight > ET() + EB() + 40;
    const show = ([x, y, w]) => {
      if (!sized() || !(w > 0)) return;   // hidden (another panel, or a phone): nothing to frame
      // Never so far out that the world is shorter than the map (nothing past the poles); sideways
      // the world repeats, so a narrow panel shows the middle of it with no empty edge.
      const K = W(), z = Math.max(Math.log2(K / (512 * w)), Math.log2(H() / 512) + 0.004), k = 512 * 2 ** z;
      const cx = x - (EL() - ER()) / 2 / k, h2 = H() / 2 / k;
      // Kept inside the world from top to bottom, so the map never has to zoom in to hide a pole.
      const cy = Math.min(1 - h2, Math.max(h2, y - (ET() - EB()) / 2 / k));
      map.jumpTo({ center: [lonOf(cx), latOf(cy)], zoom: z, bearing: 0, pitch: 0 });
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
      const on = (!!cur || !!feat().homeWorld) && map.getZoom() < 5.2;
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
    let tagToken = 0, placed = [], named = [];
    const hideTags = () => { tagToken++; tagHost.dataset.on = "0"; nameHost.dataset.on = "0"; };
    const moveTags = () => {
      placed.forEach((p) => {
        const q = map.project(p.c.t.at);
        p.el.style.transform = `translate(${(q.x + p.dx).toFixed(1)}px, ${(q.y + p.dy).toFixed(1)}px)`;
      });
      named.forEach((p) => {
        const q = map.project(p.at);
        p.el.style.transform = `translate(${(q.x + p.dx).toFixed(1)}px, ${(q.y + p.dy).toFixed(1)}px)`;
      });
    };

    // ---------- The countries' names (labels): each country of the place, with its students ----------
    // On a small soft tag in the Atlas's own label style, at a spot inside the country; if its cities
    // or another name are in the way, it moves just off that spot. The logo tags keep clear of them.
    const nameHost = document.createElement("div");
    nameHost.className = "atlasf__names";
    nameHost.dataset.on = "0";
    const placeNames = (d, clear, dots, animate) => {
      nameHost.textContent = "";
      named = [];
      if (!feat().labels || !NAMES[d.id]) return [];
      const out = [];
      NAMES[d.id].forEach(([name, lon, lat, k], i) => {
        const el = document.createElement("span");
        el.className = "atlasf__name";
        el.innerHTML = `${name}<b>${ROUTES[k][2]}</b>`;
        el.style.setProperty("--d", `${animate ? 80 + i * 50 : 0}ms`);
        nameHost.append(el);
        const w = el.offsetWidth, h = el.offsetHeight, q = map.project([lon, lat]);
        const at = [[0, 0], [0, -16], [0, 16], [-(w / 2 + 10), 0], [w / 2 + 10, 0], [0, -30], [0, 30], [-(w / 2 + 10), -16], [-(w / 2 + 10), 16], [w / 2 + 10, -16], [w / 2 + 10, 16]].map(([x, y]) => ({ l: q.x + x - w / 2, t: q.y + y - h / 2 }))
          .map((s) => ({ ...s, r: s.l + w, b: s.t + h }));
        const ok = (s) => s.l >= clear.l && s.r <= clear.r && s.t >= clear.t && s.b <= clear.b
          && !out.some((p) => s.l < p.r + 6 && s.r > p.l - 6 && s.t < p.b + 4 && s.b > p.t - 4)
          && !dots.some((o) => o.x > s.l - 4 && o.x < s.r + 4 && o.y > s.t - 4 && o.y < s.b + 4);
        const s = at.find(ok);
        if (!s) { el.remove(); return; }
        out.push(s);
        named.push({ el, at: [lon, lat], dx: s.l - q.x, dy: s.t - q.y });
      });
      moveTags();
      nameHost.dataset.on = "1";
      return out;
    };
    const placeTags = async (animate) => {
      const token = ++tagToken, d = byId.get(cur);
      if (!d) return;
      // A top that shows the universities itself (tags: false) keeps the map to its red dots.
      if (feat().tags === false) { tagHost.textContent = ""; nameHost.textContent = ""; placed = []; named = []; return; }
      const items = await Promise.all(d.tags.map(async (t) => ({ t, im: await loadLogo(t.logo) })));
      if (token !== tagToken || cur !== d.id) return;
      const w = W(), h = H(), clear = { l: Math.max(16, EL()), t: ET(), r: w - Math.max(20, ER()), b: h - Math.max(16, EB()) };
      const keep = edges.k;   // words in a corner: no tag under them
      const narrow = w < 520, max = feat().labels ? (w < 520 ? 3 : 5) : w < 420 ? 4 : w < 560 ? 6 : 9;
      const dots = DEST_MORE[d.id].cities.map((ll) => map.project(ll));
      const names = placeNames(d, clear, dots, animate);
      const cands = items.filter((it) => it.im).map((it) => { const q = map.project(it.t.at); return { ...it, x: q.x, y: q.y }; })
        .filter((c) => c.x >= clear.l + 4 && c.x <= clear.r - 4 && c.y >= clear.t + 4 && c.y <= clear.b - 4 && !(keep && c.x < keep[0] && c.y < keep[1]));
      const out = [];
      for (const c of cands) {
        if (out.length >= max) break;
        const g = sizeOf(narrow, c.t.ar, c.im.naturalWidth / 2);
        for (const strict of [true, false]) {
          const s = spots(c.x, c.y, g.w, g.h, 7).find((s) => s.l >= clear.l && s.r <= clear.r && s.t >= clear.t && s.b <= clear.b && !(keep && s.l < keep[0] && s.t < keep[1])
            && ![...out, ...names].some((p) => s.l < p.r + 6 && s.r > p.l - 6 && s.t < p.b + 6 && s.b > p.t - 6)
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

    // ---------- The world: every city with an offer, rippling out from India (worldDots) ----------
    // A small red dot for each city, shown only while the map is out at the world, fading as it comes
    // closer. Each time the world shows, they come in as a ripple from India outwards, nearest first.
    const HX = mx(HOME[0]), HY = my(HOME[1]);
    const far = Math.max(...CITIES.map(([lon, lat]) => Math.hypot(mx(lon) - HX, my(lat) - HY)));
    const offers = { type: "FeatureCollection", features: CITIES.map(([lon, lat]) => ({ type: "Feature", properties: { d: Math.hypot(mx(lon) - HX, my(lat) - HY) / far }, geometry: { type: "Point", coordinates: [lon, lat] } })) };
    const OUT = [1.4, 2.4];   // between these zooms the world's dots fade away
    const waveAt = (r) => {
      if (!feat().worldDots) { map.setPaintProperty("offers-dot", "circle-opacity", 0); return; }
      const k = ["-", r, ["get", "d"]];
      map.setPaintProperty("offers-dot", "circle-opacity", ["interpolate", ["linear"], ["zoom"], OUT[0], ["interpolate", ["linear"], k, -0.001, 0, 0.03, 1], OUT[1], 0]);
      map.setPaintProperty("offers-dot", "circle-radius", ["interpolate", ["linear"], k, -0.001, 0, 0.03, 4, 0.16, 2.2]);
    };
    let waveRaf = 0;
    const wave = (still) => {
      cancelAnimationFrame(waveRaf);
      if (still || reduce.matches || !feat().worldDots) { waveAt(2); return; }
      const t0 = performance.now(), T = 1400;
      const step = (t) => {
        const p = clamp01((t - t0) / T);
        waveAt(p < 1 ? 1.2 * cubicOut(p) : 2);
        if (p < 1) waveRaf = requestAnimationFrame(step);
      };
      waveAt(0);
      waveRaf = requestAnimationFrame(step);
    };

    // ---------- The world: a line from India to each country (routes) ----------
    // A dotted route to each country our students got into, bending north like the trail: faint
    // where it leaves India, so the lines never pile up into a blot there, and fuller towards the
    // country. They draw in one after another, nearest first, a small dot at each head; where one
    // lands, its dot (bigger where more students went) comes up with one soft ring. Flying to a
    // place, they fade away.
    const routeCv = document.createElement("canvas");
    routeCv.className = "atlasf__routes";
    routeCv.dataset.on = "0";
    const RT = ROUTES.map(([lon, lat, n]) => {
      const a = [HX, HY], b = [mx(lon), my(lat)], dist = Math.hypot(b[0] - a[0], b[1] - a[1]);
      let nx = -(b[1] - a[1]), ny = b[0] - a[0];
      if (ny > 0) { nx = -nx; ny = -ny; }
      const nl = Math.hypot(nx, ny) || 1, k = Math.sqrt(n / 59);
      return { a, b, dist, dot: 2 + 1.6 * k, c: [(a[0] + b[0]) / 2 + (nx / nl) * dist * 0.22, (a[1] + b[1]) / 2 + (ny / nl) * dist * 0.22] };
    }).sort((p, q) => p.dist - q.dist);
    // When: the first leaves a moment after the map shows, then one every 90ms; each takes 1s.
    const R_LEAD = 360, R_GAP = 90, R_DRAW = 1000, R_LAND = 640;
    let routeT0 = -1, routeRaf = 0;
    const drawRoutes = (now = performance.now()) => {
      const g = routeCv.getContext("2d"), w = W(), h = H(), dpr = Math.min(2, devicePixelRatio || 1);
      if (routeCv.width !== Math.round(w * dpr) || routeCv.height !== Math.round(h * dpr)) {
        routeCv.width = Math.round(w * dpr); routeCv.height = Math.round(h * dpr);
        routeCv.style.width = `${w}px`; routeCv.style.height = `${h}px`;
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      if (!feat().routes || routeT0 < 0) return false;
      const el = now - routeT0;
      let more = false;
      g.lineCap = "round";
      RT.forEach((r, i) => {
        const t = reduce.matches ? 1e9 : el - R_LEAD - i * R_GAP;
        if (t < R_DRAW + R_LAND) more = true;
        if (t <= 0) return;
        const q = fl(clamp01(t / R_DRAW));
        const P = [];
        for (let k = 0; k <= 32; k++) {
          const s = (q * k) / 32, u = 1 - s;
          P.push(map.project([lonOf(u * u * r.a[0] + 2 * u * s * r.c[0] + s * s * r.b[0]), latOf(u * u * r.a[1] + 2 * u * s * r.c[1] + s * s * r.b[1])]));
        }
        // Faint at India, fuller towards the country, along the whole route (so the head shows how far it has come).
        const A = map.project(HOME), B = map.project([lonOf(r.b[0]), latOf(r.b[1])]);
        const grad = g.createLinearGradient(A.x, A.y, B.x, B.y);
        grad.addColorStop(0, "rgba(177, 6, 15, 0.06)"); grad.addColorStop(0.35, "rgba(177, 6, 15, 0.3)"); grad.addColorStop(1, "rgba(177, 6, 15, 0.7)");
        g.setLineDash([0.01, 4.5]); g.lineWidth = 1.7; g.strokeStyle = grad;
        g.beginPath(); g.moveTo(P[0].x, P[0].y); P.forEach((p) => g.lineTo(p.x, p.y)); g.stroke();
        g.setLineDash([]);
        const e = P[32];
        if (q < 1) {
          g.fillStyle = RED; g.beginPath(); g.arc(e.x, e.y, 2.2, 0, 6.2832); g.fill();
          return;
        }
        // Landed: the dot comes up to its size, with one ring that widens and fades.
        const p = clamp01((t - R_DRAW) / R_LAND), grow = 1 - Math.pow(2, -10 * Math.min(1, p * 1.6));
        if (p < 1) {
          g.strokeStyle = `rgba(177, 6, 15, ${(0.32 * (1 - p)).toFixed(3)})`; g.lineWidth = 1.25;
          g.beginPath(); g.arc(e.x, e.y, r.dot + 2 + 9 * cubicOut(p), 0, 6.2832); g.stroke();
        }
        g.fillStyle = RED; g.strokeStyle = "#fff"; g.lineWidth = 1.5;
        g.beginPath(); g.arc(e.x, e.y, 2.2 + (r.dot - 2.2) * grow, 0, 6.2832); g.fill(); g.stroke();
      });
      return more;
    };
    const routesIn = (still) => {
      cancelAnimationFrame(routeRaf);
      if (!feat().routes) { routeT0 = -1; routeCv.dataset.on = "0"; drawRoutes(); return; }
      routeCv.dataset.on = "1";
      routeT0 = still ? -1e9 : performance.now();
      const step = (t) => { if (drawRoutes(t)) routeRaf = requestAnimationFrame(step); };
      routeRaf = requestAnimationFrame(step);
    };
    const routesOut = () => { cancelAnimationFrame(routeRaf); routeCv.dataset.on = "0"; };

    // ---------- What a place shows once the map is there ----------
    // With ripple, the dots come in from where the trail lands, nearest first, each swelling a little
    // as it arrives; otherwise they are simply there.
    let rippleRaf = 0;
    const rippleAt = (r) => {
      const k = ["-", r, ["get", "d"]];
      map.setPaintProperty("cities-dot", "circle-opacity", r >= 2 ? 1 : ["interpolate", ["linear"], k, -0.001, 0, 0.04, 1]);
      map.setPaintProperty("cities-dot", "circle-radius", r >= 2 ? 2.5 : ["interpolate", ["linear"], k, -0.001, 1, 0.05, 4, 0.24, 2.5]);
    };
    const showPlace = (id, animate) => {
      let feats = [];
      if (id) {
        const m = middle(id), p = pts(id), far = Math.max(1e-9, ...p.map((q) => Math.hypot(q[0] - m[0], q[1] - m[1])));
        feats = DEST_MORE[id].cities.map((ll, i) => ({ type: "Feature", properties: { d: Math.hypot(p[i][0] - m[0], p[i][1] - m[1]) / far }, geometry: { type: "Point", coordinates: ll } }));
      }
      map.getSource("cities").setData({ type: "FeatureCollection", features: feats });
      map.setLayoutProperty("cities-dot", "visibility", id ? "visible" : "none");
      cancelAnimationFrame(rippleRaf);
      if (id && animate && feat().ripple && !reduce.matches) {
        const t0 = performance.now(), T = 1100;
        const step = (t) => {
          const q = clamp01((t - t0) / T);
          rippleAt(q < 1 ? 1.3 * cubicOut(q) : 2);
          if (q < 1) rippleRaf = requestAnimationFrame(step);
        };
        rippleAt(0);
        rippleRaf = requestAnimationFrame(step);
      } else rippleAt(2);
      homeShow();
    };

    // ---------- The flight ----------
    let raf = 0, run = 0, landedOnce = false, flying = false, prevId = null;
    const frame = (fn) => { cancelAnimationFrame(raf); raf = requestAnimationFrame(fn); };
    fly = (id, how) => {
      const token = ++run;
      hideTags();
      measure();
      if (!ready) { queueMicrotask(landed); return { wait: 0, dur: 0 }; }     // the map takes the place as it loads
      const to = id ? placeCam(id) : worldCam();
      const toCam = to.slice(0, 3);
      // Reduced motion, a key, or a map not yet ready: no flight; the map is simply there.
      if (!cam || reduce.matches || how === "key") {
        cancelAnimationFrame(raf); flying = false; trail = null; drawTrail(0);
        cam = toCam; show(cam); showPlace(id);
        if (!id) { wave(true); routesIn(true); } else routesOut();
        if (reduce.matches && how !== "key") mapEl.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 280, easing: "ease-out" });
        landedOnce = !!id; prevId = id;
        if (id) setTimeout(() => token === run && placeTags(false), 120);
        queueMicrotask(landed);
        return { wait: 0, dur: 0 };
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
      if (!id) { showPlace(null); cancelAnimationFrame(waveRaf); waveAt(0); }
      routesOut();
      let landAt = 0, vel = 0;
      const tick = (t) => {
        if (token !== run) return;
        let v;
        if (t < t0) v = at(0);
        else if (t < t0 + dur) v = at(fl((t - t0) / dur));
        else {
          if (!landAt) {
            landAt = t;
            // The zoom's speed as it arrives, carried into the landing, worked out as the Atlas does
            // (so the settle starts from rest, as there).
            const e = 0.002;
            vel = (Math.log(at(1)[2]) - Math.log(at(fl(1 - e))[2])) / dur;
            trail.landedAt = t;
            landedOnce = !!id;
            showPlace(id, true);
            if (id) setTimeout(() => token === run && placeTags(true), 460);
            else { wave(); routesIn(); }
            prevId = id;
          }
          // A critically damped settle (about 90 ms), from the wider end to the place.
          const dt = t - landAt, x0 = Math.log(end[2]) - Math.log(toCam[2]), k = Math.exp(-dt / 90);
          v = [toCam[0], toCam[1], toCam[2] * Math.exp((x0 + (vel + x0 / 90) * dt) * k)];
          if (!id) v = toCam;
        }
        cam = v; show(v);
        const more = drawTrail(t);
        // As in the Atlas, the settle simply stops after 450ms where it is: no last snap to the place.
        if (!landAt || t - landAt < 450 || more) raf = requestAnimationFrame(tick);
        else { flying = false; landed(); }
      };
      frame(tick);
      return { wait: t0 - now, dur };
    };

    map.on("load", () => {
      map.addSource("offers", { type: "geojson", data: offers });
      map.addLayer({ id: "offers-dot", type: "circle", source: "offers", paint: { "circle-color": RED, "circle-radius": 2.2, "circle-opacity": 0 } });
      map.addSource("cities", { type: "geojson", data: none });
      map.addLayer({ id: "cities-dot", type: "circle", source: "cities", layout: { visibility: "none" }, paint: { "circle-radius": 2.5, "circle-color": RED } });
      const host = map.getCanvasContainer();
      host.parentNode.append(routeCv, trailCv, nameHost, tagHost);
      new ml.Marker({ element: homeEl, anchor: "center" }).setLngLat(HOME).addTo(map);
      ready = true;
      measure();
      cam = cur ? placeCam(cur).slice(0, 3) : worldCam();
      prevId = cur;
      show(cam); showPlace(cur);
      if (cur) placeTags(false);
      waveAt(cur ? 2 : 0);
      map.once("idle", () => {
        root.classList.add("is-mapped");
        if (cur) return;
        wave(); routesIn();
        // A world with something to draw (dots, routes) holds from when they start, so a slow map
        // still shows them whole before the first flight.
        if (armed && (feat().routes || feat().worldDots)) schedule(holdOf(si));
      });
      // On a slow line the map may still be fetching tiles as the first flight leaves (and so never
      // idle): it fades up anyway after a moment, rather than staying blank.
      setTimeout(() => root.classList.add("is-mapped"), 1600);
    });
    map.on("move", () => { moveTags(); homeShow(); if (routeCv.dataset.on === "1") drawRoutes(); });
    // A new top: what it asks the map for shows at once where the map already is.
    fresh = () => {
      if (!ready || flying) return;
      if (!cur) { wave(true); routesIn(); } else { waveAt(2); routesOut(); rippleAt(2); placeTags(false); }
      homeShow();
    };
    // A new size, or the map moving to the top: it takes its view again (a flight in progress
    // keeps going).
    refit = () => {
      measure();
      if (!sized()) return;
      map.resize();
      if (!ready) return;
      if (!flying) {
        cam = cur ? placeCam(cur).slice(0, 3) : worldCam();
        show(cam);
        if (cur) placeTags(false);
      }
    };
    new ResizeObserver(() => refit()).observe(mapEl);
  };
  start();
}
