import { useEffect, useState } from 'react';

// True once the element has scrolled into view (and stays true).
// Without IntersectionObserver it reports true at once, so nothing stays hidden.
export default function useInView(ref, { rootMargin = '0px 0px -12% 0px', threshold = 0.15 } = {}) {
  const [inView, setInView] = useState(() => typeof IntersectionObserver === 'undefined');
  useEffect(() => {
    const el = ref.current;
    if (!el || inView) return undefined;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setInView(true);
        io.disconnect();
      }
    }, { rootMargin, threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, inView, rootMargin, threshold]);
  return inView;
}
