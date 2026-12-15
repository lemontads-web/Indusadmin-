import { Heart } from 'lucide-react';
import { Grid } from '@astryxdesign/core/Grid';
import { HStack, VStack } from '@astryxdesign/core/Layout';
import { Heading, Text } from '@astryxdesign/core/Text';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Icon } from '@astryxdesign/core/Icon';
import { Link } from '@astryxdesign/core/Link';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import Band from '../site/Band';
import Photo from '../site/Photo';
import RouterLink from '../site/RouterLink';
import ProductCard from '../site/ProductCard';
import { useSavedStore } from '../store/useSavedStore';
import { useCartStore } from '../store/useCartStore';
import { useCatalogue } from '../data/catalogueContext';
import usePageTitle from '../hooks/usePageTitle';

// Wishlist: products the visitor saved with the heart button. Kept in this browser only.
export default function Saved() {
  usePageTitle('Saved products', 'Products you saved on the Indus Heaters website.', { noindex: true });
  const saved = useSavedStore((s) => s.items);
  const remove = useSavedStore((s) => s.remove);
  const addItem = useCartStore((s) => s.addItem);
  const listItems = useCartStore((s) => s.items);
  const { products } = useCatalogue();

  // The live product when it still exists (current name and photo), else the saved snapshot
  const rows = saved.map((snap) => ({ snap, live: products.find((p) => p.id === snap.id) }));
  const inList = (id) => listItems.some((i) => i.id === id);
  const notInList = rows.filter((r) => r.live && !inList(r.snap.id));
  const addAll = () => notInList.forEach((r) => addItem(r.live, { quantity: 1 }));

  return (
    <>
      <Band padding={8} gap={4} label="Saved products">
        <HStack justify="between" vAlign="end" wrap="wrap" gap={4}>
          <VStack gap={2} maxWidth={640}>
            <Heading level={1} type="display-2">Saved products</Heading>
            <Text color="secondary">Products you saved with the heart. They stay in this browser until you remove them.</Text>
          </VStack>
          {notInList.length > 0 && (
            <Button label={`Add all ${notInList.length} to enquiry`} variant="primary" onClick={addAll} />
          )}
        </HStack>
      </Band>

      <Band padding={4} label="Saved list">
        {rows.length === 0 ? (
          <EmptyState
            headingLevel={2}
            title="Nothing saved yet"
            description="Tap the heart on any product to keep it here for later."
            actions={<Button label="Browse products" variant="primary" href="/products" icon={<Icon icon={Heart} color="inherit" />} />}
          />
        ) : (
          <Grid columns={{ minWidth: 240, repeat: 'fill' }} gap={6} as="ul">
            {rows.map(({ snap, live }) => (
              <VStack as="li" key={snap.id}>
                {live ? (
                  <ProductCard product={live} headingLevel={2} />
                ) : (
                  // Product no longer in the catalogue: show the saved snapshot with a remove button
                  <Card padding={0} variant="transparent">
                    <VStack gap={3}>
                      <RouterLink href={`/products/${snap.category}/${snap.slug}`} tabIndex={-1} aria-hidden="true" className="block">
                        <Photo src={snap.image} alt="" width={1400} height={933} />
                      </RouterLink>
                      <VStack gap={1} paddingInline={1}>
                        <Text type="supporting" color="secondary">{snap.categoryLabel}</Text>
                        <Heading level={2}><Link href={`/products/${snap.category}/${snap.slug}`} color="primary">{snap.name}</Link></Heading>
                        <Text type="supporting" color="secondary">No longer in the catalogue.</Text>
                      </VStack>
                      <HStack paddingInline={1}>
                        <Button label="Remove" variant="ghost" onClick={() => remove(snap.id)} aria-label={`Remove ${snap.name} from saved`} />
                      </HStack>
                    </VStack>
                  </Card>
                )}
              </VStack>
            ))}
          </Grid>
        )}
      </Band>
    </>
  );
}
