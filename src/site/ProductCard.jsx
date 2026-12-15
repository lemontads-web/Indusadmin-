import { Card } from '@astryxdesign/core/Card';
import { HStack, VStack } from '@astryxdesign/core/Layout';
import { Heading, Text } from '@astryxdesign/core/Text';
import { Link } from '@astryxdesign/core/Link';
import Photo from './Photo';
import RouterLink from './RouterLink';
import Tilt from './Tilt';
import AddToEnquiryButton from './AddToEnquiryButton';
import SaveButton from '../components/SaveButton';
import { specLine } from '../utils/specSummary';

// One product in a grid: photo, family, name (the link), one line of key
// specs, then the two actions. Product photos are 1400 x 933.
export default function ProductCard({ product, showCategory = true, headingLevel = 3 }) {
  const href = `/products/${product.category}/${product.slug}`;
  const specs = specLine(product.specs || []);
  return (
    <Tilt strength={4} height="100%">
    <Card padding={3} variant="transparent" height="100%" className="ih-depth">
      <VStack gap={3} height="100%">
        {/* The photo repeats the name link, so it is hidden from keyboard and screen readers */}
        <RouterLink href={href} tabIndex={-1} aria-hidden="true" className="block">
          <Photo src={product.images[0]} alt="" width={1400} height={933} ratio={4 / 3} vtName={`photo-${product.slug}`} />
        </RouterLink>
        <VStack gap={1} paddingInline={1}>
          {showCategory && <Text type="supporting" color="secondary">{product.categoryLabel}</Text>}
          <Heading level={headingLevel} textWrap="balance">
            <Link href={href} color="primary">{product.name}</Link>
          </Heading>
          {specs
            ? <Text type="supporting" color="secondary" maxLines={1}>{specs}</Text>
            : product.shortDescription && <Text type="supporting" color="secondary" maxLines={2}>{product.shortDescription}</Text>}
        </VStack>
        <HStack gap={2} paddingInline={1} paddingBlockEnd={1} vAlign="center" className="mt-auto">
          <AddToEnquiryButton product={product} />
          <SaveButton product={product} />
        </HStack>
      </VStack>
    </Card>
    </Tilt>
  );
}
