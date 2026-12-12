# KTL PVT LTD — Completion Plan and Repository Audit

**Status:** Audit baseline recorded; not production-ready.
**Scope:** KTL PVT LTD business systems only. This project remains separate from Shivasha.

## Repository map

- `KTL-PVT-LTD-`: lightweight CRM/MIS Progressive Web App (GitHub Pages workflow).
- `KTL-Daily-Tasks`: separate Express application for vehicle-document and RTO follow-up tasks, with a self-hosted Docker Compose/MongoDB setup.

Do not create a duplicate repository or copy customer records between these projects. Define integration through a documented API and shared KTL identity only after authentication and authorization exist.

## Verified baseline

### KTL-PVT-LTD-

- Existing customer/lead create, edit, delete, status, expected value and follow-up date.
- Existing task create, update status and delete.
- Existing dashboard metrics, CSV exports, print/PDF, JSON backup/restore, PWA manifest/service worker and image-to-PDF scan.
- Customer and task data are stored in browser `localStorage` only. This is device/browser-specific and is not shared, encrypted server storage, or a recoverable central backup.
- No login, roles, server API, audit trail, server-side validation, or multi-user sync.
- GitHub Pages deployment workflow exists; latest inspected run (2026-10-23) succeeded. This does not establish current live availability or production readiness.

### KTL-Daily-Tasks

- Existing Express API and UI for customer vehicle/RTO tasks, outlet, executive, private/commercial vehicle type, chassis/engine/vehicle numbers, tax/penalty, number-plate status, RC-received status, CSV/Excel exports and optional WhatsApp Cloud API template notification.
- Existing Docker Compose keeps MongoDB inside the Compose network and persists it in a named volume.
- Current app has no authentication or authorization. Its own self-hosting guide correctly warns not to expose it publicly or store real customer data until security controls and backups are implemented.
- The repository currently uses MongoDB; this is a separate KTL technology choice and must not be confused with Shivasha SQL.

## Critical release blockers

1. Authentication, session security, password reset and account lifecycle.
2. Role-based access control (owner/admin, manager, employee, read-only/auditor) and outlet-level data scope.
3. Server-side validation, request limits, secure headers, CSRF/CORS policy, rate limiting and safe error handling.
4. Central database with migrations, indexes, retention policy and encrypted backups; choose and document the KTL-owned deployment/database target before production migration.
5. Audit log for create/update/delete, status transitions, exports and privileged actions.
6. Cross-device sync and safe integration between CRM and Daily Tasks without duplicate customer records.
7. Data import/export validation, restore drills and backup monitoring.
8. Automated tests for API, UI workflows, access-control boundaries and backup/restore.
9. HTTPS and deployment hardening on infrastructure controlled by KTL; GitHub Pages must contain no secrets or sensitive customer data.
10. Production smoke tests and documented rollback/recovery.

## Delivery sequence

- **Phase 0 — Audit:** preserve existing repositories, map routes/data models, inspect workflows and identify risks.
- **Phase 1 — Foundation:** agree KTL hosting/database ownership, define customer/employee/outlet/vehicle/task data model, identity and permissions.
- **Phase 2 — Secure backend:** authentication, authorization, validation, audit log, API and migrations.
- **Phase 3 — Business modules:** CRM, employee/attendance, RTO/RC, sales/purchase/inventory, accounts/expenses and daily work.
- **Phase 4 — MIS:** dashboards, filters, CSV/XLSX/PDF, reconciliations and scheduled reports.
- **Phase 5 — Operations:** backup/restore drills, monitoring, security tests, deployment and user acceptance testing.

## Safety and change policy

- Do not delete or overwrite existing customer data.
- Do not commit credentials, WhatsApp tokens, database URLs or production exports.
- Do not expose unauthenticated APIs or MongoDB to the public internet.
- Do not claim production-ready until security, backup/restore, and end-to-end tests pass.
- Keep the two existing repositories as the source of truth until a reviewed integration or migration plan is approved.
