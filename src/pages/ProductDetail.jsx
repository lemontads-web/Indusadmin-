import { useEffect, useState } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { Grid } from '@astryxdesign/core/Grid';
import { HStack, VStack } from '@astryxdesign/core/Layout';
import { Text } from '@astryxdesign/core/Text';
import { Breadcrumbs, BreadcrumbItem } from '@astryxdesign/core/Breadcrumbs';
import { Button } from '@astryxdesign/core/Button';
import { NumberInput } from '@astryxdesign/core/NumberInput';
import { TextInput } from '@astryxdesign/core/TextInput';
import { Thumbnail } from '@astryxdesign/core/Thumbnail';
import { Lightbox } from '@astryxdesign/core/Lightbox';
import { ClickableCard } from '@astryxdesign/core/ClickableCard';
import { Banner } from '@astryxdesign/core/Banner';
import { Spinner } from '@astryxdesign/core/Spinner';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import Band from '../site/Band';
import Photo from '../site/Photo';
import ProductCard from '../site/ProductCard';
import Reveal from '../site/Reveal';
import Title from '../site/Title';
import SaveButton from '../components/SaveButton';
import { useCatalogue } from '../data/catalogueContext';
import { useCartStore } from '../store/useCartStore';
import { productEnquiryMessage } from '../utils/whatsapp';
import useWhatsAppRequest from '../hooks/useWhatsAppRequest';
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
  const qty = Math.max(1, Number(quantity) || 1);
  const filled = Object.fromEntries(Object.entries(sizes).filter(([, v]) => String(v).trim()));
  const whatsApp = useWhatsAppRequest({
    items: product ? [{ slug: product.slug, name: product.name, quantity: qty, measurements: filled }] : [],
    message: (ref) => (product ? productEnquiryMessage({ product, quantity: qty, measurements: filled, url: window.location.href, ref }) : ''),
  });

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
      <section className="il-product" aria-label={product.name}>
        <div className="il-crumbs"><Breadcrumbs variant="supporting">
          <BreadcrumbItem href="/products">Products</BreadcrumbItem>
          <BreadcrumbItem href={`/products?category=${product.category}`}>{product.categoryLabel}</BreadcrumbItem>
          <BreadcrumbItem isCurrent>{product.name}</BreadcrumbItem>
        </Breadcrumbs></div>

        <div className="il-product-main">
          <div className="il-product-name">
            <p className="il-label">{product.categoryLabel}</p>
            <Title key={product.slug} as="h1" className="il-title">{product.name}</Title>
            {product.shortDescription && <Reveal as="p" index={4} className="il-lead">{product.shortDescription}</Reveal>}
          </div>

          {/* Photos */}
          <VStack gap={3}>
            {/* Click the photo to view it full screen (zoom, swipe between photos) */}
            <div className="il-view">
              <ClickableCard label={`View ${alt(photo)} full screen`} onClick={() => setViewerOpen(true)} padding={0} variant="transparent">
                {/* key: a new photo remounts and fades in (.ih-swap) */}
                <Photo key={photo} className="ih-swap" src={product.images[photo] || product.images[0]} alt={alt(photo)} width={1400} height={933} ratio={4 / 3} priority vtName={photo === 0 ? `photo-${product.slug}` : undefined} />
              </ClickableCard>
              <div className="il-view-bar">
                <Button label="Full screen" variant="ghost" onClick={() => setViewerOpen(true)} />
              </div>
            </div>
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

          {/* Requirements form: sizes first, then quantity, then add */}
          <VStack gap={5}>
            <form className="il-panel" aria-labelledby="your-requirements" onSubmit={(e) => { e.preventDefault(); handleAdd(); }}>
              <VStack gap={5}>
                <VStack gap={0}>
                  <h2 id="your-requirements" className="il-h3 il-panel-head">Your requirements</h2>
                  <Text color="secondary">Sizes are optional. If you're not sure, leave them blank and we'll ask.</Text>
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
                    />
                  ))}
                </Grid>
                <NumberInput label="Quantity" value={qty} onChange={setQuantity} min={1} isIntegerOnly width={160} />
                <VStack gap={2}>
                  <Button label="Add to enquiry" type="submit" variant="primary" size="lg" width="100%" />
                  <Button
                    label="Ask on WhatsApp"
                    variant="secondary"
                    size="lg"
                    width="100%"
                    {...whatsApp}
                  />
                </VStack>
                <HStack justify="between" vAlign="center" gap={3} wrap="wrap">
                  <div className="il-flush"><SaveButton product={product} /></div>
                  <Text type="supporting" color="secondary">You can attach drawings when you send the enquiry.</Text>
                </HStack>
              </VStack>
            </form>

            {added && (
              <Banner
                status="success"
                title="Added to your enquiry list"
                description={`${listCount} ${listCount === 1 ? 'product' : 'products'} in your list. Add another size above, or send your enquiry.`}
                collapsible={false}
                endContent={<Button label="View enquiry list" variant="primary" size="sm" href="/enquiry" />}
              />
            )}
          </VStack>
        </div>
      </section>

      {/* Specification table, then the description */}
      <section className="il-datasheet" aria-label="Product details">
        <div>
          {product.specs?.length > 0 && (
            <div className="il-table">
              <h2 className="il-h3">Specifications</h2>
              <dl className="il-rows">
                {product.specs.map((s) => <div key={s.label}><dt>{s.label}</dt><dd>{s.value}</dd></div>)}
              </dl>
            </div>
          )}
          {product.applications?.length > 0 && (
            <div className="il-copy">
              <h2 className="il-h3">Used in</h2>
              <ul className="il-chips">{product.applications.map((a) => <li key={a}>{a}</li>)}</ul>
            </div>
          )}
        </div>
        <div>
          {product.fullDescription && (
            <div className="il-copy"><h2 className="il-h3">About this product</h2><p>{product.fullDescription}</p></div>
          )}
          {product.features?.length > 0 && (
            <div className="il-copy"><h2 className="il-h3">Features</h2><ul className="il-list">{product.features.map((f) => <li key={f}>{f}</li>)}</ul></div>
          )}
        </div>
      </section>

      {related.length > 0 && (
        <section className="il-section" aria-label="Related products">
          <p className="il-label">See also</p>
          <div className="il-head"><Title>Related <span className="il-inline il-blue-text">products</span></Title></div>
          <ul className="il-cells is-3">
            {related.map((p, i) => (
              <Reveal as="li" key={p.id} index={i}><ProductCard product={p} /></Reveal>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
