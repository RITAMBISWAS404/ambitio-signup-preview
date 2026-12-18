// The Atlas top's map cards (Atlas top: Map cards, scripts/atlas-tops.js): a row of small square
// cards, one per step of the map (every destination, then each place), each a little map of where
// it is: the land in light grey, the place's countries a step darker, a red dot for each city our
// students got offers in. The card for the place on the big map leads the row; the ones after it
// wait on its right, smaller and fading, and the row slides along with each flight.
//
// Map data: Natural Earth 1:50m country outlines (public domain), scripts/world-outline.js, the same
// module the outline maps load. Cities: the Atlas data (atlas-data.js). Nothing is made up.
import { OUTLINE } from "./world-outline.js";
import { CITIES } from "./atlas-data.js?v=170";

const RED = "#b1060f";
// The big map's colours, grey water and near-white land with hairline borders; the card's own
// countries a step darker, ringed a little darker again.
export const PALETTE = { sea: "#f3f3f3", land: "#fdfdfd", ours: "#e6e6e6", border: "#e6e6e6", edge: "#d0d0d0" };
const geoY = (lat) => (1 - Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / Math.PI) / 2;
const toMap = (lon, lat) => [(lon + 180) / 360, geoY(lat) - OUTLINE.y0];

// The countries each place holds, as Natural Earth names them. The world card shades all 19.
const LANDS = {
  USA: ["United States of America"],
  UK: ["United Kingdom"],
  Germany: ["Germany"],
  "Rest of Europe": ["Netherlands", "France", "Ireland", "Italy", "Spain", "Switzerland", "Czechia", "Poland", "Austria"],
  "Asia and Oceania": ["Australia", "Singapore", "New Zealand", "United Arab Emirates", "Hong Kong", "India"],
  Americas: ["Canada"],
};
// What each card frames, [[west, south], [east, north]]: the big map's own frame for the place,
// except Canada, whose frame on the big map holds just its three cities; its card shows the country.
const FRAME = { world: [[-170, -56], [180, 76]], Americas: [[-140, 41], [-52, 70]] };

// Country outlines, decoded once (only when this version is first shown) into Path2D shapes in map
// units, with each one's box so a card draws only what it can see.
let COUNTRIES = null;
const countries = () => {
  if (COUNTRIES) return COUNTRIES;
  const bytes = Uint8Array.from(atob(OUTLINE.data), (c) => c.charCodeAt(0));
  const Q = OUTLINE.q;
  let p = 0;
  const read = () => {
    let n = 0, s = 0, b;
    do { b = bytes[p++]; n |= (b & 0x7f) << s; s += 7; } while (b & 0x80);
    return (n >>> 1) ^ -(n & 1);
  };
  COUNTRIES = OUTLINE.countries.map((c) => {
    const path = new Path2D();
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    c.r.forEach((len) => {
      let x = 0, y = 0;
      for (let i = 0; i < len; i++) {
        x += read(); y += read();
        const px = x / Q, py = y / Q;
        if (i) path.lineTo(px, py); else path.moveTo(px, py);
        if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py;
      }
      path.closePath();
    });
    return { name: c.name, path, box: [x0, y0, x1, y1] };
  });
  return COUNTRIES;
};

// One card's map, drawn to fit its canvas (CSS pixels w by h).
export const draw = (cv, spec, w, h, P = PALETTE) => {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  const c = cv.getContext("2d");
  c.fillStyle = P.sea; c.fillRect(0, 0, cv.width, cv.height);
  const [[wl, sl], [el, nl]] = spec.frame;
  const [fx0, fy1] = toMap(wl, sl), [fx1, fy0] = toMap(el, nl);
  const padX = (fx1 - fx0) * 0.06, padY = (fy1 - fy0) * 0.06;
  const k = Math.min(w / (fx1 - fx0 + 2 * padX), h / (fy1 - fy0 + 2 * padY));
  const ox = w / 2 - ((fx0 + fx1) / 2) * k, oy = h / 2 - ((fy0 + fy1) / 2) * k;
  const vx0 = -ox / k, vy0 = -oy / k, vx1 = (w - ox) / k, vy1 = (h - oy) / k;
  const seen = countries().filter((t) => t.box[2] > vx0 && t.box[0] < vx1 && t.box[3] > vy0 && t.box[1] < vy1);
  c.setTransform(dpr * k, 0, 0, dpr * k, dpr * ox, dpr * oy);
  c.lineJoin = "round";
  // Land, then ours, then the borders; ours ringed a little darker.
  c.fillStyle = P.land;
  seen.forEach((t) => c.fill(t.path));
  c.fillStyle = P.ours;
  seen.forEach((t) => { if (spec.ours.has(t.name)) c.fill(t.path); });
  c.strokeStyle = P.border; c.lineWidth = (spec.world ? 0.5 : 0.75) / k;
  seen.forEach((t) => { if (!spec.ours.has(t.name)) c.stroke(t.path); });
  c.strokeStyle = P.edge; c.lineWidth = (spec.world ? 0.6 : 1) / k;
  seen.forEach((t) => { if (spec.ours.has(t.name)) c.stroke(t.path); });
  // The cities: red dots, ringed in white on a place so they read on the grey.
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const r = spec.world ? 1.2 : 2.25;
  spec.dots.forEach(([lon, lat]) => {
    const [mx, my] = toMap(lon, lat), x = ox + mx * k, y = oy + my * k;
    if (!spec.world) { c.fillStyle = "#ffffff"; c.beginPath(); c.arc(x, y, r + 1, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = RED; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
  });
};

// What each step's card shows: step 0 the world, then each place in the Atlas's order.
export const cardSpecs = (D, MORE) => {
  const all = new Set(Object.values(LANDS).flat());
  return [
    { world: true, frame: FRAME.world, ours: all, dots: CITIES },
    ...D.map((d) => ({ world: false, frame: FRAME[d.id] || d.bounds, ours: new Set(LANDS[d.id] || []), dots: MORE[d.id].cities })),
  ];
};

// Draw every card's map at the card's current size, and again whenever it changes.
export const drawCards = (canvases, specs) => {
  canvases.forEach((cv, i) => {
    const w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h || (cv._w === w && cv._h === h)) return;
    cv._w = w; cv._h = h;
    draw(cv, specs[i], w, h);
  });
};
