# shop4mart®

A React + Vite starter for a premium monochrome manga-editorial sneaker store.

## Run locally
1. Install Node.js LTS.
2. Extract this ZIP and open the `shop4mart-starter` folder in VS Code.
3. Open Terminal → New Terminal.
4. Run `npm install`
5. Run `npm run dev`
6. Open the local URL Vite prints (usually http://localhost:5173).

## Supabase
The storefront runs with demo products without Supabase credentials. To connect your own project:
1. Copy `.env.example` to `.env`.
2. Add your Supabase project URL and anon/publishable key.
3. Restart `npm run dev`.

The included `supabase/schema.sql` is a starter schema only. Review it before applying it to a real project. Never put a service-role key in frontend code.

## Important
- Demo products are illustrative placeholders, not real stock or verified brand/authenticity claims.
- Checkout is a demo interaction; payment processing, order persistence, customer accounts, admin permissions, shipping and order tracking need to be connected and tested before launch.
- Product image URLs in `src/data/products.js` are remote demo images; replace them with product photography uploaded to Supabase Storage.
