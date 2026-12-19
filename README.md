# Montelent Portfolio

A React, TypeScript and Vite portfolio with Firebase-backed content management, project pages and an admin dashboard.

## Stack

- React 19, TypeScript and Vite
- Tailwind CSS, Framer Motion and Lucide
- Zustand for application state
- Firebase Authentication and Cloud Firestore
- Cloudinary for image hosting
- EmailJS for the client-side contact form

## Local development

Requires Node.js 22 or newer.

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Fill in the Firebase values in `.env.local`. Optional Cloudinary and EmailJS settings are documented in `.env.example`. Do not commit real environment files.

## Build and checks

```bash
npm run lint
npm test
npm run typecheck
npm run build
```

The production build is written to `dist/`. The built-in Node test suite covers the Worker health endpoint, public runtime-config allowlist, and static asset security/cache headers.

## Cloudflare deployment

The project supports both **Cloudflare Pages** and **Cloudflare Workers Static Assets**. Choose one as the production target for `portfolio.montelent.com`; do not bind the same production hostname to both.

### Cloudflare Pages

- Build command: `npm run build`
- Build output directory: `dist`
- Root directory: repository root
- Configure all `VITE_*` values from `.env.example` in the Pages project's Production and Preview build environment settings.
- Add `portfolio.montelent.com` as a custom domain.

The `public/_redirects` and `public/_headers` files configure SPA route fallback and baseline response headers for Pages.

### Cloudflare Workers Static Assets

The repository includes `wrangler.toml` and `worker/index.js`. They configure the `dist/` directory as the `ASSETS` binding and use a Worker entry point.

- Build/deploy command: `npm run deploy:workers`
- Local Worker preview: `npm run preview:workers`
- Health endpoint: `/__health`
- Configure any required build-time `VITE_*` values in the Worker's build environment.
- Configure Firebase browser settings and `VITE_CLOUDINARY_CLOUD_NAME` as Text variables in the Worker's Variables and Secrets settings; the Worker exposes only the explicit public allowlist through `/runtime-config.js`.
- Keep API secrets, signing keys, and service-account credentials server-side; they are never exposed by the runtime config endpoint.

**Important:** Vite's `VITE_*` variables are build-time browser values, not private secrets. Any value prefixed with `VITE_` is bundled into public JavaScript. Never put private tokens, signing keys or service-account credentials there. Firebase client configuration and EmailJS public keys are identifiers; enforce authorization with Firebase Security Rules and provider-side controls.

See [docs/CLOUDFLARE_DEPLOYMENT.md](docs/CLOUDFLARE_DEPLOYMENT.md) for the full setup, DNS, Firebase and verification checklist.

## Admin and Firebase security

The admin panel uses Firebase Authentication plus the Firestore `admins/{uid}` allowlist. Firestore authorization is enforced by `firestore.rules`; hiding the admin route in the frontend is not a security boundary.

Deploy and verify the Firestore rules in the intended Firebase project. Add the production hostname to Firebase Authentication's authorized domains. Never allow the public client to create or edit admin allowlist records. See [docs/SECURITY_HARDENING.md](docs/SECURITY_HARDENING.md) for the Phase 2 security checklist covering Firebase App Check, Cloudinary upload presets, EmailJS abuse controls, and verification.

## SEO

The canonical domain is `https://portfolio.montelent.com/`. The initial HTML contains the homepage metadata and Person structured data. Public project routes set route-specific canonical, Open Graph/Twitter metadata, and CreativeWork JSON-LD after their Firestore record loads. The sitemap intentionally lists only the homepage until a reliable public project inventory can be generated at build/server time. See [docs/SEO_GEO.md](docs/SEO_GEO.md) for implementation details and crawler-rendering limitations.

## Performance

Phase 4 splits admin and project routes, lazy-loads admin panels and certificates, defers EmailJS until form submission, optimizes Cloudinary image delivery, reduces font weights, and configures static-asset caching. See [docs/PERFORMANCE.md](docs/PERFORMANCE.md) for the implementation and deployed-preview verification checklist.

## Production monitoring and recovery

Phase 6 adds automated Worker tests, CodeQL analysis, weekly Dependabot updates, and a 15-minute uptime workflow for the canonical site and Workers health endpoint. Workers observability is enabled in Wrangler configuration. Backup and restore procedures, monitoring boundaries, and incident response steps are documented in [docs/PRODUCTION_MONITORING.md](docs/PRODUCTION_MONITORING.md).

GitHub repository-level secret scanning/push protection, Cloudflare alert configuration, browser error telemetry, and scheduled Firestore/Cloudinary backups require account/provider setup; the repository documentation identifies these boundaries and setup steps.

## CI

GitHub Actions runs ESLint, Node tests, and the production build on pull requests and pushes to main and maintenance branches. CodeQL analyzes JavaScript/TypeScript, Dependabot checks npm and GitHub Actions dependencies weekly, and a separate scheduled workflow checks production availability. Successful CI does not verify Firebase credentials, Cloudflare DNS, provider configuration, or all production behavior.
