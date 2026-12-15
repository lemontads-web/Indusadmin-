import { VStack } from '@astryxdesign/core/Layout';
import { Heading, Text } from '@astryxdesign/core/Text';
import Band from './Band';

// One bold header for every inner page: brass eyebrow, big title with an
// optional "heat" word in Ember, a short lead, and a soft glow behind it.
// `heat` must be a word that appears in `title`.
export default function PageHeader({ eyebrow, title, heat, lead, children }) {
  const parts = heat && title.includes(heat) ? title.split(heat) : [title];
  return (
    <Band padding={10} gap={4} label={title}>
      <VStack gap={3} maxWidth={820} className="ih-stage ih-reveal is-in">
        <VStack className="ih-glow ih-glow-soft" aria-hidden="true" />
        {eyebrow && <Text weight="semibold" style={{ color: 'var(--ih-brass)' }}>{eyebrow}</Text>}
        <Heading level={1} type="display-1" textWrap="balance">
          {parts.length > 1 ? <>{parts[0]}<span style={{ color: 'var(--ih-ember)' }}>{heat}</span>{parts[1]}</> : title}
        </Heading>
        {lead && <Text type="large" color="secondary" textWrap="pretty">{lead}</Text>}
        {children}
      </VStack>
    </Band>
  );
}
