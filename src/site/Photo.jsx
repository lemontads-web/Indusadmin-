import { AspectRatio } from '@astryxdesign/core/AspectRatio';

// Option B: every product photo sits on a light "specimen plate" (photos
// are shot on white; multiply drops the white into the plate). Sharp
// corners, no frame. Astryx has no image primitive yet, so the fill is
// the only inline style here.
const containImg = { width: '100%', height: '100%', objectFit: 'contain', mixBlendMode: 'multiply', padding: 'var(--spacing-5)' };
const coverImg = { width: '100%', height: '100%', objectFit: 'cover', mixBlendMode: 'multiply' };

// vtName: a view-transition-name, so the same photo carries into the product page.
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
