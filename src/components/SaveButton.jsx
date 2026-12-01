import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { useSavedStore } from '../store/useSavedStore';

// Wishlist heart ("Save for later"). Saved products are listed on /saved.
//   variant="icon"   — square heart button (next to "Add to enquiry" on cards and the product page)
//   variant="button" — heart + "Save" / "Saved" text
//   size             — 'md' (44px, cards) or 'lg' (48px, product page)
export default function SaveButton({ product, variant = 'icon', size = 'md', className = '' }) {
  const saved = useSavedStore((s) => s.items.some((i) => i.id === product.id));
  const toggle = useSavedStore((s) => s.toggle);
  const label = saved ? `Remove ${product.name} from saved` : `Save ${product.name}`;

  const icon = (
    <motion.span
      key={saved ? 'on' : 'off'}
      className="inline-flex"
      initial={{ scale: saved ? 0.4 : 1 }}
      animate={{ scale: 1 }}
      transition={{ type: 'spring', stiffness: 500, damping: 14 }}
    >
      <Heart className={`w-5 h-5 ${saved ? 'fill-current' : ''}`} aria-hidden="true" />
    </motion.span>
  );

  const colours = saved
    ? 'border-accent text-accent bg-accent/5'
    : 'border-muted text-primary hover:border-accent hover:text-accent';

  if (variant === 'button') {
    return (
      <button
        type="button"
        onClick={() => toggle(product)}
        aria-pressed={saved}
        aria-label={label}
        className={`inline-flex items-center justify-center gap-2 min-h-11 px-4 border text-base transition-colors ${colours} ${className}`}
      >
        {icon} {saved ? 'Saved' : 'Save'}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => toggle(product)}
      aria-pressed={saved}
      aria-label={label}
      title={saved ? 'Saved — click to remove' : 'Save for later'}
      className={`shrink-0 inline-flex items-center justify-center border bg-white transition-colors ${size === 'lg' ? 'w-12 h-12' : 'w-11 h-11'} ${colours} ${className}`}
    >
      {icon}
    </button>
  );
}
