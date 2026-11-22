'use client';

import { useEffect, useRef } from 'react';

/**
 * The stage behind every page: one cloud of points drawn with raw WebGL (no 3D library),
 * that reshapes itself as the page scrolls. Sections mark the shape they want with
 * `data-scene="0…4"`:
 *
 *   0 terrain (a rolling plain under a sun)      1 globe    2 ringed core
 *   3 lattice (a wireframe cube)                 4 spiral galaxy
 *
 * All five shapes live in the same vertex buffer; the vertex shader blends between two of
 * them, so a morph costs nothing on the CPU. The canvas is decorative and hidden from
 * assistive tech; with reduced motion it draws still frames that only change with scroll.
 */

const VERT = `
attribute vec3 aA, aB, aC, aD, aE;
attribute vec4 aR;
uniform float uT, uP, uAspect, uPx, uScale, uSide, uGain;
uniform vec2 uMouse;
uniform vec3 uPointer;
varying float vAlpha;
varying float vWarm;

float w(float s, float k) { return max(0., 1. - abs(s - k)); }
vec3 rotY(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z); }
vec3 rotX(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(p.x, c * p.y - s * p.z, s * p.y + c * p.z); }

void main() {
  // Each point leaves a little earlier or later than its neighbours, so shapes pour into each other.
  float s = clamp(uP + (aR.x - .5) * .34 * sin(3.14159 * fract(uP)), 0., 4.);
  float f = fract(s);
  s = floor(s) + f * f * (3. - 2. * f);
  float wA = w(s, 0.), wB = w(s, 1.), wC = w(s, 2.), wD = w(s, 3.), wE = w(s, 4.);

  // Terrain: three travelling waves.
  vec3 a = aA;
  float h = sin(a.x * .55 + uT * .35) * .34 + sin(a.z * .9 - uT * .5 + a.x * .35) * .26 + sin((a.x - a.z) * 1.9 + uT * .7) * .07;
  float sun = step(-1.2, aA.y);
  a.y += h * (1. - sun);
  // The sun: a turning ball of embers, to one side on wide screens and overhead on phones.
  float narrow = 1. - step(.01, abs(uSide));
  vec3 sl = rotX(rotY(aA * mix(1., .8, narrow), uT * .1 + uMouse.x * 1.7), .35 + uMouse.y * .9);
  a = mix(a, vec3(uSide * 1.55, .62 + narrow * 1.15, -1.4), sun);

  // Sphere breathes; the others only turn.
  vec3 b = aB * (1. + .035 * sin(aB.y * 3. + uT * .9));
  vec3 solid = (wB * b + wC * aC + wD * aD + wE * aE) * uScale;
  solid = rotY(solid, uT * .07 + wD * .6 + uMouse.x * 1.1);
  solid = rotX(solid, wB * .32 + wD * .42 + uMouse.y * .55);
  float face = mix(1., mix(.28, 1., smoothstep(-1.5, 1.5, solid.z)), 1. - wA);
  face *= mix(1., mix(.22, 1., smoothstep(-1.05, 1.05, sl.z)), sun * wA);

  /*
   * Every point is an anchor plus a local offset. The anchor (where its shape sits in the
   * scene) is projected normally; the offset is projected as if the shape were on the lens
   * axis. Projected in one piece, a ball off to the side of a wide screen comes out egg-shaped.
   */
  vec3 anchor = a * wA + vec3(uSide * (wB * 1. - wC * .15 + wD * 1.05), wC * .15 + wE * .1, 0.);
  float mid = 4. * f * (1. - f);
  vec3 local = sl * sun * wA + solid
    // Turbulence while travelling between two shapes.
    + mid * .55 * vec3(sin(aR.y * 43. + uT * .8), cos(aR.z * 37. + uT), sin(aR.w * 29. - uT * .6));

  anchor = rotX(rotY(anchor, uMouse.x * .07), -uMouse.y * .045);
  anchor.z -= 6.;
  float dA = -anchor.z;
  float d = max(.05, dA - local.z);

  // Depth of field: points off the focal plane grow and fade, like out-of-focus lights.
  float blur = abs(d - 6.) * mix(.13, .06, wA);
  float size = (.9 + aR.y * 1.5) * (1. + blur * 1.7) * (1. + wA * .5);
  // The pointer pushes nearby points aside and heats them up, so the cloud can be played with.
  vec2 ndc = (anchor.xy / dA + local.xy / d) * vec2(2.4142 / uAspect, 2.4142);
  vec2 away = (ndc - uPointer.xy) * vec2(uAspect, 1.);
  float near = exp(-dot(away, away) * 7.) * uPointer.z;
  ndc += normalize(away + 1e-5) / vec2(uAspect, 1.) * near * .2;
  gl_PointSize = max(1., uPx * size * 5.2 / d) * (1. + near * .9);
  gl_Position = vec4(ndc * d, 0., d);

  float fog = smoothstep(17., 6., d) * smoothstep(.4, 2., d);
  vAlpha = uGain * fog * face * (.34 + aR.z * .5) * (1. + wA * 1.3) / (1. + blur * blur * 2.6);
  vAlpha *= 1. + near * 1.4;
  vWarm = max(near * .85, max(step(.9, aR.w), wA * max(sun * (.55 + aR.w * .45), smoothstep(.2, .62, h) * .9)));
}`;

const FRAG = `
precision mediump float;
uniform float uLight;
varying float vAlpha;
varying float vWarm;
void main() {
  float r = length(gl_PointCoord - .5);
  float a = smoothstep(.5, .05, r);
  // Dark theme: points of light that add up. Light theme: points of ink laid over the paper.
  vec3 glow = mix(vec3(.93, .91, .87), vec3(1., .38, .12), vWarm) * a * a * vAlpha;
  float cover = min(1., a * a * vAlpha * 1.7);
  vec3 ink = mix(vec3(.09, .085, .08), vec3(.89, .27, .05), vWarm) * cover;
  gl_FragColor = mix(vec4(glow, 0.), vec4(ink, cover), uLight);
}`;

/** Small seeded generator, so the cloud is the same on every visit. */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shapes(n: number) {
  const rand = rng(7);
  const gauss = () => (rand() + rand() + rand() + rand() - 2) / 2;
  const A = new Float32Array(n * 3);
  const B = new Float32Array(n * 3);
  const C = new Float32Array(n * 3);
  const D = new Float32Array(n * 3);
  const E = new Float32Array(n * 3);
  const R = new Float32Array(n * 4);
  const set = (arr: Float32Array, i: number, x: number, y: number, z: number) => {
    arr[i * 3] = x;
    arr[i * 3 + 1] = y;
    arr[i * 3 + 2] = z;
  };

  const cols = Math.ceil(Math.sqrt((n * 30) / 12));
  const rows = Math.ceil(n / cols);
  const tilt = 1.12;
  const ct = Math.cos(tilt);
  const st = Math.sin(tilt);

  for (let i = 0; i < n; i++) {
    // 0 · terrain: a grid on the ground, receding from the camera
    const c = i % cols;
    const r = Math.floor(i / cols);
    if (rand() < 0.2) {
      // …except one point in five, which goes to the sun above the horizon (anything with y above -1.2)
      const u = rand() * 2 - 1;
      const ph = rand() * Math.PI * 2;
      const rs = (rand() < 0.75 ? 1.05 : 0.45 + rand() * 0.6) * Math.sqrt(1 - u * u);
      set(A, i, Math.cos(ph) * rs, u * (rs / Math.sqrt(1 - u * u + 1e-6)), Math.sin(ph) * rs);
    } else {
      set(A, i, (c / (cols - 1) - 0.5) * 30 + (rand() - 0.5) * 0.05, -1.25, 2.6 - (r / (rows - 1)) * 12 + (rand() - 0.5) * 0.05);
    }

    // 1 · globe: latitude rings and meridians, around a small solid core
    const pick = rand();
    if (pick < 0.14) {
      const y = rand() * 2 - 1;
      const rad = Math.sqrt(1 - y * y) * 0.5;
      const th = rand() * Math.PI * 2;
      set(B, i, Math.cos(th) * rad, y * 0.5, Math.sin(th) * rad);
    } else {
      const onRing = pick < 0.57;
      const lat = onRing ? ((Math.floor(rand() * 15) + 1) / 16 - 0.5) * Math.PI : (rand() - 0.5) * Math.PI;
      const lon = onRing ? rand() * Math.PI * 2 : (Math.floor(rand() * 20) / 20) * Math.PI * 2;
      const R1 = 1.55;
      set(B, i, Math.cos(lat) * Math.cos(lon) * R1, Math.sin(lat) * R1, Math.cos(lat) * Math.sin(lon) * R1);
    }

    // 2 · ringed core: a small dense ball inside a wide, thin, tilted disc
    if (rand() < 0.22) {
      const u = rand() * 2 - 1;
      const ph = rand() * Math.PI * 2;
      const q = Math.sqrt(1 - u * u) * 0.55;
      set(C, i, Math.cos(ph) * q, u * 0.55, Math.sin(ph) * q);
    } else {
      const band = Math.floor(rand() * 4);
      const rr = 1.15 + band * 0.42 + rand() * 0.3;
      const ph = rand() * Math.PI * 2;
      const x = Math.cos(ph) * rr;
      const z = Math.sin(ph) * rr;
      const yy = gauss() * 0.03;
      set(C, i, x, yy * ct - z * st * 0.42, yy * st + z * ct);
    }

    // 3 · lattice: points strung along the edges of a 5×5×5 grid of cells
    const cells = 4;
    const half = 1.35;
    const node = () => (Math.floor(rand() * (cells + 1)) / cells) * 2 * half - half;
    const along = rand() * 2 * half - half;
    const axis = Math.floor(rand() * 3);
    const n1 = node();
    const n2 = node();
    if (axis === 0) set(D, i, along, n1, n2);
    else if (axis === 1) set(D, i, n1, along, n2);
    else set(D, i, n1, n2, along);

    // 4 · galaxy: three spiral arms, a bright centre, and stars far behind
    if (rand() < 0.14) {
      const u = rand() * 2 - 1;
      const ph = rand() * Math.PI * 2;
      const q = Math.sqrt(1 - u * u);
      const far = 4 + rand() * 5;
      set(E, i, Math.cos(ph) * q * far, u * far * 0.6, Math.sin(ph) * q * far - 2);
    } else {
      const rr = Math.pow(rand(), 1.7) * 3.4 + 0.02;
      const arm = Math.floor(rand() * 3) * ((Math.PI * 2) / 3);
      const ph = arm + rr * 1.55 + gauss() * (0.55 - rr * 0.08);
      const x = Math.cos(ph) * rr;
      const z = Math.sin(ph) * rr;
      const yy = gauss() * 0.16 * (1 - rr / 4.2);
      set(E, i, x, yy * ct - z * st * 0.5, yy * st + z * ct);
    }

    R[i * 4] = rand();
    R[i * 4 + 1] = rand();
    R[i * 4 + 2] = rand();
    R[i * 4 + 3] = rand();
  }
  return { A, B, C, D, E, R };
}

/** Which shape the page is asking for right now: each section takes over as its top edge rises through the frame. */
function sceneAt(): number {
  const els = document.querySelectorAll<HTMLElement>('[data-scene]');
  const vh = window.innerHeight;
  let p = 0;
  els.forEach((el, i) => {
    const v = Number(el.dataset.scene);
    if (i === 0) {
      p = v;
      return;
    }
    const k = Math.min(1, Math.max(0, (vh * 0.9 - el.getBoundingClientRect().top) / (vh * 0.6)));
    p += (v - p) * k;
  });
  return p;
}

export default function Field({ home, rtl }: { home: boolean; rtl: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const homeRef = useRef(home);
  homeRef.current = home;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) return;

    const small = window.matchMedia('(max-width: 800px)').matches;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const count = small ? 11000 : 30000;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const data = shapes(count);
    const bind = (name: string, arr: Float32Array, size: number) => {
      const loc = gl.getAttribLocation(prog, name);
      if (loc < 0) return;
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    };
    bind('aA', data.A, 3);
    bind('aB', data.B, 3);
    bind('aC', data.C, 3);
    bind('aD', data.D, 3);
    bind('aE', data.E, 3);
    bind('aR', data.R, 4);

    const u = (name: string) => gl.getUniformLocation(prog, name);
    const uT = u('uT');
    const uP = u('uP');
    const uAspect = u('uAspect');
    const uPx = u('uPx');
    const uScale = u('uScale');
    const uSide = u('uSide');
    const uGain = u('uGain');
    const uMouse = u('uMouse');
    const uPointer = u('uPointer');
    const uLight = u('uLight');

    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    // Premultiplied: alpha 0 adds light, alpha 1 covers. One blend mode serves both themes.
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    let width = 0;
    let height = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75);
      width = Math.round(window.innerWidth * dpr);
      height = Math.round(window.innerHeight * dpr);
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    };
    resize();

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    // Where the pointer is (in clip space) and how strongly it pushes; the push fades when it rests or leaves.
    const pointer = { x: 0, y: 0, tx: 0, ty: 0, force: 0, last: -1e9 };
    const onMove = (e: PointerEvent) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = (e.clientY / window.innerHeight) * 2 - 1;
      pointer.tx = x;
      pointer.ty = -y;
      pointer.last = performance.now();
      if (e.pointerType !== 'mouse') return;
      mouse.tx = x;
      mouse.ty = y;
    };
    const onLeave = () => {
      pointer.last = -1e9;
    };

    let p = sceneAt();
    let gain = 0;
    let raf = 0;
    const start = performance.now();

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      // Held still during a theme switch: a page that keeps repainting makes the reveal stutter.
      if (!document.hidden && !document.documentElement.classList.contains('theme-switch')) draw(now);
    };
    const draw = (now: number) => {
      const aspect = width / height;
      const wide = aspect > 1.15;
      const isHome = homeRef.current;

      const target = sceneAt();
      p = still ? target : p + (target - p) * 0.075;
      mouse.x += (mouse.tx - mouse.x) * 0.04;
      mouse.y += (mouse.ty - mouse.y) * 0.04;
      pointer.x += (pointer.tx - pointer.x) * 0.22;
      pointer.y += (pointer.ty - pointer.y) * 0.22;
      pointer.force += ((now - pointer.last < 2200 && !still ? 1 : 0) - pointer.force) * 0.06;

      // Inner pages keep the light low, and lower still once the reader is into the text.
      const depth = Math.min(1, window.scrollY / (window.innerHeight * 0.9));
      const wanted = isHome ? (wide ? 1 : 0.8) : (wide ? 0.45 : 0.38) * (1 - depth * 0.78);
      gain = still ? wanted : gain + (wanted - gain) * 0.05;

      gl.uniform1f(uT, still ? 12 : (now - start) / 1000);
      gl.uniform1f(uP, p);
      gl.uniform1f(uAspect, aspect);
      gl.uniform1f(uPx, height / 900);
      gl.uniform1f(uScale, wide ? 1 : 0.62);
      gl.uniform1f(uSide, wide ? (rtl ? -1 : 1) * Math.min(3.4, aspect * 1.12) : 0);
      gl.uniform1f(uGain, gain);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.uniform3f(uPointer, pointer.x, pointer.y, pointer.force);
      const light = document.documentElement.dataset.theme === 'light';
      gl.uniform1f(uLight, light ? 1 : 0);
      if (light) gl.clearColor(0.953, 0.941, 0.914, 1);
      else gl.clearColor(0.0235, 0.0235, 0.0275, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, count);
    };
    raf = requestAnimationFrame(frame);

    window.addEventListener('resize', resize);
    // The theme switch redraws at once, so its snapshot of the new theme already holds the new field.
    const onTheme = () => draw(performance.now());
    window.addEventListener('themechange', onTheme);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('themechange', onTheme);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, [rtl]);

  return <canvas ref={ref} className="field" aria-hidden="true" />;
}
