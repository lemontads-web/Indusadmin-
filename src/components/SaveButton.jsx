import { Heart } from 'lucide-react';
import { ToggleButton } from '@astryxdesign/core/ToggleButton';
import { Icon } from '@astryxdesign/core/Icon';
import { useSavedStore } from '../store/useSavedStore';

// Wishlist heart ("Save for later"). Saved products are listed on /saved.
//   withLabel  — show "Save" / "Saved" text next to the heart
export default function SaveButton({ product, withLabel = false, size = 'md' }) {
  const saved = useSavedStore((s) => s.items.some((i) => i.id === product.id));
  const toggle = useSavedStore((s) => s.toggle);
  return (
    <ToggleButton
      label={saved ? `Remove ${product.name} from saved` : `Save ${product.name}`}
      tooltip={saved ? 'Saved' : 'Save for later'}
      isPressed={saved}
      onPressedChange={() => toggle(product)}
      size={size}
      isIconOnly={!withLabel}
      icon={<Icon icon={Heart} color={saved ? 'accent' : 'inherit'} />}
    >
      {withLabel ? (saved ? 'Saved' : 'Save') : null}
    </ToggleButton>
  );
}
