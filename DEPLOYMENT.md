# Deployment notes

## Static website preview
Open `index.html` directly, or serve the folder:
```bash
python -m http.server 8000
```
Then visit http://localhost:8000.

## Production web app next steps
This delivered site is a responsive frontend prototype. It intentionally uses sample dashboard values and in-browser demo transactions; it does not yet authenticate users or persist transactions to a cloud database.

To make it a real multi-organization finance system:
1. Provision Supabase and apply the PostgreSQL migrations from the companion backend starter.
2. Implement sign-in, organization membership selection, branch scoping and MFA.
3. Replace sample data with typed repository calls and secure server-side RPCs.
4. Implement receipt upload to a private Storage bucket and virus/file validation.
5. Implement offline IndexedDB/SQLite outbox, idempotent sync and conflict resolution.
6. Build approval, day-close, reversal, reconciliation, audit, backup and restore flows.
7. Test tenant isolation, privilege escalation, concurrency, duplicate submissions, precision and recovery.
8. Deploy static assets to a trusted HTTPS host and configure CSP, HSTS, secure cookies where applicable, monitoring and backups.

Do not use the sample UI for real financial posting until the server-side controls and reconciliation tests are implemented.
