import { Button } from '@astryxdesign/core/Button';
import PageHeader from '../site/PageHeader';
import usePageTitle from '../hooks/usePageTitle';

export default function NotFound() {
  // noindex: the server still answers 200 for unknown addresses (single-page app),
  // so tell search engines not to list this page.
  usePageTitle('Page Not Found', 'This page does not exist.', { noindex: true });
  return (
    <PageHeader
      title="We can't find that page"
      accent="that page"
      lead="It may have moved or been renamed. Try the product catalogue, or go back to the home page."
      art="loops"
    >
      <div className="il-actions">
        <Button label="View products" variant="primary" size="lg" href="/products" />
        <Button label="Go to home page" variant="secondary" size="lg" href="/" />
      </div>
    </PageHeader>
  );
}
