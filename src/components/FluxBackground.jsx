import { useEffect, useRef } from 'react';

// Decorative animated background: slow fluted glass in the brand blues with red and copper veins, one WebGL2 fragment
// shader on a single quad. No library, no licence. Runs only while on screen, is frozen for
// visitors who prefer reduced motion, and falls back to a plain CSS gradient without WebGL2.
const VERT = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }`;
const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uT, uLight; out vec4 o;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; for(int i=0;i<4;i++){ v += a*n(p); p = p*2.03+7.1; a *= 0.5; } return v; }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float asp = uRes.x / uRes.y;
  // fluted glass: the picture is cut into vertical ribs that each bend the light a little
  float ribs = 26.0;
  float cell = floor(uv.x * ribs) / ribs;
  float inRib = fract(uv.x * ribs) - 0.5;
  vec2 p = vec2((cell + inRib * 0.035) * asp, uv.y);
  float t = uT * 0.045;
  float f = fbm(p * 1.6 + vec2(t, -t * 0.7));
  float g = fbm(p * 2.4 + f * 1.8 + vec2(-t * 0.8, t));
  vec3 navy = vec3(0.043, 0.071, 0.125), blue = vec3(0.10, 0.40, 0.92), cyan = vec3(0.30, 0.62, 1.0), ind = vec3(0.20, 0.30, 0.78);
  vec3 c = mix(navy, blue, smoothstep(0.25, 0.75, g));
  c = mix(c, ind, smoothstep(0.55, 0.95, f) * 0.55);
  c = mix(c, cyan, smoothstep(0.7, 1.0, g * f * 1.9) * 0.6);
  // glowing element: thin ember and amber veins running through the glass, hottest where the noise peaks
  float heat = smoothstep(0.62, 0.95, g * (0.55 + f));
  c = mix(c, vec3(0.84, 0.16, 0.12), heat * 0.5);
  c = mix(c, vec3(0.80, 0.50, 0.26), smoothstep(0.8, 1.0, heat) * 0.7);   // copper hot spots
  c = mix(c, vec3(0.62, 0.68, 0.76), smoothstep(0.7, 0.95, f * g * 2.2) * 0.35);   // brushed steel sheen
  c *= 0.82 + 0.28 * (1.0 - abs(inRib) * 1.6);          // rib shading: lit centre, darker edges
  c += 0.05 * smoothstep(0.35, 0.5, abs(inRib));         // thin highlight where two ribs meet
  // light variant for pale sections: same ribs and drift, washed-out blues on near-white
  vec3 lc = mix(vec3(0.80, 0.89, 0.98), vec3(0.45, 0.68, 0.94), smoothstep(0.25, 0.75, g));
  lc = mix(lc, vec3(0.62, 0.66, 0.95), smoothstep(0.55, 0.95, f) * 0.55);
  lc = mix(lc, vec3(0.93, 0.62, 0.46), smoothstep(0.62, 0.95, g * (0.55 + f)) * 0.5);   // warm copper blush
  lc = mix(lc, vec3(0.70, 0.76, 0.84), smoothstep(0.7, 0.95, f * g * 2.2) * 0.35);       // steel
  lc *= 0.9 + 0.1 * (1.0 - abs(inRib) * 1.6);
  o = vec4(mix(c, lc, uLight), 1.0);
}`;

export default function FluxBackground({ className = '', light = false }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas && canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (!gl) return undefined;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return undefined;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'a');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, 'uRes');
    const uT = gl.getUniformLocation(prog, 'uT');
    gl.uniform1f(gl.getUniformLocation(prog, 'uLight'), light ? 1 : 0);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0, visible = true, t0 = performance.now(), last = 0;
    const gap = window.innerWidth < 768 ? 1000 / 24 : 1000 / 40;

    const resize = () => {
      const small = window.innerWidth < 768;
      const dpr = Math.min(window.devicePixelRatio || 1, small ? 0.6 : 1);
      const r = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(r.width * dpr));
      canvas.height = Math.max(1, Math.round(r.height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
    };
    const draw = (now) => {
      gl.uniform1f(uT, reduce ? 12 : (now - t0) / 1000 + 12);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      if (!visible || document.hidden || now - last < gap) return;
      last = now; draw(now);
    };

    resize();
    draw(performance.now());
    const ro = new ResizeObserver(() => { resize(); draw(performance.now()); });
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(canvas);
    if (!reduce) raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, [light]);

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none absolute inset-0 -z-10 w-full h-full ${className}`} />;
}
