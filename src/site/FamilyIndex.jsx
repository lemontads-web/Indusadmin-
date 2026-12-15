import { useRef, useState } from 'react';
import { Heading } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/Layout';
import RouterLink from './RouterLink';

// The range as a numbered index of families (an Awwwards staple): each row
// is a link; on desktop a photo of the family follows the pointer, on
// phones each row shows a small thumbnail instead.
export default function FamilyIndex({ families, countIn }) {
  const photoRef = useRef(null);
  const [hover, setHover] = useState(null);
  const move = (e) => {
    const el = photoRef.current;
    if (el) el.style.translate = `${e.clientX}px ${e.clientY}px`;
  };
  const active = families.find((f) => f.slug === hover);
  return (
    <>
    <VStack as="ul" onPointerMove={move} onPointerLeave={() => setHover(null)}>
      {families.map((c, i) => (
        <li key={c.slug}>
          <RouterLink
            href={`/products?category=${c.slug}`}
            className="ih-index-row"
            onPointerEnter={() => setHover(c.slug)}
            onFocus={() => setHover(null)}
          >
            <span className="ih-mono ih-mono-molten">{String(i + 1).padStart(2, '0')}</span>
            <span className="ih-index-name"><Heading level={3} type="display-3">{c.label}</Heading></span>
            <span className="ih-mono ih-index-count">{countIn(c.slug)} products</span>
            <img className="ih-index-thumb" src={c.image} alt="" width="898" height="500" loading="lazy" />
            <span className="ih-arrow" aria-hidden="true">→</span>
          </RouterLink>
        </li>
      ))}
    </VStack>
    <div ref={photoRef} className={`ih-cursor-photo${active ? ' is-on' : ''}`} aria-hidden="true">
      {active && <img src={active.image} alt="" width="898" height="500" />}
    </div>
    </>
  );
}
