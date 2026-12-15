import { useState } from 'react';
import { Check, ClipboardList } from 'lucide-react';
import { Button } from '@astryxdesign/core/Button';
import { Icon } from '@astryxdesign/core/Icon';
import { VisuallyHidden } from '@astryxdesign/core/VisuallyHidden';
import { useCartStore } from '../store/useCartStore';

// "Add to enquiry" on product cards. Once a product is in the list the
// button becomes "In your list" (a link to the list), so it can't be added
// twice by accident; screen readers hear the change through a live region.
export default function AddToEnquiryButton({ product, size = 'md' }) {
  const addItem = useCartStore((s) => s.addItem);
  const inList = useCartStore((s) => s.items.some((i) => i.id === product.id));
  const [announce, setAnnounce] = useState('');

  return (
    <>
      {inList ? (
        <Button
          label="In your list"
          variant="secondary"
          size={size}
          href="/enquiry"
          icon={<Icon icon={Check} color="inherit" />}
          aria-label={`${product.name} is in your enquiry list. View the list`}
        />
      ) : (
        <Button
          label="Add to enquiry"
          variant="primary"
          size={size}
          icon={<Icon icon={ClipboardList} color="inherit" />}
          aria-label={`Add ${product.name} to enquiry`}
          onClick={() => {
            addItem(product, { quantity: 1 });
            setAnnounce(`${product.name} added to your enquiry list.`);
          }}
        />
      )}
      <VisuallyHidden aria-live="polite">{announce}</VisuallyHidden>
    </>
  );
}
