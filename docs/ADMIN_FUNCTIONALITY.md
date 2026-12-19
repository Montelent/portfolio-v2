# Phase 5 — Admin and functionality

## Implemented

- Added shared content validation for project and certificate records before they are saved.
- Project validation checks the title, category, description, image URL, and optional live, GitHub, and video URLs.
- Certificate validation checks the title, issuer, date, image URL, and optional verification URL.
- Added multi-select and explicit confirmation for bulk deletion of projects and certificates.
- Added Firestore batch deletion in chunks of 450 writes, staying below Firestore's 500-write batch limit.
- Preserved existing single-item edit/delete flows and existing drag/step ordering controls.
- Replaced opaque Cloudinary upload waiting with actual upload progress, percentage feedback, and clearer network/provider errors.
- Improved admin mobile navigation labels and responsive content padding so management screens have more usable space on narrow viewports.

## Validation and safety notes

- URL validation permits only HTTP(S) links for external destinations and safe root-relative paths for image assets.
- Bulk deletion requires a second confirmation action. It only deletes selected records in the relevant collection.
- Bulk operations are chunked to avoid Firestore batch write limits.
- Cloudinary continues to use the existing unsigned upload preset configuration; no API secret or signing key is introduced into browser code.
- Existing project/certificate data shapes and public rendering are unchanged.

## Verification checklist

Run:

```bash
npm ci
npm run typecheck
npm run lint
npm run build
```

On a deployed preview, verify:

1. Create and edit a project with valid content; verify missing title, category, description, image, or malformed optional URLs are rejected with a visible message.
2. Select several projects, switch category filters, and verify the selected state is retained; confirm bulk deletion only removes selected records.
3. Create and edit certificates; verify required fields and optional verification URLs are validated.
4. Select several certificates and verify bulk deletion and confirmation.
5. Reorder projects and certificates and confirm the public portfolio reflects the saved order.
6. Upload an image on a slow connection and verify progress updates, success behavior, and visible failure messages.
7. Test the admin on narrow mobile widths, including opening/closing navigation, scrolling forms, selecting records, and confirming destructive actions.

CI validates linting and compilation; Firebase permissions, Cloudinary preset behavior, and actual mobile browser interactions require a configured preview environment.
