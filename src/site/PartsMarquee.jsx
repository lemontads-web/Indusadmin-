import { HStack, VStack } from '@astryxdesign/core/Layout';
import { Text } from '@astryxdesign/core/Text';
import RouterLink from './RouterLink';

// A slow, endless row of real parts with their names. Pauses on hover or
// focus; a still, scrollable row under reduced motion. The second copy is
// hidden from screen readers and the keyboard.
const Row = ({ products, hidden }) => (
  <HStack gap={8} className="ih-marquee-row" aria-hidden={hidden || undefined}>
    {products.map((p) => (
      <RouterLink key={p.slug} href={`/products/${p.category}/${p.slug}`} tabIndex={hidden ? -1 : undefined} className="ih-marquee-item">
        <VStack gap={2} hAlign="center" width={200}>
          <img src={p.images[0]} alt="" width="1400" height="933" loading="lazy" decoding="async" />
          <Text weight="semibold" justify="center" maxLines={1}>{p.name}</Text>
        </VStack>
      </RouterLink>
    ))}
  </HStack>
);

export default function PartsMarquee({ products }) {
  if (!products.length) return null;
  return (
    <VStack className="ih-marquee" aria-label="Parts we make">
      <HStack className="ih-marquee-track">
        <Row products={products} />
        <Row products={products} hidden />
      </HStack>
    </VStack>
  );
}
