import { MobileNav } from '@astryxdesign/core/MobileNav';
import { SideNavItem, SideNavSection } from '@astryxdesign/core/SideNav';
import { COMPANY, telHref } from '../data/company';
import { whatsappLink } from '../utils/whatsapp';

// The phone menu drawer. Loaded only when someone first opens it, so its
// drawer and swipe code stay out of every page's first download.
export default function PhoneMenu({ isOpen, onOpenChange, header, pathname, pages, categories, savedCount, enquiryCount }) {
  return (
    <MobileNav isOpen={isOpen} onOpenChange={onOpenChange} label="Menu" side="end" header={header}>
      <SideNavSection title="PAGES">
        {pages.map(([path, label]) => (
          <SideNavItem key={path} label={label} href={path} isSelected={path === '/' ? pathname === '/' : pathname.startsWith(path)} />
        ))}
        <SideNavItem label={savedCount ? `Saved products (${savedCount})` : 'Saved products'} href="/saved" isSelected={pathname === '/saved'} />
        <SideNavItem label={enquiryCount ? `Get a quote (${enquiryCount})` : 'Get a quote'} href="/enquiry" isSelected={pathname.startsWith('/enquiry')} />
      </SideNavSection>
      <SideNavSection title="TALK TO US">
        <SideNavItem label={`Call ${COMPANY.phone}`} href={telHref(COMPANY.phone)} />
        <SideNavItem label="WhatsApp us" href={whatsappLink('Hi Indus Heaters, I have an enquiry.')} />
      </SideNavSection>
      <SideNavSection title="PRODUCTS">
        {categories.map((c) => (
          <SideNavItem key={c.slug} label={c.label} href={`/products?category=${c.slug}`} />
        ))}
      </SideNavSection>
    </MobileNav>
  );
}
