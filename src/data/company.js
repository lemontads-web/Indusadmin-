// One place for the company's contact details, used by Contact, About, the Footer and the stats bar.
// Addresses and phone numbers are taken from indusheaters.com (2021 version) — check they are
// still current. Empty fields are simply not shown on the website.
export const COMPANY = {
  legalName: 'Indus Heaters Private Limited',
  shortName: 'Indus Heaters',
  foundedYear: 2002,
  email: 'info@indusheaters.com',
  // Main sales number (shown on Contact and in the footer)
  phone: '+91 93827 33045',
  // Public site address (used for Google's business data)
  siteUrl: 'https://indus-heaters.vercel.app',
  // Opening hours: shown on Contact and sent to Google. 24-hour "HH:MM"; empty = closed.
  hours: [
    { label: 'Monday – Friday', days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '09:00', closes: '18:00' },
    { label: 'Saturday', days: ['Saturday'], opens: '09:00', closes: '14:00' },
    { label: 'Sunday', days: ['Sunday'], opens: '', closes: '' },
  ],
  // Shown as "WhatsApp" (same number as the floating WhatsApp button)
  whatsappDisplay: '+91 73389 70698',
  locations: [
    {
      key: 'unit1',
      type: 'Factory',
      title: 'Unit 1 — Chennai',
      shortTitle: 'Unit 1 — Chennai',
      address: 'TASIOWA Industrial Park, Thirumudivakkam, Chennai, Tamil Nadu 602109',
      area: 'Thirumudivakkam, Chennai',
      phone: '+91 98405 87672',
      landline: '',
      email: '',
      // What Google Maps searches for (map + directions). Coordinates also work: '13.0,80.1'
      mapQuery: 'Indus Heaters, TASIOWA Industrial Park, Thirumudivakkam, Chennai 602109',
    },
    {
      key: 'sales-chennai',
      type: 'Sales office',
      title: 'Sales office — Chennai',
      shortTitle: 'Sales — Chennai',
      address: '259/1 J.J.S Complex, 2nd Floor, Om Sakthi Nagar, 200 Feet Bypass Road, near Porur Toll Plaza, Vanagaram, Chennai 600095',
      area: 'Vanagaram, Chennai',
      phone: '+91 93827 33045',
      landline: '044 6567 9424',
      email: 'info@indusheaters.com',
      mapQuery: 'J.J.S Complex, Om Sakthi Nagar, 200 Feet Bypass Road, Vanagaram, Chennai 600095',
    },
    {
      key: 'sales-coimbatore',
      type: 'Sales office',
      title: 'Sales office — Coimbatore',
      shortTitle: 'Sales — Coimbatore',
      address: '262 R.R Complex (next to Orient Hardwares & Tools), Dr. Nanjappa Road, Coimbatore 641018',
      area: 'Dr. Nanjappa Road, Coimbatore',
      phone: '+91 93827 33045',
      landline: '',
      email: '',
      // Exact pin from the map on indusheaters.com
      mapQuery: '11.004314,76.966288',
    },
    {
      key: 'unit2',
      type: 'Factory',
      title: 'Unit 2 — Mutlur',
      shortTitle: 'Unit 2 — Mutlur',
      address: '328/2 Cuddalore Main Road, Sambandam Village, Periyakumati Panchayat, B. Mutlur, Chidambaram Taluk, Cuddalore 608501',
      area: 'B. Mutlur, near Chidambaram',
      phone: '+91 97899 95693',
      landline: '04144 247222',
      email: 'plant@indusheaters.com',
      // Searching the street address finds the wrong "328 Cuddalore Main Rd" (Tondamanatham),
      // so this uses the point from the indusheaters.com map (Periyakumatti, by Mutlur Road).
      // For an exact pin: open the plant in Google Maps, right-click it and copy the coordinates here.
      mapQuery: '11.483557,79.713535',
    },
  ],
};

// Google Maps links for a location (no API key needed)
export const mapEmbedUrl = (loc) => `https://maps.google.com/maps?q=${encodeURIComponent(loc.mapQuery || loc.address)}&z=15&output=embed`;
export const directionsUrl = (loc) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(loc.mapQuery || loc.address)}`;
export const telHref = (number) => `tel:${String(number).replace(/[^\d+]/g, '')}`;

// Whole years since founding, rounded down to a safe "20+" style figure.
export const yearsInBusiness = () => new Date().getFullYear() - COMPANY.foundedYear;
export const yearsLabel = () => `${Math.floor(yearsInBusiness() / 5) * 5}+`;
