import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Products the visitor bookmarked ("Save"). Kept in this browser only (no login on the site).
// A small snapshot is stored so the list still shows if a product is later renamed or hidden.
export const useSavedStore = create(
  persist(
    (set, get) => ({
      items: [], // [{ id, slug, category, name, categoryLabel, image, savedAt }]

      isSaved: (id) => get().items.some((i) => i.id === id),

      toggle: (product) => {
        const { items } = get();
        if (items.some((i) => i.id === product.id)) {
          set({ items: items.filter((i) => i.id !== product.id) });
          return false;
        }
        set({
          items: [
            {
              id: product.id,
              slug: product.slug,
              category: product.category,
              name: product.name,
              categoryLabel: product.categoryLabel,
              image: product.images?.[0] || '',
              savedAt: new Date().toISOString(),
            },
            ...items,
          ],
        });
        return true;
      },

      remove: (id) => set({ items: get().items.filter((i) => i.id !== id) }),
    }),
    { name: 'indus-saved-products' }
  )
);
