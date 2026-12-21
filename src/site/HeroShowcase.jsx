import { useEffect, useRef, useState } from 'react';
import RouterLink from './RouterLink';
import { useCatalogue } from '../data/catalogueContext';

// Products shown, in order. Photos: public/images/showcase/<slug>-700|1300.webp,
// whole products framed alike. Names and links come from the catalogue, so a
// product that is taken off the website also leaves the showcase.
const SLUGS = [
  'mica-band-heaters', 'spiral-hot-plate-heaters', 'ceramic-cartridge-heaters', 'serpentine-tubular-heaters',
  'manifold-plate-heaters', 'flange-immersion-heaters', '6-zone-hot-runner-controller',
];

// Where a product stands, by how many turns away it is
const place = (away, count) => {
  if (away === 0) return 'is-now';
  if (away === 1) return 'is-next'; //            small, waiting on the left
  if (away === count - 1) return 'is-past'; //    small, leaving on the right
  if (away === count - 2) return 'is-gone';
  return 'is-waiting';
};

// Home: one product at a time glides in from the left, holds in the middle and
// leaves to the right (.il-show in site.css). It waits while the mouse or
// keyboard focus is on it and when it is off screen. Under reduced motion it is
// one still product.
const TURN_MS = 5200; // 2.1 s moving (site.css), then about 3 s still

export default function HeroShowcase() {
  const { products } = useCatalogue();
  const items = SLUGS.map((slug) => products.find((p) => p.slug === slug)).filter(Boolean);
  const moves = document.documentElement.classList.contains('ih-motion');
  const ref = useRef(null);
  const [turn, setTurn] = useState(0);
  const [started, setStarted] = useState(false);
  const [held, setHeld] = useState(false);
  const [onScreen, setOnScreen] = useState(true);

  // The first product glides in too
  useEffect(() => {
    const frame = requestAnimationFrame(() => requestAnimationFrame(() => setStarted(true)));
    return () => cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: 0.3 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  const count = items.length;
  const running = moves && started && !held && onScreen && count > 1;
  useEffect(() => {
    if (!running) return undefined;
    const timer = setTimeout(() => setTurn((t) => t + 1), TURN_MS);
    return () => clearTimeout(timer);
  }, [running, turn]);

  if (!count) return <div ref={ref} className="il-show" />;
  const now = items[turn % count];

  return (
    <section
      ref={ref}
      className="il-show"
      aria-label="Some of our products"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={(e) => e.target.matches(':focus-visible') && setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      <div className="il-show-stage">
        {items.map((p, i) => {
          const away = (i - turn % count + count) % count;
          // Photos load one turn ahead, so the page opens with two, not seven
          if (i > turn + 1) return null;
          return (
            // Clicking a product opens it. The name below is the same link for
            // keyboards and screen readers, so this one is left out for them.
            <RouterLink
              key={p.slug}
              href={`/products/${p.category}/${p.slug}`}
              className={started ? place(away, count) : 'is-next'}
              tabIndex={-1}
              aria-hidden="true"
              draggable="false"
            >
            <img
              src={`/images/showcase/${p.slug}-1300.webp`}
              srcSet={`/images/showcase/${p.slug}-700.webp 700w, /images/showcase/${p.slug}-1300.webp 1300w`}
              sizes="(max-width: 767px) 88vw, 46vw"
              alt=""
              width="1300"
              height="867"
              fetchPriority={i === 0 ? 'high' : 'low'}
              draggable="false"
            />
            </RouterLink>
          );
        })}
      </div>
      <RouterLink key={now.slug} href={`/products/${now.category}/${now.slug}`} className="il-show-name">
        <strong>{now.name}</strong>
      </RouterLink>
    </section>
  );
}
