import { flushSync } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';

// Astryx renders every link (Button href, Link, ClickableCard, nav items)
// through this component, so in-site paths use client-side routing.
// A plain left click on an in-site link runs inside a native View
// Transition (styles in site.css) when the browser supports it and motion
// is allowed; Ctrl/Cmd/Shift clicks and new-tab targets behave normally.
// Anything else (https, tel:, mailto:, #hash) stays a normal anchor.
// React 19: ref is a plain prop.
const isInternal = (href) => typeof href === 'string' && href.startsWith('/') && !href.startsWith('//');
const canTransition = () =>
  typeof document !== 'undefined' &&
  typeof document.startViewTransition === 'function' &&
  document.documentElement.classList.contains('ih-motion');

export default function RouterLink({ href, ref, onClick, target, ...props }) {
  const navigate = useNavigate();
  if (!isInternal(href)) return <a ref={ref} href={href} onClick={onClick} target={target} {...props} />;

  const handleClick = (e) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || (target && target !== '_self')) return;
    if (!canTransition()) return; // <Link> navigates normally
    e.preventDefault();
    document.startViewTransition(() => flushSync(() => navigate(href)));
  };
  return <Link ref={ref} to={href} onClick={handleClick} target={target} {...props} />;
}
