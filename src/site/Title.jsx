import { useRef } from 'react';
import useInView from './useInView';
import splitWords from './splitWords';

const word = (text, n, key) => (
  <span key={key} className="il-w"><span style={{ '--w': n }}>{text}</span></span>
);

// A heading whose words rise into place, one after another, when it scrolls
// into view (.il-words in site.css). Plain text under reduced motion.
// An element marked `data-whole` inside it is left as it is.
export default function Title({ as = 'h2', className = 'il-h2', children, ...rest }) {
  const Tag = as;
  const ref = useRef(null);
  const inView = useInView(ref);
  return (
    <Tag ref={ref} className={`${className} il-words${inView ? ' is-in' : ''}`} {...rest}>
      {splitWords(children, word).words}
    </Tag>
  );
}
