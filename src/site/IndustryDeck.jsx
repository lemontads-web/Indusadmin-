import { useEffect, useRef, useState } from 'react';
import RouterLink from './RouterLink';
import { INDUSTRIES, withProducts } from '../data/needs';

// From the company's own list of customers' industries. Pictures:
// public/images/industries/<slug>-440|880.webp (illustrations, not customers' sites).
const hrefOf = (c) => `/products?industry=${c.slug}`;

// Same pace as the showcase at the top of Home (HeroShowcase.jsx)
const TURN_MS = 2850; // 1.35 s moving (site.css), then 1.5 s still
const COUNT = INDUSTRIES.length;
const HALF = Math.floor(COUNT / 2);
// Cards this far to either side of the middle are seen. The rest are invisible,
// which is where a card crosses from the left end of the ring to the right end
const SEEN = 3;
// Steps from the middle card, the short way round the ring
const offsetOf = (i, shown) => ((i - shown + COUNT + HALF) % COUNT) - HALF;

// Deck of cards (.il-deck in site.css), an endless ring: the next cards wait in a
// stack on the right, one at a time glides to the middle, is shown, and moves on
// to a stack on the left. The last industry is followed by the first like any
// other step. `shown` is the card in the middle. It loops by itself for as long as
// it is on screen, also under the mouse. The card in the middle opens that
// industry's heaters; a click on another card brings it there. Under reduced
// motion the cards are a plain grid.
export default function IndustryDeck({ products }) {
  const moves = document.documentElement.classList.contains('ih-motion');
  const ref = useRef(null);
  // `from` is the card that was in the middle before this one
  const [{ shown, from }, setDeck] = useState({ shown: 0, from: 0 });
  const show = (i) => setDeck((d) => (i === d.shown ? d : { shown: i, from: d.shown }));
  const [onScreen, setOnScreen] = useState(false);

  useEffect(() => {
    if (!moves) return undefined;
    const io = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: 0.1 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [moves]);

  const linked = new Set(withProducts(INDUSTRIES, products).map((c) => c.slug));
  const item = (c) => (linked.has(c.slug) ? <RouterLink href={hrefOf(c)}>{c.label}</RouterLink> : c.label);

  const running = moves && onScreen;
  useEffect(() => {
    if (!running) return undefined;
    const timer = setTimeout(() => setDeck((d) => ({ shown: (d.shown + 1) % COUNT, from: d.shown })), TURN_MS);
    return () => clearTimeout(timer);
  }, [running, shown]);

  return (
    <>
      <ul ref={ref} className={`il-deck${moves ? '' : ' is-still'}`}>
        {INDUSTRIES.map((c, i) => {
          // Cards to come are on the right (side 1), seen ones on the left (-1)
          const off = offsetOf(i, shown);
          const side = Math.sign(off);
          const depth = Math.min(Math.max(Math.abs(off) - 1, 0), SEEN); // place in the stack
          // A card coming back into sight takes its place at once, then fades in
          const back = Math.abs(offsetOf(i, from)) > SEEN;
          const place = off === 0 ? 'is-shown' : Math.abs(off) > SEEN ? 'is-far' : back ? 'is-back' : undefined;
          return (
            <li
              key={c.slug}
              className={moves ? place : undefined}
              style={{ '--side': side, '--depth': depth, '--lean': i % 2 ? 1 : -1, zIndex: off === 0 ? 50 : 40 - Math.abs(off) }}
              onClick={moves ? () => show(i) : undefined}
            >
              <div className="il-deck-card">
                <img
                  src={`/images/industries/${c.slug}-880.webp`}
                  srcSet={`/images/industries/${c.slug}-440.webp 440w, /images/industries/${c.slug}-880.webp 880w`}
                  sizes="(max-width: 767px) 74vw, 380px"
                  alt=""
                  width="880"
                  height="880"
                  loading="lazy"
                  decoding="async"
                  draggable="false"
                />
                <h3>{c.label}</h3>
                {/* The whole card is the link. It repeats the one in the list below, so it is hidden from keyboard and screen readers */}
                {linked.has(c.slug) && (side === 0 || !moves) && <RouterLink href={hrefOf(c)} tabIndex={-1} aria-hidden="true" className="il-deck-link" />}
              </div>
            </li>
          );
        })}
      </ul>
      {/* The name of the card being shown turns blue */}
      <ul className="il-deck-list" aria-label="All industries">
        {INDUSTRIES.map((c, i) => <li key={c.slug} className={moves && i === shown ? 'is-now' : undefined}>{item(c)}</li>)}
      </ul>
    </>
  );
}
