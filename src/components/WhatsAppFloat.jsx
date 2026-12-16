import { useLocation } from 'react-router-dom';
import { IconButton } from '@astryxdesign/core/IconButton';
import { HStack } from '@astryxdesign/core/Layout';
import { Icon } from '@astryxdesign/core/Icon';
import WhatsAppIcon from './WhatsAppIcon';
import { whatsappLink } from '../utils/whatsapp';

// Floating "WhatsApp" button, bottom-right on every public page.
// The footer reserves room below its last line so this never covers text.
export default function WhatsAppFloat() {
  const { pathname } = useLocation();
  const message = pathname.startsWith('/products/')
    ? `Hi Indus Heaters, I have a question about this product: ${window.location.href}`
    : 'Hi Indus Heaters, I have an enquiry.';

  return (
    <HStack className="il-wa fixed bottom-4 right-4 z-40">
    <IconButton
      label="Chat on WhatsApp"
      tooltip="Chat on WhatsApp"
      variant="secondary"
      size="lg"
      href={whatsappLink(message)}
      target="_blank"
      rel="noopener noreferrer"
      icon={<Icon icon={WhatsAppIcon} color="inherit" />}
    />
    </HStack>
  );
}
