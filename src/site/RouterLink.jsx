import { Link } from 'react-router-dom';

// Astryx renders every link (Button href, Link, ClickableCard, nav items)
// through this component, so in-site paths use client-side routing with a
// native View Transition (see site.css). Anything else (https, tel:,
// mailto:, #hash) stays a normal anchor. React 19: ref is a plain prop.
const isInternal = (href) => typeof href === 'string' && href.startsWith('/') && !href.startsWith('//');

export default function RouterLink({ href, ref, ...props }) {
  if (isInternal(href)) return <Link ref={ref} to={href} viewTransition {...props} />;
  return <a ref={ref} href={href} {...props} />;
}
