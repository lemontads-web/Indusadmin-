import { motion } from 'framer-motion';

// Slides its content up into place the first time it scrolls into view.
// Use `delay` to stagger cards in a grid. With "reduce motion" on, framer-motion
// (MotionConfig reducedMotion="user" in App.jsx) skips the slide and only fades.
export default function Reveal({ as = 'div', delay = 0, y = 28, className = '', children, ...rest }) {
  const Tag = motion[as] || motion.div;
  return (
    <Tag
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay }}
      className={className}
      {...rest}
    >
      {children}
    </Tag>
  );
}
