import { useEffect, useRef } from 'react';
import { useAnimate, useReducedMotion } from 'framer-motion';

// The number on the navbar "Enquiry" button. Gives a small bump whenever
// something is added (count goes up) — not on page load, not when removing.
export default function EnquiryBadge({ count }) {
  const [scope, animate] = useAnimate();
  const reduce = useReducedMotion();
  const previous = useRef(count);

  useEffect(() => {
    if (count > previous.current && scope.current && !reduce) {
      animate(scope.current, { scale: [1, 1.5, 1] }, { duration: 0.45, ease: 'easeOut' });
    }
    previous.current = count;
  }, [count, animate, scope, reduce]);

  if (count <= 0) return null;
  return (
    <span
      ref={scope}
      className="absolute -top-1.5 -right-1.5 bg-white text-accent border border-accent text-[12px] min-w-5 h-5 px-1 flex items-center justify-center [font-variant-numeric:tabular-nums]"
    >
      {count}
    </span>
  );
}
