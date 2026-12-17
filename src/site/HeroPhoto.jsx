import { useEffect, useRef } from 'react';

// The home photo, moving as four separate heaters. Each layer is the same file
// cut to one ring (.il-ring in site.css), so at rest it is the original photo.
//   1. They arrive one by one from different sides.
//   2. With a mouse, each ring follows the pointer by a different amount.
//   3. Scrolling down spreads them apart.
// Under reduced motion it is the still photo.
const RINGS = [1, 2, 3, 4];

export default function HeroPhoto() {
  const ref = useRef(null);

  useEffect(() => {
    const figure = ref.current;
    const hero = figure?.parentElement;
    if (!hero || !window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return undefined;
    const set = (x, y) => {
      figure.style.setProperty('--mx', x.toFixed(3));
      figure.style.setProperty('--my', y.toFixed(3));
    };
    const move = (e) => {
      const box = hero.getBoundingClientRect();
      set((e.clientX - box.left) / box.width - 0.5, (e.clientY - box.top) / box.height - 0.5);
    };
    const leave = () => set(0, 0);
    hero.addEventListener('pointermove', move);
    hero.addEventListener('pointerleave', leave);
    return () => {
      hero.removeEventListener('pointermove', move);
      hero.removeEventListener('pointerleave', leave);
    };
  }, []);

  return (
    <figure ref={ref} className="il-hero-photo">
      {RINGS.map((n) => (
        <span key={n} className={`il-ring is-${n}`}>
          <img
            src="/images/home/rings-1500.webp"
            srcSet="/images/home/rings-900.webp 900w, /images/home/rings-1500.webp 1500w, /images/home/rings-2200.webp 2200w"
            sizes="(max-width: 767px) 140vw, 74vw"
            alt={n === 1 ? 'Ring-shaped tubular heaters made by Indus Heaters' : ''}
            width="2200"
            height="1238"
            fetchPriority={n === 1 ? 'high' : undefined}
          />
        </span>
      ))}
    </figure>
  );
}
