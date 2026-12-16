import { useEffect, useRef } from 'react';
import { VisuallyHidden } from '@astryxdesign/core/VisuallyHidden';

const REST = { x: 58, y: 56 }; // where the heat sits when no pointer is near (% of the photo)
const MAX_C = 450;             // highest rating in the catalogue (coil heaters)

const motionOk = () => document.documentElement.classList.contains('ih-motion');

// Home hero: ring heaters in cold steel with a hot layer on top. On load the
// heat spreads and the gauge climbs; a mouse then moves the hot spot around.
// Touch screens and reduced motion get the finished, glowing state.
export default function HotHero({ children }) {
  const root = useRef(null);
  const photo = useRef(null);
  const gauge = useRef(null);

  // Gauge: 25 to 450 in about two seconds
  useEffect(() => {
    const el = gauge.current;
    if (!el || !motionOk()) return undefined;
    let frame;
    const start = performance.now() + 350;
    const tick = (now) => {
      const t = Math.min(1, Math.max(0, (now - start) / 2100));
      el.textContent = Math.round(25 + (MAX_C - 25) * (1 - (1 - t) ** 3));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  // Hot spot follows the mouse with a little lag, and drifts home when it leaves
  useEffect(() => {
    const section = root.current;
    const box = photo.current;
    if (!section || !box || !motionOk() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
    const at = { ...REST };
    let to = { ...REST };
    let frame = 0;
    const step = () => {
      at.x += (to.x - at.x) * 0.09;
      at.y += (to.y - at.y) * 0.09;
      box.style.setProperty('--mx', `${at.x.toFixed(2)}%`);
      box.style.setProperty('--my', `${at.y.toFixed(2)}%`);
      frame = Math.abs(to.x - at.x) + Math.abs(to.y - at.y) > 0.1 ? requestAnimationFrame(step) : 0;
    };
    const go = (next) => { to = next; if (!frame) frame = requestAnimationFrame(step); };
    const move = (e) => {
      const r = box.getBoundingClientRect();
      go({
        x: Math.min(95, Math.max(15, ((e.clientX - r.left) / r.width) * 100)),
        y: Math.min(95, Math.max(5, ((e.clientY - r.top) / r.height) * 100)),
      });
    };
    const leave = () => go({ ...REST });
    section.addEventListener('pointermove', move);
    section.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(frame);
      section.removeEventListener('pointermove', move);
      section.removeEventListener('pointerleave', leave);
    };
  }, []);

  const sizes = '(max-width: 767px) 170vw, 84vw';
  return (
    <section ref={root} className="il-hero il-dark" aria-label="Introduction">
      <figure ref={photo} className="il-hero-photo">
        <img
          src="/images/home/rings-steel-2000.webp"
          srcSet="/images/home/rings-steel-900.webp 900w, /images/home/rings-steel-2000.webp 2000w"
          sizes={sizes}
          alt="Four ring-shaped tubular heaters, coloured to look red-hot"
          width="2000"
          height="1125"
        />
        <img
          className="il-hero-hot"
          src="/images/home/rings-hot-2000.webp"
          srcSet="/images/home/rings-hot-900.webp 900w, /images/home/rings-hot-2000.webp 2000w"
          sizes={sizes}
          alt=""
          width="2000"
          height="1125"
          fetchPriority="high"
        />
      </figure>
      <span className="il-draft" aria-hidden="true" />
      <div className="il-hero-text">{children}</div>
      <div className="il-gauge">
        <p className="il-gauge-value"><span aria-hidden="true"><span ref={gauge}>{MAX_C}</span> °C</span><VisuallyHidden>{MAX_C} °C</VisuallyHidden></p>
        <p className="il-label">Our coil heaters<br />run up to this</p>
      </div>
    </section>
  );
}
