// Lava field: blurred metaballs ("wax") carried by a real GPU fluid simulation.
// Plain WebGL, no dependencies. Every variant picks a preset with data-lava="<preset>".
//
// Two layers work together:
//  1. Composition: metaballs with lava-lamp physics (convection, cohesion, breathing) render a
//     "target" image each frame. This is the art direction: where each colour should live.
//     Technique after Jamie Wong, "Metaballs and WebGL".
//  2. Fluid: a stable-fluids solver (curl, vorticity confinement, divergence, Jacobi pressure,
//     semi-Lagrangian advection), ported in spirit from Pavel Dobryakov's
//     WebGL-Fluid-Simulation (MIT, github.com/PavelDoGreat/WebGL-Fluid-Simulation) and
//     GPU Gems ch. 38. The cursor injects velocity only. The visible colour ("dye") is advected
//     by that velocity and continuously relaxes back towards the composition, so a stroke
//     swirls the wax like a real liquid and it then settles home.
// Falls back to the composition alone when float render targets are unavailable.
// Reduced motion draws one still frame; rendering pauses off-screen and in hidden tabs.
//
// Keep-out zone (optional): data-lava-avoid="<selector>" on the field names an element the wax
// must flow around (the form, on the centred pages). A rounded rectangle around it, padded by
// data-lava-avoid-pad px (default 40), acts as a soft wall in three places: the composition
// treats it as a repelling metaball, so wax edges bend away as they approach instead of being
// painted over; the blob physics pushes blobs back out; and dye swirled into it by the cursor
// drains back out quickly. No overlay is drawn on top.

const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const MAX = 24;

// x, y (0..1, y down), radius (fraction of height), colour, wander, phase
const PRESETS = {
  // Exploration 09, Figma 10105:430861: coral (#FF959D) and apricot (#FFD795) ellipses centred
  // on the left and right edges, a white ellipse along the bottom, base #f6eeea to white.
  centered: {
    base: ["#f6eeea", "#ffffff"], blur: 56, push: 0.5,
    blobs: [
      [0.00, 0.76, 0.62, "#ff959d", 0.02, 0.0],
      [1.00, 0.76, 0.62, "#ffd795", 0.02, 2.2],
      [0.50, 1.02, 0.30, "#ffffff", 0.02, 4.1],
      [0.13, 0.55, 0.20, "#ffa6ad", 0.05, 1.1],
      [0.17, 0.98, 0.20, "#ff9fa6", 0.05, 3.3],
      [0.87, 0.55, 0.20, "#ffdca3", 0.05, 5.0],
      [0.83, 0.98, 0.20, "#ffd28e", 0.05, 0.6],
    ],
  },
  // Centered lava: the Lava split wax laid out as a wave that frames a full-page centred form.
  // Each wave is a chain of overlapping blobs along a crest that rises at the screen edges and
  // dips low in the middle: rose on the left, honey on the right, meeting in blush at the
  // bottom. Small white blobs ride inside the bands as white ripples. Colours are the Lava split
  // palette at 75% saturation. CSS keeps a soft white field behind the UI.
  centeredLava: {
    base: ["#fbf7f6", "#fbf7f6"], blur: 34, push: 0.6,
    blobs: [
      // rose wave: high on the left edge, sweeping down to the bottom
      [0.00, 0.61, 0.17, "#d59093", 0.02, 0.0],
      [0.09, 0.71, 0.16, "#d59093", 0.02, 0.7],
      [0.18, 0.82, 0.15, "#d8989a", 0.02, 1.4],
      [0.28, 0.93, 0.15, "#dfa39a", 0.02, 2.1],
      [0.38, 1.03, 0.14, "#dfa39a", 0.02, 2.8],
      // honey wave: the mirror on the right
      [1.00, 0.61, 0.17, "#e9c19c", 0.02, 3.1],
      [0.91, 0.71, 0.16, "#e9c19c", 0.02, 3.8],
      [0.82, 0.82, 0.15, "#edcaa6", 0.02, 4.5],
      [0.72, 0.93, 0.15, "#f1dab8", 0.02, 5.2],
      [0.62, 1.03, 0.14, "#f1dab8", 0.02, 5.9],
      // white ribbons running under each crest
      [0.00, 0.85, 0.07, "#ffffff", 0.015, 0.4],
      [0.08, 0.93, 0.07, "#ffffff", 0.015, 1.3],
      [0.16, 1.01, 0.07, "#ffffff", 0.015, 2.2],
      [0.24, 1.09, 0.07, "#ffffff", 0.015, 3.1],
      [1.00, 0.85, 0.07, "#ffffff", 0.015, 4.0],
      [0.92, 0.93, 0.07, "#ffffff", 0.015, 4.9],
      [0.84, 1.01, 0.07, "#ffffff", 0.015, 5.8],
      [0.76, 1.09, 0.07, "#ffffff", 0.015, 6.7],
      // a paler wave underneath, and blush where the two meet
      [0.06, 1.13, 0.15, "#ecc8c6", 0.02, 2.2],
      [0.94, 1.13, 0.15, "#f6e6cd", 0.02, 5.6],
      [0.50, 1.07, 0.16, "#ecc8c6", 0.02, 1.0],
    ],
  },
  // Centered flow: a low band of colour along the bottom edge of a quiet page, like a slow
  // audio visualiser. Brand red on the left, through rose and peach, to honey on the right. The
  // crest rolls gently: a hump on each side and a dip in the middle.
  centeredFlow: {
    base: ["#f7f6f5", "#f7f6f5"], blur: 46, push: 0.7,
    blobs: [
      // a shallow U: low under the form, rising towards both corners to fill the sides
      [-0.03, 0.86, 0.19, "#e38b90", 0.02, 1.3],
      [0.00, 0.98, 0.21, "#e38b90", 0.02, 0.0],
      [0.13, 1.08, 0.20, "#e68f90", 0.02, 0.9],
      [0.26, 1.18, 0.18, "#ea9c99", 0.02, 1.8],
      [0.38, 1.27, 0.17, "#eca3a0", 0.02, 2.7],
      [0.50, 1.27, 0.17, "#efb3a6", 0.02, 3.6],
      [0.62, 1.18, 0.19, "#f2c1a3", 0.02, 4.5],
      [0.75, 1.09, 0.21, "#f5cb9e", 0.02, 5.4],
      [0.88, 1.01, 0.20, "#f6d2a3", 0.02, 0.4],
      [1.00, 0.95, 0.20, "#f8ddb3", 0.02, 2.2],
      [1.03, 0.84, 0.18, "#f8ddb3", 0.02, 3.1],
    ],
  },
  // Refined 01 under flutes: blush body with apricot and butter-yellow running through it.
  split: {
    base: ["#fbf8f6", "#fbf8f6"], blur: 38, push: 0.6,
    blobs: [
      [0.28, 0.50, 0.15, "#ee9ea1", 0.06, 0.0],
      [0.50, 0.62, 0.15, "#f6b99a", 0.06, 1.6],
      [0.70, 0.46, 0.14, "#fddcab", 0.06, 3.0],
      [0.38, 0.36, 0.11, "#f5c3c0", 0.05, 4.2],
      [0.30, 0.74, 0.13, "#f3a99f", 0.05, 2.4],
      [0.66, 0.78, 0.12, "#fde6c4", 0.05, 5.1],
      [0.78, 0.24, 0.11, "#ebe2ec", 0.05, 0.8],
    ],
  },
  // Exploration 10, Figma 10105:431036: the amber-to-brand-red glow behind the dashboard,
  // softened by a white core. Lives in the top band of the panel; CSS masks it into white.
  showcase: {
    base: ["#fcefea", "#fff9f6"], blur: 34, push: 0.6,
    blobs: [
      [0.16, 0.30, 0.20, "#f2a7a3", 0.06, 0.0],
      [0.40, 0.22, 0.18, "#f6bf9c", 0.06, 1.5],
      [0.64, 0.30, 0.19, "#f4aaa6", 0.06, 2.9],
      [0.88, 0.24, 0.18, "#fad3a6", 0.06, 4.2],
      [0.30, 0.48, 0.14, "#fbe0cc", 0.05, 2.2],
      [0.74, 0.50, 0.14, "#f9d7d2", 0.05, 5.0],
      [0.52, 0.42, 0.13, "#fff6f1", 0.04, 3.6],
    ],
  },
  // Figma 10108:438803: a ring of wax around a pale core, with honey and butter-yellow.
  lava: {
    base: ["#fbf7f6", "#fbf7f6"], blur: 36, push: 0.6,
    blobs: [
      [0.30, 0.55, 0.15, "#e08589", 0.06, 0.0],
      [0.45, 0.71, 0.14, "#eb9a8e", 0.05, 1.7],
      [0.72, 0.64, 0.15, "#f6c08f", 0.06, 3.1],
      [0.68, 0.40, 0.13, "#e6dfe9", 0.05, 4.4],
      [0.44, 0.43, 0.11, "#f2c2c0", 0.05, 2.3],
      [0.60, 0.81, 0.12, "#fbdcae", 0.05, 5.2],
      [0.80, 0.52, 0.10, "#fde7c6", 0.05, 3.7],
      [0.53, 0.56, 0.09, "#fbe9e2", 0.04, 0.9],
    ],
  },
};

// Fluid tuning: gentle, syrupy, never splashy.
const FLUID = {
  simRes: 96,          // velocity grid, short side
  pressureIters: 18,
  curl: 14,            // vorticity confinement: soft curls in the wake
  velDissipation: 0.35,
  pressureDecay: 0.8,
  splatForce: 5200,
  splatRadius: 0.0035,
  relax: 0.032,        // how quickly the dye settles back into the composition (per 60 fps frame)
  idleForce: 30000,    // ambient currents while the cursor rests: just enough to keep the wax alive
  idleRadius: 0.03,     // broad currents: the whole body sways, nothing flicks
  idleRelax: 0.012,    // while idle, currents linger longer before settling
  idleCurl: 3,         // almost no curl while idle: long, smooth rolls instead of tight eddies
};

// ---------- shaders ----------
const BASE_VS = `
precision highp float;
attribute vec2 aPosition;
varying vec2 vUv, vL, vR, vT, vB;
uniform vec2 texelSize;
void main(){
  vUv = aPosition * 0.5 + 0.5;
  vL = vUv - vec2(texelSize.x, 0.0); vR = vUv + vec2(texelSize.x, 0.0);
  vT = vUv + vec2(0.0, texelSize.y); vB = vUv - vec2(0.0, texelSize.y);
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const HEAD = `precision highp float; precision highp sampler2D; varying vec2 vUv, vL, vR, vT, vB;`;

// Rounded-rectangle distance for the keep-out zone, in canvas uv: q < 1 inside, 1 on the wall.
// uKeep = (centre x, centre y, half width, half height); a zero half width disables it.
const KEEP = `float keepQ(vec2 uv){
      if (uKeep.z <= 0.0) return 100.0;
      vec2 d = abs(uv - uKeep.xy) / uKeep.zw;
      return pow(pow(d.x, 4.0) + pow(d.y, 4.0), 0.25);
    }`;

const FS = {
  metaball: `${HEAD}
    uniform vec2 uRes; uniform vec3 uBlob[${MAX}]; uniform vec3 uCol[${MAX}]; uniform int uCount;
    uniform vec3 uBaseTop, uBaseBottom; uniform vec4 uKeep;
    ${KEEP}
    void main(){
      vec2 p = vec2(vUv.x * uRes.x, (1.0 - vUv.y) * uRes.y);
      float field = 0.0; vec3 acc = vec3(0.0);
      for (int i = 0; i < ${MAX}; i++) {
        if (i >= uCount) break;
        vec2 d = p - uBlob[i].xy;
        float w = (uBlob[i].z * uBlob[i].z) / (dot(d, d) + 1.0);
        w *= w; field += w; acc += uCol[i] * w;
      }
      vec3 wax = acc / max(field, 1e-4);
      // The keep-out zone is a negative metaball: strong inside, falling off outside, so the wax
      // contour bends around it rather than being cut.
      float q = keepQ(vUv);
      field -= 3.2 / (1.0 + pow(q, 6.0));
      float a = smoothstep(0.03, 1.5, max(field, 0.0)); a = a * a * (3.0 - 2.0 * a);
      vec3 base = mix(uBaseTop, uBaseBottom, 1.0 - vUv.y);
      gl_FragColor = vec4(mix(base, wax, a), 1.0);
    }`,
  splat: `${HEAD}
    uniform sampler2D uTarget; uniform float aspectRatio, radius; uniform vec3 color; uniform vec2 point;
    void main(){
      vec2 p = vUv - point; p.x *= aspectRatio;
      gl_FragColor = vec4(texture2D(uTarget, vUv).xyz + exp(-dot(p, p) / radius) * color, 1.0);
    }`,
  advect: `${HEAD}
    uniform sampler2D uVelocity, uSource; uniform vec2 texelSize; uniform float dt, dissipation;
    void main(){
      vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
      gl_FragColor = texture2D(uSource, coord) / (1.0 + dissipation * dt);
    }`,
  // Advect the dye, then relax it towards the composition. The pull is magnetic: colour that has
  // strayed far from the composition is drawn home faster than colour that has barely moved, and
  // the pull firms up towards the frame edge, so the liquid can be pushed out but always returns.
  dye: `${HEAD}
    uniform sampler2D uVelocity, uSource, uTarget; uniform vec2 texelSize; uniform float dt, relax; uniform vec4 uKeep;
    ${KEEP}
    void main(){
      vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
      vec4 src = texture2D(uSource, coord), tgt = texture2D(uTarget, vUv);
      float stray = length(src.rgb - tgt.rgb);
      vec2 e = min(vUv, 1.0 - vUv);
      float edge = 1.0 - smoothstep(0.04, 0.2, min(e.x, e.y));
      float inside = 1.0 - smoothstep(0.85, 1.25, keepQ(vUv));
      float k = relax * (1.0 + stray * 5.0 + edge * 3.0) + inside * 0.18;
      gl_FragColor = mix(src, tgt, clamp(k, 0.0, 1.0));
    }`,
  divergence: `${HEAD}
    uniform sampler2D uVelocity;
    void main(){
      float L = texture2D(uVelocity, vL).x, R = texture2D(uVelocity, vR).x;
      float T = texture2D(uVelocity, vT).y, B = texture2D(uVelocity, vB).y;
      gl_FragColor = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
    }`,
  curl: `${HEAD}
    uniform sampler2D uVelocity;
    void main(){
      float L = texture2D(uVelocity, vL).y, R = texture2D(uVelocity, vR).y;
      float T = texture2D(uVelocity, vT).x, B = texture2D(uVelocity, vB).x;
      gl_FragColor = vec4(0.5 * (R - L - T + B), 0.0, 0.0, 1.0);
    }`,
  vorticity: `${HEAD}
    uniform sampler2D uVelocity, uCurl; uniform float curl, dt;
    void main(){
      float L = texture2D(uCurl, vL).x, R = texture2D(uCurl, vR).x;
      float T = texture2D(uCurl, vT).x, B = texture2D(uCurl, vB).x, C = texture2D(uCurl, vUv).x;
      vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
      force /= length(force) + 1e-4; force *= curl * C; force.y *= -1.0;
      vec2 v = texture2D(uVelocity, vUv).xy + force * dt;
      gl_FragColor = vec4(clamp(v, -1000.0, 1000.0), 0.0, 1.0);
    }`,
  pressure: `${HEAD}
    uniform sampler2D uPressure, uDivergence;
    void main(){
      float L = texture2D(uPressure, vL).x, R = texture2D(uPressure, vR).x;
      float T = texture2D(uPressure, vT).x, B = texture2D(uPressure, vB).x;
      gl_FragColor = vec4((L + R + B + T - texture2D(uDivergence, vUv).x) * 0.25, 0.0, 0.0, 1.0);
    }`,
  gradient: `${HEAD}
    uniform sampler2D uPressure, uVelocity;
    void main(){
      float L = texture2D(uPressure, vL).x, R = texture2D(uPressure, vR).x;
      float T = texture2D(uPressure, vT).x, B = texture2D(uPressure, vB).x;
      vec2 v = texture2D(uVelocity, vUv).xy - vec2(R - L, T - B);
      // Soft walls just outside the visible frame: flow towards an edge slows to a stop there,
      // so currents turn back inside rather than carrying the colour out of the panel.
      vec2 e = min(vUv, 1.0 - vUv);
      v.x *= smoothstep(0.0, 0.14, e.x);
      v.y *= smoothstep(0.0, 0.14, e.y);
      gl_FragColor = vec4(v, 0.0, 1.0);
    }`,
  scale: `${HEAD}
    uniform sampler2D uTexture; uniform float value;
    void main(){ gl_FragColor = value * texture2D(uTexture, vUv); }`,
  display: `${HEAD}
    uniform sampler2D uTexture;
    void main(){
      vec3 c = texture2D(uTexture, vUv).rgb;
      c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
      gl_FragColor = vec4(c, 1.0);
    }`,
};

// Idle stirrers (uv, y down): amplitude, angular speed (rad/s), phase per axis.
const STIRRERS = [
  { ax: 0.24, ay: 0.2, fx: 0.07, fy: 0.05, px: 0.0, py: 1.3 },
  { ax: 0.2, ay: 0.24, fx: 0.045, fy: 0.08, px: 2.1, py: 4.0 },
  { ax: 0.26, ay: 0.18, fx: 0.06, fy: 0.038, px: 4.4, py: 2.6 },
];

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

function init(root) {
  const preset = PRESETS[root.dataset.lava] || PRESETS.lava;
  const canvas = document.createElement("canvas");
  canvas.className = "lava__canvas";
  // Inline sizing so a stale or missing stylesheet can never shrink the field into a corner.
  Object.assign(canvas.style, {
    position: "absolute", left: "-8%", top: "-8%", width: "116%", height: "116%",
    zIndex: "0", pointerEvents: "none", filter: `blur(${preset.blur}px)`,
  });

  const ctxOpts = { alpha: false, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false };
  let gl = canvas.getContext("webgl2", ctxOpts);
  const isGL2 = !!gl;
  if (!gl) gl = canvas.getContext("webgl", ctxOpts);
  if (!gl) { root.classList.add("lava--fallback"); return; }
  root.prepend(canvas);

  // Float render targets for the fluid (half float, linearly filterable).
  let fmt = null;
  if (isGL2) {
    if (gl.getExtension("EXT_color_buffer_float")) fmt = { internal: gl.RGBA16F, format: gl.RGBA, type: gl.HALF_FLOAT };
  } else {
    const hf = gl.getExtension("OES_texture_half_float");
    if (hf && gl.getExtension("OES_texture_half_float_linear")) fmt = { internal: gl.RGBA, format: gl.RGBA, type: hf.HALF_FLOAT_OES };
  }

  // ---------- GL helpers ----------
  const compile = (type, src) => {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const vs = compile(gl.VERTEX_SHADER, BASE_VS);
  const program = (fsSrc) => {
    const p = gl.createProgram();
    gl.attachShader(p, vs); gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fsSrc));
    gl.bindAttribLocation(p, 0, "aPosition"); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {};
    for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) {
      const name = gl.getActiveUniform(p, i).name.replace("[0]", "");
      u[name] = gl.getUniformLocation(p, name);
    }
    return { p, u, use() { gl.useProgram(p); return u; } };
  };

  let P;
  try {
    P = Object.fromEntries(Object.entries(FS).map(([k, src]) => [k, program(src)]));
  } catch (err) {
    canvas.remove(); root.classList.add("lava--fallback"); return;
  }

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const createFBO = (w, h, f = fmt) => {
    gl.activeTexture(gl.TEXTURE0);
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, f.internal, w, h, 0, f.format, f.type, null);
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    return ok ? { tex, fb, w, h, tx: 1 / w, ty: 1 / h,
      attach(unit) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); return unit; } } : null;
  };
  const createDouble = (w, h) => {
    const a = createFBO(w, h), b = createFBO(w, h);
    if (!a || !b) return null;
    return { read: a, write: b, w, h, tx: a.tx, ty: a.ty, swap() { [this.read, this.write] = [this.write, this.read]; } };
  };
  const blit = (target) => {
    if (target) { gl.bindFramebuffer(gl.FRAMEBUFFER, target.fb); gl.viewport(0, 0, target.w, target.h); }
    else { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight); }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  // ---------- static uniforms ----------
  {
    const u = P.metaball.use();
    gl.uniform1i(u.uCount, preset.blobs.length);
    gl.uniform3fv(u.uCol, new Float32Array(preset.blobs.flatMap((b) => hex(b[3]))));
    gl.uniform3fv(u.uBaseTop, hex(preset.base[0]));
    gl.uniform3fv(u.uBaseBottom, hex(preset.base[1]));
  }

  // ---------- sizing ----------
  const SCALE = 0.4;
  const rgba8 = { internal: gl.RGBA, format: gl.RGBA, type: gl.UNSIGNED_BYTE };
  let W = 2, H = 2, target, dye, velocity, pressure, divergence, curlFBO, fluid = false, seeded = false;
  let keepTick = 0;
  let rect = root.getBoundingClientRect();
  const resize = () => {
    rect = root.getBoundingClientRect();
    keepTick = 0;
    W = Math.max(2, Math.round(rect.width * 1.16 * SCALE));
    H = Math.max(2, Math.round(rect.height * 1.16 * SCALE));
    canvas.width = W; canvas.height = H;
    target = createFBO(W, H, fmt || rgba8);
    fluid = false;
    if (fmt) {
      const asp = W / H;
      const sw = Math.round(asp >= 1 ? FLUID.simRes * asp : FLUID.simRes);
      const shh = Math.round(asp >= 1 ? FLUID.simRes : FLUID.simRes / asp);
      dye = createDouble(W, H);
      velocity = createDouble(sw, shh);
      pressure = createDouble(sw, shh);
      divergence = createFBO(sw, shh);
      curlFBO = createFBO(sw, shh);
      fluid = !!(dye && velocity && pressure && divergence && curlFBO);
    }
    seeded = false;
    if (!running) draw(performance.now(), 0);
  };

  // ---------- composition physics ----------
  const blobs = preset.blobs.map(([x, y, r, , wander, ph]) => ({ hx: x, hy: y, x, y, vx: 0, vy: 0, r, wander: wander * 1.5, ph, s: 1, sv: 0 }));
  const ptr = { x: 0, y: 0, px: 0, py: 0, vx: 0, vy: 0, inside: false, energy: 0, moved: false };
  addEventListener("pointermove", (e) => {
    rect = root.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width, y = (e.clientY - rect.top) / rect.height;
    const inside = x > -0.05 && x < 1.05 && y > -0.05 && y < 1.05;
    if (inside && !ptr.inside) { ptr.px = x; ptr.py = y; }
    ptr.inside = inside; ptr.x = x; ptr.y = y; ptr.moved = true;
  }, { passive: true });
  document.addEventListener("pointerleave", () => { ptr.inside = false; });

  const data = new Float32Array(MAX * 3);
  const clampV = (v) => Math.max(-0.03, Math.min(0.03, v));

  // Keep-out zone, measured from the DOM (root-relative units, y down).
  const avoidEl = root.dataset.lavaAvoid ? document.querySelector(root.dataset.lavaAvoid) : null;
  const avoidPad = Number(root.dataset.lavaAvoidPad || 40);
  const keep = { x: 0, y: 0, rx: 0, ry: 0 };
  const measureKeep = () => {
    if (!avoidEl) return;
    const r = avoidEl.getBoundingClientRect(), R = root.getBoundingClientRect();
    if (!R.width || !R.height) return;
    keep.x = (r.left + r.width / 2 - R.left) / R.width;
    keep.y = (r.top + r.height / 2 - R.top) / R.height;
    keep.rx = (r.width / 2 + avoidPad) / R.width;
    keep.ry = (r.height / 2 + avoidPad) / R.height;
  };
  const keepQ = (x, y, grow = 0, asp = 1) => {
    const dx = Math.abs(x - keep.x) / (keep.rx + grow / asp), dy = Math.abs(y - keep.y) / (keep.ry + grow);
    return Math.pow(dx ** 4 + dy ** 4, 0.25);
  };

  const physics = (t, dt) => {
    if (avoidEl && keepTick-- <= 0) { measureKeep(); keepTick = 20; }
    const asp = W / H;
    const pvx = clampV(ptr.x - ptr.px), pvy = clampV(ptr.y - ptr.py);
    ptr.px = ptr.x; ptr.py = ptr.y;
    ptr.vx += (pvx - ptr.vx) * 0.25; ptr.vy += (pvy - ptr.vy) * 0.25;
    ptr.energy += ((ptr.inside ? Math.min(1, Math.hypot(ptr.vx, ptr.vy) * 60) : 0) - ptr.energy) * 0.05;

    for (let i = 0; i < blobs.length; i++) {
      const b = blobs[i];
      const ax = b.hx + Math.sin(t * 0.1 + b.ph) * b.wander + Math.sin(t * 0.033 + b.ph * 2) * b.wander * 0.6;
      const ay = b.hy + Math.sin(t * 0.07 + b.ph * 1.3) * b.wander * 1.4 + Math.cos(t * 0.024 + b.ph) * b.wander * 0.5;
      let fx = (ax - b.x) * 0.0015, fy = (ay - b.y) * 0.0015;
      for (let j = 0; j < blobs.length; j++) {
        if (j === i) continue;
        const o = blobs[j], dx = (b.x - o.x) * asp, dy = b.y - o.y;
        const min = (b.r + o.r) * 0.7, d2 = dx * dx + dy * dy;
        if (d2 < min * min) {
          const d = Math.sqrt(d2) + 1e-4, k = (1 - d / min) * 0.00045 * Math.min(1, 0.2 / b.r);
          fx += (dx / d / asp) * k; fy += (dy / d) * k;
        }
      }
      if (ptr.inside) {
        const dx = (b.x - ptr.x) * asp, dy = b.y - ptr.y;
        const reach = Math.min(b.r, 0.25) * 1.8, d2 = dx * dx + dy * dy;
        const fall = Math.exp(-d2 / (reach * reach)), d = Math.sqrt(d2) + 1e-4;
        const part = (0.0004 + ptr.energy * 0.0016) * fall * preset.push;
        fx += (dx / d / asp) * part + ptr.vx * fall * 0.045 * preset.push - (dy / d) * part * 0.4;
        fy += (dy / d) * part + ptr.vy * fall * 0.045 * preset.push + (dx / d / asp) * part * 0.4;
        b.sv += (1 + fall * ptr.energy * 0.08 - b.s) * 0.02;
      } else b.sv += (1 - b.s) * 0.02;

      // Keep-out zone: a blob whose body reaches into it is pushed straight back out.
      if (keep.rx > 0) {
        const q = keepQ(b.x, b.y, b.r * 0.55, asp);
        if (q < 1.1) {
          const dx = (b.x - keep.x) * asp, dy = b.y - keep.y, d = Math.hypot(dx, dy) + 1e-4;
          const k = (1.1 - q) * 0.004;
          fx += (dx / d / asp) * k; fy += (dy / d) * k;
        }
      }

      // Soft containment: past the safe box a spring draws the blob back in, firmer the further out.
      const lox = Math.min(b.hx, 0.14), hix = Math.max(b.hx, 0.86);
      const loy = Math.min(b.hy, 0.14), hiy = Math.max(b.hy, 0.86);
      if (b.x < lox) fx += (lox - b.x) * 0.006; else if (b.x > hix) fx -= (b.x - hix) * 0.006;
      if (b.y < loy) fy += (loy - b.y) * 0.006; else if (b.y > hiy) fy -= (b.y - hiy) * 0.006;

      const damp = Math.pow(0.95, dt);
      b.vx = (b.vx + fx * dt) * damp; b.vy = (b.vy + fy * dt) * damp;
      b.x += b.vx * dt; b.y += b.vy * dt;
      b.x = Math.max(lox - 0.1, Math.min(hix + 0.1, b.x)); b.y = Math.max(loy - 0.1, Math.min(hiy + 0.1, b.y));
      b.sv *= 0.86; b.s += b.sv;
      const breathe = 1 + Math.sin(t * 0.11 + b.ph * 3) * 0.05;
      // Blob positions in target pixels; the canvas overscans the root by 8% on each side.
      data[i * 3] = ((b.x + 0.08) / 1.16) * W;
      data[i * 3 + 1] = ((b.y + 0.08) / 1.16) * H;
      data[i * 3 + 2] = (b.r / 1.16) * H * breathe * b.s;
    }
  };

  // ---------- frame ----------
  const t0 = performance.now();
  let last = t0, raf = 0, running = false;

  const draw = (now, dtFrames) => {
    const t = (now - t0) / 1000;
    physics(t, Math.max(dtFrames, 0.0001));

    // 1. Composition target.
    let u = P.metaball.use();
    gl.uniform2f(u.uRes, W, H);
    gl.uniform3fv(u.uBlob, data);
    const kv = keep.rx > 0 ? [(keep.x + 0.08) / 1.16, 1 - (keep.y + 0.08) / 1.16, keep.rx / 1.16, keep.ry / 1.16] : [0, 0, 0, 0];
    gl.uniform4f(u.uKeep, kv[0], kv[1], kv[2], kv[3]);
    blit(target);

    if (!fluid) {
      u = P.display.use(); gl.uniform1i(u.uTexture, target.attach(0)); blit(null);
      return;
    }

    const dt = Math.min(0.033, dtFrames / 60);

    // 2. Cursor injects velocity (stroke direction, in grid texels per second).
    if (ptr.inside && ptr.moved) {
      const dx = clampV(ptr.x - ptr.sx ?? 0), dy = clampV(ptr.y - ptr.sy ?? 0);
      if (ptr.sx !== undefined && (dx || dy)) {
        const asp = W / H;
        u = P.splat.use();
        gl.uniform1i(u.uTarget, velocity.read.attach(0));
        gl.uniform1f(u.aspectRatio, asp);
        gl.uniform2f(u.point, (ptr.x + 0.08) / 1.16, 1 - (ptr.y + 0.08) / 1.16);
        gl.uniform3f(u.color, dx * FLUID.splatForce, -dy * FLUID.splatForce, 0);
        gl.uniform1f(u.radius, FLUID.splatRadius * (asp > 1 ? asp : 1));
        blit(velocity.write); velocity.swap();
      }
      ptr.sx = ptr.x; ptr.sy = ptr.y; ptr.moved = false;
    } else if (!ptr.inside) { ptr.sx = undefined; }

    // 2b. Idle currents: three invisible stirrers glide on slow, unrelated Lissajous paths and
    //     nudge the liquid along their direction. They fade out while the cursor is stirring.
    const idle = ptr.inside ? 1 - ptr.energy : 1;
    if (idle > 0.02) {
      const asp = W / H;
      u = P.splat.use();
      gl.uniform1f(u.aspectRatio, asp);
      gl.uniform1f(u.radius, FLUID.idleRadius * (asp > 1 ? asp : 1));
      for (const s of STIRRERS) {
        const x = 0.5 + s.ax * Math.sin(t * s.fx + s.px), y = 0.5 + s.ay * Math.sin(t * s.fy + s.py);
        const vx = s.ax * s.fx * Math.cos(t * s.fx + s.px), vy = s.ay * s.fy * Math.cos(t * s.fy + s.py);
        const k = FLUID.idleForce * idle * dt;
        gl.uniform1i(u.uTarget, velocity.read.attach(0));
        gl.uniform2f(u.point, x, 1 - y);
        gl.uniform3f(u.color, vx * k, -vy * k, 0);
        blit(velocity.write); velocity.swap();
      }
    }

    // 3. Vorticity confinement.
    u = P.curl.use();
    gl.uniform2f(u.texelSize, velocity.tx, velocity.ty);
    gl.uniform1i(u.uVelocity, velocity.read.attach(0));
    blit(curlFBO);
    u = P.vorticity.use();
    gl.uniform2f(u.texelSize, velocity.tx, velocity.ty);
    gl.uniform1i(u.uVelocity, velocity.read.attach(0));
    gl.uniform1i(u.uCurl, curlFBO.attach(1));
    gl.uniform1f(u.curl, FLUID.curl + (FLUID.idleCurl - FLUID.curl) * idle); gl.uniform1f(u.dt, dt);
    blit(velocity.write); velocity.swap();

    // 4. Projection: make the flow incompressible.
    u = P.divergence.use();
    gl.uniform2f(u.texelSize, velocity.tx, velocity.ty);
    gl.uniform1i(u.uVelocity, velocity.read.attach(0));
    blit(divergence);
    u = P.scale.use();
    gl.uniform1i(u.uTexture, pressure.read.attach(0)); gl.uniform1f(u.value, FLUID.pressureDecay);
    blit(pressure.write); pressure.swap();
    u = P.pressure.use();
    gl.uniform2f(u.texelSize, velocity.tx, velocity.ty);
    gl.uniform1i(u.uDivergence, divergence.attach(0));
    for (let i = 0; i < FLUID.pressureIters; i++) {
      gl.uniform1i(u.uPressure, pressure.read.attach(1));
      blit(pressure.write); pressure.swap();
    }
    u = P.gradient.use();
    gl.uniform2f(u.texelSize, velocity.tx, velocity.ty);
    gl.uniform1i(u.uPressure, pressure.read.attach(0));
    gl.uniform1i(u.uVelocity, velocity.read.attach(1));
    blit(velocity.write); velocity.swap();

    // 5. Advect velocity.
    u = P.advect.use();
    gl.uniform2f(u.texelSize, velocity.tx, velocity.ty);
    gl.uniform1i(u.uVelocity, velocity.read.attach(0));
    gl.uniform1i(u.uSource, velocity.read.attach(0));
    gl.uniform1f(u.dt, dt); gl.uniform1f(u.dissipation, FLUID.velDissipation);
    blit(velocity.write); velocity.swap();

    // 6. Dye: carried by the flow, relaxing back into the composition.
    u = P.dye.use();
    gl.uniform2f(u.texelSize, velocity.tx, velocity.ty);
    gl.uniform1i(u.uVelocity, velocity.read.attach(0));
    gl.uniform1i(u.uSource, dye.read.attach(1));
    gl.uniform1i(u.uTarget, target.attach(2));
    gl.uniform4f(u.uKeep, kv[0], kv[1], kv[2], kv[3]);
    gl.uniform1f(u.dt, dt);
    // While idle the dye holds currents longer, so the gentle drift actually reads on screen.
    const relaxRate = FLUID.relax + (FLUID.idleRelax - FLUID.relax) * idle;
    gl.uniform1f(u.relax, seeded ? 1 - Math.pow(1 - relaxRate, Math.max(dtFrames, 0.0001)) : 1);
    blit(dye.write); dye.swap();
    seeded = true;

    // 7. Present.
    u = P.display.use(); gl.uniform1i(u.uTexture, dye.read.attach(0)); blit(null);
  };

  const step = (now) => {
    const dtFrames = Math.min(2.5, (now - last) / 16.67); last = now;
    draw(now, dtFrames);
    if (running) raf = requestAnimationFrame(step);
  };
  const start = () => { if (running || reduce.matches) return; running = true; last = performance.now(); raf = requestAnimationFrame(step); };
  const stop = () => { running = false; cancelAnimationFrame(raf); };

  resize();
  new ResizeObserver(() => resize()).observe(root);
  new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop())).observe(root);
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
}

document.querySelectorAll("[data-lava]").forEach(init);
