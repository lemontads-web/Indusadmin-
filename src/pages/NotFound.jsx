import { HStack } from '@astryxdesign/core/Layout';
import { Button } from '@astryxdesign/core/Button';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import Band from '../site/Band';
import usePageTitle from '../hooks/usePageTitle';

export default function NotFound() {
  // noindex: the server still answers 200 for unknown addresses (single-page app),
  // so tell search engines not to list this page.
  usePageTitle('Page Not Found', 'This page does not exist.', { noindex: true });
  return (
    <Band padding={10} label="Page not found">
      <HStack justify="center">
        <EmptyState
          headingLevel={1}
          title="Page not found"
          description="The page you opened doesn't exist or has moved. Try the product catalogue, or go back to the home page."
          actions={
            <>
              <Button label="Go to home page" variant="primary" href="/" />
              <Button label="View products" variant="secondary" href="/products" />
            </>
          }
        />
      </HStack>
    </Band>
  );
}
