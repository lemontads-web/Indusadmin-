import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ClipboardList, Heart, Menu } from 'lucide-react';
import { TopNav, TopNavItem, TopNavMenu } from '@astryxdesign/core/TopNav';
import { Button } from '@astryxdesign/core/Button';
import { IconButton } from '@astryxdesign/core/IconButton';
import { Icon } from '@astryxdesign/core/Icon';
import { HStack, VStack } from '@astryxdesign/core/Layout';
import { Link } from '@astryxdesign/core/Link';
import { useCartStore } from '../../store/useCartStore';
import { useSavedStore } from '../../store/useSavedStore';
import { useCatalogue } from '../../data/catalogueContext';
import logo from '../../assets/logo-blue.png';

const PhoneMenu = lazy(() => import('../../site/PhoneMenu'));

const PAGES = [
  ['/', 'Home'],
  ['/products', 'Products'],
  ['/about', 'About'],
  ['/contact', 'Contact'],
];

// Logo: 1460 x 202 source, shown 28-36 px tall. Full colour on white (brand guide).
const Logo = () => (
  <Link href="/" label="Indus Heaters, home">
    <img src={logo} alt="Indus Heaters" width="1460" height="202" className="h-6 sm:h-7 w-auto max-w-[200px] sm:max-w-none brightness-0 invert" />
  </Link>
);

export default function Navbar({ strip = null }) {
  const { pathname } = useLocation();
  // The phone menu remembers the page it was opened on, so it closes by
  // itself as soon as a link changes the page.
  const [openOn, setOpenOn] = useState(null);
  const [menuUsed, setMenuUsed] = useState(false);
  const menuOpen = openOn === pathname;
  const setMenuOpen = (open) => {
    if (open) setMenuUsed(true);
    setOpenOn(open ? pathname : null);
  };
  const enquiryCount = useCartStore((s) => s.getTotalCount());
  const savedCount = useSavedStore((s) => s.items.length);

  // A small springy bump on the Enquiry button when something is added
  // (not on page load or removal). CSS .ih-bump, off under reduced motion;
  // Astryx's useAnimator would add ~20 kB to every page for the same effect.
  const bumpRef = useRef(null);
  const lastCount = useRef(enquiryCount);
  useEffect(() => {
    const el = bumpRef.current;
    if (el && enquiryCount > lastCount.current) {
      el.classList.remove('ih-bump');
      void el.offsetWidth; // restart the animation
      el.classList.add('ih-bump');
    }
    lastCount.current = enquiryCount;
  }, [enquiryCount]);
  const { products, categories: allCategories } = useCatalogue();
  const categories = allCategories.filter((c) => products.some((p) => p.category === c.slug));

  const isCurrent = (path) => (path === '/' ? pathname === '/' : pathname.startsWith(path));
  const enquiryLabel = enquiryCount > 0
    ? `Enquiry list, ${enquiryCount} ${enquiryCount === 1 ? 'product' : 'products'}`
    : 'Enquiry list';
  const savedLabel = savedCount > 0 ? `Saved products, ${savedCount}` : 'Saved products';

  const productItems = [
    ...categories.map((c) => ({ title: c.label, href: `/products?category=${c.slug}` })),
    { title: 'All products', description: `${products.length} products in 9 families`, href: '/products' },
  ];

  return (
    <VStack as="header" className="sticky top-0 z-50">
      {strip}
      <TopNav
        label="Main"
        heading={<Logo />}
        startContent={
          // Desktop links from 1024 px; below that the menu button takes over,
          // so the logo never runs into the links on tablets.
          <HStack gap={1} className="hidden lg:flex">
            {/* Option B: mono index numbers on the links (datasheet voice) */}
            <TopNavItem label="Home" href="/" isSelected={isCurrent('/') && pathname === '/'}><span className="ih-nav-index">01</span>Home</TopNavItem>
            <TopNavMenu label="Products" items={productItems} />
            <TopNavItem label="About" href="/about" isSelected={isCurrent('/about')}><span className="ih-nav-index">03</span>About</TopNavItem>
            <TopNavItem label="Contact" href="/contact" isSelected={isCurrent('/contact')}><span className="ih-nav-index">04</span>Contact</TopNavItem>
          </HStack>
        }
        endContent={
          <HStack gap={2} vAlign="center">
            <IconButton
              label={savedLabel}
              tooltip="Saved products"
              variant="ghost"
              href="/saved"
              icon={<Icon icon={Heart} />}
            />
            <HStack ref={bumpRef} vAlign="center">
            <HStack className="hidden sm:flex">
              <Button
                label={enquiryCount > 0 ? `Get a quote (${enquiryCount})` : 'Get a quote'}
                variant="primary"
                href="/enquiry"
                icon={<Icon icon={ClipboardList} color="inherit" />}
                aria-label={enquiryLabel}
              />
            </HStack>
            {/* Phones: icon only, so the bar stays on one line */}
            <HStack className="sm:hidden">
              <IconButton label={enquiryLabel} variant="primary" href="/enquiry" icon={<Icon icon={ClipboardList} color="inherit" />} />
            </HStack>
            </HStack>
            <HStack className="lg:hidden">
              <IconButton
                label="Open menu"
                variant="ghost"
                icon={<Icon icon={Menu} />}
                onClick={() => setMenuOpen(true)}
              />
            </HStack>
          </HStack>
        }
      />
      {menuUsed && (
        <Suspense fallback={null}>
          <PhoneMenu
            isOpen={menuOpen}
            onOpenChange={setMenuOpen}
            header={<Logo />}
            pathname={pathname}
            pages={PAGES}
            categories={categories}
            savedCount={savedCount}
            enquiryCount={enquiryCount}
          />
        </Suspense>
      )}
    </VStack>
  );
}
