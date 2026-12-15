import { useEffect, useRef } from 'react';

// Hero visual, WebGL2: every product photo is one particle per pixel on a grid whose cell is a
// whole number of device pixels. Each particle carries its pixel's real colour. When the slide
// changes the particles flow (spatially coherent sweep, curved paths, a little 3D spin) and land
// on the next product. At rest each particle is exactly one cell big and sits on its cell, so the
// settled frame IS the photo, with no overlay and no switch between "dots" and "image".

const MORPH_MS = 2200;
// fewer, larger dots on phones and low-core devices: far less to build and draw
const LOW = typeof window !== 'undefined' && (window.innerWidth < 768 || (navigator.hardwareConcurrency || 8) <= 4);
const MAX_G = LOW ? 640 : 1100;

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

// The photo with its white paper removed (flood-filled from the border, feathered), so that
// the settled dots can hand over to the real image with no visible difference.
const CUT = 1000;
function buildCutout(img) {
  const c = document.createElement('canvas');
  c.width = c.height = CUT;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, CUT, CUT);
  ctx.imageSmoothingQuality = 'high';
  const k = Math.min(CUT / img.naturalWidth, CUT / img.naturalHeight) * 0.97;
  const w = img.naturalWidth * k, h = img.naturalHeight * k;
  ctx.drawImage(img, (CUT - w) / 2, (CUT - h) / 2, w, h);
  c.rect = [(CUT - w) / 2 / CUT, (CUT - h) / 2 / CUT, (CUT + w) / 2 / CUT, (CUT + h) / 2 / CUT]; // photo frame, 0..1
  const id = ctx.getImageData(0, 0, CUT, CUT);
  const d = id.data;
  const bg = new Uint8Array(CUT * CUT);
  const stack = [];
  const lightAt = (p) => Math.min(d[p * 4], d[p * 4 + 1], d[p * 4 + 2]) > 205;
  const push = (p) => { if (!bg[p] && lightAt(p)) { bg[p] = 1; stack.push(p); } };
  for (let i = 0; i < CUT; i++) { push(i); push((CUT - 1) * CUT + i); push(i * CUT); push(i * CUT + CUT - 1); }
  while (stack.length) {
    const p = stack.pop();
    const x = p % CUT;
    if (x > 0) push(p - 1);
    if (x < CUT - 1) push(p + 1);
    if (p >= CUT) push(p - CUT);
    if (p < CUT * (CUT - 1)) push(p + CUT);
  }
  const A = new Float32Array(CUT * CUT);
  for (let p = 0; p < CUT * CUT; p++) {
    const m = Math.min(d[p * 4], d[p * 4 + 1], d[p * 4 + 2]);
    let al = 1;
    if (bg[p]) al = 1 - smooth(215, 250, m);
    // pure paper-white enclosed by the product (inside rings and loops) is background too
    else if (m > 246) al = 1 - smooth(246, 254, m);
    A[p] = al;
  }
  // Hairline creases and paper edges (1-2 px, light grey) hang off some products as thin straight
  // lines. A 3x3 opening keeps everything solid and drops light features thinner than 3 px.
  const solid = new Uint8Array(CUT * CUT), er = new Uint8Array(CUT * CUT), op = new Uint8Array(CUT * CUT);
  for (let p = 0; p < CUT * CUT; p++) solid[p] = A[p] > 0.5 ? 1 : 0;
  for (let y = 1; y < CUT - 1; y++) for (let x = 1; x < CUT - 1; x++) {
    const p = y * CUT + x;
    er[p] = solid[p] & solid[p - 1] & solid[p + 1] & solid[p - CUT] & solid[p + CUT] & solid[p - CUT - 1] & solid[p - CUT + 1] & solid[p + CUT - 1] & solid[p + CUT + 1];
  }
  for (let y = 1; y < CUT - 1; y++) for (let x = 1; x < CUT - 1; x++) {
    const p = y * CUT + x;
    op[p] = er[p] | er[p - 1] | er[p + 1] | er[p - CUT] | er[p + CUT] | er[p - CUT - 1] | er[p - CUT + 1] | er[p + CUT - 1] | er[p + CUT + 1];
  }
  for (let p = 0; p < CUT * CUT; p++) {
    let al = A[p];
    if (solid[p] && !op[p] && Math.min(d[p * 4], d[p * 4 + 1], d[p * 4 + 2]) > 185) al = 0;
    if (al < 1) {
      d[p * 4 + 3] = Math.round(255 * al);
      // edge pixels are the product blended with white paper: take the white back out, so the
      // dots carry only the product's own colour and no pale halo shows on any background
      if (al > 0.02) for (let k = 0; k < 3; k++) d[p * 4 + k] = Math.max(0, Math.min(255, (d[p * 4 + k] - 255 * (1 - al)) / al));
    }
  }
  ctx.putImageData(id, 0, 0);
  return c;
}


const VERT = `#version 300 es
precision highp float;
in vec2 aFrom; in vec2 aTo; in vec4 aFc; in vec4 aTc;
uniform float uP, uG, uCell, uDpr;
uniform vec2 uRes, uO;
out vec4 vCol; out float vRound;
uint pcg(uint v){ uint s = v*747796405u+2891336287u; uint w = ((s>>((s>>28u)+4u))^s)*277803737u; return (w>>22u)^w; }
float hash(uint v){ return float(pcg(v)) / 4294967295.0; }
void main(){
  uint id = uint(gl_VertexID);
  float h1 = hash(id), h2 = hash(id+7919u), h3 = hash(id+104729u);
  float dl = 0.28*min(1.0, length(aTo - vec2(uG*0.5))/(0.72*uG)) + 0.10*h1;   // ripple out from the centre, dithered
  float t = clamp((uP-dl)/0.62, 0.0, 1.0);
  float e = t*t*t*(t*(t*6.0-15.0)+10.0);
  float bend = sin(3.14159265*e);
  vec2 p = mix(aFrom, aTo, e);
  vec2 dir = aTo - aFrom;
  p += vec2(-dir.y, dir.x) * (h2-0.5) * 0.35 * bend;
  p += vec2(sin(aFrom.y*0.017+1.3), cos(aFrom.x*0.017)) * uG * 0.10 * bend;
  float z = (h3-0.5) * uG * 0.8 * bend;
  vec2 c = vec2(uG*0.5);
  float a = sin(3.14159265*clamp(uP,0.0,1.0)) * 0.45;
  vec2 d = p - c;
  float zz = z + d.x*sin(a);
  float persp = (uG*2.2) / (uG*2.2 - zz);
  p = c + vec2(d.x*cos(a), d.y) * persp;
  vec2 px = uO + p*uCell;
  gl_Position = vec4(px.x/uRes.x*2.0-1.0, 1.0-px.y/uRes.y*2.0, 0.0, 1.0);
  vCol = mix(aFc, aTc, smoothstep(0.1, 0.9, e));
  vRound = 1.0 - smoothstep(0.82, 1.0, e);
  gl_PointSize = uCell + vRound*1.2*uDpr;
}`;
const FRAG = `#version 300 es
precision highp float;
in vec4 vCol; in float vRound;
out vec4 o;
void main(){
  float d = length(gl_PointCoord-0.5)*2.0;
  float a = vCol.a * mix(1.0, 1.0-smoothstep(0.55,1.0,d), vRound);
  o = vec4(vCol.rgb*a, a);
}`;

// Settled state: the same G x G pixels drawn as one nearest-neighbour texture quad. Identical
// colours to the dots, but no dependence on how a GPU rasterises thousands of point sprites
// (some drivers leave hairline gaps between them).
const QVERT = `#version 300 es
in vec2 aU; uniform vec4 uBox; uniform vec2 uRes; out vec2 vUv;
void main(){ vUv = aU; vec2 px = uBox.xy + aU*uBox.zw; gl_Position = vec4(px.x/uRes.x*2.0-1.0, 1.0-px.y/uRes.y*2.0, 0.0, 1.0); }`;
const QFRAG = `#version 300 es
precision highp float; in vec2 vUv; uniform sampler2D uT; out vec4 o;
void main(){ o = texture(uT, vUv); }`;

function compile(gl, type, src) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, src); gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
  return sh;
}

// cutout -> G x G grid of pixels (row-major) with straight RGBA bytes. The photo's own frame
// edge is faded out so photos that run off their frame dissolve instead of ending in a cut.
function buildGrid(cut, G) {
  const c = document.createElement('canvas');
  c.width = c.height = G;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(cut, 0, 0, G, G);
  const data = ctx.getImageData(0, 0, G, G).data;
  const [x0, y0, x1, y1] = cut.rect || [0, 0, 1, 1];
  const F = 0.12 * Math.min(x1 - x0, y1 - y0);
  const xs = [], ys = [], cols = [];
  for (let y = 0; y < G; y++) {
    for (let x = 0; x < G; x++) {
      const i = (y * G + x) * 4;
      const fx = (x + 0.5) / G, fy = (y + 0.5) / G;
      const edge = smooth(0, F, Math.min(fx - x0, x1 - fx, fy - y0, y1 - fy));
      const a = Math.round(data[i + 3] * edge);
      if (a < 6) continue;
      xs.push(x + 0.5); ys.push(y + 0.5);
      cols.push(data[i], data[i + 1], data[i + 2], a);
    }
  }
  // Order the pixels tile by tile (random inside a tile). Pairing old and new products by this
  // order keeps neighbours together in flight without the row-by-row streaks of a plain scan.
  const n = xs.length, T = 28;
  const key = new Float64Array(n);
  for (let i = 0; i < n; i++) key[i] = (Math.floor(ys[i] / T) * 4096 + Math.floor(xs[i] / T)) + Math.random() * 0.99;
  const ord = Uint32Array.from({ length: n }, (_, i) => i).sort((a, b) => key[a] - key[b]);
  const ox = new Float32Array(n), oy = new Float32Array(n), oc = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    const j = ord[i];
    ox[i] = xs[j]; oy[i] = ys[j];
    oc[i * 4] = cols[j * 4]; oc[i * 4 + 1] = cols[j * 4 + 1]; oc[i * 4 + 2] = cols[j * 4 + 2]; oc[i * 4 + 3] = cols[j * 4 + 3];
  }
  return { G, n, xs: ox, ys: oy, col: oc };
}

export default function ParticleHero({ images, activeIndex, alt, className = '' }) {
  const canvasRef = useRef(null);
  const stateRef = useRef({ target: 0 });

  useEffect(() => { stateRef.current.target = activeIndex; }, [activeIndex]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !images.length) return undefined;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, alpha: true, antialias: false, preserveDrawingBuffer: true });
    const ctx2d = gl ? null : canvas.getContext('2d');

    let BW = 0, BH = 0, dpr = 1, G = 0, cell = 1, ox = 0, oy = 0;
    let raf = 0, visible = true, dead = false, ready = false;
    const cuts = new Array(images.length).fill(null);
    const grids = new Array(images.length).fill(null);
    const loading = new Set();
    let shown = -1, morphStart = 0, restKey = '', count = 0, instant = false;
    let prog, vao, bufs, loc, qprog, qvao, qloc;
    const texOf = (g) => {
      if (g.tex) return g.tex;
      const px = new Uint8Array(g.G * g.G * 4);
      for (let i = 0; i < g.n; i++) {
        const o = (Math.floor(g.ys[i]) * g.G + Math.floor(g.xs[i])) * 4, a = g.col[i * 4 + 3];
        px[o] = Math.round(g.col[i * 4] * a / 255); px[o + 1] = Math.round(g.col[i * 4 + 1] * a / 255); px[o + 2] = Math.round(g.col[i * 4 + 2] * a / 255); px[o + 3] = a;
      }
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, g.G, g.G, 0, gl.RGBA, gl.UNSIGNED_BYTE, px);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      g.tex = t;
      return t;
    };

    if (gl) {
      prog = gl.createProgram();
      gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      loc = {
        aFrom: gl.getAttribLocation(prog, 'aFrom'), aTo: gl.getAttribLocation(prog, 'aTo'),
        aFc: gl.getAttribLocation(prog, 'aFc'), aTc: gl.getAttribLocation(prog, 'aTc'),
      };
      ['uP', 'uG', 'uCell', 'uDpr', 'uRes', 'uO'].forEach((k) => { loc[k] = gl.getUniformLocation(prog, k); });
      vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      bufs = { aFrom: gl.createBuffer(), aTo: gl.createBuffer(), aFc: gl.createBuffer(), aTc: gl.createBuffer() };
      const bind = (name, size, type, norm) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, bufs[name]);
        gl.enableVertexAttribArray(loc[name]);
        gl.vertexAttribPointer(loc[name], size, type, norm, 0, 0);
      };
      bind('aFrom', 2, gl.FLOAT, false); bind('aTo', 2, gl.FLOAT, false);
      bind('aFc', 4, gl.UNSIGNED_BYTE, true); bind('aTc', 4, gl.UNSIGNED_BYTE, true);
      qprog = gl.createProgram();
      gl.attachShader(qprog, compile(gl, gl.VERTEX_SHADER, QVERT));
      gl.attachShader(qprog, compile(gl, gl.FRAGMENT_SHADER, QFRAG));
      gl.linkProgram(qprog);
      qloc = { aU: gl.getAttribLocation(qprog, 'aU'), uBox: gl.getUniformLocation(qprog, 'uBox'), uRes: gl.getUniformLocation(qprog, 'uRes'), uT: gl.getUniformLocation(qprog, 'uT') };
      qvao = gl.createVertexArray();
      gl.bindVertexArray(qvao);
      const qb = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, qb);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(qloc.aU);
      gl.vertexAttribPointer(qloc.aU, 2, gl.FLOAT, false, 0, 0);
      gl.bindVertexArray(vao);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.disable(gl.DEPTH_TEST);
    }

    const ensure = async (idx) => {
      if (cuts[idx] || loading.has(idx)) return;
      loading.add(idx);
      try { cuts[idx] = buildCutout(await loadImage(images[idx])); } catch { cuts[idx] = null; }
    };
    const gridFor = (idx) => {
      if (!grids[idx] && cuts[idx] && G) grids[idx] = buildGrid(cuts[idx], G);
      return grids[idx];
    };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, LOW ? 1.5 : 2);
      BW = canvas.width = Math.max(1, Math.round(r.width * dpr));
      BH = canvas.height = Math.max(1, Math.round(r.height * dpr));
      const S = Math.min(BW, BH);
      const nc = Math.max(1, Math.ceil(S / MAX_G));
      const nG = Math.max(1, Math.floor(S / nc));
      if (nG !== G || nc !== cell) { grids.fill(null); G = nG; cell = nc; shown = -1; instant = true; }
      ox = Math.floor((BW - G * cell) / 2); oy = Math.floor((BH - G * cell) / 2);
      restKey = '';
      if (gl) gl.viewport(0, 0, BW, BH);
    };

    // Pair particle k with a pixel of the old product and a pixel of the new one by row rank, so
    // the top of one product flows to the top of the next. Surplus particles share a pixel but
    // only one of them is visible there (the others fade to nothing as they land).
    const startMorph = (idx) => {
      const to = gridFor(idx);
      const fr = instant ? null : grids[shown] || null;
      if (!to) return false;
      const nT = to.n, nF = fr ? fr.n : 0;
      const N = Math.max(nT, nF, 1);
      count = N;
      const aFrom = new Float32Array(N * 2), aTo = new Float32Array(N * 2);
      const aFc = new Uint8Array(N * 4), aTc = new Uint8Array(N * 4);
      for (let k = 0; k < N; k++) {
        const ti = Math.floor((k * nT) / N);
        const firstT = k === 0 || Math.floor(((k - 1) * nT) / N) !== ti;
        aTo[k * 2] = to.xs[ti]; aTo[k * 2 + 1] = to.ys[ti];
        aTc[k * 4] = to.col[ti * 4]; aTc[k * 4 + 1] = to.col[ti * 4 + 1]; aTc[k * 4 + 2] = to.col[ti * 4 + 2];
        aTc[k * 4 + 3] = firstT ? to.col[ti * 4 + 3] : 0;
        if (fr) {
          const fi = Math.floor((k * nF) / N);
          const firstF = k === 0 || Math.floor(((k - 1) * nF) / N) !== fi;
          aFrom[k * 2] = fr.xs[fi]; aFrom[k * 2 + 1] = fr.ys[fi];
          aFc[k * 4] = fr.col[fi * 4]; aFc[k * 4 + 1] = fr.col[fi * 4 + 1]; aFc[k * 4 + 2] = fr.col[fi * 4 + 2];
          aFc[k * 4 + 3] = firstF ? fr.col[fi * 4 + 3] : 0;
        } else {
          // first appearance: particles gather in from a wide scatter
          aFrom[k * 2] = to.xs[ti] + (Math.random() - 0.5) * G * 1.2;
          aFrom[k * 2 + 1] = to.ys[ti] + (Math.random() - 0.5) * G * 1.2;
          aFc[k * 4] = aTc[k * 4]; aFc[k * 4 + 1] = aTc[k * 4 + 1]; aFc[k * 4 + 2] = aTc[k * 4 + 2]; aFc[k * 4 + 3] = 0;
        }
      }
      if (gl) {
        const up = (name, arr) => { gl.bindBuffer(gl.ARRAY_BUFFER, bufs[name]); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW); };
        up('aFrom', aFrom); up('aTo', aTo); up('aFc', aFc); up('aTc', aTc);
      }
      shown = idx; restKey = '';
      morphStart = instant || reduce ? -1e9 : performance.now();
      instant = false;
      return true;
    };

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      if (!visible || !ready) return;
      const want = stateRef.current.target % images.length;
      if (want !== shown) {
        if (cuts[want]) { if (startMorph(want)) ensure((want + 1) % images.length); }
        else { ensure(want); return; }
      }
      if (shown < 0) return;
      let p = Math.min(1, Math.max(0, (now - morphStart) / MORPH_MS));
      const key = shown + ':' + BW + 'x' + BH;
      if (p >= 1 && restKey === key) return;

      if (!gl) {
        ctx2d.clearRect(0, 0, BW, BH);
        ctx2d.drawImage(cuts[shown], ox, oy, G * cell, G * cell);
        restKey = key;
        return;
      }
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (p >= 1) {
        gl.useProgram(qprog);
        gl.bindVertexArray(qvao);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, texOf(grids[shown]));
        gl.uniform1i(qloc.uT, 0);
        gl.uniform4f(qloc.uBox, ox, oy, G * cell, G * cell);
        gl.uniform2f(qloc.uRes, BW, BH);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        restKey = key;
        return;
      }
      gl.useProgram(prog);
      gl.bindVertexArray(vao);
      gl.uniform1f(loc.uP, p);
      gl.uniform1f(loc.uG, G);
      gl.uniform1f(loc.uCell, cell);
      gl.uniform1f(loc.uDpr, dpr);
      gl.uniform2f(loc.uRes, BW, BH);
      gl.uniform2f(loc.uO, ox, oy);
      gl.drawArrays(gl.POINTS, 0, count);
    };

    resize();
    instant = false;
    const ro = new ResizeObserver(() => { resize(); });
    ro.observe(canvas);
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; });
    io.observe(canvas);
    const onLost = (e) => { e.preventDefault(); ready = false; };
    const onRestored = () => { window.location.reload(); };
    canvas.addEventListener('webglcontextlost', onLost);
    canvas.addEventListener('webglcontextrestored', onRestored);

    ensure(stateRef.current.target % images.length).then(() => {
      if (dead) return;
      ready = true;
      ensure((stateRef.current.target + 1) % images.length);
    });
    raf = requestAnimationFrame(frame);

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
    };
  }, [images]);

  // The feathered mask removes any straight cut where the canvas meets the page
  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={alt}
      className={`w-full h-full block ${className}`}
      style={{
        WebkitMaskImage: 'radial-gradient(ellipse 62% 58% at 50% 50%, #000 55%, transparent 100%)',
        maskImage: 'radial-gradient(ellipse 62% 58% at 50% 50%, #000 55%, transparent 100%)',
      }}
    />
  );
}
