import { useRef } from 'react';
import { VStack } from '@astryxdesign/core/Layout';
import useInView from './useInView';

// Fades its content up as it scrolls into view. `index` staggers siblings
// (80 ms each). Visible at once under reduced motion (see site.css).
export default function Reveal({ index = 0, as, gap, className = '', children, ...rest }) {
  const ref = useRef(null);
  const inView = useInView(ref);
  return (
    <VStack
      ref={ref}
      as={as}
      gap={gap}
      className={`ih-reveal${inView ? ' is-in' : ''} ${className}`.trim()}
      style={{ '--i': index }}
      {...rest}
    >
      {children}
    </VStack>
  );
}
