import { useEffect } from 'react';
import { COMPANY } from '../data/company';

// Hidden business details for Google (schema.org JSON-LD): the company plus each
// factory and sales office with its address, phone, hours and map point.
// Helps the locations appear in Google Search and Maps. Visitors never see it.
const isCoords = (q) => /^-?\d+(\.\d+)?,\s*-?\d+(\.\d+)?$/.test(q || '');
const toE164 = (n) => {
  const digits = String(n).replace(/\D/g, '');
  if (String(n).trim().startsWith('+')) return `+${digits}`;
  return `+91${digits.replace(/^0/, '')}`; // Indian landline like 044 6567 9424
};

const openingHours = COMPANY.hours
  .filter((h) => h.opens)
  .map((h) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: h.days, opens: h.opens, closes: h.closes }));

const buildData = () => {
  const orgId = `${COMPANY.siteUrl}/#organization`;
  const places = COMPANY.locations.map((loc) => {
    const place = {
      '@type': 'LocalBusiness',
      description: loc.type,
      '@id': `${COMPANY.siteUrl}/#${loc.key}`,
      name: `${COMPANY.shortName} — ${loc.title}`,
      parentOrganization: { '@id': orgId },
      url: `${COMPANY.siteUrl}/contact`,
      telephone: toE164(loc.phone || COMPANY.phone),
      address: { '@type': 'PostalAddress', streetAddress: loc.address, addressRegion: 'Tamil Nadu', addressCountry: 'IN' },
      openingHoursSpecification: openingHours,
    };
    if (loc.email) place.email = loc.email;
    if (isCoords(loc.mapQuery)) {
      const [latitude, longitude] = loc.mapQuery.split(',').map(Number);
      place.geo = { '@type': 'GeoCoordinates', latitude, longitude };
    }
    return place;
  });

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': orgId,
        name: COMPANY.legalName,
        alternateName: COMPANY.shortName,
        url: COMPANY.siteUrl,
        logo: `${COMPANY.siteUrl}/favicon.png`,
        email: COMPANY.email,
        telephone: toE164(COMPANY.phone),
        foundingDate: String(COMPANY.foundedYear),
        description: 'Industrial heater manufacturer in Tamil Nadu: tubular, cartridge, band, coil, hot runner, manifold and glass heaters, thermocouples and temperature controllers.',
        location: places.map((p) => ({ '@id': p['@id'] })),
      },
      ...places,
    ],
  };
};

export default function StructuredData() {
  useEffect(() => {
    const el = document.createElement('script');
    el.type = 'application/ld+json';
    el.id = 'company-structured-data';
    el.textContent = JSON.stringify(buildData());
    document.getElementById(el.id)?.remove();
    document.head.appendChild(el);
    return () => el.remove();
  }, []);
  return null;
}
