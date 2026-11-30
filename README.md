# Vitolya Bijouterie — site vitrine

Static showcase website for **Vitolya Bijouterie**, 106 avenue Al Khalij, M'Hamid, Marrakech.
Minimal ivory design with the royal-blue logo as ink and refined gold accents. French copy, no e‑commerce.

## Structure

```
index.html              Single page: navigation, hero, collections, featured pieces, brand story, editorial, boutique & map, footer
css/style.css           Design tokens + all styles (breakpoints at 1100px, 900px and 560px)
js/main.js              Intro veil, smooth scroll (Lenis), reveals, gentle parallax, collection viewer, Leaflet map
vendor/                 Leaflet 1.9.4 and Lenis, self-hosted (no CDN dependency)
assets/img/             Optimised photos (WebP 480/960/1600 + JPEG 1200)
assets/brand/           Logo (WebP/PNG), diamond emblem, favicons, Open Graph image
source-images/          Original photos + logo (not served — keep out of the deployed site)
scripts/                optimize-images.mjs (sharp) and serve.mjs (local preview)
```

## Commands

```bash
npm install          # once
npm run images       # regenerate assets/ from source-images/
npm run dev          # preview at http://localhost:5173
```

## Deploying

Upload everything **except** `node_modules/`, `source-images/`, `scripts/` and `package*.json`
to any static host (Netlify, Vercel, OVH, Hostinger…). No server code is needed.

After choosing the final domain, update `<link rel="canonical">` and the `og:image` URL in `index.html`
to absolute URLs (e.g. `https://www.vitolya.ma/assets/brand/og-image.jpg`).

## Things to know

- **Business details** come from the business card and the Google Maps link
  (31.5945976, −8.032302). Change them in `index.html` (and `STORE` at the top of `js/main.js`).
- **Social links** use the handle printed on the card (`@Bijouterie_vitolya`) for Instagram, Facebook and TikTok.
  Check the Facebook URL in particular — Facebook page addresses don't always match the handle.
- **Map tiles** come from OpenStreetMap (free, no key, attribution required). Their usage policy is meant for
  modest traffic; if the site gets busy, switch the tile URL in `js/main.js` to a keyed provider
  (MapTiler, Stadia Maps…). The warm, soft look is a CSS filter on `.map .leaflet-tile-pane`.
- **Collections** shown in the viewer are listed in `COLLECTIONS` at the top of `js/main.js`.
- **Opening hours** were not on the card, so none are shown. Add them to the boutique section if wanted.
- Respects `prefers-reduced-motion` (animations and smooth scroll are turned off).
