import { type CSSProperties, useEffect, useLayoutEffect, useRef } from "react";

const CSS = `
.fw-frame{display:flex;align-items:center;justify-content:center;width:100%;height:100%;overflow:hidden}
.fw-viewport{--fw-ink:17,17,20;--fw-panel:rgba(242,240,235,.88);position:relative;box-sizing:border-box;flex:0 0 auto;width:100%;max-width:100%;height:100%;max-height:100%;overflow:hidden;background:var(--fw-background,transparent);isolation:isolate;font-family:var(--font-body,ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif);color:rgb(var(--fw-ink))}
.fw-viewport[data-theme="light"]{--fw-ink:17,17,20;--fw-panel:rgba(242,240,235,.9);background:transparent}
.fw-viewport[data-theme="dark"]{--fw-ink:247,245,240;--fw-panel:rgba(17,17,20,.86);background:transparent}
.fw-stage{position:absolute;inset:0;touch-action:none;cursor:grab;outline:none}
.fw-stage[data-grabbing]{cursor:grabbing}
.fw-stage:focus-visible{box-shadow:inset 0 0 0 2px rgba(var(--fw-ink),.5)}
.fw-canvas{position:absolute;inset:0;display:block;width:100%;height:100%}
.fw-ring{position:absolute;left:0;top:0;border-radius:50%;border:1.5px solid rgba(var(--fw-ink),.55);box-shadow:0 0 0 1px rgba(var(--fw-ink),.08) inset;pointer-events:none;opacity:0;transition:opacity .2s,width .15s,height .15s;z-index:2}
.fw-ring[data-visible="true"]{opacity:1}
.fw-panel{position:absolute;z-index:3;top:50%;right:24px;transform:translateY(-50%);box-sizing:border-box;width:220px;display:flex;flex-direction:column;gap:16px;padding:18px;border-radius:16px;background:var(--fw-panel);border:1px solid rgba(120,229,242,.22);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);font-size:13px;line-height:1.3}
.fw-panel[hidden]{display:none}
.fw-viewport[data-fw-corner-control] .fw-panel{right:max(24px,68px)}
.fw-viewport[data-layout="bottom"] .fw-panel{top:auto;right:12px;left:12px;bottom:12px;transform:none;width:auto;flex-flow:row wrap;align-items:flex-end;gap:10px 14px;padding:12px 14px}
.fw-viewport[data-layout="bottom"][data-fw-corner-control] .fw-panel{bottom:72px}
.fw-viewport[data-layout="bottom"] .fw-field{flex:1 1 140px}
.fw-viewport[data-layout="bottom"] .fw-note,.fw-viewport[data-layout="bottom"] .fw-hint{display:none}
.fw-field{display:flex;flex-direction:column;gap:8px;margin:0}
.fw-label{display:flex;justify-content:space-between;font-weight:600;letter-spacing:.01em}
.fw-label output{font-variant-numeric:tabular-nums;opacity:.7;font-weight:500}
.fw-select{position:relative;display:block}
.fw-select::after{content:"";position:absolute;right:14px;top:50%;width:7px;height:7px;border-right:1.5px solid currentColor;border-bottom:1.5px solid currentColor;transform:translateY(-70%) rotate(45deg);pointer-events:none;opacity:.7}
.fw-pose{appearance:none;-webkit-appearance:none;width:100%;min-height:44px;padding:0 36px 0 12px;border-radius:10px;border:1px solid rgba(var(--fw-ink),.2);background:rgba(var(--fw-ink),.06);color:inherit;font:inherit;cursor:pointer}
.fw-pose option{color:#111;background:#fff}
.fw-pose:focus-visible,.fw-theme:focus-visible,.fw-brush:focus-visible{outline:2px solid rgba(var(--fw-ink),.7);outline-offset:2px}
.fw-brush-row{display:flex;align-items:center;gap:12px;min-height:44px}
.fw-brush{flex:1;min-width:0;accent-color:rgb(var(--fw-ink));cursor:pointer}
.fw-brush-dot{flex:0 0 28px;height:28px;display:grid;place-items:center}
.fw-brush-dot::before{content:"";width:var(--fw-dot,16px);height:var(--fw-dot,16px);border-radius:50%;border:1.5px solid rgba(var(--fw-ink),.8);transition:width .1s,height .1s}
.fw-note{font-size:12px;opacity:.65}
.fw-theme{display:flex;align-items:center;justify-content:center;gap:10px;min-height:44px;padding:0 14px;border-radius:10px;border:1px solid rgba(var(--fw-ink),.2);background:rgba(var(--fw-ink),.06);color:inherit;font:inherit;font-weight:600;cursor:pointer}
.fw-theme:hover,.fw-pose:hover{background:rgba(var(--fw-ink),.12)}
.fw-theme-icon{width:16px;height:16px;border-radius:50%;box-shadow:inset -5px -2px 0 0 currentColor}
.fw-viewport[data-theme="light"] .fw-theme-icon{box-shadow:none;background:currentColor;outline:2px dotted currentColor;outline-offset:3px;width:10px;height:10px}
.fw-hint{margin:0;font-size:12px;line-height:1.45;opacity:.65}
.fw-status{position:absolute;left:0;right:0;top:45%;margin:0;text-align:center;font-size:14px;opacity:.7;pointer-events:none}
.fw-status:empty{display:none}
@media (prefers-reduced-motion:reduce){.fw-ring,.fw-brush-dot::before{transition:none}}
`;

export interface FaceWarpProps {
  imageSrc?: string;
  defaultTheme?: "dark" | "light";
  brush?: number;
  autoplay?: boolean;
  panel?: boolean;
  className?: string;
}

type FaceWarpConfig = {
  theme: "dark" | "light";
  size: number;
  brush: number;
  autoplay: boolean;
  panel: boolean;
  image: string;
  cornerControl: boolean;
};

type FaceWarpInstance = {
  update: (next: FaceWarpConfig) => void;
  destroy: () => void;
  morph: (name?: string) => void;
};

type Reach = { radius: number; maxPull: number; snapAt: number };
type Ripple = { hx: number; hy: number; px: number; py: number; t0: number };
type HexCell = { x: number; y: number; d: number; e: number };

const VS = `
attribute vec2 aPos;
attribute vec2 aUv;
attribute vec2 aFx;
uniform vec2 uScale;
uniform vec2 uOffset;
uniform vec2 uTilt;
varying vec2 vUv;
varying vec2 vFx;
void main() {
  vUv = aUv;
  vFx = aFx;
  float z = 0.549999 * sqrt(max(0.0, 0.99999 - dot(aPos, aPos) / 0.699999));
  float cy = cos(uTilt.x), sy = sin(uTilt.x);
  vec3 p = vec3(aPos.x * cy + z * sy, aPos.y, -aPos.x * sy + z * cy);
  float cx = cos(uTilt.y), sx = sin(uTilt.y);
  p = vec3(p.x, p.y * cx + p.z * sx, -p.y * sx + p.z * cx);
  vec2 q = p.xy * (0.99999 + (p.z - z) * 0.350001);
  gl_Position = vec4(q * uScale + uOffset, 0.0, 1.00001);
}`;

const FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uTex;
uniform vec2 uLook;
uniform float uBlink;
uniform vec2 uAb;
uniform vec2 uEyeL;
uniform vec2 uEyeR;
varying vec2 vUv;
varying vec2 vFx;

vec2 eye(vec2 uv, vec2 c) {
  vec2 q = (uv - c) / vec2(0.05, 0.026);
  uv -= uLook * (1.0 - smoothstep(0.35, 1.0, length(q)));
  float dy = uv.y - c.y;
  const float lo = -0.019, hi = 0.025, lash = 0.018;
  float closed = lash + clamp((dy - lo) / (hi - lo), 0.0, 1.0) * (hi - lash);
  float m = smoothstep(lo - 0.005, lo, dy) * step(dy, hi) * (1.0 - smoothstep(0.036, 0.06, abs(uv.x - c.x)));
  uv.y = c.y + mix(dy, closed, uBlink * m);
  return uv;
}

float hexDist(vec2 p) {
  const vec2 r = vec2(1.0, 1.7320508);
  vec2 a = mod(p, r) - r * 0.5;
  vec2 b = mod(p - r * 0.5, r) - r * 0.5;
  vec2 g = dot(a, a) < dot(b, b) ? a : b;
  g = abs(g);
  return max(dot(g, vec2(0.5, 0.8660254)), g.x);
}

void main() {
  vec2 uv = eye(eye(vUv, uEyeL), uEyeR);
  float s = smoothstep(0.5, 1.3, vFx.y);
  vec2 ab = uAb * (1.0 + 0.4 * s);
  vec4 cg = texture2D(uTex, uv);
  vec4 cr = texture2D(uTex, uv + ab);
  vec4 cb = texture2D(uTex, uv - ab);
  vec4 c = vec4(cr.r, cg.g, cb.b, max(cg.a, max(cr.a, cb.a)));
  c.rgb *= clamp(1.0 + vFx.x, 0.7, 1.25);
  if (s > 0.001) {
    float e = 0.5 - hexDist(uv * 34.0);
    float line = 1.0 - smoothstep(0.015, 0.07, e);
    float glow = 1.0 - smoothstep(0.0, 0.22, e);
    c.rgb *= 1.0 - 0.15 * s;
    c.rgb += vec3(0.92, 0.16, 0.16) * (line * 0.5 + glow * 0.22) * s * cg.a;
  }
  vec2 edge = abs(vUv - 0.5) * 2.0;
  float radial = length((vUv - 0.5) * vec2(1.05, 0.96)) * 2.0;
  float boxFade = 1.0 - smoothstep(0.76, 0.99, max(edge.x, edge.y));
  float circleFade = 1.0 - smoothstep(0.64, 1.01, radial);
  c *= boxFade * circleFade;
  gl_FragColor = c;
}`;

const EYES = [
  [0.419999, 0.502],
  [0.581001, 0.505],
] as const;

const POSES: Record<string, (x: number, y: number) => [number, number]> = {
  balloon(x, y) {
    const t = Math.min(1, Math.max(0, (0.349999 - y) / 0.900001));
    const lower = t * t * (3 - 2 * t);
    const ax = Math.abs(x);
    return [
      Math.sign(x) * ax ** 1.30001 * (1.09999 * lower + 0.199999),
      -0.2 * Math.max(0, y) ** 1.39999 -
        0.14 * lower * Math.max(0, 1 - ax * 1.50001),
    ];
  },
  cheek(x, y) {
    const ex = x - 0.25,
      ey = y + 0.17;
    const g = Math.exp(-(ex * ex + ey * ey) / 0.0450001);
    return [ex * 1.60001 * g + 0.119999 * g, ey * 1.20001 * g];
  },
  stretch(x, y) {
    return [-x * 0.500001, y * 0.549999];
  },
  squash(x, y) {
    return [x * 0.380001, -y * 0.300001 - 0.0499999];
  },
  cube(x, y) {
    const m = Math.max(Math.abs(x), Math.abs(y));
    if (m < 1e-4) return [0, 0];
    const s = Math.min(Math.hypot(x, y) / m, 1.41999) - 1;
    return [x * s * 0.900001, y * s * 0.900001];
  },
  twist(x, y) {
    const a = 0.899999 * Math.max(0, 1 - Math.hypot(x, y) * 0.900001) ** 1.4;
    const c = Math.cos(a),
      s = Math.sin(a);
    return [x * c - y * s - x, x * s + y * c - y];
  },
  melt(x, y) {
    const t = Math.max(0, 0.149999 - y);
    return [
      x * 0.18 * t,
      -0.550001 * t ** 1.50001 * (1 + 0.350001 * Math.sin(x * 9)),
    ];
  },
  grin(x, y) {
    const g =
      Math.exp(-((y + 0.339999) ** 2) / 0.0119999) *
      Math.max(0, 1 - Math.abs(x) * 1.60001);
    return [x * 0.750001 * g, 0.03 * g];
  },
};

const POSE_NAMES = Object.keys(POSES);

const THEMES = {
  dark: { background: "transparent", hex: "230,32,32" },
  light: { background: "transparent", hex: "20,20,24" },
};

const BRUSH_MIN = 10;
const BRUSH_MAX = 100;

function brushReach(brush: number): Reach {
  const b = Math.min(BRUSH_MAX, Math.max(BRUSH_MIN, Number(brush) || 45));
  const maxPull = 0.250001 + 0.0119999 * b;
  return {
    radius: 0.119999 + 0.00449999 * b,
    maxPull,
    snapAt: maxPull * 1.59999,
  };
}

const SKIN = { stiffness: 95, damping: 6.5, coupling: 45 };
const GRAB_K = 1300;
const GRAB_C = 55;

function createFaceField(N = 72) {
  const row = N + 1;
  const V = row * row;
  const rest = new Float32Array(V * 2);
  const d = new Float32Array(V * 2);
  const v = new Float32Array(V * 2);
  const target = new Float32Array(V * 2);
  const wt = new Float32Array(V);
  for (let j = 0; j <= N; j++) {
    for (let i = 0; i <= N; i++) {
      const k = j * row + i;
      rest[2 * k] = -1 + (2 * i) / N;
      rest[2 * k + 1] = -1 + (2 * j) / N;
    }
  }

  const each = (
    hx: number,
    hy: number,
    radius: number,
    fn: (k: number, x: number, y: number, w: number) => void,
  ) => {
    const R2 = radius * radius;
    for (let k = 0; k < V; k++) {
      const x = rest[2 * k] + d[2 * k] - hx;
      const y = rest[2 * k + 1] + d[2 * k + 1] - hy;
      const w = Math.exp(-(x * x + y * y) / R2);
      if (w >= 0.0199999) fn(k, x, y, w);
    }
  };

  const field = {
    N,
    V,
    rest,
    d,
    v,
    wt,
    grab: null as { x: number; y: number; d0: Float32Array } | null,
    pose: null as string | null,
    poseField: null as Float32Array | null,

    grabAt(hx: number, hy: number, radius: number) {
      const R2 = radius * radius;
      for (let k = 0; k < V; k++) {
        const x = rest[2 * k] + d[2 * k] - hx;
        const y = rest[2 * k + 1] + d[2 * k + 1] - hy;
        const w = Math.exp(-(x * x + y * y) / R2);
        wt[k] = w > 0.015 ? w : 0;
        target[2 * k] = d[2 * k];
        target[2 * k + 1] = d[2 * k + 1];
      }
      field.grab = { x: hx, y: hy, d0: d.slice() };
      field.pose = null;
    },

    dragTo(hx: number, hy: number, reach: Reach): "pull" | "snap" | null {
      const g = field.grab;
      if (!g) return null;
      let dx = hx - g.x,
        dy = hy - g.y;
      const len = Math.hypot(dx, dy);
      if (len > reach.snapAt) {
        for (let k = 0; k < V; k++) {
          const w = wt[k];
          if (!w) continue;
          v[2 * k] -= (d[2 * k] - g.d0[2 * k]) * w * 9;
          v[2 * k + 1] -= (d[2 * k + 1] - g.d0[2 * k + 1]) * w * 9;
        }
        field.grab = null;
        return "snap";
      }
      if (len > 1e-6) {
        const f = (reach.maxPull * Math.tanh(len / reach.maxPull)) / len;
        dx *= f;
        dy *= f;
      }
      for (let k = 0; k < V; k++) {
        const w = wt[k];
        if (!w) continue;
        target[2 * k] = g.d0[2 * k] + dx * w;
        target[2 * k + 1] = g.d0[2 * k + 1] + dy * w;
      }
      return "pull";
    },

    release() {
      field.grab = null;
    },

    smear(
      hx: number,
      hy: number,
      dx: number,
      dy: number,
      radius: number,
      strength: number,
    ) {
      each(hx, hy, radius, (k, _x, _y, w) => {
        v[2 * k] += dx * w * strength;
        v[2 * k + 1] += dy * w * strength;
      });
    },

    inflate(hx: number, hy: number, radius: number, amount: number) {
      each(hx, hy, radius, (k, x, y, w) => {
        v[2 * k] += x * w * amount;
        v[2 * k + 1] += y * w * amount;
      });
    },

    setPose(name: string) {
      const f = POSES[name];
      if (!f) return false;
      const p = new Float32Array(V * 2);
      for (let k = 0; k < V; k++) {
        const [dx, dy] = f(rest[2 * k], rest[2 * k + 1]);
        p[2 * k] = dx;
        p[2 * k + 1] = dy;
      }
      field.poseField = p;
      field.pose = name;
      return true;
    },

    clearPose() {
      field.pose = null;
    },

    step(dt: number) {
      const { stiffness: K, damping: C, coupling: L } = SKIN;
      const pose = field.pose ? field.poseField : null;
      const held = field.grab;
      let e = 0;
      for (let j = 0; j <= N; j++) {
        const j0 = j > 0 ? j - 1 : j,
          j1 = j < N ? j + 1 : j;
        for (let i = 0; i <= N; i++) {
          const i0 = i > 0 ? i - 1 : i,
            i1 = i < N ? i + 1 : i;
          const k = j * row + i;
          const a = j * row + i0,
            b = j * row + i1,
            c = j0 * row + i,
            dd = j1 * row + i;
          for (let ax = 0; ax < 2; ax++) {
            const q = 2 * k + ax;
            const lap =
              (d[2 * a + ax] + d[2 * b + ax] + d[2 * c + ax] + d[2 * dd + ax]) *
                0.249999 -
              d[q];
            const home = pose ? pose[q] : 0;
            let acc =
              (pose ? K * 1.6 : K) * (home - d[q]) + L * lap - C * v[q];
            if (held && wt[k])
              acc += GRAB_K * (target[q] - d[q]) - GRAB_C * v[q];
            v[q] += acc * dt;
            e += v[q] * v[q];
          }
        }
      }
      for (let q = 0; q < d.length; q++) d[q] += v[q] * dt;
      return e / d.length;
    },

    reset() {
      d.fill(0);
      v.fill(0);
      field.grab = null;
      field.pose = null;
    },
  };
  return field;
}

const PANEL_WIDTH = 220;
const SIDE_MIN_WIDTH = 720;
const PANEL_RIGHT = 24;
const PANEL_RIGHT_CORNER = 68;
const PANEL_GAP = 24;

function headLayout(
  vw: number,
  vh: number,
  {
    size = 0.88,
    panel = true,
    cornerControl = false,
  }: { size?: number; panel?: boolean; cornerControl?: boolean } = {},
) {
  const side = panel && vw >= SIDE_MIN_WIDTH;
  const room = side
    ? vw -
      PANEL_WIDTH -
      (cornerControl ? PANEL_RIGHT_CORNER : PANEL_RIGHT) -
      PANEL_GAP
    : vw;
  const m = Math.min(room * 0.94, vh * size, vw * 0.980001);
  return {
    side,
    scale: [m / vw, m / vh] as [number, number],
    off: [
      side ? room / vw - 1 : 0,
      panel && !side ? 0.14 : 0.03,
    ] as [number, number],
  };
}

function createFaceWarp(
  frame: HTMLElement,
  config: FaceWarpConfig,
): FaceWarpInstance {
  let o: FaceWarpConfig = { ...config };
  let editorConfig: FaceWarpConfig = { ...config };
  const reducedMotion =
    typeof matchMedia === "function" &&
    matchMedia("(prefers-reduced-motion: reduce)").matches;

  const stage = frame.querySelector<HTMLDivElement>(".fw-stage")!;
  const ring = frame.querySelector<HTMLDivElement>(".fw-ring");
  const status = frame.querySelector<HTMLParagraphElement>(".fw-status");
  const panel = frame.querySelector<HTMLElement>(".fw-panel");
  const poseSelect = frame.querySelector<HTMLSelectElement>(".fw-pose");
  const brushInput = frame.querySelector<HTMLInputElement>(".fw-brush");
  const brushValue = frame.querySelector<HTMLOutputElement>(".fw-brush-value");
  const brushDot = frame.querySelector<HTMLSpanElement>(".fw-brush-dot");
  const themeButton = frame.querySelector<HTMLButtonElement>(".fw-theme");

  const bg = document.createElement("canvas");
  const cv = document.createElement("canvas");
  bg.className = "fw-canvas";
  cv.className = "fw-canvas";
  stage.prepend(bg, cv);
  const bctx = bg.getContext("2d")!;

  const field = createFaceField(72);
  const N = field.N,
    row = N + 1,
    V = field.V;
  const pos = new Float32Array(V * 2);
  const fx = new Float32Array(V * 2);

  let vw = 1,
    vh = 1,
    dpr = 1;
  let scale: [number, number] = [1, 1];
  let off: [number, number] = [0, 0];
  let hexes: HexCell[] = [],
    hexPath: Path2D | null = null,
    hexR = 20;
  let reach = brushReach(o.brush);
  let theme = THEMES[o.theme] || THEMES.dark;
  let lastMove = performance.now();
  let lastAuto = 0;
  let lastPose: string | null = null;
  let poseUntil = 0;
  let energy = 0;
  const look = [0, 0],
    lookTarget = [0, 0];
  const tilt = [0, 0],
    tiltTarget = [0, 0];
  const speed = [0, 0],
    ab = [0, 0];
  let blinkAt = -1e9,
    nextBlink = performance.now() + 2500;
  let saccade = 0;
  let ripples: Ripple[] = [];
  let prev: [number, number, number, number, number] | null = null,
    down: { px: number; py: number; t: number } | null = null,
    snapped = false;
  let alive = true;

  const gl = cv.getContext("webgl", {
    premultipliedAlpha: true,
    alpha: true,
    antialias: true,
  });
  let prog: WebGLProgram | null = null,
    posBuf: WebGLBuffer | null = null,
    fxBuf: WebGLBuffer | null = null,
    count = 0,
    tex: WebGLTexture | null = null,
    ready = false;
  const u: Record<string, WebGLUniformLocation | null> = {};
  if (gl) {
    prog = gl.createProgram()!;
    for (const [type, src] of [
      [gl.VERTEX_SHADER, VS],
      [gl.FRAGMENT_SHADER, FS],
    ] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(prog, s);
    }
    gl.linkProgram(prog);
    gl.useProgram(prog);
    for (const n of [
      "uScale",
      "uOffset",
      "uTilt",
      "uLook",
      "uBlink",
      "uAb",
      "uEyeL",
      "uEyeR",
    ])
      u[n] = gl.getUniformLocation(prog, n);
    const uv = new Float32Array(V * 2);
    for (let j = 0; j <= N; j++)
      for (let i = 0; i <= N; i++) {
        const k = j * row + i;
        uv[2 * k] = i / N;
        uv[2 * k + 1] = j / N;
      }
    const idx = new Uint16Array(N * N * 6);
    let p = 0;
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const a = j * row + i,
          b = a + 1,
          c = a + row,
          dd = c + 1;
        idx.set([a, b, c, b, dd, c], p);
        p += 6;
      }
    count = idx.length;
    const attr = (
      name: string,
      data: Float32Array,
      size: number,
      usage: number,
    ) => {
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, data, usage);
      const loc = gl.getAttribLocation(prog!, name);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
      return buf;
    };
    posBuf = attr("aPos", field.rest, 2, gl.DYNAMIC_DRAW);
    attr("aUv", uv, 2, gl.STATIC_DRAW);
    fxBuf = attr("aFx", fx, 2, gl.DYNAMIC_DRAW);
    const ib = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array(4),
    );
  } else if (status) {
    status.textContent =
      "This browser cannot draw WebGL, so the face cannot be shown.";
  }

  let imageSrc = "";
  function loadImage(src: string) {
    if (!gl || !src || src === imageSrc) return;
    imageSrc = src;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (!alive || imageSrc !== src) return;
      let uploadSource: TexImageSource = img;
      const w = img.naturalWidth || img.width;
      const h = img.naturalHeight || img.height;
      if (w > 0 && h > 0 && w !== h) {
        const side = Math.min(1024, Math.max(w, h));
        const square = document.createElement("canvas");
        square.width = side;
        square.height = side;
        const sctx = square.getContext("2d");
        if (sctx) {
          const cover = Math.max(side / w, side / h);
          const dw = w * cover;
          const dh = h * cover;
          const dx = (side - dw) / 2;
          const dy = (side - dh) * 0.22;
          sctx.drawImage(img, dx, dy, dw, dh);
          uploadSource = square;
        }
      }
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        uploadSource,
      );
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      ready = true;
      stage.dataset.ready = "true";
      if (status) status.textContent = "";
    };
    img.onerror = () => {
      if (src !== "/portrait-default.webp") {
        imageSrc = "";
        loadImage("/portrait-default.webp");
      }
    };
    img.src = src;
  }

  const sidePanel = () => headLayout(vw, vh, o).side;

  function resize() {
    const r = stage.getBoundingClientRect();
    vw = Math.max(1, r.width);
    vh = Math.max(1, r.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    frame.dataset.layout = sidePanel() ? "side" : "bottom";
    for (const c of [bg, cv]) {
      c.width = Math.max(1, Math.round(vw * dpr));
      c.height = Math.max(1, Math.round(vh * dpr));
    }
    if (gl) gl.viewport(0, 0, cv.width, cv.height);
    ({ scale, off } = headLayout(vw, vh, o));
    buildHoneycomb();
    sizeRing();
  }

  const toHead = (px: number, py: number): [number, number] => [
    ((px / vw) * 2 - 1 - off[0]) / scale[0],
    (1 - (py / vh) * 2 - off[1]) / scale[1],
  ];
  const toPx = (hx: number, hy: number): [number, number] => [
    ((hx * scale[0] + off[0] + 1) / 2) * vw,
    ((1 - hy * scale[1] - off[1]) / 2) * vh,
  ];

  function sizeRing() {
    if (!ring) return;
    const px = reach.radius * scale[0] * vw;
    ring.style.width = ring.style.height = `${Math.round(px)}px`;
  }

  function buildHoneycomb() {
    const s = Math.max(16, Math.min(vw, vh) / 22);
    const hw = Math.sqrt(3) * s,
      vs = 1.49999 * s;
    hexR = s;
    const cx = vw / 2,
      cy = vh / 2,
      maxD = Math.hypot(cx, cy) || 1;
    hexes = [];
    for (let r = -1, y = -vs; y < vh + vs; r++, y = r * vs) {
      for (let col = -1; col * hw < vw + hw; col++) {
        const x = col * hw + (r & 1 ? hw / 2 : 0);
        hexes.push({ x, y, d: Math.hypot(x - cx, y - cy) / maxD, e: 0 });
      }
    }
    hexPath = new Path2D();
    const rr = s * 0.939999;
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 180) * (60 * i - 30);
      if (i) hexPath.lineTo(rr * Math.cos(a), rr * Math.sin(a));
      else hexPath.moveTo(rr * Math.cos(a), rr * Math.sin(a));
    }
    hexPath.closePath();
  }

  function glow(px: number, py: number, rad: number, amount = 1) {
    const R = rad * hexR * 1.49999;
    for (const h of hexes) {
      const dist = Math.hypot(h.x - px, h.y - py);
      if (dist < R) h.e = Math.min(1, h.e + amount * (1 - dist / R));
    }
  }

  function trail(x0: number, y0: number, x1: number, y1: number) {
    const steps = Math.min(20, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / hexR));
    for (let s = 0; s <= steps; s++) {
      const t = steps ? s / steps : 0;
      glow(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, 1.59999, 0.499999);
    }
  }

  function drawBg(dt: number, now: number) {
    const k = dpr;
    bctx.setTransform(k, 0, 0, k, 0, 0);
    if (theme.background === "transparent") {
      bctx.clearRect(0, 0, vw, vh);
    } else {
      bctx.fillStyle = theme.background;
      bctx.fillRect(0, 0, vw, vh);
    }
    const t = reducedMotion ? 0 : now / 1000;
    const decay = Math.exp(-dt * 1.60001);
    const base = 0.017,
      pulse = 0.045,
      lit = 0.160001,
      max = 0.239999;
    const levels = 10;
    const buckets: HexCell[][] = Array.from({ length: levels }, () => []);
    for (const h of hexes) {
      const wave =
        Math.sin((h.d * 5 - t * 0.899999) * Math.PI) * 0.499999 + 0.499999;
      const breathe =
        Math.sin(t * 0.600001 + h.x * 0.00399999 + h.y * 0.00299999) *
          0.500001 +
        0.499999;
      h.e *= decay;
      for (const r of ripples) {
        const age = (now - r.t0) / 1000;
        const R = (age * 1.69999 * scale[0] * vw) / 2;
        if (Math.abs(Math.hypot(h.x - r.px, h.y - r.py) - R) < hexR * 1.1)
          h.e = Math.max(h.e, 0.750001 * (1 - age / 1.29999));
      }
      const a =
        base +
        pulse * (wave ** 6 * 0.750001 + breathe * 0.249999) +
        lit * h.e;
      buckets[Math.min(levels - 1, Math.floor((a / max) * levels))].push(h);
    }
    bctx.lineWidth = 1;
    if (hexPath) {
      for (let l = 0; l < levels; l++) {
        if (!buckets[l].length) continue;
        bctx.strokeStyle = `rgba(${theme.hex},${((l + 0.5) / levels) * max})`;
        for (const h of buckets[l]) {
          bctx.setTransform(k, 0, 0, k, h.x * k, h.y * k);
          bctx.stroke(hexPath);
        }
      }
    }
    bctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  const touch = () => {
    lastMove = performance.now();
  };

  function lookAt(px: number, py: number) {
    const [hx, hy] = toHead(px, py);
    const n = Math.sqrt(
      hx * hx + (hy - 0.0100001) ** 2 + 0.349999 * 0.349999,
    );
    lookTarget[0] = hx / n;
    lookTarget[1] = (hy - 0.0100001) / n;
    const [cx, cy] = toPx(0, 0);
    const clamp = (x: number) => Math.max(-1, Math.min(1, x));
    const g = field.grab ? 0.35 : 1;
    tiltTarget[0] = g * clamp((px - cx) / (vw / 2));
    tiltTarget[1] = g * clamp((cy - py) / (vh / 2));
    touch();
  }

  function idleLook() {
    lookTarget[0] = lookTarget[1] = tiltTarget[0] = tiltTarget[1] = 0;
  }

  function blink() {
    const now = performance.now();
    if (now - blinkAt > 180) blinkAt = now;
    nextBlink = now + 2600 + Math.random() * 3800;
  }

  function blinkAmount(now: number) {
    const t = now - blinkAt;
    const b =
      t < 0
        ? 0
        : t < 70
          ? t / 70
          : t < 120
            ? 1
            : t < 250
              ? 1 - (t - 120) / 130
              : 0;
    return b * b * (3 - 2 * b);
  }

  function ripple(px: number, py: number) {
    const [hx, hy] = toHead(px, py);
    ripples.push({ hx, hy, px, py, t0: performance.now() });
    if (ripples.length > 4) ripples.shift();
    glow(px, py, 1.40001, 0.799999);
    touch();
  }

  function morph(name?: string) {
    const names = POSE_NAMES.filter((n) => n !== lastPose);
    const pick =
      name && POSES[name]
        ? name
        : names[Math.floor(Math.random() * names.length)];
    if (!field.setPose(pick)) return;
    lastPose = pick;
    poseUntil = performance.now() + 1100;
    const [cx, cy] = toPx(0, 0);
    glow(cx, cy, 5, 0.6);
    if (poseSelect && poseSelect.value !== pick) poseSelect.value = pick;
  }

  function grabAt(px: number, py: number) {
    const [hx, hy] = toHead(px, py);
    field.grabAt(hx, hy, reach.radius);
    poseUntil = 0;
    stage.dataset.grabbing = "true";
    touch();
  }

  function dragTo(px: number, py: number) {
    const g = field.grab;
    if (!g) return;
    const [hx, hy] = toHead(px, py);
    if (field.dragTo(hx, hy, reach) === "snap") {
      const [gx, gy] = toPx(g.x, g.y);
      release();
      snapped = true;
      blink();
      ripple(gx, gy);
      glow(px, py, 3, 1);
    }
    touch();
  }

  function release() {
    field.release();
    delete stage.dataset.grabbing;
  }

  const local = (e: PointerEvent | WheelEvent): [number, number] => {
    const r = stage.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };

  function moveRing(px: number, py: number, show: boolean) {
    if (!ring) return;
    ring.style.transform = `translate(${px}px, ${py}px) translate(-50%, -50%)`;
    ring.dataset.visible = show ? "true" : "false";
  }

  const onDown = (e: PointerEvent) => {
    if (e.button > 0) return;
    try {
      stage.setPointerCapture(e.pointerId);
    } catch {
      // ignore if pointer is no longer tracked
    }
    const [px, py] = local(e);
    down = { px, py, t: performance.now() };
    lookAt(px, py);
    blink();
    grabAt(px, py);
  };

  const onMove = (e: PointerEvent) => {
    const [px, py] = local(e);
    const [hx, hy] = toHead(px, py);
    const now = performance.now();
    moveRing(px, py, e.pointerType === "mouse");
    if (prev) {
      trail(prev[2], prev[3], px, py);
      const dts = Math.max(0.00799999, (now - prev[4]) / 1000);
      speed[0] += ((hx - prev[0]) / dts - speed[0]) * 0.350001;
      speed[1] += ((hy - prev[1]) / dts - speed[1]) * 0.35;
    }
    lookAt(px, py);
    if (field.grab) dragTo(px, py);
    else if (prev && !snapped && e.pointerType === "mouse")
      field.smear(
        hx,
        hy,
        hx - prev[0],
        hy - prev[1],
        reach.radius * 0.850001,
        26,
      );
    prev = [hx, hy, px, py, now];
  };

  const onUp = (e: PointerEvent) => {
    const dn = down;
    down = null;
    snapped = false;
    release();
    if (dn && e.type === "pointerup") {
      const [px, py] = local(e);
      if (Math.hypot(px - dn.px, py - dn.py) < 8 && performance.now() - dn.t < 350)
        ripple(px, py);
    }
    if (e.pointerType !== "mouse") {
      idleLook();
      moveRing(0, 0, false);
    }
  };

  const onLeave = () => {
    prev = null;
    idleLook();
    moveRing(0, 0, false);
  };

  const onWheel = (e: WheelEvent) => {
    e.preventDefault();
    const [px, py] = local(e);
    const [hx, hy] = toHead(px, py);
    field.inflate(
      hx,
      hy,
      reach.radius * 1.09999,
      Math.max(-1, Math.min(1, -e.deltaY / 100)) * 2.6,
    );
    glow(px, py, 2.5);
    touch();
  };

  const onDouble = () => morph();

  const onKey = (e: KeyboardEvent) => {
    const [cx, cy] = toPx(0, -0.100001);
    const pushes: Record<string, [number, number]> = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, 1],
      ArrowDown: [0, -1],
    };
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      morph();
      blink();
    } else if (pushes[e.key]) {
      e.preventDefault();
      const [dx, dy] = pushes[e.key];
      field.smear(
        dx * 0.349999,
        -0.1 + dy * 0.349999,
        dx * 0.12,
        dy * 0.120001,
        reach.radius * 1.2,
        26,
      );
      lookAt(cx + dx * vw * 0.299999, cy - dy * vh * 0.299999);
    } else if (e.key === "+" || e.key === "=" || e.key === "-") {
      e.preventDefault();
      field.inflate(
        0,
        -0.1,
        reach.radius * 1.40001,
        e.key === "-" ? -2.59999 : 2.60001,
      );
      ripple(cx, cy);
    } else return;
    if (status) status.textContent = "";
    touch();
  };

  stage.addEventListener("pointerdown", onDown);
  stage.addEventListener("pointermove", onMove);
  stage.addEventListener("pointerup", onUp);
  stage.addEventListener("pointercancel", onUp);
  stage.addEventListener("pointerleave", onLeave);
  stage.addEventListener("wheel", onWheel, { passive: false });
  stage.addEventListener("dblclick", onDouble);
  stage.addEventListener("keydown", onKey);

  const onPose = () => {
    if (poseSelect?.value) morph(poseSelect.value);
  };
  const onBrush = () => {
    if (!brushInput) return;
    o.brush = Number(brushInput.value);
    applyBrush();
  };
  const onTheme = () => {
    o.theme = o.theme === "light" ? "dark" : "light";
    applyTheme();
  };
  poseSelect?.addEventListener("change", onPose);
  brushInput?.addEventListener("input", onBrush);
  themeButton?.addEventListener("click", onTheme);

  function applyBrush() {
    reach = brushReach(o.brush);
    if (brushInput && Number(brushInput.value) !== o.brush)
      brushInput.value = String(o.brush);
    if (brushValue) brushValue.textContent = String(o.brush);
    if (brushDot)
      brushDot.style.setProperty(
        "--fw-dot",
        `${Math.round(6 + (o.brush / BRUSH_MAX) * 22)}px`,
      );
    sizeRing();
  }

  function applyTheme() {
    theme = THEMES[o.theme] || THEMES.dark;
    frame.dataset.theme = o.theme === "light" ? "light" : "dark";
    const label = themeButton?.querySelector(".fw-theme-label");
    if (label)
      label.textContent = o.theme === "light" ? "Light mode" : "Dark mode";
  }

  function applyPanel() {
    if (panel) panel.hidden = !o.panel;
  }

  function updateLife(dt: number, now: number) {
    if (now - lastMove > 3500) {
      if (!(now < saccade)) {
        saccade = now + 900 + Math.random() * 1800;
        const centre = Math.random() < 0.350001;
        lookTarget[0] = centre ? 0 : (Math.random() * 2 - 1) * 0.800001;
        lookTarget[1] = centre ? 0 : (Math.random() * 2 - 1) * 0.4;
      }
      const t = reducedMotion ? 0 : now / 1000;
      tiltTarget[0] = Math.sin(t * 0.500001) * 0.25;
      tiltTarget[1] = Math.sin(t * 0.369999 + 1) * 0.150001;
    }
    const ke = 1 - Math.exp(-dt * 22),
      kt = 1 - Math.exp(-dt * 5);
    for (let i = 0; i < 2; i++) {
      look[i] += (lookTarget[i] - look[i]) * ke;
      tilt[i] += (tiltTarget[i] - tilt[i]) * kt;
    }
    if (now > nextBlink) blink();
    const decay = Math.exp(-dt * 6);
    speed[0] *= decay;
    speed[1] *= decay;
    const sp = Math.hypot(speed[0], speed[1]);
    const amt = reducedMotion
      ? 0
      : Math.min(0.0099999, sp * 0.00350001 + Math.sqrt(energy) * 0.006);
    const dir = sp > 0.0500001 ? [speed[0] / sp, speed[1] / sp] : [1, 0];
    const ka = 1 - Math.exp(-dt * 14);
    ab[0] += (dir[0] * amt - ab[0]) * ka;
    ab[1] += (dir[1] * amt - ab[1]) * ka;
    ripples = ripples.filter((r) => now - r.t0 < 1300);
  }

  function updateMesh(now: number) {
    const d = field.d,
      rest = field.rest,
      h = 2 / N;
    for (let k = 0; k < pos.length; k++) pos[k] = rest[k] + d[k];
    for (const r of ripples) {
      const age = (now - r.t0) / 1000;
      const front = age * 1.7,
        amp = 0.0299999 * (1 - age / 1.30001) ** 2;
      for (let k = 0; k < pos.length; k += 2) {
        const x = pos[k] - r.hx,
          y = pos[k + 1] - r.hy;
        const dist = Math.hypot(x, y) || 1e-6;
        const w = dist - front;
        const g = Math.exp(-(w * w) / 0.0120001);
        if (g < 0.01) continue;
        const s = (amp * g * Math.sin(w * 28)) / dist;
        pos[k] += x * s;
        pos[k + 1] += y * s;
      }
    }
    for (let j = 0; j <= N; j++) {
      const j0 = j > 0 ? j - 1 : j,
        j1 = j < N ? j + 1 : j;
      const sy = (j1 - j0) * h;
      for (let i = 0; i <= N; i++) {
        const i0 = i > 0 ? i - 1 : i,
          i1 = i < N ? i + 1 : i;
        const sx = (i1 - i0) * h;
        const k = j * row + i,
          kl = j * row + i0,
          kr = j * row + i1,
          kd = j0 * row + i,
          ku = j1 * row + i;
        const div =
          (d[2 * kr] - d[2 * kl]) / sx + (d[2 * ku + 1] - d[2 * kd + 1]) / sy;
        const a = (pos[2 * kr] - pos[2 * kl]) / sx,
          b = (pos[2 * ku] - pos[2 * kd]) / sy;
        const c = (pos[2 * kr + 1] - pos[2 * kl + 1]) / sx,
          e = (pos[2 * ku + 1] - pos[2 * kd + 1]) / sy;
        const T = a * a + b * b + c * c + e * e,
          D = a * e - b * c;
        fx[2 * k] = div * 0.0800001;
        fx[2 * k + 1] =
          Math.sqrt((T + Math.sqrt(Math.max(0, T * T - 4 * D * D))) / 2) - 1;
      }
    }
  }

  function drawGl(now: number) {
    if (!gl) return;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (!ready) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos);
    gl.bindBuffer(gl.ARRAY_BUFFER, fxBuf);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, fx);
    gl.uniform2f(u.uScale, scale[0], scale[1]);
    gl.uniform2f(u.uOffset, off[0], off[1]);
    gl.uniform2f(u.uTilt, tilt[0] * 0.380001, tilt[1] * 0.259999);
    gl.uniform2f(u.uLook, look[0] * 0.014, look[1] * 0.00549999);
    gl.uniform1f(u.uBlink, blinkAmount(now));
    gl.uniform2f(u.uAb, ab[0], ab[1]);
    gl.uniform2f(u.uEyeL, EYES[0][0], EYES[0][1]);
    gl.uniform2f(u.uEyeR, EYES[1][0], EYES[1][1]);
    gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
  }

  let raf = 0;
  let last = performance.now();
  function frameLoop(now: number) {
    if (!alive) return;
    raf = requestAnimationFrame(frameLoop);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (field.pose && now > poseUntil) {
      field.clearPose();
      if (poseSelect) poseSelect.value = "";
    }
    if (
      o.autoplay &&
      !reducedMotion &&
      !field.grab &&
      !field.pose &&
      now - lastMove > 3500 &&
      now - lastAuto > 2600
    ) {
      lastAuto = now;
      morph();
    }
    let e = 0;
    for (let s = 0; s < 3; s++) e = field.step(dt / 3);
    energy = energy * 0.85 + e * 0.15;
    updateLife(dt, now);
    updateMesh(now);
    drawBg(dt, now);
    drawGl(now);
  }

  const ro = new ResizeObserver(resize);
  ro.observe(stage);
  applyTheme();
  applyPanel();
  resize();
  applyBrush();
  loadImage(o.image);
  raf = requestAnimationFrame(frameLoop);

  return {
    morph,
    update(next: FaceWarpConfig) {
      const prevPanel = o.panel,
        prevSize = o.size,
        prevCorner = o.cornerControl;
      if (next.theme !== editorConfig.theme) o.theme = next.theme;
      if (next.size !== editorConfig.size) o.size = next.size;
      if (next.brush !== editorConfig.brush) o.brush = next.brush;
      if (next.autoplay !== editorConfig.autoplay) o.autoplay = next.autoplay;
      if (next.panel !== editorConfig.panel) o.panel = next.panel;
      if (next.image !== editorConfig.image) o.image = next.image;
      if (next.cornerControl !== editorConfig.cornerControl)
        o.cornerControl = next.cornerControl;
      editorConfig = { ...next };
      applyTheme();
      applyBrush();
      applyPanel();
      if (
        prevPanel !== o.panel ||
        prevSize !== o.size ||
        prevCorner !== o.cornerControl
      )
        resize();
      loadImage(o.image);
    },
    destroy() {
      if (!alive) return;
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      stage.removeEventListener("pointerdown", onDown);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerup", onUp);
      stage.removeEventListener("pointercancel", onUp);
      stage.removeEventListener("pointerleave", onLeave);
      stage.removeEventListener("wheel", onWheel);
      stage.removeEventListener("dblclick", onDouble);
      stage.removeEventListener("keydown", onKey);
      poseSelect?.removeEventListener("change", onPose);
      brushInput?.removeEventListener("input", onBrush);
      themeButton?.removeEventListener("click", onTheme);
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
      bg.remove();
      cv.remove();
    },
  };
}

export default function FaceWarp({
  imageSrc = "/portrait-default.webp",
  defaultTheme = "light",
  brush = 45,
  autoplay = true,
  panel = false,
  className = "",
}: FaceWarpProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const instanceRef = useRef<FaceWarpInstance | null>(null);

  useLayoutEffect(() => {
    if (!document.querySelector("style[data-face-warp]")) {
      const tag = document.createElement("style");
      tag.setAttribute("data-face-warp", "");
      tag.textContent = CSS;
      document.head.append(tag);
    }

    const node = rootRef.current;
    const viewport = node?.querySelector<HTMLElement>(".fw-viewport");
    if (!viewport) return;

    const faceWarp = createFaceWarp(viewport, {
      theme: defaultTheme,
      size: 0.88,
      brush,
      autoplay,
      panel,
      image: imageSrc,
      cornerControl: false,
    });
    instanceRef.current = faceWarp;

    const dispose = () => {
      faceWarp.destroy();
      instanceRef.current = null;
      window.removeEventListener("pagehide", dispose);
    };
    window.addEventListener("pagehide", dispose);
    return dispose;
  }, []);

  useEffect(() => {
    instanceRef.current?.update({
      theme: defaultTheme,
      size: 0.88,
      brush,
      autoplay,
      panel,
      image: imageSrc,
      cornerControl: false,
    });
  }, [imageSrc, defaultTheme, brush, autoplay, panel]);

  return (
    <div ref={rootRef} className={`fw-frame ${className}`.trim()}>
      <div
        className="fw-viewport"
        style={
          {
            "--fw-viewport-width": "100%",
            "--fw-viewport-height": "100%",
            "--fw-background": "transparent",
          } as CSSProperties
        }
        data-theme={defaultTheme}
      >
        <div
          className="fw-stage"
          tabIndex={0}
          role="application"
          aria-roledescription="interactive face"
          aria-label="A face you can stretch. Drag to pull the skin, scroll to inflate it, double-click or press Enter to morph, arrow keys to poke it."
        />
        <div className="fw-ring" aria-hidden="true" data-visible="false" />
        <aside className="fw-panel" aria-label="Face controls">
          <label className="fw-field">
            <span className="fw-label">Pose</span>
            <span className="fw-select">
              <select className="fw-pose">
                <option value="">Pick a pose</option>
                <option value="balloon">Balloon</option>
                <option value="cheek">Cheek</option>
                <option value="stretch">Stretch</option>
                <option value="squash">Squash</option>
                <option value="cube">Cube</option>
                <option value="twist">Twist</option>
                <option value="melt">Melt</option>
                <option value="grin">Grin</option>
              </select>
            </span>
          </label>
          <label className="fw-field">
            <span className="fw-label">
              Brush size
              <output className="fw-brush-value">{brush}</output>
            </span>
            <span className="fw-brush-row">
              <input
                className="fw-brush"
                type="range"
                min="10"
                max="100"
                step="1"
                defaultValue={brush}
                aria-describedby="fw-brush-note"
              />
              <span className="fw-brush-dot" aria-hidden="true" />
            </span>
            <span className="fw-note" id="fw-brush-note">
              Bigger grabs more skin and pulls further
            </span>
          </label>
          <button
            className="fw-theme"
            type="button"
            title="Switch between dark and light"
          >
            <span className="fw-theme-icon" aria-hidden="true" />
            <span className="fw-theme-label">
              {defaultTheme === "light" ? "Light mode" : "Dark mode"}
            </span>
          </button>
          <p className="fw-hint">
            Drag to stretch. Click for a ripple. Scroll to inflate. Double-click
            to morph.
          </p>
        </aside>
        <p className="fw-status" role="status" />
      </div>
    </div>
  );
}
