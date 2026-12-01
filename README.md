# Indus Heaters — website and admin panel

Public website for Indus Heaters Private Limited (industrial heater manufacturer, Chennai) plus a staff admin panel at `/admin` for products, categories, photos and enquiries.

Live: https://indus-heaters.vercel.app

## Stack

- React 19 + Vite, Tailwind CSS 4, React Router 7, Framer Motion, Zustand
- Supabase (catalogue, enquiries inbox, private file storage, staff sign-in)
- Basin (email copy of every enquiry / contact message)
- Hosted on Vercel (`vercel.json`); `public/.htaccess` is kept for Apache/Hostinger hosting

## Run it locally

```bash
npm install
cp .env.example .env.local   # then fill in the Supabase URL and public (anon) key
npm run dev                  # http://localhost:5173
```

Without Supabase settings the public site falls back to `src/data/products.json`; the admin panel needs Supabase.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | ESLint |
| `npm run test:db` | Database security tests (`supabase/tests`) |
| `npm run check:supabase` / `import:supabase` / `verify:supabase` | Check, import and verify the catalogue in Supabase |

## Where things live

| What | Where |
|---|---|
| Brand colours, fonts, +20% public type scale | `src/index.css` (rules in `.agent/rules/brand.md`) |
| Company contact details (phones, addresses, email) | `src/data/company.js` — empty fields are hidden on the site |
| Public pages | `src/pages/` |
| Admin panel | `src/admin/` |
| Home hero photos | `src/image-animation/` (file names drive the alt text in `Home.jsx`) |
| Database schema and security rules | `supabase/migrations/` |
| Setup guides and plans | `docs/` |
| Change history | `CHANGES.md` |
| Original / unused photos (not deployed) | `_image-backup/` |

## Deploy

```bash
npx vercel deploy --prod
```

See `CHANGES.md` ("Hosted on Vercel") for the project and team names.
