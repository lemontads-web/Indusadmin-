import { forwardRef } from 'react';
import { Link } from 'react-router-dom';

// Astryx renders every link (Button href, Link, ClickableCard, nav items)
// through this component, so in-site paths use client-side routing.
// Anything else (https, tel:, mailto:, #hash) stays a normal anchor.
const isInternal = (href) => typeof href === 'string' && href.startsWith('/') && !href.startsWith('//');

const RouterLink = forwardRef(function RouterLink({ href, ...props }, ref) {
  if (isInternal(href)) return <Link ref={ref} to={href} {...props} />;
  return <a ref={ref} href={href} {...props} />;
});

export default RouterLink;
