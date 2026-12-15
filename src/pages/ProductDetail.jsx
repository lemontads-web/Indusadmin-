import { useEffect, useState } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { Check, ClipboardList } from 'lucide-react';
import { Grid } from '@astryxdesign/core/Grid';
import { HStack, VStack } from '@astryxdesign/core/Layout';
import { Heading, Text } from '@astryxdesign/core/Text';
import { Breadcrumbs, BreadcrumbItem } from '@astryxdesign/core/Breadcrumbs';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Icon } from '@astryxdesign/core/Icon';
import { NumberInput } from '@astryxdesign/core/NumberInput';
import { TextInput } from '@astryxdesign/core/TextInput';
import { Thumbnail } from '@astryxdesign/core/Thumbnail';
import { Lightbox } from '@astryxdesign/core/Lightbox';
import { ClickableCard } from '@astryxdesign/core/ClickableCard';
import { Maximize2 } from 'lucide-react';
import { MetadataList, MetadataListItem } from '@astryxdesign/core/MetadataList';
import { List } from '@astryxdesign/core/List';
import { Item } from '@astryxdesign/core/Item';
import { Banner } from '@astryxdesign/core/Banner';
import { Spinner } from '@astryxdesign/core/Spinner';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Divider } from '@astryxdesign/core/Divider';
import Band from '../site/Band';
import Photo from '../site/Photo';
import ProductCard from '../site/ProductCard';
import Reveal from '../site/Reveal';
import SaveButton from '../components/SaveButton';
import WhatsAppIcon from '../components/WhatsAppIcon';
import { useCatalogue } from '../data/catalogueContext';
import { useCartStore } from '../store/useCartStore';
import { whatsappLink, productEnquiryMessage } from '../utils/whatsapp';
import { SIZE_FIELDS } from '../data/sizeFields';

// Title, description and keywords for search engines and browser tabs.
function useProductMeta(product) {
  useEffect(() => {
    if (!product) return undefined;
    const previousTitle = document.title;
    document.title = product.seoTitle || `${product.name} | ${product.categoryLabel} | Indus Heaters`;
    const setMeta = (name, content) => {
      let tag = document.querySelector(`meta[name="${name}"]`);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute('name', name);
        document.head.appendChild(tag);
      }
      const previous = tag.getAttribute('content');
      tag.setAttribute('content', content);
      return () => (previous === null ? tag.remove() : tag.setAttribute('content', previous));
    };
    const restoreDescription = setMeta('description', product.seoDescription || `${product.name} by Indus Heaters, Chennai. ${product.shortDescription}`);
    const restoreKeywords = setMeta('keywords', [product.name, product.categoryLabel, ...(product.keywords || [])].join(', '));
    return () => {
      document.title = previousTitle;
      restoreDescription();
      restoreKeywords();
    };
  }, [product]);
}

export default function ProductDetail() {
  const { productSlug, categorySlug } = useParams();
  const { products, categories, loaded } = useCatalogue();
  const product = products.find((p) => p.slug === productSlug);
  const addItem = useCartStore((s) => s.addItem);
  const listCount = useCartStore((s) => s.items.length);
  const [quantity, setQuantity] = useState(1);
  const [sizes, setSizes] = useState({});
  const [added, setAdded] = useState(false);
  const [photo, setPhoto] = useState(0);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [shownSlug, setShownSlug] = useState(productSlug);
  if (shownSlug !== productSlug) {
    // Opening another product: start fresh
    setShownSlug(productSlug);
    setPhoto(0);
    setQuantity(1);
    setSizes({});
    setAdded(false);
  }
  useProductMeta(product);

  if (!product && !loaded) {
    // A product added in the admin panel may not be in the built-in data yet: wait for live data
    return (
      <Band padding={10}>
        <HStack justify="center"><Spinner label="Loading product" /></HStack>
      </Band>
    );
  }
  if (!product && categories.some((c) => c.slug === categorySlug)) {
    // Old product address: show its family instead
    return <Navigate to={`/products?category=${categorySlug}`} replace />;
  }
  if (!product) {
    return (
      <Band padding={10}>
        <EmptyState
          headingLevel={1}
          title="Product not found"
          description="This product may have been renamed or removed."
          actions={<Button label="Browse all products" variant="primary" href="/products" />}
        />
      </Band>
    );
  }

  const qty = Math.max(1, Number(quantity) || 1);
  const filled = Object.fromEntries(Object.entries(sizes).filter(([, v]) => String(v).trim()));
  const handleAdd = () => {
    addItem(product, { quantity: qty, measurements: filled });
    setAdded(true);
    // Clear the boxes so a second size can be added as its own line
    setQuantity(1);
    setSizes({});
  };

  const related = (product.relatedProducts || [])
    .map((slug) => products.find((p) => p.slug === slug))
    .filter(Boolean)
    .slice(0, 3);
  const alt = (i) => product.imageAlts?.[i] || `${product.name}, photo ${i + 1}`;

  return (
    <>
      <Band padding={6} gap={6} label={product.name}>
        <Breadcrumbs variant="supporting">
          <BreadcrumbItem href="/products">Products</BreadcrumbItem>
          <BreadcrumbItem href={`/products?category=${product.category}`}>{product.categoryLabel}</BreadcrumbItem>
          <BreadcrumbItem isCurrent>{product.name}</BreadcrumbItem>
        </Breadcrumbs>

        <Grid columns={{ minWidth: 340, repeat: 'fit' }} gap={10} align="start">
          {/* Photos */}
          <VStack gap={3}>
            {/* Click the photo to view it full screen (zoom, swipe between photos) */}
            <ClickableCard label={`View ${alt(photo)} full screen`} onClick={() => setViewerOpen(true)} padding={0} variant="transparent">
              <VStack className="relative">
                {/* key: a new photo remounts and fades in (.ih-swap) */}
                <Photo key={photo} className="ih-swap" src={product.images[photo] || product.images[0]} alt={alt(photo)} width={1400} height={933} ratio={4 / 3} priority vtName={photo === 0 ? `photo-${product.slug}` : undefined} />
                <HStack gap={1} vAlign="center" className="absolute bottom-3 right-3 rounded-full bg-white/90 px-3 py-1.5 shadow-sm">
                  <Icon icon={Maximize2} size="sm" color="secondary" />
                  <Text type="supporting" color="secondary">Full screen</Text>
                </HStack>
              </VStack>
            </ClickableCard>
            <Lightbox
              isOpen={viewerOpen}
              onOpenChange={setViewerOpen}
              media={product.images.map((src, i) => ({ src, alt: alt(i), caption: product.name }))}
              index={photo}
              onIndexChange={setPhoto}
              hasZoom
            />
            {product.images.length > 1 && (
              <HStack gap={2} wrap="wrap" as="ul" aria-label={`${product.name} photos`}>
                {product.images.map((src, i) => (
                  <VStack as="li" key={src}>
                    <Thumbnail
                      src={src}
                      alt=""
                      label={`photo ${i + 1} of ${product.images.length}${i === photo ? ', shown' : ''}`}
                      onClick={() => setPhoto(i)}
                    />
                  </VStack>
                ))}
              </HStack>
            )}
          </VStack>

          {/* Name, summary and the requirements form */}
          <VStack gap={5}>
            <VStack gap={2}>
              <Text color="secondary">{product.categoryLabel}</Text>
              <Heading level={1} type="display-3" textWrap="balance">{product.name}</Heading>
              {product.shortDescription && <Text type="large" color="secondary">{product.shortDescription}</Text>}
            </VStack>

            <Card variant="muted" padding={5}>
              <VStack gap={4} as="form" aria-labelledby="your-requirements" onSubmit={(e) => { e.preventDefault(); handleAdd(); }}>
                <Heading level={2} id="your-requirements">Your requirements</Heading>
                <NumberInput label="Quantity" value={qty} onChange={setQuantity} min={1} isIntegerOnly hasNumberSteppers width={160} />
                <VStack gap={1}>
                  <Text weight="semibold">Custom size</Text>
                  <Text type="supporting" color="secondary">Optional. Leave blank if you're not sure; we'll ask.</Text>
                </VStack>
                <Grid columns={{ minWidth: 120, repeat: 'fit' }} gap={3}>
                  {SIZE_FIELDS.map((f) => (
                    <TextInput
                      key={f.key}
                      label={`${f.label} (${f.unit})`}
                      placeholder={`${f.placeholder}…`}
                      autoComplete="off"
                      value={sizes[f.key] || ''}
                      onChange={(v) => setSizes((s) => ({ ...s, [f.key]: v }))}
                      isOptional
                    />
                  ))}
                </Grid>
                <HStack gap={2} wrap="wrap" vAlign="center">
                  <Button label="Add to enquiry" type="submit" variant="primary" size="lg" icon={<Icon icon={ClipboardList} color="inherit" />} />
                  <SaveButton product={product} withLabel size="lg" />
                  <Button
                    label="Ask on WhatsApp"
                    variant="secondary"
                    size="lg"
                    href={whatsappLink(productEnquiryMessage({ product, quantity: qty, measurements: filled, url: window.location.href }))}
                    target="_blank"
                    rel="noopener noreferrer"
                    icon={<Icon icon={WhatsAppIcon} color="inherit" />}
                  />
                </HStack>
                <Text type="supporting" color="secondary">You can attach drawings or photos when you send the enquiry.</Text>
              </VStack>
            </Card>

            {added && (
              <Banner
                status="success"
                title="Added to your enquiry list"
                description={`${listCount} ${listCount === 1 ? 'product' : 'products'} in your list. Add another size above, or send your enquiry.`}
                icon={<Icon icon={Check} color="inherit" />}
                collapsible={false}
                endContent={<Button label="View enquiry list" variant="primary" size="sm" href="/enquiry" />}
              />
            )}
          </VStack>
        </Grid>
      </Band>

      <Band padding={8} gap={8} label="Product details">
        <Divider />
        <Grid columns={{ minWidth: 340, repeat: 'fit' }} gap={10} align="start">
          <VStack gap={8}>
            {product.fullDescription && (
              <VStack gap={3}>
                <Heading level={2}>About this product</Heading>
                <Text as="p" display="block">{product.fullDescription}</Text>
              </VStack>
            )}
            {product.features?.length > 0 && (
              <VStack gap={3}>
                <Heading level={2}>Features</Heading>
                <List density="compact">
                  {product.features.map((f) => <Item key={f} as="li" label={f} labelLines={4} align="first-line" startContent={<Icon icon={Check} size="sm" color="accent" />} />)}
                </List>
              </VStack>
            )}
          </VStack>
          <VStack gap={8}>
            {product.specs?.length > 0 && (
              <VStack gap={3}>
                <Heading level={2}>Specifications</Heading>
                <MetadataList label={{ position: 'start', width: '40%' }}>
                  {product.specs.map((s) => (
                    <MetadataListItem key={s.label} label={s.label}><Text hasTabularNumbers>{s.value}</Text></MetadataListItem>
                  ))}
                </MetadataList>
              </VStack>
            )}
            {product.applications?.length > 0 && (
              <VStack gap={3}>
                <Heading level={2}>Used in</Heading>
                <List density="compact">
                  {product.applications.map((a) => <Item key={a} as="li" label={a} labelLines={3} />)}
                </List>
              </VStack>
            )}
          </VStack>
        </Grid>
      </Band>

      {related.length > 0 && (
        <Band tone="mist" padding={10} label="Related products">
          <Heading level={2}>Related products</Heading>
          <Grid columns={{ minWidth: 240, repeat: 'fill' }} gap={6} as="ul">
            {related.map((p, i) => (
              <Reveal as="li" key={p.id} index={i}><ProductCard product={p} /></Reveal>
            ))}
          </Grid>
        </Band>
      )}
    </>
  );
}
