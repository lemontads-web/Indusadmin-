import { useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';
import { COMPANY, yearsLabel } from '../data/company';

const statsData = [
  { value: yearsLabel(), label: `Years making industrial heaters, since ${COMPANY.foundedYear}` },
  { value: '500+', label: 'Custom heater configurations built' },
  { value: String(COMPANY.locations.length), label: 'Locations in Tamil Nadu: factories in Chennai and Mutlur, sales offices in Chennai and Coimbatore' },
];

// Slowly counts up from 0 the first time the numbers scroll into view
// ("20+" and "500+" keep their + sign). Visitors with "reduce motion" on
// see the final number straight away.
function CountUp({ value, duration = 4.5 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const target = parseInt(String(value).replace(/\D/g, ''), 10);
  const suffix = String(value).replace(/[\d\s]/g, '');
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!inView || reduce || Number.isNaN(target)) return undefined;
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / (duration * 1000));
      const eased = 1 - Math.pow(1 - p, 4); // fast start, long gentle finish
      setN(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduce, target, duration]);

  const shown = reduce || Number.isNaN(target) ? value : `${n}${suffix}`;
  return (
    <span ref={ref}>
      {/* Screen readers get the real number once, not every step */}
      <span aria-hidden="true">{shown}</span>
      <span className="sr-only">{value}</span>
    </span>
  );
}

export default function StatsBar() {
  return (
    <section className="surface-ink relative overflow-hidden text-white py-10 sm:py-12 lg:py-14 w-full" aria-label="Indus Heaters in numbers">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        <dl className="grid grid-cols-1 md:grid-cols-3 gap-0 md:divide-x divide-white/15">
          {statsData.map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse justify-end items-start text-left px-0 md:px-10 first:md:pl-0 py-6">
              <dt className="text-base sm:text-lg text-white/90 leading-snug mt-2 sm:mt-3 max-w-xs">
                {stat.label}
              </dt>
              <dd className="font-display font-black text-6xl sm:text-7xl lg:text-8xl text-white leading-[1.25] tracking-tight [font-variant-numeric:tabular-nums]">
                <CountUp value={stat.value} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
