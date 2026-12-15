import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { dismissKey } from '../hooks/useTopStrip';

// One-line announcement above the menu bar (offers, festival greetings),
// managed from the admin panel's banners.
export default function AnnouncementStrip({ banner, onDismiss }) {
  const hasLink = banner.buttonText && banner.buttonLink;
  const isExternal = /^https?:\/\//.test(banner.buttonLink || '');
  return (
    <Banner
      status="info"
      container="section"
      title={banner.title}
      collapsible={false}
      isDismissable={Boolean(banner.dismissible)}
      dismissLabel="Close announcement"
      onDismiss={() => {
        try { localStorage.setItem(dismissKey(banner.id), '1'); } catch { /* private mode */ }
        onDismiss();
      }}
      endContent={hasLink ? (
        <Button
          label={banner.buttonText}
          size="sm"
          variant="ghost"
          href={banner.buttonLink}
          target={isExternal ? '_blank' : undefined}
          rel={isExternal ? 'noopener noreferrer' : undefined}
        />
      ) : null}
    />
  );
}
