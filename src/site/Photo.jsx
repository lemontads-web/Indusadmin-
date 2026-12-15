import { AspectRatio } from '@astryxdesign/core/AspectRatio';

// A product photo shown whole on a Mist tile, like a part on a bench.
// Astryx has no image primitive yet (AspectRatio has no objectFit or radius
// props), so the fill and corner radius are the only inline styles here.
const tile = { background: 'var(--ih-mist)', borderRadius: 'var(--radius-container)' };
const img = { width: '100%', height: '100%', objectFit: 'contain', padding: 'var(--spacing-4)' };
const coverImg = { width: '100%', height: '100%', objectFit: 'cover' };

export default function Photo({ src, alt, ratio = 4 / 3, fit = 'contain', priority = false, width = 800, height = 600 }) {
  return (
    <AspectRatio ratio={ratio} style={tile} className="ih-photo">
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding="async"
        style={fit === 'cover' ? coverImg : img}
      />
    </AspectRatio>
  );
}
