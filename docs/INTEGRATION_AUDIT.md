# KTL PVT LTD — Integration Audit (Repository Evidence)

**Audit date:** 2026-12-12  
**Status:** Read-only source audit; no customer data changed; no application integration implemented.  
**Scope:** `KTL-PVT-LTD-` and `KTL-Daily-Tasks` only.

## Executive finding

The current repositories are two separate applications, not yet one integrated system:

- `KTL-PVT-LTD-` is a static GitHub Pages PWA. Its CRM customers/leads and follow-up tasks are held in browser `localStorage` under `ktl_customers` and `ktl_tasks`. This is device/browser-local and does not synchronize between employees.
- `KTL-Daily-Tasks` is an Express application with a self-hosted MongoDB database. Its current authenticated API is focused on RTO/vehicle-document tasks, with MongoDB collections for `tasks`, `users`, `sessions`, and `audit_logs`.

Therefore, simply linking the two screens or copying records would not create a unified KTL data model. The shared customer and vehicle identity layer must be designed first.

## Verified source inventory

### CRM/MIS static PWA — `KTL-PVT-LTD-`
Source inspected: `index.html` on the repository default branch.

- Customer/lead records: browser key `ktl_customers`.
- CRM task/follow-up records: browser key `ktl_tasks`.
- Save operation serializes both arrays back to browser localStorage.
- Existing views include dashboard, Customers & Leads, Tasks & Follow-ups, and MIS Reports.
- Existing exports/backup and print/PDF features operate from the browser-held records.
- There is no server-side customer/lead API in this codebase baseline.
- There is no central identity, multi-user synchronization, or API-enforced permission layer in this static app baseline.

### Daily Tasks / RTO Express service — `KTL-Daily-Tasks`
Source inspected: `server.js`, `auth.js`, `access-control.js`, `public/index.html`, `package.json` on branch `security/ktl-authentication-and-access-control-plan`.

- Express serves the current Daily Tasks UI and JSON API.
- Existing API routes: `GET /api/health`, `GET /api/tasks`, `POST /api/tasks`, `PATCH /api/tasks/:id`.
- Existing MongoDB collections: `tasks`, `users`, `sessions`, `audit_logs`.
- Current task records include customer name, phone, executive, outlet, vehicle category (Private/Commercial), chassis/engine/vehicle number, ex-showroom price, tax, penalty, task date, number-plate status and RC status.
- Current outlets are a hard-coded list in the server. A proper outlet master is needed before adding division/service-centre scopes.
- Authentication and role/outlet controls are present on an open Draft PR, not merged or deployed. CI was still running at the time of this audit.
- Current API does not yet provide a shared customer master, vehicle master, sales booking, used-car appraisal, insurance policy/claim, service appointment/job-card, inventory, invoice or unified MIS API.

## Target integration architecture

Build one KTL Business Management System with:

1. One employee identity and session system.
2. One customer master and one vehicle master.
3. One outlet master with division/service-centre assignments.
4. Shared tasks, follow-ups, documents and audit history.
5. Distinct business transactions and lifecycles for Arena, Nexa, True Value, Commercial, Insurance, Service Centres, RTO, Finance and HR.
6. API-enforced permissions by role, outlet and business division.
7. Unified MIS with division-level and consolidated reports.

The four Maruti segments remain distinct business divisions for workflow and reporting, but use shared customer, vehicle, employee and outlet references. Insurance and service-centre records link to the same customer and vehicle.

## Proposed shared entity relationships

- **Customer:** canonical customer profile and contact/consent information.
- **Lead:** enquiry source, interest/division, assigned employee, stage and follow-up; converts to a customer reference rather than creating another customer.
- **Employee/User:** login identity, role, active status and permitted outlet/division scopes.
- **Outlet:** business location, type and supported divisions; replaces scattered hard-coded outlet lists over time.
- **Vehicle:** canonical VIN/chassis/engine/registration identity and ownership history.
- **SalesTransaction:** division (Arena/Nexa/Commercial), quotation, booking, allocation, payment and delivery references.
- **UsedVehicleCase:** True Value acquisition, inspection, valuation, ownership/document checks, refurbishment and sale.
- **InsurancePolicy / InsuranceClaim:** insurer, policy, premium, coverage dates, renewal and claim lifecycle.
- **ServiceAppointment / JobCard:** service centre, vehicle, concern, technician/advisor, operations, parts, estimate, invoice and handover.
- **RtoCase:** registration, tax/fees, number plate, RC status and handover.
- **Task / FollowUp:** shared customer/vehicle/transaction references, owner, due date, status and escalation.
- **Payment / Invoice / Expense:** references the originating booking, policy, job card or expense.
- **AuditEvent:** actor, action, entity, timestamp and minimal safe metadata.

These are target concepts, not existing implemented collections. Exact field schemas, indexes, validation and migration scripts must be finalized after inspecting all form fields and business rules with KTL users.

## Safe integration sequence

### Stage 1 — Preserve and map
- Keep both repositories and all current records intact.
- Obtain a real, user-controlled export/backup of existing localStorage CRM records before any migration. The code audit cannot see employees' browser data.
- Define stable IDs and duplicate-detection rules for customers, vehicles and outlets.
- Inventory every form field, status transition, export and report.

### Stage 2 — Shared backend foundation
- Complete security PR review and required CI.
- Add validated customer, lead, employee/outlet and vehicle APIs with access-control tests.
- Add division-aware permissions and an outlet master; remove hard-coded outlet authorization only after a safe migration.
- Add audit events for all create/update/delete, export and privileged actions.
- Keep the current MongoDB baseline; do not migrate to a different database as part of this integration.

### Stage 3 — Connect the existing CRM
- Replace browser-only CRM writes with authenticated API calls.
- Keep a read-only legacy backup/export path during transition.
- Add an explicit, previewable import tool with duplicate detection, field mapping, validation, counts and a rollback plan.
- Do not silently upload browser data or overwrite existing server records.

### Stage 4 — Add business workflows
- Implement Arena, Nexa, True Value and Commercial as separate division workflows.
- Add Insurance policy/renewal/claim workflows.
- Add Service Centre appointments, job cards, technicians, labour/parts, invoices and vehicle history.
- Link each workflow to the canonical customer, vehicle, employee and outlet IDs.

### Stage 5 — Unified MIS and release
- Add consolidated and division-wise reporting with permission-checked exports.
- Test end-to-end flows, data isolation, backup restoration, performance, mobile usability and operational recovery.
- Only deploy after explicit KTL approval and security/recovery gates.

## Critical safety notes

- Do not assume existing CRM browser data is available to GitHub or this audit; it is local to each employee's browser/device.
- Do not create duplicate repositories or parallel customer databases.
- Do not expose the unauthenticated/static legacy CRM as a store for new sensitive customer data during migration.
- Do not merge Draft PRs, deploy, migrate production data, or enable external Maruti/insurer/payment integrations without explicit authorization and required credentials/official APIs.
- Manufacturer, insurer and payment integrations must use authorized official interfaces; no scraping or bypassing access controls.
- No feature in this document is claimed to be implemented or production-ready.
