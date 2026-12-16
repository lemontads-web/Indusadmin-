import '@fontsource/barlow/latin-500.css';
import '@fontsource/barlow/latin-600.css';
import '../../site/site.css';
import { Theme } from '@astryxdesign/core/theme';
import { LinkProvider } from '@astryxdesign/core/Link';
import { VStack } from '@astryxdesign/core/Layout';
import { themes, defaultThemeSlug, themeModes } from '../../astryx-themes';
import RouterLink from '../../site/RouterLink';
import Navbar from './Navbar';
import Footer from './Footer';
import QuoteBand from '../../site/QuoteBand';
import { GlowFilters } from '../../site/Glow';
import useCanonical from '../../site/useCanonical';
import WhatsAppFloat from '../WhatsAppFloat';
import AnnouncementStrip from '../AnnouncementStrip';
import StructuredData from '../StructuredData';
import { useTopStrip } from '../../hooks/useTopStrip';
import { useCatalogue } from '../../data/catalogueContext';

// Public website frame: Interlock theme, router-aware links, header, footer.
// /admin is rendered outside this layout and keeps its own styling.
export default function MainLayout({ children }) {
  const { banners } = useCatalogue();
  const { banner, dismiss } = useTopStrip(banners);
  useCanonical();

  return (
    <Theme theme={themes[defaultThemeSlug]} mode={themeModes[defaultThemeSlug] ?? 'light'}>
      <LinkProvider component={RouterLink}>
        <VStack minHeight="100dvh" className="overflow-x-clip ih-page">
          <GlowFilters />
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:bg-white focus:p-3"
          >
            Skip to main content
          </a>
          <Navbar strip={banner ? <AnnouncementStrip banner={banner} onDismiss={dismiss} /> : null} />
          <VStack as="main" id="main" tabIndex={-1} className="grow focus:outline-none">
            {children}
          </VStack>
          <QuoteBand />
          <Footer />
          <WhatsAppFloat />
          <StructuredData />
        </VStack>
      </LinkProvider>
    </Theme>
  );
}
