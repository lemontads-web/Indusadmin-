import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Clock, Pause, Play } from 'lucide-react';
import { HStack, VStack } from '@astryxdesign/core/Layout';
import { Heading, Text } from '@astryxdesign/core/Text';
import { Link } from '@astryxdesign/core/Link';
import { Icon } from '@astryxdesign/core/Icon';
import { IconButton } from '@astryxdesign/core/IconButton';
import { Thumbnail } from '@astryxdesign/core/Thumbnail';
import { VisuallyHidden } from '@astryxdesign/core/VisuallyHidden';
import Photo from './Photo';
import RouterLink from './RouterLink';
import { specLine } from '../utils/specSummary';

const ROTATE_MS = 5000;
const motionAllowed = () =>
  typeof document !== 'undefined' && document.documentElement.classList.contains('ih-motion');

// Pointer parallax: sets --px / --py (-1 to 1) on the stage so its layers
// (glow, product, spec card) move at different depths. Fine pointers only.
function useParallax(ref) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !motionAllowed() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
    let frame = 0;
    const move = (e) => {
      const r = el.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width - 0.5) * 2;
      const y = ((e.clientY - r.top) / r.height - 0.5) * 2;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        el.style.setProperty('--px', x.toFixed(3));
        el.style.setProperty('--py', y.toFixed(3));
      });
    };
    const leave = () => {
      cancelAnimationFrame(frame);
      el.style.setProperty('--px', '0');
      el.style.setProperty('--py', '0');
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    };
  }, [ref]);
}

// The hero's product showcase: one featured part, large, on a lit stage with
// a floor shadow and a frosted spec card. It rotates every 5 s (paused on
// hover or focus, with a pause button; never under reduced motion), and the
// thumbnails pick a product directly.
export default function HeroShowcase({ products }) {
  const stageRef = useRef(null);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(false); // pointer over or focus inside
  const [canAutoplay] = useState(motionAllowed);
  useParallax(stageRef);

  useEffect(() => {
    if (!canAutoplay || !playing || held || products.length < 2) return undefined;
    const t = setInterval(() => {
      if (!document.hidden) setActive((i) => (i + 1) % products.length);
    }, ROTATE_MS);
    return () => clearInterval(t);
  }, [canAutoplay, playing, held, products.length]);

  if (!products.length) return null;
  const p = products[active];
  const href = `/products/${p.category}/${p.slug}`;
  const specs = specLine(p.specs || [], { maxFacts: 2, maxLength: 60 });

  return (
    <VStack
      gap={4}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setHeld(false); }}
      aria-roledescription="carousel"
      aria-label="Featured products"
    >
      <VStack ref={stageRef} className="ih-stage ih-showcase">
        <VStack className="ih-glow ih-layer-back" aria-hidden="true" />
        {/* Product on its lit floor; key remounts so the new part fades in */}
        <VStack className="ih-layer-mid ih-floor">
          <RouterLink href={href} aria-label={`${p.name}, view product`} className="block">
            <Photo key={p.slug} className="ih-swap" src={p.images[0]} alt={p.imageAlts?.[0] || p.name} width={1400} height={933} ratio={1400 / 933} priority vtName={`photo-${p.slug}`} />
          </RouterLink>
        </VStack>
        {/* Frosted spec card, nearest layer */}
        <VStack gap={1} padding={4} className="ih-glass ih-layer-front ih-spec" aria-live="polite">
          <Text type="supporting" color="secondary">{p.categoryLabel}</Text>
          <Heading level={2} type="display-3" maxLines={2}>{p.name}</Heading>
          {specs && <Text type="supporting" color="secondary" maxLines={2}>{specs}</Text>}
          <HStack paddingBlockStart={1}>
            <Link href={href} isStandalone>
              <HStack gap={1} vAlign="center"><Text weight="semibold" color="accent">View product</Text><Icon icon={ArrowRight} size="sm" color="accent" /></HStack>
            </Link>
          </HStack>
        </VStack>
        <HStack gap={2} vAlign="center" padding={3} className="ih-glass ih-float ih-layer-front ih-chip">
          <Icon icon={Clock} size="sm" color="accent" />
          <Text weight="semibold">Price within 1 working day</Text>
        </HStack>
      </VStack>

      {/* Picker: thumbnails, progress, pause */}
      <HStack gap={2} vAlign="center" justify="between" wrap="wrap">
        <HStack gap={2} as="ul" aria-label="Choose a featured product">
          {products.map((item, i) => (
            <VStack as="li" key={item.slug} className={i === active ? 'ih-thumb is-active' : 'ih-thumb'}>
              <Thumbnail src={item.images[0]} alt="" label={`${item.name}${i === active ? ' (shown)' : ''}`} onClick={() => setActive(i)} />
            </VStack>
          ))}
        </HStack>
        {canAutoplay && products.length > 1 && (
          <HStack gap={2} vAlign="center">
            <Text type="supporting" color="secondary" hasTabularNumbers>
              {active + 1} / {products.length}
            </Text>
            <IconButton
              size="sm"
              variant="ghost"
              label={playing ? 'Pause featured products' : 'Play featured products'}
              icon={<Icon icon={playing ? Pause : Play} />}
              onClick={() => setPlaying((v) => !v)}
            />
          </HStack>
        )}
      </HStack>
      <VisuallyHidden aria-live="polite">{`Showing ${p.name}`}</VisuallyHidden>
    </VStack>
  );
}
