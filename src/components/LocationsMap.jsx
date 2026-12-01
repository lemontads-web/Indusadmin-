import { useState } from 'react';
import { Navigation, Phone, Mail, Factory, Building2 } from 'lucide-react';
import { COMPANY, mapEmbedUrl, directionsUrl, telHref } from '../data/company';

// "Find us": pick a location on the left, see it on the Google map on the right,
// and get directions straight from Google Maps (opens the app on phones).
export default function LocationsMap() {
  const [active, setActive] = useState(0);
  const locations = COMPANY.locations;
  const loc = locations[active];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 border border-muted/40">
      {/* Location list */}
      <ul className="lg:col-span-5 divide-y divide-muted/40 lg:border-r border-muted/40" aria-label="Our locations">
        {locations.map((l, i) => {
          const selected = i === active;
          const Icon = l.type === 'Factory' ? Factory : Building2;
          return (
            <li key={l.key} className={`relative transition-colors duration-300 ${selected ? 'bg-accent/5' : 'bg-white hover:bg-muted/5'}`}>
              {/* Blue marker on the selected location */}
              <span aria-hidden="true" className={`absolute left-0 top-0 h-full w-[3px] bg-accent origin-top transition-transform duration-300 ${selected ? 'scale-y-100' : 'scale-y-0'}`} />
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-pressed={selected}
                aria-controls="location-map"
                className="w-full text-left px-5 sm:px-6 pt-5 pb-3 flex gap-4"
              >
                <span className={`flex items-center justify-center w-10 h-10 shrink-0 border transition-colors duration-300 ${selected ? 'bg-accent border-accent text-white' : 'border-muted/40 text-accent'}`} aria-hidden="true">
                  <Icon className="w-5 h-5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm text-grey">{l.type}</span>
                  <span className={`block text-lg leading-snug ${selected ? 'text-accent font-medium' : 'text-primary'}`}>{l.title}</span>
                  <span className="block mt-1 text-sm text-primary leading-normal">{l.address || l.area}</span>
                </span>
              </button>
              <div className="px-5 sm:px-6 pb-5 pl-[4.5rem] sm:pl-[5rem] flex flex-wrap gap-2">
                <a
                  href={directionsUrl(l)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 min-h-10 px-3 bg-accent text-white text-sm font-medium hover:bg-accent-dark transition-colors"
                  aria-label={`Get directions to ${l.title} (opens Google Maps)`}
                >
                  <Navigation className="w-4 h-4" aria-hidden="true" /> Directions
                </a>
                {l.phone && (
                  <a href={telHref(l.phone)} className="inline-flex items-center gap-1.5 min-h-10 px-3 border border-muted text-sm text-primary hover:border-accent hover:text-accent transition-colors">
                    <Phone className="w-4 h-4" aria-hidden="true" /> {l.phone}
                  </a>
                )}
                {l.landline && (
                  <a href={telHref(l.landline)} className="inline-flex items-center gap-1.5 min-h-10 px-3 border border-muted text-sm text-primary hover:border-accent hover:text-accent transition-colors">
                    <Phone className="w-4 h-4" aria-hidden="true" /> {l.landline}
                  </a>
                )}
                {l.email && (
                  <a href={`mailto:${l.email}`} className="inline-flex items-center gap-1.5 min-h-10 px-3 border border-muted text-sm text-primary hover:border-accent hover:text-accent transition-colors">
                    <Mail className="w-4 h-4" aria-hidden="true" /> {l.email}
                  </a>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {/* Map of the selected location */}
      {/* Fixed height; on desktop it stays in view while the list scrolls */}
      <div className="lg:col-span-7 bg-muted/5 order-first lg:order-last border-b lg:border-b-0 border-muted/40">
      <div className="relative h-[340px] sm:h-[420px] lg:h-[560px] lg:sticky lg:top-[calc(100px+var(--strip,0px))]" id="location-map">
        <iframe
          key={loc.key}
          title={`Map: ${loc.title}`}
          src={mapEmbedUrl(loc)}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="absolute inset-0 w-full h-full border-0"
        />
      </div>
      </div>
    </div>
  );
}
