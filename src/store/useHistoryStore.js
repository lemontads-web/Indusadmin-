import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Quote requests sent from this browser, so a returning buyer can see what they asked for
// and request the same again. Kept on this device only; the live status lives in the
// admin inbox (customers can't see it without an account).
const MAX_KEPT = 30;

export const useHistoryStore = create(
  persist(
    (set, get) => ({
      requests: [], // [{ id, sentAt, items: [{ id, slug, name, category, image, quantity, measurements }] }]

      add: ({ id, items }) => {
        const entry = {
          id: id || `local-${Date.now()}`,
          sentAt: new Date().toISOString(),
          items: items.map((i) => ({
            id: i.id,
            slug: i.slug,
            name: i.name,
            category: i.category,
            image: i.image,
            quantity: i.quantity,
            measurements: i.measurements || {},
          })),
        };
        set({ requests: [entry, ...get().requests].slice(0, MAX_KEPT) });
      },

      remove: (id) => set({ requests: get().requests.filter((r) => r.id !== id) }),
    }),
    { name: 'indus-quote-history' }
  )
);
