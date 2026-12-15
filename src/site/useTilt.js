import { useEffect } from 'react';

// 3D tilt that follows the pointer (max `strength` degrees). Mouse and pen
// only, and only when motion is allowed; touch and reduced motion stay flat.
export default function useTilt(ref, strength = 6) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !document.documentElement.classList.contains('ih-motion')) return undefined;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
    let frame = 0;
    const move = (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        el.classList.add('is-tilting');
        el.style.setProperty('--ry', `${(x * strength * 2).toFixed(2)}deg`);
        el.style.setProperty('--rx', `${(-y * strength * 2).toFixed(2)}deg`);
      });
    };
    const leave = () => {
      cancelAnimationFrame(frame);
      el.classList.remove('is-tilting');
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    };
  }, [ref, strength]);
}
