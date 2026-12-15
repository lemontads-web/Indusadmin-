import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { COMPANY } from '../data/company';

// One <link rel="canonical"> for the page being shown. Search text (?q=)
// is dropped so search results don't compete with the catalogue; the
// product family (?category=) is kept because it is a real page.
export default function useCanonical() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    const params = new URLSearchParams(search);
    const category = params.get('category');
    const href = `${COMPANY.siteUrl}${pathname}${pathname === '/products' && category ? `?category=${encodeURIComponent(category)}` : ''}`;
    let link = document.head.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'canonical';
      document.head.appendChild(link);
    }
    link.href = href;
  }, [pathname, search]);
}
