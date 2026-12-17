import { ToggleButton } from '@astryxdesign/core/ToggleButton';
import { useSavedStore } from '../store/useSavedStore';

// "Save for later". Saved products are listed on /saved.
export default function SaveButton({ product, size = 'md' }) {
  const saved = useSavedStore((s) => s.items.some((i) => i.id === product.id));
  const toggle = useSavedStore((s) => s.toggle);
  return (
    <ToggleButton
      label={saved ? `Saved: ${product.name}. Press to remove` : `Save ${product.name}`}
      isPressed={saved}
      onPressedChange={() => toggle(product)}
      size={size}
    >
      {saved ? 'Saved' : 'Save'}
    </ToggleButton>
  );
}
