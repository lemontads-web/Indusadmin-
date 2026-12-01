import { Link } from 'react-router-dom';
import usePageTitle from '../hooks/usePageTitle';

export default function NotFound() {
  // noindex: the server still answers 200 for unknown addresses (single-page app),
  // so tell search engines not to list this page.
  usePageTitle('Page Not Found', 'This page does not exist.', { noindex: true });
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center bg-white text-primary px-5 text-center">
      <div className="font-display font-heading text-8xl font-light text-muted/40 mb-4" aria-hidden="true">404</div>
      <h1 className="font-heading text-3xl font-light mb-3">Page not found</h1>
      <p className="font-normal text-base mb-8 max-w-md">The page you opened doesn't exist or has moved. Try the product catalogue, or go back to the home page.</p>
      <div className="flex flex-col sm:flex-row gap-3">
        <Link to="/" className="bg-accent text-white px-8 py-3 font-heading font-light text-sm hover:bg-accent-dark transition-colors">Go to home page</Link>
        <Link to="/products" className="border border-muted/40 text-primary px-8 py-3 font-heading font-light text-sm hover:border-accent hover:text-accent transition-colors">View products</Link>
      </div>
    </div>
  );
}
