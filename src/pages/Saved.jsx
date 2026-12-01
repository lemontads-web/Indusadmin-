import { Link } from 'react-router-dom';
import { Heart, ClipboardList, Check, Trash2, ArrowRight } from 'lucide-react';
import SectionHeading from '../components/SectionHeading';
import { useSavedStore } from '../store/useSavedStore';
import { useCartStore } from '../store/useCartStore';
import { useCatalogue } from '../data/catalogueContext';
import usePageTitle from '../hooks/usePageTitle';

// Wishlist: products the visitor saved with the heart button. Kept in this browser only.
export default function Saved() {
  usePageTitle('Saved products', 'Products you saved on the Indus Heaters website.', { noindex: true });
  const saved = useSavedStore((s) => s.items);
  const remove = useSavedStore((s) => s.remove);
  const addItem = useCartStore((s) => s.addItem);
  const listItems = useCartStore((s) => s.items);
  const { products } = useCatalogue();

  // Use the live product when it still exists (current name/photo); otherwise the saved snapshot
  const rows = saved.map((snap) => {
    const live = products.find((p) => p.id === snap.id);
    return {
      id: snap.id,
      live,
      name: live?.name || snap.name,
      categoryLabel: live?.categoryLabel || snap.categoryLabel,
      image: live?.images?.[0] || snap.image,
      href: `/products/${live?.category || snap.category}/${live?.slug || snap.slug}`,
    };
  });
  const inList = (id) => listItems.some((item) => item.id === id);
  const addAll = () => rows.forEach((r) => r.live && !inList(r.id) && addItem(r.live, { quantity: 1 }));
  const notInList = rows.filter((r) => r.live && !inList(r.id)).length;

  return (
    <div className="bg-white text-primary">
      <div className="border-b border-muted/15">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <SectionHeading
            as="h1"
            title="Saved products"
            subtitle="Products you saved with the heart. They stay in this browser until you remove them."
            theme="on-white"
            className="mb-0"
          />
          {notInList > 0 && (
            <button type="button" onClick={addAll}
              className="shrink-0 inline-flex items-center gap-2 min-h-12 px-5 bg-accent text-white text-base font-medium hover:bg-accent-dark transition-colors">
              <ClipboardList className="w-5 h-5" aria-hidden="true" /> Add all to enquiry
            </button>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-10">
        {rows.length === 0 ? (
          <div className="py-16 px-6 border border-dashed border-muted text-center">
            <Heart className="w-8 h-8 text-accent mx-auto mb-4" aria-hidden="true" />
            <h2 className="text-2xl font-heading font-light normal-case text-primary mb-2">Nothing saved yet</h2>
            <p className="text-base mb-6">Tap the heart on any product to keep it here for later.</p>
            <Link to="/products" className="inline-flex items-center gap-2 min-h-12 px-6 bg-accent text-white text-base font-medium hover:bg-accent-dark transition-colors">
              Browse products <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-l border-t border-muted/40">
            {rows.map((row) => {
              const added = inList(row.id);
              return (
                <li key={row.id} className="group relative bg-white flex flex-col border-r border-b border-muted/40 hover:z-10 hover:-translate-y-1 hover:shadow-xl hover:shadow-accent/10 transition-[translate,box-shadow] duration-300">
                  <div className="relative aspect-[4/3] shrink-0 overflow-hidden border-b border-muted/40">
                    <img src={row.image} alt="" width="400" height="300" loading="lazy"
                      className="absolute inset-0 w-full h-full p-5 object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-500" />
                  </div>
                  <div className="p-5 flex flex-col flex-1">
                    <div className="text-sm text-accent mb-1">{row.categoryLabel}</div>
                    <h2 className="text-lg font-medium normal-case text-primary leading-snug text-balance">
                      <Link to={row.href} className="group-hover:text-accent transition-colors after:absolute after:inset-0 after:content-['']">
                        {row.name}
                      </Link>
                    </h2>
                    {!row.live && <p className="mt-1 text-sm text-grey">No longer in the catalogue</p>}
                    <div className="mt-auto pt-4 relative z-10 flex items-center gap-2">
                      {added ? (
                        <Link to="/enquiry" className="inline-flex items-center gap-2 min-h-11 px-4 border border-accent text-accent text-sm font-medium hover:bg-accent hover:text-white transition-colors">
                          <Check className="w-4 h-4" aria-hidden="true" /> In your list · View
                        </Link>
                      ) : row.live && (
                        <button type="button" onClick={() => addItem(row.live, { quantity: 1 })}
                          className="inline-flex items-center gap-2 min-h-11 px-4 bg-accent text-white text-sm font-medium hover:bg-accent-dark transition-colors"
                          aria-label={`Add ${row.name} to enquiry`}>
                          <ClipboardList className="w-4 h-4" aria-hidden="true" /> Add to enquiry
                        </button>
                      )}
                      <button type="button" onClick={() => remove(row.id)} aria-label={`Remove ${row.name} from saved`}
                        className="w-11 h-11 inline-flex items-center justify-center border border-muted text-grey hover:border-accent hover:text-accent transition-colors">
                        <Trash2 className="w-5 h-5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
