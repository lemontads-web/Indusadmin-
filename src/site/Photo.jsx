import { AspectRatio } from '@astryxdesign/core/AspectRatio';

// A product photo, borderless: no tile, frame or rounded corners. Photos are
// shot on white, and `multiply` drops that white out, so the part sits
// straight on whatever band it is on (white or Mist).
// Astryx has no image primitive yet (AspectRatio has no objectFit prop), so
// the fill is the only inline style here.
const containImg = { width: '100%', height: '100%', objectFit: 'contain', mixBlendMode: 'multiply' };
const coverImg = { width: '100%', height: '100%', objectFit: 'cover', mixBlendMode: 'multiply' };

// vtName: a view-transition-name, so the same photo glides into the product page.
export default function Photo({ src, alt, ratio = 4 / 3, fit = 'contain', priority = false, width = 800, height = 600, className = '', vtName }) {
  return (
    <AspectRatio ratio={ratio} className={`ih-photo ${className}`.trim()} style={vtName ? { viewTransitionName: vtName } : undefined}>
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding="async"
        style={fit === 'cover' ? coverImg : containImg}
      />
    </AspectRatio>
  );
}
