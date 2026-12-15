import { MobileNav } from '@astryxdesign/core/MobileNav';
import { SideNavItem, SideNavSection } from '@astryxdesign/core/SideNav';

// The phone menu drawer. Loaded only when someone first opens it, so its
// drawer and swipe code stay out of every page's first download.
export default function PhoneMenu({ isOpen, onOpenChange, header, pathname, pages, categories, savedCount, enquiryCount }) {
  return (
    <MobileNav isOpen={isOpen} onOpenChange={onOpenChange} label="Menu" side="end" header={header}>
      <SideNavSection title="Pages">
        {pages.map(([path, label]) => (
          <SideNavItem key={path} label={label} href={path} isSelected={path === '/' ? pathname === '/' : pathname.startsWith(path)} />
        ))}
        <SideNavItem label={savedCount ? `Saved products (${savedCount})` : 'Saved products'} href="/saved" isSelected={pathname === '/saved'} />
        <SideNavItem label={enquiryCount ? `Enquiry list (${enquiryCount})` : 'Enquiry list'} href="/enquiry" isSelected={pathname.startsWith('/enquiry')} />
      </SideNavSection>
      <SideNavSection title="Products">
        {categories.map((c) => (
          <SideNavItem key={c.slug} label={c.label} href={`/products?category=${c.slug}`} />
        ))}
      </SideNavSection>
    </MobileNav>
  );
}
