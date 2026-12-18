# Cloudflare deployment

This repository supports two deployment targets. Use **one target per hostname**; do not attach the same production hostname to both projects at once.

Production hostname: `portfolio.montelent.com`

## 1. Cloudflare Pages (static hosting)

Create a Pages project connected to this GitHub repository.

- Production branch: `main`
- Build command: `npm run build`
- Build output directory: `dist`
- Root directory: repository root
- Node.js: 22 or newer (use the same major version in local development and CI)

Add the variables listed in the repository's `.env.example` to **Settings → Environment variables** for both Production and Preview as appropriate. These `VITE_*` values are read by Vite during the build and become part of the browser bundle. They are not runtime secrets.

Attach `portfolio.montelent.com` under **Custom domains** in the Pages project. Configure DNS as prompted by Cloudflare. Keep HTTPS enabled.

The `public/_redirects` file provides an SPA fallback for direct visits and refreshes on routes such as `/admin` and `/project/example`. The `public/_headers` file adds baseline browser security headers and long-lived caching for Vite's fingerprinted assets.

## 2. Cloudflare Workers with Static Assets

This target uses the checked-in `wrangler.toml` and `worker/index.js`. Unlike a static-assets-only Worker, this has a Worker entry point, so Worker runtime Variables and Secrets are available.

1. Configure the same `VITE_*` values in the Worker's **Build** settings / build environment.
2. Set the build command to `npm run build && npx wrangler deploy`.
3. Set the build output directory to `dist` only if the selected Cloudflare build integration asks for one; Wrangler reads it from `wrangler.toml`.
4. Deploy the Worker and bind `portfolio.montelent.com` to it using a Custom Domain or route.
5. Confirm `https://portfolio.montelent.com/__health` returns JSON with `"status":"ok"`.

The Worker passes normal requests to the `ASSETS` binding. The configured `single-page-application` fallback serves the app shell for client-side routes. The Worker also adds baseline security headers and immutable caching for Vite's hashed assets.

### Build-time variables vs runtime Variables/Secrets

- `VITE_*` variables are read by Vite **while building**. Updating them requires a new build and deployment.
- Worker **Variables** and **Secrets** are available at request time as properties on the Worker `env` object. Use these only for future server-side Worker functionality.
- Never put private credentials, API tokens, signing keys, or service-account JSON in a `VITE_*` variable. Anything prefixed with `VITE_` can be read by every visitor.
- Firebase Web API configuration and EmailJS public keys are client identifiers, not authorization boundaries. Protect Firestore data with Firestore Security Rules and configure allowed domains in Firebase Authentication.

## 3. Firebase configuration checklist

In Firebase Console:

- Add `portfolio.montelent.com` to Authentication → Settings → Authorized domains.
- Verify Firestore is using the repository's restrictive `firestore.rules`; deploy rules separately with Firebase CLI or the Firebase Console.
- Keep the `admins/{uid}` allowlist locked down. Admin records must not be writable from the public client.
- Verify the production Firebase project is the intended project before publishing the Vite build.

## 4. Local development

Copy `.env.example` to `.env.local`, fill in the values, then run:

```bash
npm ci
npm run dev
```

To test the Workers Static Assets deployment locally:

```bash
npm run build
npx wrangler dev
```

To deploy it:

```bash
npm run deploy:workers
```

## 5. DNS and canonical URL

The canonical URL, sitemap and robots sitemap directive use `https://portfolio.montelent.com/`. Point the hostname to exactly one active production deployment. Redirect any alternate hostname (including the `workers.dev` address or Pages preview hostname) to the canonical hostname at the Cloudflare zone level.

## 6. Verification after deployment

- Open `/`, `/admin`, and a real `/project/{id}` URL directly in a fresh tab.
- Refresh each route and confirm it does not return a 404.
- Confirm Firebase Auth sign-in works and Firestore reads/writes respect the admin allowlist.
- Confirm `/__health` works on the Workers target. It is not expected on Pages.
- Inspect response headers and verify hashed assets are cacheable while HTML is revalidated.
- Test the contact form and image uploads with production service configuration.
