import { useEffect } from 'react';

const SITE = 'Indus Heaters';
const DEFAULT_TITLE = 'Indus Heaters | Industrial Heaters Manufacturer, Chennai';

const setMeta = (selector, attr, value) => {
  const el = document.head.querySelector(selector);
  if (el && value) el.setAttribute(attr, value);
};

// Sets the browser tab title, description and sharing tags for one page.
// Pass noindex for pages Google should not list (e.g. the 404 page).
export default function usePageTitle(title, description, { noindex = false } = {}) {
  useEffect(() => {
    const fullTitle = title ? `${title} | ${SITE}` : DEFAULT_TITLE;
    const previousTitle = document.title;
    const descEl = document.head.querySelector('meta[name="description"]');
    const previousDesc = descEl?.getAttribute('content');

    document.title = fullTitle;
    setMeta('meta[name="description"]', 'content', description);
    setMeta('meta[property="og:title"]', 'content', fullTitle);
    setMeta('meta[property="og:description"]', 'content', description);
    setMeta('meta[property="og:url"]', 'content', window.location.href);

    let robots;
    if (noindex) {
      robots = document.createElement('meta');
      robots.name = 'robots';
      robots.content = 'noindex';
      document.head.appendChild(robots);
    }

    return () => {
      document.title = previousTitle;
      if (descEl && previousDesc) descEl.setAttribute('content', previousDesc);
      robots?.remove();
    };
  }, [title, description, noindex]);
}
