import { useEffect, useRef, useState } from 'react';

// From the company's own list of customers' industries. Pictures:
// public/images/industries/<key>-440|880.webp (illustrations, not customers' sites).
const INDUSTRIES = [
  { key: 'plastic', name: 'Plastic', text: 'Band, coil and hot runner heaters for barrels, nozzles and moulds.' },
  { key: 'packaging', name: 'Packaging', text: 'Cartridge heaters and thermocouples for sealing jaws and dies.' },
  { key: 'food-processing', name: 'Food processing', text: 'Tubular and finned heaters for ovens, dryers and tanks.' },
  { key: 'medical', name: 'Medical', text: 'Immersion heaters for water and steam equipment.' },
  { key: 'automotive', name: 'Automotive', text: 'Infrared and tubular heaters for drying and forming.' },
  { key: 'foundry', name: 'Foundries', text: 'Cast-in plate heaters and thermocouples for dies and hot metal.' },
  { key: 'power-plant', name: 'Power plants', text: 'Immersion and tubular heaters for oil, water and air.' },
  { key: 'kitchen-equipment', name: 'Kitchen equipment', text: 'Hot plate, oven and kettle elements.' },
];
// Industries without a card; the list under the deck names all of them
const MORE = ['Rubber', 'Corrugated boxes', 'PET blow moulding', 'Moulds and dies', 'Powder coating', 'Water, oil and chemicals', 'Air conditioning', 'Cold rooms'];

const SHOW_MS = 3800; //  one card: 1.4 s to arrive (site.css), then time to read
const STACK_MS = 2300; // all cards gather on the right, then the first one leaves

// Deck of cards (.il-deck in site.css). All cards start in a stack on the
// right. One after another floats to the middle, is shown, and moves on to a
// stack on the left; after the last one they all float back to the right.
// `shown` is the card in the middle, -1 while they are stacked. It loops
// by itself for as long as it is on screen, also under the mouse. Under reduced motion the cards are a plain grid.
export default function IndustryDeck() {
  const moves = document.documentElement.classList.contains('ih-motion');
  const ref = useRef(null);
  const [shown, setShown] = useState(-1);
  const [onScreen, setOnScreen] = useState(false);

  useEffect(() => {
    if (!moves) return undefined;
    const io = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: 0.1 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [moves]);

  const running = moves && onScreen;
  useEffect(() => {
    if (!running) return undefined;
    const timer = setTimeout(
      () => setShown((i) => (i + 1 < INDUSTRIES.length ? i + 1 : -1)),
      shown < 0 ? STACK_MS : SHOW_MS,
    );
    return () => clearTimeout(timer);
  }, [running, shown]);

  return (
    <>
      <ul
        ref={ref}
        className={`il-deck${moves ? '' : ' is-still'}${shown < 0 ? ' is-stacked' : ''}`}
      >
        {INDUSTRIES.map((c, i) => {
          // Cards still to come wait on the right (side 1), seen ones on the left (-1)
          const side = shown < 0 || i > shown ? 1 : i < shown ? -1 : 0;
          const depth = shown < 0 ? i : Math.abs(i - shown) - 1;
          return (
            <li
              key={c.key}
              className={side === 0 ? 'is-shown' : undefined}
              style={{ '--i': i, '--side': side, '--depth': side === 0 ? 0 : Math.min(depth, 4), '--lean': i % 2 ? 1 : -1, zIndex: side === 0 ? 50 : 40 - depth }}
              onClick={moves ? () => setShown(i) : undefined}
            >
              <div className="il-deck-card">
                <img
                  src={`/images/industries/${c.key}-880.webp`}
                  srcSet={`/images/industries/${c.key}-440.webp 440w, /images/industries/${c.key}-880.webp 880w`}
                  sizes="(max-width: 767px) 74vw, 380px"
                  alt=""
                  width="880"
                  height="880"
                  loading="lazy"
                  decoding="async"
                  draggable="false"
                />
                <h3>{c.name}</h3>
                <p>{c.text}</p>
              </div>
            </li>
          );
        })}
      </ul>
      {/* The name of the card being shown turns blue */}
      <ul className="il-deck-list" aria-label="All industries">
        {INDUSTRIES.map((c, i) => <li key={c.key} className={i === shown ? 'is-now' : undefined}>{c.name}</li>)}
        {MORE.map((name) => <li key={name}>{name}</li>)}
      </ul>
    </>
  );
}
