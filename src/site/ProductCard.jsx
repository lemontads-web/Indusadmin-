import { HStack, VStack } from '@astryxdesign/core/Layout';
import { Heading, Text } from '@astryxdesign/core/Text';
import { Link } from '@astryxdesign/core/Link';
import Photo from './Photo';
import RouterLink from './RouterLink';
import AddToEnquiryButton from './AddToEnquiryButton';
import SaveButton from '../components/SaveButton';
import { specLine } from '../utils/specSummary';

// Option B product "specimen": index number and family in mono, the part on
// its plate, name in caps, one mono spec line, then the two actions.
export default function ProductCard({ product, showCategory = true, headingLevel = 3, index }) {
  const href = `/products/${product.category}/${product.slug}`;
  const specs = specLine(product.specs || []);
  return (
    <VStack gap={3} height="100%" className="ih-rule" paddingBlockStart={3}>
      <HStack justify="between" gap={2}>
        <span className="ih-mono ih-mono-molten">{index != null ? String(index + 1).padStart(2, '0') : '—'}</span>
        {showCategory && <span className="ih-mono">{product.categoryLabel}</span>}
      </HStack>
      {/* The photo repeats the name link, so it is hidden from keyboard and screen readers */}
      <RouterLink href={href} tabIndex={-1} aria-hidden="true" className="block">
        <Photo src={product.images[0]} alt="" width={1400} height={933} ratio={4 / 3} vtName={`photo-${product.slug}`} />
      </RouterLink>
      <VStack gap={1}>
        <Heading level={headingLevel} textWrap="balance">
          <Link href={href} color="primary">{product.name}</Link>
        </Heading>
        {specs
          ? <span className="ih-mono">{specs}</span>
          : product.shortDescription && <Text type="supporting" color="secondary" maxLines={2}>{product.shortDescription}</Text>}
      </VStack>
      <HStack gap={2} vAlign="center" className="mt-auto">
        <AddToEnquiryButton product={product} />
        <SaveButton product={product} />
      </HStack>
    </VStack>
  );
}
