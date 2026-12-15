import { Mail, MapPin, Phone } from 'lucide-react';
import { Grid } from '@astryxdesign/core/Grid';
import { HStack, VStack } from '@astryxdesign/core/Layout';
import { Text } from '@astryxdesign/core/Text';
import { Link } from '@astryxdesign/core/Link';
import { Icon } from '@astryxdesign/core/Icon';
import { Divider } from '@astryxdesign/core/Divider';
import Band from '../../site/Band';
import { COMPANY, directionsUrl, telHref } from '../../data/company';
import { whatsappLink } from '../../utils/whatsapp';
import { useCatalogue } from '../../data/catalogueContext';
import logo from '../../assets/logo-blue.png';

const QUICK_LINKS = [
  ['/products', 'All products'],
  ['/enquiry', 'Request a quote'],
  ['/about', 'About us'],
  ['/contact', 'Contact'],
  ['/saved', 'Saved products'],
];

const Column = ({ title, children }) => (
  <VStack gap={3} as="nav" aria-label={title}>
    <Text as="h2" weight="semibold">{title}</Text>
    <VStack gap={2}>{children}</VStack>
  </VStack>
);

export default function Footer() {
  const { categories } = useCatalogue();
  return (
    <VStack as="footer">
      <Band padding={10} gap={8} label="Site footer">
        <Grid columns={{ minWidth: 220, repeat: 'fit' }} gap={8}>
          <VStack gap={3}>
            <img src={logo} alt="Indus Heaters" width="1460" height="202" loading="lazy" className="h-8 w-auto self-start brightness-0 invert" />
            <Text color="secondary">
              Industrial heating elements made to your drawing in Chennai and Mutlur, Tamil Nadu, since {COMPANY.foundedYear}.
            </Text>
          </VStack>

          <Column title="Pages">
            {QUICK_LINKS.map(([href, label]) => (
              <Link key={href} href={href} color="primary">{label}</Link>
            ))}
          </Column>

          <Column title="Products">
            {categories.map((c) => (
              <Link key={c.slug} href={`/products?category=${c.slug}`} color="primary">{c.label}</Link>
            ))}
          </Column>

          <VStack gap={3}>
            <Text as="h2" weight="semibold">Contact</Text>
            <VStack gap={2}>
              <HStack gap={2} vAlign="center">
                <Icon icon={Phone} size="sm" color="secondary" />
                <Link href={telHref(COMPANY.phone)} color="primary">{COMPANY.phone}</Link>
              </HStack>
              <HStack gap={2} vAlign="center">
                <Icon icon={Mail} size="sm" color="secondary" />
                <Link href={`mailto:${COMPANY.email}`} color="primary">{COMPANY.email}</Link>
              </HStack>
              <Link href={whatsappLink('Hi Indus Heaters, I have an enquiry.')} isExternalLink>
                WhatsApp {COMPANY.whatsappDisplay}
              </Link>
            </VStack>
            <VStack gap={2}>
              {COMPANY.locations.map((loc) => (
                <HStack key={loc.key} gap={2}>
                  <Icon icon={MapPin} size="sm" color="secondary" />
                  <VStack gap={0.5}>
                    <Text weight="semibold">{loc.shortTitle}</Text>
                    <Link href={directionsUrl(loc)} isExternalLink label={`Directions to ${loc.title}`}>{loc.area}</Link>
                  </VStack>
                </HStack>
              ))}
            </VStack>
          </VStack>
        </Grid>

        <span className="ih-wordmark" aria-hidden="true">Indus Heaters</span>
        <Divider />
        {/* paddingInlineEnd keeps this line clear of the floating WhatsApp button */}
        <HStack gap={4} justify="between" wrap="wrap" paddingInlineEnd={10} paddingBlockEnd={8}>
          <Text type="supporting" color="secondary">
            © {new Date().getFullYear()} {COMPANY.legalName}
          </Text>
          <Link href="/privacy" type="supporting" color="secondary">Privacy policy</Link>
        </HStack>
      </Band>
    </VStack>
  );
}
