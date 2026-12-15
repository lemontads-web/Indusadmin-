import { Theme } from '@astryxdesign/core/theme';
import { themes, defaultThemeSlug } from '../../astryx-themes';
import FluxBackground from '../FluxBackground';
import Navbar from './Navbar';
import Footer from './Footer';
import WhatsAppFloat from '../WhatsAppFloat';
import AnnouncementStrip from '../AnnouncementStrip';
import StructuredData from '../StructuredData';
import { STRIP_HEIGHT, useTopStrip } from '../../hooks/useTopStrip';
import { useCatalogue } from '../../data/catalogueContext';

const MainLayout = ({ children }) => {
  const { banners } = useCatalogue();
  const { banner, dismiss } = useTopStrip(banners);

  // Astryx theme covers the public site only; /admin stays outside it.
  return (
    <Theme theme={themes[defaultThemeSlug]} mode="light">
    <div className="site-type relative isolate flex flex-col min-h-dvh" style={{ '--strip': `${banner ? STRIP_HEIGHT : 0}px` }}>
      <FluxBackground className="!fixed" />
      <div className="black-veil" aria-hidden="true" />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:bg-white focus:text-accent focus:px-4 focus:py-3 focus:border-2 focus:border-accent text-base font-medium"
      >
        Skip to main content
      </a>
      <Navbar strip={banner ? <AnnouncementStrip banner={banner} onDismiss={dismiss} /> : null} />
      <main id="main" tabIndex={-1} className="focus:outline-none flex-grow pt-[calc(75px+var(--strip))] md:pt-[calc(83px+var(--strip))]">
        {children}
      </main>
      <Footer />
      <WhatsAppFloat />
      <StructuredData />
    </div>
    </Theme>
  );
};

export default MainLayout;
