# Phase 3 — SEO and GEO

## Implemented in this phase

- Public project detail routes now set a project-specific document title and meta description after the Firestore project record loads.
- Project routes set an absolute canonical URL under `https://portfolio.montelent.com/project/{id}`.
- Project routes update Open Graph and Twitter metadata, including a project preview image when a valid HTTP(S) image URL is available.
- Project routes emit Schema.org `CreativeWork` JSON-LD using only existing project fields: name, description, image, year, category, technologies, creator, canonical URL, and optional external project URL.
- Unknown routes are marked `noindex, nofollow`.
- Existing homepage Person schema and canonical metadata remain in place.
- The sitemap intentionally lists only the homepage. It does not invent project URLs or include records that may be private, deleted, or unavailable.

## Rendering limitation — important

This is a client-rendered Vite/React SPA. Project records load from Firestore after JavaScript executes. Project metadata and JSON-LD are therefore added in the browser. Search engines that render JavaScript may process this metadata, but social preview crawlers and some search/AI crawlers may inspect only the initial HTML shell.

A complete project sitemap and crawler-visible per-project metadata require a trusted server/build-time source of public project records plus prerendering or server-side rendering. The current browser-only Firebase architecture does not make those records available to the static build or Worker. This phase does not claim SSR or prerendering has been implemented.

## GEO content quality

For accurate search and AI answers, keep public project titles specific, descriptions factual, technologies accurate, and project links current in the Admin panel. Descriptions should explain the problem, work performed, and outcome where those facts are known. Do not add fabricated clients, ratings, dates, awards, or performance claims to structured data.

## Verification checklist

- [ ] Run ESLint, TypeScript checks, and production build in CI.
- [ ] Test a real project route and inspect title, canonical, Open Graph/Twitter metadata, and JSON-LD.
- [ ] Test the deployed homepage and project route with Google Search Console URL Inspection / Rich Results Test and social preview debuggers.
- [ ] Confirm the public sitemap is submitted in Search Console.
- [ ] Plan server-side public-project data and prerendering/SSR before claiming every dynamic project page is fully crawlable.
