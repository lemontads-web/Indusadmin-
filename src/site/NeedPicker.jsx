import { useState } from 'react';
import RouterLink from './RouterLink';
import { photosOf } from '../utils/productPhotos';
import { productsFor } from '../data/needs';

// "What do you want to heat?": a list of needs, each opening its heaters.
// With photos (Home): the photo of the line under the mouse fills the left
// side; on a phone every line has its own small photo. `plain` is words only.
export default function NeedPicker({ needs, products, plain = false }) {
  const [on, setOn] = useState(0);
  return (
    <ul className={`il-needs${plain ? ' is-plain' : ''}`}>
      {needs.map((n, i) => {
        const photo = plain ? null : photosOf(productsFor(n, products)[0])[0];
        return (
          <li key={n.slug}>
            <RouterLink
              href={`/products?need=${n.slug}`}
              className={!plain && i === on ? 'is-on' : undefined}
              onMouseEnter={() => setOn(i)}
              onFocus={() => setOn(i)}
            >
              {photo && <img src={photo.src} srcSet={photo.srcSet} sizes="(max-width: 1023px) 84px, 40vw" alt="" width="1200" height="960" loading="lazy" decoding="async" />}
              <span>{n.label}</span>
            </RouterLink>
          </li>
        );
      })}
    </ul>
  );
}
