import { useEffect, useRef, useState } from 'react';
import { Text } from '@astryxdesign/core/Text';
import { VisuallyHidden } from '@astryxdesign/core/VisuallyHidden';
import useInView from './useInView';

const prefersReduced = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// A number that counts up once, in about a second, when it scrolls into
// view ("500+" counts 0 to 500 and keeps its "+"). Screen readers get the
// final value only; reduced motion shows the final value at once.
// immediate: count on page load (hero) instead of when scrolled into view.
export default function CountUp({ value, duration = 1000, immediate = false, ...textProps }) {
  const ref = useRef(null);
  const inView = useInView(ref, { threshold: 0.6 });
  const target = parseInt(String(value).replace(/\D/g, ''), 10);
  const suffix = String(value).replace(/[\d\s]/g, '');
  const animate = !Number.isNaN(target) && !prefersReduced();
  const [n, setN] = useState(animate ? 0 : target);

  useEffect(() => {
    if (!(inView || immediate) || !animate) return undefined;
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      setN(Math.round(target * (1 - (1 - t) ** 3))); // ease-out cubic
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, immediate, animate, target, duration]);

  return (
    <Text ref={ref} hasTabularNumbers {...textProps}>
      <span aria-hidden="true">{Number.isNaN(target) ? value : `${n}${suffix}`}</span>
      <VisuallyHidden>{value}</VisuallyHidden>
    </Text>
  );
}
