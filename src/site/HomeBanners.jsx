import { Card } from '@astryxdesign/core/Card';
import { Grid } from '@astryxdesign/core/Grid';
import { HStack, VStack } from '@astryxdesign/core/Layout';
import { Heading, Text } from '@astryxdesign/core/Text';
import { Button } from '@astryxdesign/core/Button';
import { AspectRatio } from '@astryxdesign/core/AspectRatio';

// Offers and festival greetings the team adds in the admin panel
// (banners with placement "home_hero"). Shown under the Home hero, each
// as a card: its photo (phone photo on small screens) and caption.
const fill = { width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'var(--radius-container)' };

export default function HomeBanners({ banners }) {
  if (!banners.length) return null;
  return (
    <Grid columns={{ minWidth: 320, repeat: 'fit' }} gap={4}>
      {banners.map((b) => {
        const hasImage = Boolean(b.imageDesktop || b.imageMobile);
        const isExternal = /^https?:\/\//.test(b.buttonLink || '');
        return (
          <Card key={b.id} variant="muted" padding={hasImage ? 2 : 6}>
            <VStack gap={3}>
              {hasImage && (
                <AspectRatio ratio={16 / 9}>
                  <picture>
                    {b.imageMobile && <source media="(max-width: 767px)" srcSet={b.imageMobile} />}
                    <img src={b.imageDesktop || b.imageMobile} alt={b.imageAlt || ''} width="1600" height="900" loading="lazy" style={fill} />
                  </picture>
                </AspectRatio>
              )}
              <HStack justify="between" vAlign="center" wrap="wrap" gap={3} paddingInline={hasImage ? 2 : 0} paddingBlockEnd={hasImage ? 2 : 0}>
                <VStack gap={1}>
                  <Heading level={2}>{b.title}</Heading>
                  {b.subtitle && <Text color="secondary">{b.subtitle}</Text>}
                </VStack>
                {b.buttonText && b.buttonLink && (
                  <Button
                    label={b.buttonText}
                    variant="secondary"
                    href={b.buttonLink}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noopener noreferrer' : undefined}
                  />
                )}
              </HStack>
            </VStack>
          </Card>
        );
      })}
    </Grid>
  );
}
