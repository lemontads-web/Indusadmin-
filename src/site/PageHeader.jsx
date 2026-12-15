import { HStack, VStack } from '@astryxdesign/core/Layout';
import { Heading, Text } from '@astryxdesign/core/Text';
import Band from './Band';

// Option B page header: mono index line, huge uppercase title with one
// Molten "heat" word, a rule, then the lead beside any actions.
// `heat` must be a word that appears in `title`.
export default function PageHeader({ eyebrow, title, heat, lead, children }) {
  const parts = heat && title.includes(heat) ? title.split(heat) : [title];
  return (
    <Band padding={10} gap={6} label={title}>
      <VStack gap={5} className="ih-heat">
        {eyebrow && <span className="ih-mono ih-mono-molten">{`// ${eyebrow}`}</span>}
        <Heading level={1} type="display-1" textWrap="balance">
          <span className="ih-line-mask"><span style={{ '--i': 0 }}>
            {parts.length > 1 ? <>{parts[0]}<span className="ih-molten">{heat}</span>{parts[1]}</> : title}
          </span></span>
        </Heading>
        <HStack justify="between" vAlign="end" wrap="wrap" gap={6} className="ih-rule" paddingBlockStart={5}>
          {lead && <VStack maxWidth={620}><Text type="large" color="secondary" textWrap="pretty">{lead}</Text></VStack>}
          {children}
        </HStack>
      </VStack>
    </Band>
  );
}
