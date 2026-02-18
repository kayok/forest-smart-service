# Forest Smart Service Platform - TODO

## Phase 1: Foundation
- [x] Database schema design (users, applications, payments, audit_logs, notifications, documents)
- [x] i18n system (Thai/English) with language switcher
- [x] Global theme and design system (elegant forest-green palette)
- [x] Main layout with responsive sidebar navigation
- [x] Authentication system (SSO, role-based access)

## Phase 2: Citizen Portal
- [x] Landing page / Home page with service catalog
- [x] Service selection page (7 permit types)
- [x] Application form for Section 4(1) Bangkok
- [x] Application form for Section 4(1) Regional
- [x] Application form for Section 13/1
- [x] Application form for Section 16
- [x] Application form for Section 17
- [x] Application form for Section 18
- [x] Application form for Section 20
- [ ] File upload for attachments
- [x] Application status tracking
- [x] Application history

## Phase 3: Officer Backend
- [x] Officer dashboard with pending tasks
- [x] Application review and approval interface
- [x] Multi-level workflow (Officer → Governor → Committee)
- [x] Application return/revision request
- [ ] Permit template printing
- [ ] SLA tracking and alerts

## Phase 4: Executive Dashboard
- [x] Real-time statistics cards
- [x] Trend charts (applications over time)
- [x] Service type distribution
- [ ] Regional breakdown
- [ ] PDF/Excel export

## Phase 5: Payment System
- [x] Fee calculation engine (by service type and law)
- [x] QR Code PromptPay generation
- [x] Installment payment support
- [ ] e-Receipt generation and download
- [x] Payment history

## Phase 6: Notification System
- [x] In-app notifications
- [x] Email notifications for status changes
- [ ] SLA deadline approaching alerts
- [ ] Permit expiry reminders (90/60/30 days)

## Phase 7: Admin Management
- [x] User management (CRUD)
- [x] Role and permission management
- [ ] Maker/Checker workflow for critical changes
- [x] Audit log viewer
- [x] System configuration settings

## Phase 8: Document Management
- [ ] Document upload and storage
- [ ] Permit template management
- [ ] e-Receipt download
- [ ] Document version history

## Phase 9: Qualification Verification
- [ ] ThaID integration (mock)
- [ ] DBD verification (mock)
- [ ] Court of Justice check (mock)
- [ ] Legal Execution Department check (mock)

## Phase 10: Testing & Polish
- [x] Vitest unit tests
- [x] Responsive design verification
- [x] i18n completeness check
- [ ] Final UI polish
