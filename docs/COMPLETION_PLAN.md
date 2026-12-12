# KTL PVT LTD — Completion Plan and Repository Audit

**Status:** Audit baseline recorded; not production-ready.
**Scope:** KTL PVT LTD business systems only. This project remains separate from Shivasha.

## Architecture decision

KTL is **one integrated business management system**, not a collection of unrelated applications. CRM, sales, vehicle operations, insurance, service centres, RTO, HR, tasks, finance and MIS are connected modules using one KTL customer identity, employee identity, authorization model and central KTL data layer.

The two existing GitHub repositories are currently separate codebases. They must be audited and integrated deliberately; do not create duplicate customer records, duplicate logins, or a third competing system. Existing customer data must be preserved. The current KTL Daily Tasks MongoDB deployment remains the existing database baseline until an approved, tested integration plan says otherwise.

## Repository map

- `KTL-PVT-LTD-`: lightweight CRM/MIS Progressive Web App (GitHub Pages workflow).
- `KTL-Daily-Tasks`: Express application for vehicle-document and RTO follow-up tasks, with a self-hosted Docker Compose/MongoDB setup.

Do not copy customer records between these projects. Define integration through a documented API and shared KTL identity only after authentication and authorization exist.

## Integrated business module scope

### 1. Customer, CRM and lead management
- Single customer master with contact details, consent/preferences, source, owner employee and interaction history.
- Lead capture, qualification, assignment, follow-up reminders, conversion and duplicate detection.
- One customer can have multiple vehicles, bookings, insurance policies, service visits and transactions.
- Customer timeline must show linked sales, RTO, insurance, service and follow-up activity without duplicating the customer.

### 2. Maruti sales divisions — four distinct business segments
- **Maruti Arena:** new-car enquiries, model/variant, quotation, test drive, booking, payment milestones, allocation, delivery and post-delivery follow-up.
- **Maruti Nexa:** equivalent premium-segment sales workflow with Nexa outlet/team attribution and reporting.
- **Maruti True Value (used cars):** used-car acquisition, seller/customer record, vehicle inspection, valuation, ownership/document checks, refurbishment status, exchange, listing, sale and delivery.
- **Maruti Commercial:** commercial-vehicle enquiries, model/variant, quotation, booking, finance/payment coordination, delivery and fleet/customer follow-up.

Each transaction records its division, outlet, employee, vehicle, customer and status. Arena, Nexa, True Value and Commercial get separate operational views and reports, while sharing the same customer and data foundation. Do not assume manufacturer/dealer-system API access; external integrations require approved credentials and documented APIs.

### 3. Insurance
- Policy enquiry, insurer, product/type, quote, premium, policy number, start/expiry dates and renewal reminders.
- Link policies to the customer and (where applicable) the insured vehicle and related sale/service record.
- Track proposal/document checklist, payment status, issuance, renewal, claim intimation, claim status and closure.
- Store only necessary personal/vehicle/insurance data with strict role and outlet permissions; mask sensitive identifiers in ordinary views and exports.
- No insurer portal automation or policy issuance claims without authorized insurer integration and human confirmation.

### 4. Service centres
- Service-centre/outlet directory, customer and vehicle lookup, appointment booking and reminders.
- Vehicle service history, odometer, complaint/concern, inspection, job card, assigned technician/advisor, promised delivery and job status.
- Labour operations, spare-parts requests/issues/returns, estimates, approvals, invoices, payments and vehicle handover.
- Warranty/recall follow-up where supported by verified source data; next-service reminders and customer feedback.
- Service records link to the same vehicle and customer master used by sales, True Value, Commercial, RTO and insurance.

### 5. Vehicle, inventory and RTO
- Shared vehicle record with registration, VIN/chassis, engine, make/model/variant, ownership and document status.
- Stock/inventory, purchase, allocation, booking, exchange and delivery links.
- RTO workflow: private/commercial classification, registration application, tax/fee/penalty, number-plate status, RC status, RC received date and customer handover.
- Preserve the existing RTO task workflow and map it to the shared customer/vehicle/booking records.

### 6. Finance and accounts
- Booking receipts, payment milestones, refunds, expenses, commissions/brokerage, insurance premium tracking and service invoices.
- Cash/bank/payment-mode references, due/overdue tracking, reconciliation and approval history.
- Accounting totals must be auditable; do not represent the system as statutory accounting/tax filing software without a separate verified compliance scope.

### 7. Employees, HR and daily work
- Employee accounts, roles, outlet/division assignment, attendance/leave and task allocation.
- Follow-ups, reminders, escalation, workload and employee activity linked to the business record.
- Role-based access: Admin, Manager, Sales, True Value, Commercial, Insurance, Service Advisor/Technician, RTO, Finance, HR and Auditor roles as approved.
- Permissions must be enforced by the API, not only hidden in the UI; scope users by outlet and permitted division.

### 8. MIS and management reporting
- Unified management dashboard with filters for date, outlet, division, employee and business module.
- Separate Arena, Nexa, True Value, Commercial, Insurance and Service Centre reports plus consolidated KTL totals.
- Lead conversion, bookings, deliveries, used-car acquisition/sale margin, commercial sales, insurance renewals/claims, service throughput, parts/labour, RTO ageing, collections, receivables and employee follow-up metrics.
- CSV/XLSX/PDF exports must enforce the same access rules as on-screen data and be audit logged.

## End-to-end business flow

Lead/enquiry → customer master → division/module assignment → quotation/valuation/service estimate → booking or job card → payment/finance → vehicle allocation or service work → RTO/insurance steps where applicable → delivery/handover → renewal/next-service/follow-up → MIS.

A customer may enter directly through Insurance, Service Centre, True Value or RTO without being forced through a new-car sales journey. All entry points resolve to the same customer/vehicle records.

## Shared data principles

- One customer master, one employee identity, one vehicle master and one outlet master.
- Each business transaction has its own type and lifecycle but references shared customer, vehicle, employee and outlet IDs.
- Enforce tenant/company boundary for KTL, outlet/division permissions, audit history, validation, duplicate checks and soft-delete/retention rules.
- Define indexes, unique constraints and migration/backfill strategy only after inspecting both repositories' real schemas.
- No bulk data migration or destructive schema change until backups and a tested rollback plan exist.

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
- Security work is in an open Draft PR (#2); it is not merged or deployed. The branch adds authentication/access controls and tests, subject to CI and independent review.
- The repository currently uses MongoDB; this is a separate KTL technology choice and must not be confused with Shivasha SQL.

## Critical release blockers

1. Complete the repository/schema/API audit and decide the integration boundary.
2. Finish and independently review authentication, session security, password reset and account lifecycle.
3. Verify role-based access control and outlet/division data scope for every endpoint and export.
4. Server-side validation, request limits, secure headers, CSRF/CORS policy, rate limiting and safe error handling.
5. Central KTL data model with migrations, indexes, retention policy and encrypted backups; retain the existing MongoDB baseline unless a separately approved decision changes it.
6. Shared customer/vehicle identity and cross-device sync without duplicate records or data loss.
7. Audit log for create/update/delete, status transitions, exports and privileged actions.
8. Automated tests for API, UI workflows, access-control boundaries and backup/restore.
9. HTTPS and deployment hardening on infrastructure controlled by KTL; GitHub Pages must contain no secrets or sensitive customer data.
10. Production smoke tests, real backup/restore drill and documented rollback/recovery.
11. Validate business rules, statutory documents, insurer/dealer integrations and service workflows with authorized KTL users before release.

## Delivery sequence

- **Phase 0 — Audit:** preserve existing repositories, map routes/data models, inspect workflows and identify risks.
- **Phase 1 — Foundation:** define the shared customer/employee/outlet/vehicle model, identity, permissions and API contract.
- **Phase 2 — Secure backend:** authentication, authorization, validation, audit log, API and migrations.
- **Phase 3 — Core operations:** CRM, vehicle inventory, RTO/RC, tasks, employee and outlet operations.
- **Phase 4 — Business divisions:** Arena, Nexa, True Value, Commercial, Insurance and Service Centre workflows.
- **Phase 5 — Finance and MIS:** payment reconciliation, division-wise dashboards, filters, CSV/XLSX/PDF and scheduled reports.
- **Phase 6 — Operations:** backup/restore drills, monitoring, security tests, deployment and user acceptance testing.

## Safety and change policy

- Do not delete or overwrite existing customer data.
- Do not commit credentials, WhatsApp tokens, database URLs or production exports.
- Do not expose unauthenticated APIs or MongoDB to the public internet.
- Do not claim production-ready until security, backup/restore, and end-to-end tests pass.
- Keep the two existing repositories as the source of truth until a reviewed integration or migration plan is approved.
- External Maruti/dealer, insurer, payment and messaging integrations require official access, permission and human confirmation where legally or operationally required.
- This scope update is a planning/documentation change; it does not claim these modules are implemented or live.
