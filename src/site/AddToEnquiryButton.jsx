import { useState } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { VisuallyHidden } from '@astryxdesign/core/VisuallyHidden';
import { useCartStore } from '../store/useCartStore';

// "Add to my list" on product cards. Once a product is in the list the
// button becomes "In your list" (a link to the list), so it can't be added
// twice by accident; screen readers hear the change through a live region.
export default function AddToEnquiryButton({ product, size = 'md' }) {
  const addItem = useCartStore((s) => s.addItem);
  const inList = useCartStore((s) => s.items.some((i) => i.id === product.id || i.slug === product.slug));
  const [announce, setAnnounce] = useState('');

  return (
    <>
      {inList ? (
        <Button
          label="In your list"
          variant="secondary"
          size={size}
          href="/enquiry"
          aria-label={`${product.name} is in your list. View the list`}
        />
      ) : (
        <Button
          label="Add to my list"
          variant="secondary"
          size={size}
          aria-label={`Add ${product.name} to my list`}
          onClick={() => {
            addItem(product, { quantity: 1 });
            setAnnounce(`${product.name} added to your list.`);
          }}
        />
      )}
      <VisuallyHidden aria-live="polite">{announce}</VisuallyHidden>
    </>
  );
}
