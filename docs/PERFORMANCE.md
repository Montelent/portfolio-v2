# Phase 4 — Performance

## Implemented

- Split the admin route and project-detail route into lazy-loaded chunks so visitors do not download those screens on the homepage.
- Split admin dashboard, projects, skills, certificates, and settings panels; only the active panel is loaded.
- Load the certificates section only when the Certificates tab is selected.
- Defer EmailJS until the contact form is submitted instead of loading it with the homepage.
- Add native lazy loading and asynchronous image decoding to below-the-fold portfolio, certificate, profile, skill-icon, and admin-preview images.
- Apply Cloudinary `f_auto` and `q_auto` delivery transformations, with context-appropriate width limits, to Cloudinary-hosted images. Non-Cloudinary image URLs are unchanged.
- Reduce requested Google Fonts weights and align the display font with the already-loaded Outfit family.
- Split React, Firebase, and Framer Motion into independently cacheable production chunks.
- Add long-lived caching for fingerprinted Vite assets and one-month stale-while-revalidate caching for stable public images/fonts on Workers and Pages.

## Cloudinary configuration

The browser upload UI reads `VITE_CLOUDINARY_CLOUD_NAME` from the shared runtime config first, then falls back to Vite's build-time environment value. On Cloudflare Workers, configure the cloud name as a plaintext Text variable with that exact name. It is a public account identifier; never expose the Cloudinary API secret or signing key. The existing unsigned upload presets and their restrictions remain provider-side requirements.

## Compatibility

- Cloudflare Workers Static Assets: the Worker serves the Cloudinary cloud name through the existing allowlisted `/runtime-config.js` endpoint. Private Worker secrets are never serialized.
- Cloudflare Pages: `public/_headers` adds caching rules and Vite build-time variables remain supported.
- Vercel and other static hosts: Vite build-time environment variables remain the fallback; no Worker endpoint is required.

## Validation

Run:

```bash
npm ci
npm run lint
npm run typecheck
npm run build
```

For a deployed preview, verify:

1. The homepage, project detail route, and every admin tab load and retain their existing behavior.
2. The browser Network panel shows separate route/admin chunks and only loads the certificate chunk after selecting its tab.
3. `/runtime-config.js` contains the public Cloudinary cloud name on Workers, but no Cloudinary API secret.
4. Cloudinary images request automatic format/quality variants and render correctly; non-Cloudinary URLs remain unchanged.
5. Image, font, HTML, and hashed asset responses have the intended cache headers.
6. Run Lighthouse on mobile and desktop and record LCP, INP, CLS, TTFB, and total transferred bytes.

## Measurement caveat and remaining asset work

No Lighthouse/CrUX measurements or production browser tests are claimed by this code change. The repository's existing `public/se.gif` is approximately 4.4 MB and several original certificate images are around 1.7–2.9 MB. Lazy loading and caching reduce when and how often those files transfer, but do not reduce their source-file size. Replacing those original assets with visually verified, compressed WebP/AVIF or video equivalents is a separate media review step; this phase intentionally does not swap artwork without visual approval.
