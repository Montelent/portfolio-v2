# Runtime configuration

The portfolio supports two configuration sources so deployments remain portable:

1. **Cloudflare Workers:** `worker/index.js` serves `/runtime-config.js` from an explicit allowlist of Firebase Web SDK settings and the Cloudinary public cloud name.
2. **Vercel, Cloudflare Pages, and other static hosts:** `public/runtime-config.js` initializes an empty runtime config object, and application code falls back to Vite's `import.meta.env.VITE_*` build-time values.

Runtime values take precedence when present. Existing Vercel build settings do not need to change.

## Cloudflare Workers

Configure these Worker variables:

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`
- `VITE_FIREBASE_MEASUREMENT_ID` (optional)
- `VITE_CLOUDINARY_CLOUD_NAME` (public Cloudinary cloud name)

The Worker exposes only these explicitly allowlisted browser configuration values. Firebase Web SDK settings and the Cloudinary cloud name are client-side identifiers, not authorization boundaries. Continue enforcing access with Firebase Authentication, Firestore Security Rules, Cloudinary upload presets/restrictions, and any applicable App Check policies.

**Never add Cloudinary API secrets, API signing secrets, Firebase service-account credentials, EmailJS private credentials, or other private credentials to the public runtime config allowlist.** Use a server-side signed-upload endpoint if signed Cloudinary uploads are required.

## Vercel and other hosts

Set the corresponding `VITE_*` values in the hosting provider's build environment before building. The static fallback script leaves the runtime object empty, so the app uses Vite's build-time values.

## Local development

Use a local `.env.local` file with the same `VITE_*` names, including `VITE_CLOUDINARY_CLOUD_NAME`. Do not commit local environment files or private credentials.
