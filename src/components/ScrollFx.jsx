import { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';

const EASE = [0.16, 1, 0.3, 1];

// Words rise out of a mask one after another when the heading scrolls into view.
export function SplitReveal({ text, className = '', as: Tag = 'span', stagger = 0.06 }) {
  const reduce = useReducedMotion();
  const words = String(text).split(' ');
  if (reduce) return <Tag className={className}>{text}</Tag>;
  return (
    <Tag className={className} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} aria-hidden="true" className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em]">
          <motion.span
            className="inline-block"
            initial={{ y: '115%', rotate: 4 }}
            whileInView={{ y: 0, rotate: 0 }}
            viewport={{ once: true, margin: '0px 0px -8% 0px' }}
            transition={{ duration: 0.8, ease: EASE, delay: i * stagger }}
          >
            {w}
            {i < words.length - 1 ? ' ' : ''}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

function Word({ word, progress, range }) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  const y = useTransform(progress, range, [10, 0]);
  return (
    <motion.span style={{ opacity, y }} className="inline-block mr-[0.28em]">
      {word}
    </motion.span>
  );
}

// A statement whose words light up one by one as you scroll through it.
export function ScrollWords({ text, className = '', highlight = [] }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] });
  const words = text.split(' ');
  if (reduce) return <p className={className}>{text}</p>;
  return (
    <p ref={ref} className={className} aria-label={text}>
      {words.map((w, i) => {
        const a = i / words.length;
        const b = Math.min(1, a + 1.6 / words.length);
        const hot = highlight.includes(w.replace(/[.,]/g, '').toLowerCase());
        return (
          <span key={i} aria-hidden="true" className={hot ? 'volt-text' : ''}>
            <Word word={w} progress={scrollYProgress} range={[a, b]} />
          </span>
        );
      })}
    </p>
  );
}

// Giant outlined words that slide sideways as the page scrolls past.
export function ScrollMarquee({ items, reverse = false, className = '' }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const x = useTransform(scrollYProgress, [0, 1], reverse ? ['-40%', '0%'] : ['0%', '-40%']);
  const line = items.join('   /   ') + '   /   ';
  return (
    <div ref={ref} className={`overflow-hidden select-none ${className}`} aria-hidden="true">
      <motion.div style={reduce ? undefined : { x }} className="flex whitespace-nowrap will-change-transform">
        {[0, 1, 2].map((k) => (
          <span key={k} className="hl font-black text-[clamp(3.2rem,11vw,9rem)] pr-8 outline-text">
            {line}
          </span>
        ))}
      </motion.div>
    </div>
  );
}

// Wraps a block so it drifts at a different speed to the page (depth while scrolling).
export function Parallax({ children, from = 60, to = -60, className = '' }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [from, to]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.92, 1.04, 0.96]);
  return (
    <motion.div ref={ref} style={reduce ? undefined : { y, scale }} className={className}>
      {children}
    </motion.div>
  );
}
