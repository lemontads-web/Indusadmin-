import { useLocation } from 'react-router-dom';
import { Button } from '@astryxdesign/core/Button';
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
    <HStack className="fixed bottom-5 right-5 z-40">
    <Button
      label="WhatsApp"
      variant="secondary"
      size="lg"
      elevation="med"
      href={whatsappLink(message)}
      target="_blank"
      rel="noopener noreferrer"
      icon={<Icon icon={WhatsAppIcon} color="inherit" />}
    />
    </HStack>
  );
}
