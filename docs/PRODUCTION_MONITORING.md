# Phase 6 — Production monitoring and recovery

This phase adds repository-side monitoring and security automation. It does not change DNS, Cloudflare bindings, Firebase data, production secrets, or deployment settings.

## Automated checks

- Pull requests and pushes run ESLint, the TypeScript/Vite production build, and Node's built-in tests.
- `.github/workflows/codeql.yml` analyzes JavaScript/TypeScript on main-branch pushes, pull requests, and weekly.
- Dependabot checks npm dependencies and GitHub Actions weekly and opens reviewable update PRs.
- `.github/workflows/uptime.yml` checks the canonical homepage, its admin SPA route, and the Workers health endpoint every 15 minutes. It can also be run manually from GitHub Actions.

A failed scheduled uptime workflow is visible in Actions. Configure a GitHub Actions failure notification (email or your preferred GitHub notification channel) for the repository owner; GitHub's notification preferences are account-level and are not changed by this commit.

## Cloudflare error and request monitoring

Workers observability is already enabled in `wrangler.toml`. For the Workers deployment:

1. Open Cloudflare Dashboard → Workers & Pages → portfolio-v2 → Observability.
2. Confirm invocation logs, exceptions, and request sampling are enabled for the production Worker.
3. Review errors and invocation metrics after releases and during incident response.
4. Create Cloudflare notifications for Worker errors and elevated 5xx rates where supported by the account plan.
5. Use `wrangler tail portfolio-v2` during an active investigation, taking care not to copy secrets or personal data into issue reports.

The scheduled uptime workflow is a separate external availability check and covers the Pages hostname as well as the Workers health endpoint.

### Error-monitoring boundary

This repository does not currently include a browser error-reporting SDK. Cloudflare Worker observability records Worker-side exceptions; it does not automatically capture every React/browser exception on static Pages. A browser monitoring provider (for example, Sentry) requires an owner-controlled project and public DSN, privacy review, and provider configuration. No DSN or third-party telemetry endpoint is guessed or embedded here. Do not send authentication tokens, form contents, or personal data in client error events.

## Backup and recovery

Backups are intentionally documented rather than automated from GitHub: Firestore export requires a separately authorized Google Cloud identity and a destination bucket, and Cloudinary originals are managed by the Cloudinary account.

### Firestore

1. Create a dedicated Cloud Storage bucket in the same Google Cloud project and configure retention/versioning appropriate to your recovery objectives.
2. Grant a dedicated backup identity only the permissions needed to export/import Firestore and write/read that bucket. Do not use a browser key or commit service-account credentials.
3. Run a scheduled export from a trusted operator environment:
   ```bash
   gcloud firestore export gs://YOUR_BACKUP_BUCKET/firestore/$(date -u +%Y%m%dT%H%M%SZ) --project=YOUR_FIREBASE_PROJECT_ID
   ```
4. Verify the export operation completed and record the timestamp and project ID in an access-controlled backup log.
5. For recovery, first export the current state if possible, then restore the selected export into the intended project:
   ```bash
   gcloud firestore import gs://YOUR_BACKUP_BUCKET/firestore/EXPORT_TIMESTAMP --project=YOUR_FIREBASE_PROJECT_ID
   ```
6. Validate public collection reads, the admin allowlist, and admin CRUD with a known test account before declaring recovery complete.

Firestore exports are not point-in-time backups by themselves; schedule them at a frequency matching acceptable data loss and test restores periodically. Review Google Cloud pricing and required IAM roles before enabling scheduled exports.

### Source and media

- Git is the source-code history. Keep protected branches and reviewable PRs; periodically create an independent repository mirror under an owner-controlled backup account.
- Cloudinary hosts uploaded media. Confirm the account's original-file retention and export/recovery options, maintain an independent copy of irreplaceable source artwork/documents, and test restoration of representative images.
- Keep deployment configuration and recovery notes in the repository, but never commit environment files, API secrets, service-account JSON, or exported user data.

## Incident and release checklist

1. Check the latest GitHub Actions uptime and CI runs.
2. Check Cloudflare Worker Observability and the provider status pages.
3. Compare the incident start time with the latest deployment/merge.
4. Roll back by redeploying the last known-good commit using the approved deployment process; do not edit production variables as a first response.
5. If Firestore data may be affected, stop destructive admin operations and follow the export/restore procedure above.
6. Verify homepage, `/admin`, a real `/project/{id}` route, Firebase reads/writes, Cloudinary uploads, and `/__health` as applicable.
7. Record root cause, affected services, recovery point, and follow-up actions without including secrets or private user data.

## What this phase does not claim

- It does not enable GitHub secret scanning or push protection at the repository-account level; those settings must be enabled and verified in GitHub repository Security settings.
- It does not create a browser error-monitoring project or send client telemetry.
- It does not provision a Google Cloud backup bucket, schedule Firestore exports, or back up Cloudinary media automatically.
- It does not deploy to Cloudflare Pages or Workers, change DNS, or merge this branch.
