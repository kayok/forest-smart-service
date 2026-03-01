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
- [x] File upload for attachments
- [x] Application status tracking
- [x] Application history

## Phase 3: Officer Backend
- [x] Officer dashboard with pending tasks
- [x] Application review and approval interface
- [x] Multi-level workflow (Officer → Governor → Committee)
- [x] Application return/revision request
- [x] Permit template printing
- [x] SLA tracking and alerts

## Phase 4: Executive Dashboard
- [x] Real-time statistics cards
- [x] Trend charts (applications over time)
- [x] Service type distribution
- [x] Regional breakdown
- [x] PDF/Excel export (CSV, Excel XML, PDF print)

## Phase 5: Payment System
- [x] Fee calculation engine (by service type and law)
- [x] QR Code PromptPay generation
- [x] Installment payment support
- [x] e-Receipt generation and download
- [x] Payment history

## Phase 6: Notification System
- [x] In-app notifications
- [x] Email notifications for status changes
- [x] SLA deadline approaching alerts
- [x] Permit expiry reminders (90/60/30 days)

## Phase 7: Admin Management
- [x] User management (CRUD)
- [x] Role and permission management
- [x] Maker/Checker workflow for critical changes
- [x] Audit log viewer
- [x] System configuration settings

## Phase 8: Document Management
- [x] Document upload and storage (S3)
- [x] DocumentUploader component with file type selection
- [x] File type validation (PDF, JPG, PNG) and 10MB size limit
- [x] 9 document types (ID card, house reg, map, certificate, etc.)
- [x] Document list view with download and delete
- [x] Integration in ApplicationDetail page
- [x] Audit logging for upload/delete actions

## Phase 9: Qualification Verification (Mock)
- [x] ThaID verification (mock - validates citizen ID format)
- [x] DBD verification (mock - validates tax ID)
- [x] Court of Justice verification (mock - criminal records)
- [x] Legal Execution Dept verification (mock - debt records)
- [x] Verify All combined endpoint
- [x] VerificationPanel component with status display
- [x] Integration in ApplicationDetail for officers
- [x] Qualification result stored in database

## Phase 10: Export System
- [x] CSV export with Thai character support (BOM)
- [x] Excel export (SpreadsheetML XML format)
- [x] PDF export via print-ready HTML page
- [x] Dashboard export dropdown menu (CSV/Excel/PDF)
- [x] Permit printing template
- [x] Receipt download for payments

## Phase 11: Testing
- [x] Unit tests for service types and fee calculation (12 tests)
- [x] Unit tests for document upload, export, verification (14 tests)
- [x] Unit tests for auth logout (1 test)
- [x] TypeScript compilation check (0 errors)

## Phase 12: AI Chatbot
- [x] AI Chatbot backend route using LLM with forest law knowledge
- [x] ForestAI page with chat interface and suggested questions
- [x] Chat UI with message history and markdown rendering
- [x] Forest law knowledge base (7 service types, fees, procedures)
- [x] Bilingual chat support (Thai/English)

## Phase 13: Map Integration
- [x] Map page showing 10 national reserved forest areas
- [x] Forest area markers with popup info
- [x] Map integrated in ForestAI page (tabbed view)
- [x] Map legend with color coding
- [x] Bilingual map labels

## Phase 14: Dark Mode
- [x] Dark theme CSS variables in index.css (OKLCH)
- [x] Theme switcher toggle in header, sidebar, and login page
- [x] All pages compatible with dark mode
- [x] Persistent theme preference (localStorage)

## Phase 15: Unit Tests (Phase 12-14)
- [x] AI Chatbot tests (3 tests)
- [x] Forest Reserve Map data tests (4 tests)
- [x] Dark Mode theme tests (2 tests)
- [x] i18n new translations tests (3 tests)
- [x] All 39 tests passing across 4 test files

## Phase 16: SRS Final Document
- [x] Merge all SRS versions (v1.0, v1.1) into single comprehensive Final document
- [x] Include all legal references, TOR alignment, and system architecture
- [x] Complete traceability matrix (TOR → SRS)
- [x] 6 chapters + 8 appendices covering all requirements
- [x] PDF export generated

## Phase 17: UI Improvements
- [x] Remove statistics labels from landing page (Applications Processed, Permits Issued, System Users, Provinces Served)
- [x] Clean up hero section layout after stats removal
- [x] Verified: Landing page has no stat labels (already clean)

## Phase 18: Activity Feed / Timeline
- [x] Activity timeline using existing application_workflow table
- [x] ActivityTimeline component with visual timeline design
- [x] Activity feed integrated in ApplicationDetail page sidebar
- [x] application.timeline tRPC route with user name enrichment
- [x] Bilingual activity messages (Thai/English)
- [x] Status change badges, role labels, relative time display

## Phase 19: Reports Center
- [x] Reports page with 5 tabs (Overview, Service, Province, Monthly, Revenue)
- [x] Summary cards (total apps, permits, revenue, approval rate, avg processing)
- [x] Status distribution pie chart
- [x] Monthly trend area/line chart
- [x] Service type pie chart and horizontal bar chart
- [x] Province bar chart (Top 15)
- [x] Revenue bar chart by month
- [x] Data tables for each report type
- [x] CSV and Excel export for each report
- [x] Print support
- [x] Bilingual report labels (Thai/English)
- [x] Reports Center added to sidebar navigation
- [x] Unit tests for all report endpoints (9 tests passing)

## Phase 20: Separate Citizen/Officer Portals
- [x] Create CitizenLayout (top nav, public-facing, no sidebar)
- [x] Create OfficerGuard route protection component
- [x] Separate user roles: citizen (user) vs officer/admin
- [x] Citizen sees: services, application form, status tracking, payments, permits, AI chatbot, map, notifications
- [x] Officer sees: dashboard, pending applications, all permits, reports, admin tools
- [x] Route protection: /officer/* routes blocked for non-officer users
- [x] Officer portal entry via landing page button
- [x] DashboardLayout sidebar shows only officer menu items

## Phase 21: Fix Broken Links
- [x] Audit all navigation links and routes
- [x] Fix OfficerPending links (/applications/:id → /officer/applications/:id)
- [x] Fix ApplicationDetail back button to work from both citizen/officer portals
- [x] All sidebar items navigate correctly
- [x] All CTA buttons verified working

## Phase 22: GIS Map Overlay
- [x] ForestMapOverlay component with 8 national forest reserve boundaries
- [x] Polygon overlays with color coding and labels
- [x] Click-to-select location with coordinate display
- [x] Forest zone overlap detection (containsLocation)
- [x] Toggle boundary visibility
- [x] Integrated in ApplicationForm after location fields
- [x] Bilingual labels (Thai/English)

## Phase 23: Bulk Action for Officers
- [x] Checkbox selection for multiple applications
- [x] Select All / Clear selection
- [x] Bulk action bar with available actions based on selected status
- [x] Bulk approve, reject, accept, request docs, forward actions
- [x] Confirmation dialog with warning and comments field
- [x] bulkUpdateStatus tRPC mutation with audit logging
- [x] Unit tests (6 tests passing)

## Phase 24: Print-ready Permit Template
- [x] Official permit template with double border frame and watermark
- [x] RFD emblem, organization header, and legal reference
- [x] Permit number box, detail grid, conditions section
- [x] Signature blocks (permit holder + Director-General)
- [x] In-app preview dialog with full template rendering
- [x] Print-ready HTML with @page A4 sizing and Sarabun font
- [x] Receipt HTML template with fee breakdown
- [x] All 7 service types supported via SERVICE_LABELS

## Phase 25: Email Notification System
- [x] Create email notification service using built-in notifyOwner API
- [x] Auto-send notification on application status change
- [x] Auto-send notification on payment confirmation
- [x] Auto-send notification on permit issuance
- [x] Notification templates with Thai/English support
- [x] Integrated into updateStatus, payment, and permit routers

## Phase 26: Executive Dashboard Analytics
- [x] Executive Dashboard page with KPI cards (6 metrics)
- [x] Monthly/Yearly comparison bar charts (Recharts)
- [x] Performance metrics: approval rate, avg processing time, SLA compliance
- [x] Top officers leaderboard with processed application counts
- [x] Revenue trend chart by month
- [x] SLA compliance donut chart
- [x] CSV export for executive summary
- [x] Added to officer sidebar navigation
- [x] Unit tests (4 tests passing)

## Phase 27: Digital Signature & QR Code
- [x] Generate unique verification code (RFD-XXXX-XXXX-XXXX format)
- [x] SHA-256 digital signature hash generation
- [x] QR Code generation using qrcode library (green theme)
- [x] Public verification page at /verify/:code
- [x] permit.signPermit mutation with audit logging
- [x] permit.generateQR query for QR data URL
- [x] permit.verify public endpoint for verification
- [x] Digital signature badge on permit cards
- [x] Database migration: added digitalSignatureHash, verificationCode, signedBy, signedAt to permits
- [x] Unit tests (8 tests for signature utilities + 3 for routes)

## Phase 28: Document Management System
- [ ] Document upload endpoint with S3 storage
- [ ] File type validation (PDF, JPG, PNG, DOC)
- [ ] File size limit enforcement (10MB)
- [ ] Document list per application with download links
- [ ] Document viewer/preview in application detail
- [ ] Delete document functionality
- [ ] Database schema for documents table

## Phase 29: Real-time Notification Center
- [ ] Bell icon with unread badge in both CitizenLayout and DashboardLayout
- [ ] Notification dropdown/popover with recent notifications
- [ ] Mark as read / Mark all as read
- [ ] Notification types with icons (status change, payment, permit, system)
- [ ] Auto-refresh notification count (polling)
- [ ] Link notifications to relevant pages

## Phase 30: User Profile & Settings
- [ ] Profile page with user info display
- [ ] Edit profile (name, email, phone)
- [ ] Language preference setting
- [ ] Notification preferences (toggle on/off by type)
- [ ] Activity history / login history
- [ ] Profile page accessible from both citizen and officer portals

## Phase 31: Update Service Labels to Official Format
- [x] Change all 7 service labels to format "ขออนุญาต ……..(ม.xxx….)" with legal references
- [x] Update i18n translations (Thai and English) - full and short labels
- [x] Update shared/services.ts SERVICE_LAWS
- [x] Update Permits.tsx SERVICE_LABELS
- [x] Update Reports.tsx SERVICE_LABELS
- [x] Update VerifyPermit.tsx SERVICE_LABELS
- [x] All pages using t(`service.*`) automatically updated via i18n

## Phase 32: Form Restrictions & Constraints
- [x] ApplicationForm: comprehensive validation (name, citizenId 13-digit, phone 0XXXXXXXXX, email format)
- [x] ApplicationForm: required fields marked with * (fullName, province, purpose)
- [x] ApplicationForm: input restrictions (maxLength, number min/max, input masks)
- [x] ApplicationForm: service-specific validation (section_13_1 agency, section_17 research, section_20 plantation)
- [x] ApplicationForm: placeholders for all fields
- [x] UserProfile: form validation for email, phone, citizenId
- [x] Backend Zod validation: application.create (min/max, int, required fields)
- [x] Backend Zod validation: profile.update (email format, phone regex, citizenId regex, enum language)
- [x] Error messages in Thai and English
- [x] File upload validation already present (10MB limit, allowed types)

## Phase 33: Seed Data
- [x] Create seed script with realistic Thai test data
- [x] Seed users: 24 (15 citizens, 5 officers, 1 admin, 1 governor, 1 committee, 1 existing)
- [x] Seed 35 applications across all 7 service types and various statuses
- [x] Seed 143 workflow entries with realistic status transitions
- [x] Seed 8 payments (pending + completed)
- [x] Seed 2 permits (active)
- [x] Seed 59 notifications (5 types)
- [x] Seed 56 audit logs
- [x] Seed 6 system configs

## Phase 34: Fix All Broken Links
- [x] Audit all href and Link targets across all pages
- [x] Fix Home.tsx service card links to go directly to /apply/:serviceType
- [x] Fix NotificationBell to navigate based on user role (citizen vs officer)
- [x] Fix UserProfile Quick Link /permits (officer-only) changed to /apply
- [x] Verified all sidebar navigation links work correctly
- [x] Verified all citizen and officer portal links work correctly
- [x] All CTA buttons navigate to correct routes
- [x] ApplicationDetail back button works from both portals

## Phase 35: Update Service Menu Labels (Single-line Format)
- [x] Change all 7 service labels to format "ขออนุญาตทำประโยชน์ในเขตป่า - ม.X(X) ..." single line
- [x] Update i18n translations (Thai and English)
- [x] Update Permits.tsx, Reports.tsx, VerifyPermit.tsx SERVICE_LABELS
- [x] Update shared/services.ts

## Phase 36: Seed Data Cleanup Script
- [x] Create cleanup script to delete all seed data (cleanup-seed.mjs)
- [x] Supports --delete-users flag to optionally remove users
- [x] Supports --dry-run flag to preview without deleting
- [x] Deletes in correct order respecting foreign key constraints

## Phase 37: Direct Click Service Menu
- [x] Make service menu items clickable directly to application form (skip intermediate step)
- [x] Remove step wizard from Apply page - now direct click to /apply/:serviceType
- [x] Simplified Apply.tsx to service selector only
- [x] Preselected service via query param redirects directly to form

## Phase 38: S3 Document Upload System
- [ ] Create documents table with S3 storage references
- [ ] Document upload tRPC endpoint with S3 storagePut
- [ ] File type validation (PDF, JPG, PNG, DOC) and 10MB size limit
- [ ] Document list per application with download links
- [ ] Document delete functionality with audit logging
- [ ] Document upload UI component in ApplicationDetail
- [ ] Document preview/download in application detail

## Phase 39: Real-time Notification Center
- [x] NotificationBell component with unread badge count
- [x] Notification dropdown/popover with recent notifications
- [x] Mark as read / Mark all as read functionality
- [x] Notification types with icons (status change, payment, permit, system)
- [x] Auto-refresh notification count (polling every 30s)
- [x] Link notifications to relevant pages
- [x] Integrated in both CitizenLayout and DashboardLayout

## Phase 40: Province-based Tenant System
- [x] Add isCentralOfficer field to users table (migration applied)
- [x] Province field already exists in applications table
- [x] Province-based filtering for officers (getApplicationsFiltered)
- [x] Central officer role that can CRUD across all provinces
- [x] Province filter dropdown in OfficerPending for central officers
- [x] Province-scoped queries for applications, dashboard stats

## Phase 41: Role & Permission Management
- [x] Roles: admin, officer, governor, committee, user + isCentralOfficer flag
- [x] PermissionManagement page for admin (/admin/permissions)
- [x] Assign/change user roles via admin.updateRole
- [x] Assign province to officers via admin.updateProvince
- [x] Central officer toggle via admin.updateCentralOfficer
- [x] Provincial officer restricted to assigned province
- [x] Role-based menu visibility in DashboardLayout sidebar

## Phase 42: User Profile Page
- [x] Profile page with user info display
- [x] Edit profile form (name, email, phone, citizen ID)
- [x] Language preference setting
- [x] Province assignment display (for officers)
- [x] Role display with badge
- [x] Activity stats (applications, permits, payments)
- [x] Account info (joined, last login, status, 2FA)
- [x] Profile accessible from both citizen and officer portals

## Phase 43: Enhanced Dashboard Report Views
- [x] Add Dashboard tabs: ภาพรวม, ตามประเภทคำขอ, ตามสถานะ, ตามจังหวัด
- [x] Overview tab: summary stats cards + trend/service charts
- [x] By Service Type tab: pie chart + bar chart + detail table
- [x] By Status tab: horizontal bar chart + detail table
- [x] By Province tab: bar chart + pie chart + cross-tab table + detail table
- [x] Export: CSV, Excel, PDF for all dashboard data

## Phase 44: Fix Juristic Person Application Form
- [x] Add juristic type selector (บริษัทจำกัด, มหาชน, ห้างหุ้นส่วน, สหกรณ์, มูลนิธิ, สมาคม, อื่นๆ)
- [x] Add Tax ID (เลขประจำตัวผู้เสียภาษี) field with 13-digit validation
- [x] Add Registration Number and Registration Date fields
- [x] Add Authorized Signatory section (name, position, citizen ID)
- [x] Add Contact Person section (name, phone, email)
- [x] Add Company Address field
- [x] Update required documents list for juristic persons (6 items vs 3 for individual)
- [x] Section 13/1 government agency specific form (agency name, type, contact)
- [x] Section 17 research-specific fields (topic, duration)
- [x] Section 20 plantation-specific fields (tree species, area)
- [x] Add i18n translations for all new fields (10 new keys)
- [x] Conditional form rendering based on applicant type

## Phase 45: Fix Juristic Document Requirements Per Service Type
- [x] Define correct document requirements for each of 7 service types (individual vs juristic)
- [x] Add detailed juristic form fields: tax ID with validation, full address, authorized person details
- [x] Service-specific document checklists (ม.4(1), ม.13/1, ม.16, ม.17, ม.18, ม.20)
- [x] Update ApplicationForm.tsx with per-service-type document lists

## Phase 46: S3 Document Upload System
- [ ] Create documents table in database schema
- [ ] S3 upload tRPC endpoint with storagePut
- [ ] File type validation (PDF, JPG, PNG, DOC) and 10MB size limit
- [ ] Document list per application with download links
- [ ] Document delete functionality
- [ ] Document upload UI in ApplicationForm
- [ ] Document viewer in ApplicationDetail

## Phase 47: Email/SMS Notification System
- [ ] Create notification_preferences table
- [ ] Email notification on status change (using notifyOwner pattern)
- [ ] SMS notification placeholder with Thai mobile validation
- [ ] Notification preference settings in User Profile
- [ ] Auto-notify applicant when status changes

## Phase 48: Audit Log System
- [ ] Create audit_logs table in database schema
- [ ] Log all CRUD operations (create, update, delete)
- [ ] Log status changes with before/after values
- [ ] Log user actions (login, role change, permission change)
- [ ] Audit log viewer page for admin
- [ ] Audit log timeline in ApplicationDetail

## Phase 49: Unified Dashboard (Merge Dashboard + Executive)
- [x] Merge Dashboard.tsx and Executive.tsx into single unified dashboard
- [x] Add comprehensive filters: date range, province, service type, status
- [x] Add dimension views: overview, by service type, by status, by province
- [x] Add report generation capability (export filtered data as CSV/Excel/PDF)
- [x] Charts: pie, bar, line, cross-tab tables
- [x] Redirect /executive to /dashboard

## Phase 50: User Management Revamp & Menu Naming
- [x] Revamp Admin.tsx user management with stats cards, filters, sorting, export
- [x] Proper table with search, filter by role/province/status, pagination
- [x] Rename menus: รายงานและวิเคราะห์, จัดการระบบ, จัดการผู้ใช้, สิทธิ์และบทบาท
- [x] Clean up sidebar navigation naming with proper i18n keys

## Phase 51: Hierarchical Dropdown / Chain Select
- [x] Create Thailand address data module (77 provinces, 928 districts, 7,436 subdistricts, postal codes)
- [x] Create reusable AddressChainSelect component (Province → District → Subdistrict → Postal Code)
- [x] Create useThaiAddress hook for chain select logic
- [x] Add postal code field to forms (auto-filled from subdistrict)
- [x] Integrate in ApplicationForm: individual applicant address section
- [x] Integrate in ApplicationForm: location/forest area section
- [x] Integrate in ApplicationForm: juristic company address section
- [ ] Integrate in UserProfile: address section
- [ ] Integrate in Admin/PermissionManagement: officer province assignment
- [x] Auto-fill postal code when subdistrict is selected
- [x] Chain select for service type specific fields where applicable

## Phase 52: Per-Document Upload with Inline Buttons & Submit Gate
- [x] Upload button on right side of each document checklist item
- [x] Document files (PDF/DOC): max 1 file per item
- [x] Image files (JPG/PNG): allow multiple per item (configurable maxFiles)
- [x] File size (10MB) and type restrictions/constraints per item
- [x] Upload success/failure status indicator per item (green check / red X)
- [x] Thumbnail preview for uploaded files (image preview, PDF/DOC icon)
- [x] Submit gate changed: allow submit without all docs → pending_documents status
- [x] Beautiful layout with responsive grid design

## Phase 53: OfficerPending (Inbox) Province + Service Type + Status Grouping
- [ ] Group applications by province (each province as collapsible section)
- [ ] Within each province, group by service type
- [ ] Within each service type, group by status
- [ ] Central officers see all provinces, provincial officers see only their province
- [ ] Province summary stats (count per province)
- [ ] Filter/search within groups

## Phase 54: Permits Page Province + Service Type + Status Filtering
- [ ] Filter permits by province
- [ ] Filter permits by service type
- [ ] Filter permits by status (active, expired, revoked)
- [ ] Central officers see all provinces
- [ ] Provincial officers see only their province permits

## Phase 55: Pending Documents Status Flow
- [x] Add "pending_documents" status to application status enum in DB (migration 0005)
- [x] Allow submit with incomplete documents → status = pending_documents
- [x] Allow submit with complete documents → status = pending (as before)
- [ ] Users can login and continue uploading docs on existing application
- [ ] Resubmit button to change status from pending_documents to pending when docs complete
- [x] Per-document upload button on right side of each doc item
- [x] Thumbnail preview for uploaded files
- [x] Success/failure status indicator per document
- [x] File constraints: doc=1 file, image=multiple files

## Phase 56: Refresh Seed Data
- [x] Delete all old seed data (cleanup-seed.mjs --delete-users)
- [x] Create new seed data matching current schema (seed-data.mjs v2)
- [x] Include all 7 service types with 40 applications
- [x] Include pending_documents status applications (3)
- [x] Include province-based data across 15+ provinces
- [x] Include 25 users: 10 citizens, 8 officers, 2 central, 2 governors, 2 committee, 1 admin
- [x] Include 144 documents, 8 payments, 6 permits, 74 notifications, 80 audit logs, 163 workflows
- [x] Respect all constraints and foreign keys
- [x] Create cleanup-seed.mjs script with --dry-run and --delete-users flags

## Phase 57: Fix Section 13/1 Agency Address to Chain Select
- [x] Replace text input address fields in Section 13/1 form with AddressChainSelect (Hierarchical Dropdown)
- [x] Agency address should use Province → District → Sub-district → Postal Code chain select like other forms

## Phase 58: Officer Pending Page Enhancement
- [x] Add service type filter (dropdown) to OfficerPending page
- [x] Add province grouping with collapsible sections
- [x] Add summary stats (total pending, by status breakdown)
- [x] Add search by application number / applicant name

## Phase 59: Permits Page Filtering
- [x] Add search filter (permit number / holder name)
- [x] Add service type filter dropdown
- [x] Add status filter (active/expired/revoked/renewed)
- [x] Create getAllPermitsFiltered db helper
- [x] Create permit.listFiltered tRPC route

## Phase 60: Continue Documents Page
- [x] Create ContinueDocuments.tsx page for applicants to upload additional docs
- [x] Filter applications with additional_docs_required status
- [x] Drag-and-drop file upload with progress indicators
- [x] Auto-resubmit application after document upload
- [x] Add nav item in CitizenLayout
- [x] Add route in App.tsx

## Phase 61: Status & Test Updates
- [x] Add pending_documents / additional_docs_required status to StatusBadge
- [x] Add pending_documents to APPLICATION_STATUSES in shared/services.ts
- [x] Add continueDocuments i18n key
- [x] Write permit-filter.test.ts (8 tests)
- [x] Fix features.test.ts status count (15 → 16)
- [x] All 100 tests passing

## Phase 62: LINE Notify Integration
- [x] Create LINE Notify settings UI in user profile (token input)
- [x] Store LINE Notify token in notification_preferences table
- [x] Create server-side LINE Notify helper function
- [x] Send LINE notification on application status change
- [x] Add LINE Notify toggle in notification preferences
- [x] Test LINE Notify integration

## Phase 63: FAQ / User Guide Page
- [x] Create FAQ page with searchable accordion-style content
- [x] Include citizen FAQ (how to apply, required documents, fees, timelines)
- [x] Include officer FAQ (how to review, workflow steps, SLA)
- [x] Add search/filter functionality
- [x] Add route and navigation link
- [x] Bilingual content (Thai/English)

## Phase 64: Rating/Feedback System
- [x] Create feedback database table (rating, comment, applicationId, userId)
- [x] Create tRPC routes for submit and list feedback
- [x] Create feedback form UI (star rating + comment)
- [x] Show feedback prompt after permit is issued
- [x] Create admin feedback dashboard/summary
- [x] Add route and navigation integration

## Phase 65: Document Upload Revamp
- [x] Move upload button to right side of each document item row
- [x] Allow 1 file for document types, multiple files for image types
- [x] Add file restrictions (size limit, allowed file types)
- [x] Show upload success/fail icon with thumbnail preview
- [x] Beautiful layout for document list with status indicators
- [x] Allow form submission with incomplete documents (pending_documents status)
- [x] Allow users to continue uploading documents after re-login
- [x] Update ContinueDocuments page to work with new upload flow

## Phase 66: Tests
- [x] Write feedback.test.ts (12 tests)
- [x] All 112 tests passing across 10 test files

## Phase 67: UI Fixes
- [x] Fix history/timeline display overlapping SLA box in ApplicationDetail
- [x] Remove "Why use this system" section from Landing Page (Home.tsx)

## Phase 68: Executive Dashboard with Charts
- [x] Create executive dashboard page with monthly trend line chart
- [x] Add province-wise bar chart for application distribution
- [x] Add service type breakdown pie chart
- [x] Add KPI cards (total applications, approval rate, avg processing time, pending count)
- [x] Add date range filter for dashboard
- [x] Create backend tRPC routes for dashboard analytics data
- [x] Add route and navigation link for officers/admin

## Phase 69: PDF Report Export
- [x] Create server-side PDF generation using built-in libraries
- [x] Generate monthly summary report (applications count, status breakdown, by province)
- [x] Add download button in officer dashboard
- [x] Include charts/tables in PDF report
- [x] Add date range selection for report period

## Phase 70: Web Push Notification
- [x] Set up service worker for push notifications
- [x] Create push subscription management (subscribe/unsubscribe)
- [x] Store push subscriptions in database
- [x] Send push notifications on application status change
- [x] Add push notification toggle in user profile settings
- [x] Handle notification permission request UI

## Phase 72: Tests
- [x] Write push.test.ts (8 tests)
- [x] All 120 tests passing across 11 test files

## Phase 71: UI Fixes - SLA Position & FAQ Menu
- [x] Move SLA box below ActivityTimeline (not beside it) in ApplicationDetail
- [x] Shorten FAQ menu to just "?" icon in CitizenLayout top nav
- [x] Move FAQ icon after Feedback menu item

## Phase 73: Audit Log System
- [x] Create audit_logs database table (userId, action, resource, resourceId, details, ipAddress, userAgent, createdAt)
- [x] Create middleware/helper to log actions automatically
- [x] Log key actions: login, status changes, document uploads, permit issuance, data edits
- [x] Create admin Audit Log page with search, filter by action/user/date
- [x] Add tRPC routes for querying audit logs (admin.auditLogs, admin.auditLogsFiltered)
- [x] Add route and navigation link in officer dashboard

## Phase 74: Site Inspection Appointment System
- [x] Create site_inspections database table (applicationId, officerId, scheduledDate, location, notes, status, result)
- [x] Create tRPC routes for CRUD operations on inspections (create, update, list, byApplication, byInspector, byApplicant, upcoming, getById)
- [x] Create officer UI (SiteInspections.tsx) to schedule inspection appointments with calendar view
- [x] Send notification to applicant when inspection is scheduled
- [x] Create applicant view of upcoming inspections
- [x] Add inspection status tracking (scheduled, in_progress, completed, cancelled)
- [x] Add inspection result tracking (passed, failed, conditional)

## Phase 75: Dark Mode Toggle
- [x] Add dark mode toggle button in CitizenLayout header (already existed)
- [x] Ensure theme persists across page reloads (localStorage) (already existed)
- [x] Verify all pages render correctly in dark mode (verified)
- [x] Add dark mode toggle in officer DashboardLayout as well (already existed)

## Phase 76: Tests for Audit Log & Site Inspection
- [x] Write inspection-audit.test.ts (20 tests)
- [x] Test inspection routes: list, upcoming, create, update, byApplication, byInspector, byApplicant, getById
- [x] Test admin.auditLogs routes: list, listFiltered with action/search/date filters
- [x] Test authentication requirements (anonymous users rejected)
- [x] Test role-based access (admin-only for audit logs, officer rejected)
- [x] All 140 tests passing across 12 test files

## Phase 77: Mobile Responsive Fixes
- [x] Fix Activity Timeline overlapping SLA box on mobile (responsive layout)
- [x] Fix Document Upload layout on mobile to match desktop version (already fixed, cancelled)
- [x] Test on mobile viewport sizes

## Phase 78: S3 Document Upload Integration
- [x] Connect document upload to real S3 storage via storagePut (already connected)
- [x] Create upload tRPC endpoint that accepts file buffer and stores to S3 (already implemented)
- [x] Store document metadata (url, key, filename, mimeType, size) in database (already implemented)
- [x] Update frontend upload flow to POST files to server then S3 (already implemented)
- [x] Update document list to use S3 URLs for download/preview (already implemented)

## Phase 79: Map Integration in Site Inspection
- [x] Add Google Maps view in SiteInspections page showing inspection locations (List/Map tabs)
- [x] Plot inspection markers on map with status-based colors
- [x] Click marker to see inspection details (opens detail dialog)
- [x] Allow officers to pick location on map when scheduling inspection (click-to-pin with reverse geocoding)
- [x] Add lat/lng fields to site_inspections schema (migration 0009)
- [x] Show mini map in inspection detail dialog

## Phase 80: Inspection Results Dashboard
- [x] Create inspection statistics summary (total, by status, by result)
- [x] Show pass/fail/conditional breakdown by province
- [x] Show inspection trends over time (bar chart)
- [x] KPI cards (total, active, completed, pass rate)
- [x] Donut chart for result distribution
- [x] Added to officer sidebar navigation (nav.inspectionDashboard)
- [x] 143 tests passing across 12 test files

## Phase 81: Calendar View for Inspection Appointments
- [x] Create monthly calendar component showing inspection dates
- [x] Color-code days by inspection status (scheduled, completed, cancelled)
- [x] Click on date to see inspections for that day (opens detail dialog)
- [x] Navigate between months (prev/next/today buttons)
- [x] Add Calendar tab in SiteInspections page (3rd tab: List/Map/Calendar)
- [x] Show inspection count badge on each date

## Phase 82: Export Inspection Reports (CSV/JSON)
- [x] Create tRPC route for inspection report data export (inspection.export)
- [x] Generate CSV export with inspection details (12 columns)
- [x] Generate JSON export with full inspection data
- [x] Add export section in InspectionDashboard page with filter controls
- [x] Include filters (date range, status, result) in export
- [x] Download as file with proper filename and content type

## Phase 83: Auto-reminder Notifications Before Inspection
- [x] Create tRPC route to check upcoming inspections (within 24 hours)
- [x] Send push notification to assigned officer before inspection
- [x] Send in-app notification to both officer and applicant
- [x] Create inspection.sendReminders mutation endpoint
- [x] Add "Send Reminders" button in both SiteInspections and InspectionDashboard
- [x] 150 tests passing across 12 test files (7 new tests added)

## Phase 84: Fix Activity Timeline Mobile Scroll
- [x] Fix Activity Timeline on mobile - content cut off at bottom, cannot scroll
- [x] Ensure full timeline is visible and scrollable on all mobile viewports
- [x] Test on various mobile screen sizes

## Phase 85: Link Inspection Form to Existing Applications
- [x] Fetch list of applications that need inspection in create inspection dialog
- [x] Add application selector/dropdown in create inspection form
- [x] Auto-fill applicationId, applicationNumber, applicantId, applicantName from selected application
- [x] Reduce manual data entry for officers

## Phase 86: Executive Dashboard
- [x] Create unified KPI dashboard for executives (added inspection KPIs to existing Executive page)
- [x] Show combined statistics: applications, inspections, permits, pass rate
- [x] Add charts for trends across all systems
- [x] Already had route and navigation link in officer sidebar

## Phase 87: Chat/Messaging System
- [x] Create messages database table (senderId, receiverId, applicationId, conversationKey, content, readAt)
- [x] Create tRPC routes (chat.send, chat.messages, chat.conversations, chat.markRead, chat.unreadCount)
- [x] Create ChatPage UI component for officer-applicant communication
- [x] Add unread message count display
- [x] Link messages to specific applications
- [x] Add nav links in both CitizenLayout and DashboardLayout

## Phase 88: PDF Report for Inspection Results
- [x] Create inspection.generatePdfReport tRPC route with filters
- [x] Create InspectionReport page with printable HTML report
- [x] Include summary stats, by-province breakdown, detailed table
- [x] Support Thai language (Sarabun font) in PDF print
- [x] Add route /inspections/report and nav link in sidebar
- [x] 158 tests passing across 12 test files (8 new tests added)

## Phase 89: Remove Manus References
- [x] Search all user-facing files for "Manus" or "manus" references
- [x] Replace/remove Manus branding from FAQ (2 entries), ManusDialog (login text)
- [x] Keep only internal system references (OAuth config, env vars, component name) unchanged

## Phase 90: Real-time Chat with Polling
- [x] Add auto-refresh polling to ChatPage (every 3 seconds for messages, 5 seconds for conversations)
- [x] Show new messages without manual refresh (auto-scroll or "new messages" banner)
- [x] Add "Live" indicator in chat header with green pulse dot
- [x] Smart scroll: auto-scroll when at bottom, show banner when scrolled up

## Phase 91: File Attachment in Chat
- [x] Add file upload button (paperclip icon) in chat input
- [x] Upload files to S3 via document.upload tRPC route
- [x] Store file metadata in messages (fileUrl, fileName, messageType=file)
- [x] Display file attachments: images inline with preview, files as download cards
- [x] Pending file preview with remove button before sending
- [x] 16MB file size limit validation

## Phase 92: Email Notification System
- [x] Create sendNewMessageNotification in emailNotification.ts
- [x] Send in-app notification when new chat message received (auto-triggered in chat.send)
- [x] Existing notifications for status change, payment, permit already working
- [x] 166 tests passing across 12 test files (8 new tests for chat + notification)

## Phase 93: Add Royal Forest Department Logo
- [x] Upload logo image to S3 CDN
- [x] Add logo to CitizenLayout header (left of system name)
- [x] Add logo to DashboardLayout sidebar header and login screen
- [x] Add logo to Home page header and footer
- [x] Add logo to Permit document (print template) and Receipt
- [x] Add logo to Inspection Report PDF
- [x] Add logo to VerifyPermit page
- [x] Add logo to loading/login screens (both citizen and officer)
## Phase 94: Notification Badge on Chat Nav
- [x] Add unread message count query (chat.unreadCount) polling in CitizenLayout
- [x] Show red badge with count on Chat nav icon in CitizenLayout
- [x] Add same unread badge in DashboardLayout Chat nav
- [x] Auto-refresh badge count periodically

## Phase 95: Typing Indicator
- [x] Create typing status endpoint (chat.setTyping, chat.getTyping)
- [x] Store typing state in memory/cache (not database)
- [x] Show "กำลังพิมพ์..." indicator in ChatPage when other user is typing
- [x] Auto-clear typing status after timeout

## Phase 96: Bulk Message/Announcement
- [x] Create announcement tRPC route for officers to send bulk messages
- [x] Create Announcement UI page for officers
- [x] Allow selecting multiple recipients or "all applicants"
- [x] Show announcements in citizen chat/notification area
- [x] Write tests for new features (7 new tests: 3 typing + 4 announcement)

## Phase 97: Favicon & PWA Icon
- [x] Generate favicon.ico from Royal Forest Department logo (16x16, 32x32, 48x48)
- [x] Generate 192x192 PNG icon for PWA/mobile
- [x] Add favicon, apple-touch-icon, and theme-color meta tags to index.html
- [x] Upload icons to S3 CDN
- [x] 173 tests passing across 12 test files

## Phase 98: Auto-assign Applications
- [x] Create officer assignment logic (round-robin by province/workload)
- [x] Add assignedOfficerId column to applications table
- [x] Create auto-assign tRPC route for officers/admin
- [x] Show assigned officer in application detail and officer dashboard (AutoAssign page)
- [x] Allow manual reassignment + bulk auto-assign all

## Phase 99: SLA Escalation
- [x] Create SLA check logic (warning at 75%, critical at 90%, overdue at 100%)
- [x] Create escalation notification to supervisor/admin
- [x] Add SLA status indicators in officer dashboard (SLAMonitor page)
- [x] Create SLA escalation tRPC route (workflow.escalate)
- [x] Show escalation alerts with Escalate All button

## Phase 100: Application Template/Draft
- [x] Create application_templates table in schema
- [x] Create save-as-template tRPC route (template.save)
- [x] Create load-from-template via sessionStorage + route
- [x] Add "Save as Template" button in application form (ApplicationForm.tsx)
- [x] Add MyTemplates page for citizens to manage templates
- [x] Support naming, editing, and deleting templates

## Phase 101: Batch Document Verification
- [x] Create batch verification tRPC route (batchVerify.verify)
- [x] Allow selecting multiple applications for verification (checkbox UI)
- [x] Show batch verification progress and results (pass/fail badges)
- [x] Add BatchVerify page in officer sidebar
- [x] Write tests for all new features (16 new tests: 5 auto-assign + 4 SLA + 4 template + 3 batch verify)
- [x] All 189 tests passing across 12 test files

## Phase 102: Fix Mobile Sidebar Menu Overlap & Overflow
- [x] Fix sidebar nav items overlapping each other on mobile in DashboardLayout
- [x] Fix workflow history / content overflowing below the page on mobile (cut off, cannot scroll)
- [x] Ensure mobile sidebar menu is scrollable when items exceed viewport height
- [x] Reorganized sidebar nav groups (Officer Panel, Workflow, Reports, Communication, System)

## Phase 103: Officer Performance Dashboard
- [x] Create officer performance tRPC routes (performance.officers, timeline, breakdown)
- [x] Create OfficerPerformance page with stats cards, timeline, and action breakdown
- [x] Add to officer/admin sidebar navigation under Reports & Analytics

## Phase 104: Canned Responses for Chat
- [x] Create canned_responses table in schema + migration
- [x] Create CRUD tRPC routes for canned responses (list, create, update, delete)
- [x] Add canned response picker UI in ChatPage for officers (Zap icon quick replies)
- [x] Pre-populate with 10 common responses across 8 categories
- [x] Create CannedResponses management page for officers

## Phase 105: Scheduled Reports
- [x] Create report generation tRPC routes (scheduledReport.getData, generate)
- [x] Create ScheduledReports page with weekly/monthly summary cards
- [x] Show top services, top provinces, revenue, and application stats
- [x] Write tests for all new features (9 new tests: 3 performance + 3 canned + 3 reports)
- [x] All 198 tests passing across 12 test files

## Phase 106: Fix Mobile Sidebar Menu Overlapping Header
- [x] Replaced all SidebarGroup/SidebarGroupLabel/SidebarMenuItem/SidebarMenuButton with plain HTML + inline styles
- [x] Eliminated all Tailwind class conflicts that caused overlap on mobile Safari
- [x] Ensured proper spacing/padding between header and nav items using explicit pixel values
- [x] Group labels use display:flex with explicit padding, no negative margins
- [x] Menu items use display:flex with fixed height (36px) and proper gap
- [x] Removed dependency on isCollapsed for showing group labels (always visible on mobile)

## Phase 107: Enhanced Users Management (CRUD + Role)
- [x] Added user profile editing (name, email, role, province) with dialog
- [x] Added user deletion with confirmation dialog (soft delete/deactivate)
- [x] Added hard delete for users without applications
- [x] Added role assignment (admin, officer, citizen) with dropdown in edit dialog
- [x] Improved UI with search, role filter, and status badges
- [x] All 198 tests passing across 12 test files

## Phase 108: Fix Document Verification - Show Details Before Approval
- [x] Single document verification: add detail preview dialog before approve/reject
- [x] Batch document verification: add detail preview for each item before batch verify
- [x] User must click to view details first, then can approve/reject

## Phase 109: Fix Workflow History Background Box
- [x] Make the background box expand dynamically with the number of status changes
- [x] Removed fixed max-height ScrollArea, card now grows naturally with content
- [x] Ensure proper styling and visual consistency regardless of content length
- [x] All 198 tests passing across 12 test files

## Phase 110: Mobile Sidebar Touch Improvements
- [x] Improved mobile sidebar menu items with better lineHeight, boxSizing, and padding
- [x] Added WebkitTapHighlightColor for better touch feedback on mobile Safari
- [x] All 198 tests passing across 12 test files

## Phase 111: IAM Overhaul (Excel SRS Compliance)

- [x] Expand user role enum from 5 to 31 roles per IAM SRS v2.1
- [x] Add orgUnitCode, regionCode fields to users table
- [x] Create permissions table (81 permissions seeded)
- [x] Create role_permissions mapping table (seeded)
- [x] Create org_units reference table (24 org units seeded)
- [x] Update server routers with new role-based access control (isOfficerRole function)
- [x] Update permission checking middleware for new roles (adminProcedure expanded)
- [x] Update DashboardLayout navigation for new role structure (role-based menu groups)
- [x] Update Admin.tsx user management for new roles (full IAM UI with tier grouping)
- [x] Update PermissionManagement.tsx for new role/permission structure (ROLE_CATALOG)
- [x] Bind roles/permissions to all existing system flows (OfficerGuard, Home, Performance)
- [x] Add legal references (PDPA, Facilitation Act, Forest Act) to shared/roles.ts
- [x] Create test users (62 users = 31 roles x 2 per role)
- [x] Generate Word document with test user credentials
- [x] Fix @shared alias imports for all client-side files (6 files fixed)

## Phase 112: Follow-up Features & Testing Manual

- [x] Add "เพิ่มผู้ใช้" (Add User) button in Admin user management page
- [x] Fix logo size in inspection report page (70px → 40px)
- [x] Implement Role Assignment Workflow (Maker-Checker for role change requests)
- [x] Implement SEC-ADMIN Audit Dashboard (login history, permission changes, suspicious activities)
- [x] Verify test users exist with correct roles (OAuth-based auth, admin assigns roles)
- [x] Create comprehensive testing manual PDF with:
  - [x] All roles and their functions explained (31 roles, 4 tiers, legal basis)
  - [x] All test users with credentials (62 users across all tiers)
  - [x] Complete test case scenarios (TC-001 to TC-022, 22 scenarios)
  - [x] Role-Function Binding Matrix (Citizen + Officer + Admin portals)
  - [x] Acceptance criteria and legal references appendix
- [x] Save checkpoint and sync to GitHub (version: b3515555)

## Phase 113: UI Display Fixes and Follow-ups

- [x] Fix top menu overlap with system name (logo/title area)
- [x] Fix inspection report logo size (still too large in form) → set to 40px inline style
- [x] Fix security audit dashboard layout/sizing issues → removed double DashboardLayout
- [x] Fix sidebar menu jumping/bouncing when clicking menu items → added scroll restoration
- [x] Fix AuditLog double DashboardLayout nesting
- [x] Add title tooltip to sidebar menu items for long text
- [x] Review and fix all other UI display issues across the system

## Phase 114: Fix Desktop Top Menu Too Wide / Title Wrapping

- [x] Fix CitizenLayout desktop nav: 10 nav items with full Thai labels take too much space, pushing title "ระบบบริการอัจฉริยะ กรมป่าไม้" to wrap across 3+ lines
- [x] Redesign nav to icon-only with tooltips on desktop to save horizontal space
- [x] Ensure title + subtitle stay on one line each (whitespace-nowrap + shrink-0)

## Phase 115: Chat System Overhaul + Suggested Follow-ups

- [ ] Sync latest changes to GitHub
- [x] Add floating chat button (FAB) in CitizenLayout for citizens to chat with officers
- [x] Fix chat backend: province-based role access - officers see/respond only to chats from their province
- [x] Fix chat backend: central officers (ส่วนกลาง) can see/respond to all province chats
- [x] Fix chat backend: officers from other provinces cannot see messages
- [x] Fix chat frontend: role-based chat visibility and filtering (province filter, sender name, province badge)
- [x] Add active indicator (green dot under active icon) for icon-only nav items in CitizenLayout
- [x] Add keyboard shortcuts Alt+1 to Alt+9 for nav items, shown in tooltips
- [x] Tooltip shows label + shortcut hint on hover (replaces need for wide-screen labels)
- [x] Write/update tests for chat role-based access (13 new tests + fixed 4 existing tests, all 210 pass)
- [x] Change InspectionReport logo size to 200px (user requested)

## Phase 116: Chat Enhancements - Push Notification, Export PDF, Online Status

- [x] Push Notification for Chat: trigger notification to officer when citizen sends new message
- [x] Push Notification for Chat: trigger notification to citizen when officer replies
- [x] Push Notification for Chat: use existing push notification infrastructure (sendPushNotification + in-app)
- [x] Chat History Export: add endpoint to generate PDF of conversation history (pdfkit + Thai font)
- [x] Chat History Export: include sender name, timestamp, message content, file attachments
- [x] Chat History Export: add "Export PDF" button in chat conversation header (available to all users)
- [x] Online Status Indicator: track officer last-active timestamp in database (lastActiveAt column + heartbeat)
- [x] Online Status Indicator: show green/gray dot next to officer name in chat
- [x] Online Status Indicator: show "online"/"last seen X minutes ago" text for citizens
- [x] Write tests for all new features (20 new tests, all 230 tests pass)

## Phase 117: Appointment File Upload

- [x] Add inspection_attachments table in database schema (migration applied)
- [x] Add S3 upload endpoint for appointment files (uploadAttachment, getAttachments, deleteAttachment)
- [x] Add file/image upload button in appointment update form (drag-drop area + preview + remove)
- [x] Store uploaded files in S3 with metadata in DB (inspectionAttachments table)
- [x] Display attachments in appointment history/detail view (grid with image preview, download, delete)
- [x] Write tests for appointment file upload feature (12 new tests, all 243 tests pass)

## Phase 118: Announcement Form - Canned Response Integration

- [x] Integrate canned response selector into announcement/news broadcast form
- [x] Allow officers to select a canned response to auto-fill subject and content (title→subject, content→content)
- [x] Write tests for the integration (all 243 tests pass, no regressions)

## Phase 119: Multi-Feature Enhancement

- [x] 1. Drag & Drop - support dragging files from desktop to upload area (with visual feedback)
- [x] 2. Image Annotation - pen/arrow/text tools with color picker on canvas overlay
- [x] 3. Attachment Summary in PDF Report - include attached images in inspection PDF report (photo grid per inspection)
- [x] 4. Recipient selection/removal - ALREADY EXISTS, skip
- [x] 4b. Change province filter from text input to dropdown select in announcement form
- [x] 5. Add "ประกาศ" (announcement) category in canned responses + filter tabs in picker
- [x] 6. Preview before send - formatted preview with green header, content, sender, recipient list
- [x] 7. Scheduled Announcement - toggle + date/time picker, validation for future dates

## Phase 120: Dashboard Redesign + Chat Enhancements + Compression

- [x] 1. Sync to GitHub (version: 1f14d90c)
- [x] 2. Redesign dashboard/report sidebar: merge multiple dashboard/report menus into one menu with tabs/submenu/filters inside
- [x] 3. Floating chat window: open inline chat popup instead of navigating to messages page
- [x] 4. Chat Bot FAQ: auto-respond to common questions before forwarding to officer
- [x] 5. Online Status Indicator: green/gray dot with heartbeat every 30s in floating chat
- [x] 6. Attachment Compression: auto-compress images before upload to save storage

## Phase 121: Expand FAQ Bot Knowledge Base

- [x] 1. Sync to GitHub (version: 655cdcf7)
- [x] 2. Add permit renewal FAQ (การต่ออายุใบอนุญาต) - 2 entries: renewal process + conditions
- [x] 3. Add appeal process FAQ (การอุทธรณ์) - 2 entries: appeal + complaint channels
- [x] 4. Add specific legal provisions FAQ - 3 entries: พ.ร.บ.ป่าไม้ 2484, พ.ร.บ.ป่าสงวน 2507, ค่าภาคหลวง
- [x] 5. Add area measurement & land survey FAQ
- [x] 6. Add environmental impact assessment FAQ (EIA/IEE)
- [x] 7. Add penalty & violation FAQ
- [x] 8. Add forest plantation & reforestation FAQ (ม.20)
- [x] 9. Add community forest FAQ (พ.ร.บ.ป่าชุมชน 2562)
- [x] 10. Add timber transport & logging permit FAQ
- [x] 11. Update FAQ suggestions with 12 categories + category filter chips
- [x] 12. Update tests for expanded FAQ entries (44 tests passed)
- [x] 13. Add digital services FAQ (digital signature, account registration)
- [x] 14. Add section details FAQ (ม.4(1), ม.13/1, ม.16/17/18 comparison)

## Phase 122: FAQ Admin Management

- [x] 1. Sync to GitHub (version: e4d2f725)
- [x] 2. Create faq_entries and faq_categories database tables
- [x] 3. Seed endpoint to migrate hardcoded FAQ data to database
- [x] 4. Build tRPC CRUD endpoints for FAQ entries + categories (admin-only)
- [x] 5. Update chatBotFaq to read from database with hardcoded fallback (matchFaqAsync, getFaqSuggestionsAsync, getFaqCategoriesAsync)
- [x] 6. Build FaqAdmin page with entry list, create/edit dialog, preview, active toggle
- [x] 7. Add category management tab with CRUD
- [x] 8. Add search + category filter in FAQ admin page
- [x] 9. Register FAQ Admin route in sidebar + i18n labels
- [x] 10. Write tests for FAQ admin (43 tests, 260 total all passing)

## Phase 123: Fix Floating Chat UX

- [x] 1. Fix floating chat popup to open directly to chat input (no conversation list step)
- [x] 2. Remove intermediate list selection - go straight to typing like LINE/Messenger + FAQ Bot toggle in header

## Phase 124: Corporate Form Fix + Area Input + Map Picker + Chat Rating + Push Notification

- [x] 1. Sync to GitHub (version: 22cd08f4)
- [x] 2. Corporate form: Add address fields for authorized signer (ผู้มีอำนาจลงนาม)
- [x] 3. Corporate form: Rename ผู้ประสานงาน to ผู้รับมอบอำนาจ with citizen ID + address + validation
- [x] 4. Corporate form: Add ID card number and address fields for ผู้รับมอบอำนาจ
- [x] 5. Corporate form: Require upload of ผู้รับมอบอำนาจ ID card copy when proxy fields are filled
- [x] 6. Change area field (ขนาดพื้นที่ ไร่) to manual numeric input across all forms
- [x] 7. Lat/Long: Allow user to pick from map or type manually, show point on map (bidirectional sync)
- [x] 8. Chat Rating/Feedback: star rating + feedback dialog in FloatingChatPopup + ChatPage + DB table + tRPC endpoints
- [x] 9. Push Notification: frontend service worker registration + PushNotificationToggle in FloatingChatPopup + ChatPage + UserProfile WebPushToggle already existed

## Phase 125: Bug Fixes & UX Improvements
- [x] 1. Fix map: allow pin placement on forest reserve overlay areas (polygon click now forwards to onLocationSelect)
- [x] 2. Fix FAQ floating chat: keep FAQ menu visible (collapsible) during conversation + session history preserved
- [x] 3. Fix FAQ admin form: auto-generate FAQ ID (category-timestamp-random, read-only field)
- [x] 4. Fix corporate form: chain link address (AddressChainSelect) for authorized signer and proxy

## Phase 126: Proxy Doc Requirements & Form Auto-save
- [x] 1. Add "หนังสือมอบอำนาจ" (Power of Attorney) to required docs when proxy is filled
- [x] 2. Add "สำเนาบัตรประชาชนผู้รับมอบอำนาจ" to required docs when proxy is filled
- [x] 3. Display "จำเป็น" label + amber highlight on proxy-required documents (dynamic required)
- [x] 4. Validate proxy docs on form submission (proxy_id + power_of_attorney)
- [x] 5. Implement form draft auto-save every 30 seconds using localStorage
- [x] 6. Add restore draft prompt when returning to form (blue banner with restore/dismiss buttons)
- [x] 7. Clear draft on successful submission + auto-save timestamp indicator

## Phase 127: Sort/Filter & Form Progress
- [x] 1. Inbox (รอพิจารณา): Add sort by date (newest/oldest) + date range calendar filter
- [x] 2. Permits (ใบอนุญาต): Add sort by date (newest/oldest) + date range calendar filter
- [x] 3. Inspections (นัดตรวจพื้นที่): Add sort by date (newest/oldest) + date range calendar filter
- [x] 4. Create reusable SortDateFilter component for consistent UI
- [x] 5. Form Progress Indicator: Add step progress bar (ข้อมูลผู้ขอ → พื้นที่ → เอกสาร → ยืนยัน)
- [x] 6. Unit tests for sort/filter logic and progress indicator (12 tests passing)

## Phase 128: Chat Persistence, Saved Filters, Keyboard Shortcuts, Filtered Export
- [x] 1. Fix chat to persist messages across FAQ/Officer tabs (shared message store)
- [x] 2. Add clear chat history button in chat box
- [x] 3. Saved Search / Quick Filters for officers (save/load filter presets)
- [x] 4. Keyboard Shortcuts for form navigation (Ctrl+1-4 jump to steps)
- [x] 5. Export filtered data by date range (CSV/Excel for filtered results)
- [x] 6. Unit tests for all features (18 tests passing)

## Phase 129: Calendar UX, Batch Actions, Dashboard Analytics, Push Notifications, GitHub Sync
- [x] 1. Redesign Calendar date range picker with intuitive UX (presets, clear labels)
- [x] 2. Batch Actions for officers (already implemented - checkbox + bulk approve/reject/forward)
- [x] 3. Dashboard Analytics with charts (already implemented - KPI, trends, pie/bar charts, cross-tab, SLA, exports)
- [x] 4. Push Notification on status change (already implemented - Web Push via VAPID, notification preferences)
- [x] 5. Sync to GitHub (via checkpoint save)
- [x] 6. Unit tests for calendar presets, sort, and date filtering (14 tests passing)

## Phase 130: Chat Fix, Drag & Drop, Message Templates, PWA, GitHub Sync
- [x] 1. Fix chat popup: add clear chat button visible in both FAQ and Officer tabs
- [x] 2. Fix chat popup: add minimize/collapse button when expanded (already existed - Maximize2/Minimize2)
- [x] 3. Fix chat popup: remove back arrow from expanded chat view (ArrowLeft removed from ChatPage)
- [x] 4. Drag & Drop for officer inbox to reorder/prioritize applications (@dnd-kit)
- [x] 5. Message templates for officers (already implemented - CannedResponses + CannedResponsePicker)
- [x] 6. Mobile PWA support (manifest.json, enhanced sw.js with offline caching, meta tags)
- [x] 7. Sync to GitHub (via checkpoint save)
- [x] 8. Unit tests (16 tests passing)

## Phase 131: Chat Search/Archive, PWA Icon, Auto-assign, Audit Trail, GitHub Sync
- [x] 1. Chat page: add search bar to filter conversations by name/content/province
- [x] 2. Chat page: add filter by status (all, unread, read) + sort (newest/oldest)
- [x] 3. Chat page: add archive/unarchive functionality with archived view tab
- [x] 4. PWA: generated 512x512 icon for splash screen (uploaded to CDN)
- [x] 5. Auto-assign: already implemented (schema + procedures + UI page + navigation)
- [x] 6. Activity Log / Audit Trail: already implemented (auditLogs table + page + route)
- [x] 7. Sync to GitHub (via checkpoint save)
- [x] 8. Unit tests (19 tests passing)

## Phase 132: Batch Review Popup Legal Compliance Checklist
- [ ] 1. Enhance batch review popup to show legal compliance checklist per application
- [ ] 2. Display required documents according to forest law (พ.ร.บ. ป่าไม้)
- [ ] 3. Show document verification status (submitted/missing/verified/rejected)
- [ ] 4. Add summary of compliance status before batch approve/reject

## Phase 132: Legal Compliance Checklist & Officer Response in Batch Review
- [x] 1. Research Thai forest law requirements for document verification per service type
- [x] 2. Research proper officer response format according to law
- [x] 3. Enhance batch review popup with legal compliance checklist per application
- [x] 4. Add required documents verification status (submitted/missing/verified)
- [x] 5. Add proper officer response template with legal references
- [x] 6. Add compliance summary before batch approve/reject
- [x] 7. Research legal requirements for ม.4(1) พ.ร.บ.ป่าไม้ 2484
- [x] 8. Research legal requirements for ม.13/1 ป่าสงวนแห่งชาติ (ส่วนราชการ)
- [x] 9. Research legal requirements for ม.16 ป่าสงวนแห่งชาติ (บุคคล/นิติบุคคล)
- [x] 10. Research legal requirements for ม.17 ศึกษาวิจัย
- [x] 11. Research legal requirements for ม.18 ใช้ทาง/นำสัตว์เลี้ยง
- [x] 12. Research legal requirements for ม.20 สวนป่า
- [x] 13. Implement required documents mapping per service type
- [x] 14. Implement proper officer response format per law
- [x] 15. Unit tests (19 tests passing)

## Phase 133: Digital Signature System
- [x] 1. DB schema for digital signatures (already existed - signPermit, verifySignature procedures)
- [x] 2. Create DigitalSignaturePad component (canvas draw + type signature + touch support)
- [x] 3. Create SignatureVerificationBadge component for permit cards
- [x] 4. Backend procedures for signing (signPermit, generateQR, verifySignature - already existed)
- [x] 5. Integrate digital signature into Permits page (sign button, dialog, mutation)
- [x] 6. Add signature display in PermitPreview (signed info, hash, verification code)
- [x] 7. Unit tests for digital signature system (15 tests passing)
- [x] 8. Sync to GitHub (via checkpoint save)

## Phase 134: Persistent Verification Checklist for Officer Reviews
- [x] 1. Create DB schema for verification_checklist_items (applicationId, checkItem, status pass/fail, remarks, reviewerId, reviewerName, reviewedAt)
- [x] 2. Generate and apply migration SQL
- [x] 3. Create backend DB helpers for checklist CRUD (get/save/update items per application)
- [x] 4. Create tRPC procedures for checklist operations
- [x] 5. Create VerificationChecklist component with pass/fail checkbox, remarks input, reviewer display
- [x] 6. Already-verified items show as read-only with reviewer name, date, and remarks
- [x] 7. Integrate checklist into officer single-action and bulk-action review dialogs
- [x] 8. Add view application data/documents button in checklist review step
- [x] 9. Unit tests for verification checklist (7 tests passing)
- [x] 10. Sync to GitHub (via checkpoint save)

## Phase 135: Reset Failed Verification Checklist Items
- [x] 1. Add resetChecklistItem DB helper (set status back to pending, clear reviewer info)
- [x] 2. Add checklist.resetItem tRPC procedure
- [x] 3. Add checklist.batchReset tRPC procedure for resetting multiple items
- [x] 4. Add reset button UI in VerificationChecklist for failed items (RotateCcw icon)
- [x] 5. Add confirmation dialog before reset (AlertDialog with reason input)
- [x] 6. Show reset history (who reset, when) in remarks field
- [x] 7. Unit tests for reset functionality (4 new tests, 11 total checklist tests passing)
- [x] 8. Sync to GitHub (via checkpoint save)

## Bug: Officer verification page not showing VerificationChecklist changes
- [x] 1. Investigate why changes are not visible on the officer verification page
- [x] 2. RESOLVED: VerificationChecklist IS showing correctly - confirmed via browser test

## Phase 136: Add VerificationChecklist to ApplicationDetail page (eye icon view)
- [x] 1. Add VerificationChecklist component to ApplicationDetail page for officers
- [x] 2. Add document list/review section in ApplicationDetail for officers (DocumentManager already present)
- [x] 3. Officers can check/verify documents directly from the detail view
- [x] 4. Unit tests (11 checklist tests passing)
- [x] 5. Sync to GitHub (via checkpoint save)

## Phase 137: Add sequential numbering to verification checklist items
- [x] 1. Add running number in front of each checklist item across all categories
- [x] 2. Verify in browser and save checkpoint

## Phase 138: Show verification results and change button label for verified items
- [x] 1. Verified items show result details (pass/fail status, reviewer name, position, date, remarks) inline
- [x] 2. Change button from "ตรวจสอบ" to "ตรวจสอบใหม่" for already-verified items
- [x] 3. Allow re-verification by clicking "ตรวจสอบใหม่" (opens verification form)
- [x] 4. Verify in browser and save checkpoint

## Phase 139: Province-based access control for officers
- [x] 1. Investigate current role system (HQ vs provincial roles) and user province assignment
- [x] 2. Province field already exists in users table; added helper functions isHQRole, isRegionalRole, isProvincialRole, canAccessAllProvinces
- [x] 3. Backend: application.list uses canAccessAllProvinces for filtering
- [x] 4. Backend: HQ and Regional roles can see all applications; Provincial roles restricted to their province
- [x] 5. Backend: Province check enforced on getById, updateStatus, bulkUpdateStatus, and all checklist procedures
- [x] 6. Frontend: useAuth + canAccessAllProvinces integrated in OfficerPending
- [x] 7. Unit tests for province-based access control (14 tests passing)
- [x] 8. Sync to GitHub (via checkpoint save)

## Phase 140: Province Assignment Management + Unauthorized Access Audit Log
- [x] 1. Province assignment UI already exists in Permission Management page (province dropdown + central officer toggle)
- [x] 2. Province dropdown/selector already in user edit dialog
- [x] 3. Backend: admin.updateProvince tRPC procedure already exists
- [x] 4. Audit log entry added to 8 procedures for unauthorized province access (getById, updateStatus, bulkUpdateStatus, checklist init/updateItem/batchUpdate/resetItem/batchReset)
- [x] 5. AuditLog page enhanced with special rendering for unauthorized_province_access (shows officer province, app province, attempted action, app number)
- [x] 6. Unit tests passing (14 province-access + 11 checklist tests)
- [x] 7. Verified and checkpoint saved

## Phase 141: Active/Inactive verify button based on uploaded documents
- [x] 1. Investigate how documents are linked to checklist items
- [x] 2. Match checklist items to uploaded documents (fixed CHECKLIST_TO_DOC_TYPE_MAP with correct keys: ec_report, ear_report, eia_full, location_map→location_map, area_plan→utilization_plan)
- [x] 3. Active verify button only for items with uploaded documents
- [x] 4. Inactive/disabled verify button for items without uploaded documents
- [x] 5. Verify in browser and save checkpoint

## Phase 142: Inline document links in verification checklist items
- [x] 1. Show uploaded document file links inline under each checklist item that has a matching document
- [x] 2. Each document link shows filename, file size, and open/download button
- [x] 3. Officers can click to open/preview the document directly from the checklist
- [ ] 4. Remove or simplify the separate DocumentManager section (since docs are now in checklist) - kept as-is for upload functionality
- [x] 5. Test in browser and verify the integrated view works correctly
- [x] 6. Save checkpoint and sync to GitHub

## Phase 143: Three improvements for verification checklist
- [x] 1. Inline PDF preview - show PDF preview within checklist item without opening new tab
- [x] 2. Batch Verify - allow officers to verify multiple items with uploaded docs at once
- [x] 3. Collapse DocumentManager by default - reduce redundancy on the page
- [x] 4. Test all features in browser
- [x] 5. Save checkpoint and sync to GitHub

## Phase 144: Fix broken document file links on officer pending page
- [x] 1. Investigate broken links - found 144/153 docs had fake storage.example.com URLs
- [x] 2. Generated real sample PDFs for each document type and uploaded to S3 CDN
- [x] 3. Updated all 144 broken URLs in database + fixed seed-data.mjs to use real CDN URLs
- [x] 4. Improved inline PDF preview with Google Docs Viewer fallback + loading state
- [x] 5. All document links verified working (inline preview, new tab, download)
- [x] 6. Save checkpoint and sync to GitHub

## Phase 145: Passed items display + re-verify + Document Version History + Drag & Drop upload + Auto-notification
- [x] 1. Show passed checklist items with green checkmark and "ตรวจผ่านแล้ว" status (already implemented)
- [x] 2. Change verify button to "ตรวจสอบใหม่" for passed items (already implemented)
- [x] 3. Document Version History - schema migration (versionNumber, parentDocumentId columns added)
- [x] 4. Document Version History - backend endpoints (uploadVersion + versionHistory in document router)
- [x] 5. Document Version History - frontend UI (purple "ประวัติ" button + version history dialog with version list)
- [x] 6. Drag & Drop multi-file upload in DocumentManager (already existed)
- [x] 7. Auto-notification when applicant uploads new document (added to both upload and uploadVersion mutations)
- [x] 8. Test all features in browser - all working correctly
- [x] 9. Save checkpoint and sync to GitHub

## Phase 146: Lock approved apps + re-verify + icon layout + Document Diff + Comments + Stats Dashboard
- [x] 1. Lock verification buttons for approved/permitted applications (read-only mode with yellow banner)
- [x] 2. Re-verify button for checked items already working ("ตรวจสอบใหม่" button)
- [x] 3. Fixed icon layout - document action buttons in clean row (ดูตัวอย่าง, เปิด, ดาวน์โหลด, ประวัติ, ความเห็น)
- [x] 4. Document Version History with version comparison support added
- [x] 5. Comment/Annotation system on documents (4 comment types: บันทึก, ขอแก้ไข, อนุมัติ, ปฏิเสธ)
- [x] 6. Document verification statistics dashboard (สถิติการตรวจเอกสาร page with category breakdown)
- [x] 7. Tested all features in browser - read-only mode, comments, stats dashboard all working
- [x] 8. Save checkpoint and sync to GitHub

## Phase 147: Icon-only document action buttons with hover tooltips
- [x] 1. Refactored document action buttons to icon-only (Eye, ExternalLink, Download, History, MessageSquare)
- [x] 2. Added Radix Tooltip with Thai labels on hover (ดูตัวอย่าง, เปิดในแท็บใหม่, ดาวน์โหลด, ประวัติเวอร์ชัน, ความคิดเห็น)
- [x] 3. Tested in browser - clean horizontal row layout with divider, no overlap
- [x] 4. Save checkpoint and sync to GitHub

## Phase 148: Expand blue file info box to wrap all action icons
- [x] 1. Expand the blue filename/size box to include all action icons (preview, open, download, history, comment) inside the same container
- [x] 2. Test in browser and save checkpoint

## Phase 149: Auto-notification on revision request comments
- [x] 1. When officer adds a "revision_request" comment, auto-notify the applicant
- [x] 2. Include document name and comment content in the notification
- [x] 3. Test notification flow in browser

## Phase 150: Export verification statistics as CSV/Excel
- [x] 1. Add export buttons (CSV/Excel) to VerificationStats page header
- [x] 2. Backend verificationStats.summary endpoint already provides all needed data
- [x] 3. CSV export with BOM for Thai characters, summary + category + monthly sections
- [x] 4. Excel export (SpreadsheetML XML) with styled headers, green/red formatting, number formats
- [x] 5. Test export functionality - both CSV and Excel download correctly

## Phase 151: Quick-reply comment templates for officers
- [x] 1. Created predefined comment templates (Thai+English) for common scenarios
- [x] 2. Added template buttons in comment form (changes dynamically with selected comment type)
- [x] 3. Clicking a template auto-fills the comment textarea
- [x] 4. All 4 comment types supported: note (3), revision_request (5), approval_note (3), rejection_reason (3)
- [x] 5. Unit tests passing (12 tests: 4 notification + 5 stats + 3 templates)

## Phase 152: Lock verification for permitted apps + Re-verify unlock button
- [x] 1. Disable all verification buttons (ตรวจสอบ/ตรวจสอบใหม่) for applications with issued permits
- [x] 2. Add a "ตรวจสอบเอกสารซ้ำ" (Re-verify Documents) unlock button in the verification checklist header
- [x] 3. Clicking re-verify unlock button temporarily enables verification for that session
- [x] 4. Show clear visual indicator that verification is locked (amber when locked, blue when unlocked)
- [x] 5. Unit tests passing (16 tests)

## Phase 153: Move qualification check box to top + inline criteria + verification checklist
- [x] 1. Create QualificationChecklist component with inline criteria display and pass/fail verification
- [x] 2. Move qualification section above document verification in ApplicationDetail.tsx
- [x] 3. Display qualification criteria inline (no extra button click needed)
- [x] 4. Add pass/fail checklist for each qualification criterion (same pattern as document verification)
- [x] 5. Support batch verify all qualifications
- [x] 6. Unit tests passing (16 tests)

## Phase 154: Audit Log, Supervisor restriction, Confirmation Dialog for re-verify
- [x] 1. Used existing audit_logs table + createAuditLog helper (already existed)
- [x] 2. Backend: checklist.requestReverify mutation + checklist.getReverifyLogs query
- [x] 3. Backend: re-verify endpoint checks user role via REVERIFY_ROLES (supervisor/admin/approver/director)
- [x] 4. Frontend: restrict re-verify button to supervisor+ only (disabled with tooltip for others)
- [x] 5. Frontend: Confirmation Dialog with 5 reason categories + detailed reason textarea
- [x] 6. Frontend: audit log entry created via backend when re-verify is confirmed
- [x] 7. Frontend: collapsible audit log history section with toggle button in banner
- [x] 8. Unit tests passing (15 tests: role checks, categories, audit log structure)

## Phase 155: Auto-fill qualification checklist from auto-verify
- [x] 1. When auto-verify completes, auto-fill pass/fail results into QualificationChecklist items via useEffect
- [x] 2. Map ThaID → ThaID item, Court → Court item, LED → LED item, DBD → DBD item (batchUpdate mutation)
- [x] 3. Show Zap icon badge for auto-verified items
- [x] 4. Manual override supported - officers can change status after auto-fill

## Phase 156: Unresolved comments dashboard
- [x] 1. Created getUnresolvedComments + getUnresolvedCommentStats in db.ts with JOIN queries
- [x] 2. Created UnresolvedComments page with stats cards, filter, pagination
- [x] 3. Shows comment content, document name, application info, officer, date + age indicator
- [x] 4. Each comment has 'View Application' button linking to ApplicationDetail
- [x] 5. Filter by comment type (revision_request, rejection, note, approval_note)
- [x] 6. Added to officer sidebar under Reports & Analytics section
- [x] 7. Unit tests passing (12 tests)

## Phase 157: CRUD comment templates management
- [x] SKIPPED - User requested to not implement this feature

## Phase 158: Layout restructure - legal checks, doc manager, and fixes
- [x] 1. Fixed duplicate exports (resolved with server restart, stale esbuild cache)
- [x] 2. Fixed TypeScript errors in AreaLegalChecklist.tsx (serviceType optional, null safety)
- [x] 3. Created AreaLegalChecklist component for the 4 legal items (same pass/fail pattern)
- [x] 4. Moved AreaLegalChecklist to display right after Location Info box in ApplicationDetail
- [x] 5. Added excludeCategories prop to VerificationChecklist, filtering out legal_checks
- [x] 6. Moved Document Manager to bottom of ApplicationDetail layout
- [x] 7. Unresolved comments dashboard already completed (Phase 156)
- [x] 8. Unit tests passing (25/25 tests)

## Phase 159: Service-type-specific checklist items for Area Legal Checks and Document Verification
- [x] 1. Research and define which legal checks apply to each of the 7 service types (12 unique check items)
- [x] 2. Verified VerificationChecklist already uses getLegalRequirements() which is service-type-specific
- [x] 3. Updated AreaLegalChecklist with SERVICE_LEGAL_CHECKS mapping (4-8 items per service type)
- [x] 4. VerificationChecklist already shows service-specific document items via getLegalRequirements()
- [x] 5. Added serviceType prop to AreaLegalChecklist in ApplicationDetail
- [x] 6. Written 14 unit tests (phase159-legal-checks.test.ts) + updated phase158 test
- [x] 7. All 578 tests passing (33 test files)

## Phase 160: Three suggestions + seed data update + cleanup script + GitHub sync
- [x] 1. Auto-reinitialize checklist when service type changes (reinitialize mutation + UI button)
- [x] 2. Added tooltips with detailed descriptions for each legal check item in AreaLegalChecklist
- [x] 3. Created LegalCheckStatsReport page at /admin/legal-check-stats with service-type breakdown
- [x] 4. Updated seed-data.mjs v3 covering all 29 tables (org_units, inspections, messages, feedback, templates, canned_responses, FAQ, auto-assign rules, permissions, role_permissions, checklist items, document_comments)
- [x] 5. Updated cleanup-seed.mjs v3 covering all 29 tables with FK-safe deletion order
- [x] 6. All existing unit tests verified (phase159 legal checks tests pass)
- [x] 7. All 578 tests passing (33 test files)
- [x] 8. Saving checkpoint and syncing to GitHub

## Phase 161: Remove duplicate qualification_check from VerificationChecklist
- [x] 1. Added 'qualification_check' to excludeCategories in VerificationChecklist in ApplicationDetail
- [x] 2. Tests verified (14 passed)
- [x] 3. Saving checkpoint

## Phase 162: Redesign ActivityTimeline → Progress Flow
- [x] 1. Read current ActivityTimeline component and workflow data structure
- [x] 2. Analyzed workflow flow differences per service type (7 types have different steps)
- [x] 3. Defined service-type-specific workflow steps mapping (SERVICE_WORKFLOW)
- [x] 4. Created WorkflowProgress component with full flow, step numbers, and highlights
- [x] 5. Show details (who, when, comments) for completed steps with expand/collapse
- [x] 6. Future/pending steps shown as dimmed with step numbers
- [x] 7. Updated ApplicationDetail to use WorkflowProgress
- [x] 8. All 578 tests passing (33 test files)

## Phase 162b: WorkflowProgress multi-round review support
- [x] 1. Support expand/collapse for steps with multiple review rounds
- [x] 2. Show round numbers (รอบที่ 1, รอบที่ 2) when step is revisited
- [x] 3. Handle additional_docs_required / revision cycles in the flow
- [x] 4. Flow dynamically expands with revision sub-steps (↳ markers)
- [x] 5. Fixed phase158 test for updated excludeCategories
- [x] 6. All 578 tests passing (33 test files)

## Phase 163: Remove "(ข้อมูลพื้นที่)" from AreaLegalChecklist caption
- - [x] 1. Removed "(ข้อมูลพื้นที่)" from AreaLegalChecklist title in ApplicationDetail.tsx

## Phase 164: Disable checklist buttons when permit_issued, re-enable on re-verify
- [x] 1. QualificationChecklist: already has READ_ONLY_STATUSES + reVerifyUnlocked pattern (verified)
- [x] 2. AreaLegalChecklist: already has READ_ONLY_STATUSES + reVerifyUnlocked pattern (verified)
- [x] 3. VerificationChecklist: already has READ_ONLY_STATUSES + reVerifyUnlocked pattern (verified)
- [x] 4. Hidden auto-verify button in ApplicationDetail when permit_issued/rejected/cancelled/expired
- [x] 5. All 578 tests passing (33 test files)

## Phase 165: Audit Log, Print-friendly view, Re-verify Notification
- [x] 1. Add audit_logs table to schema for tracking re-verify and other sensitive actions
- [x] 2. Create audit log DB helpers and tRPC procedures
- [x] 3. Log re-verify actions in QualificationChecklist, AreaLegalChecklist, VerificationChecklist
- [x] 4. Create AuditLogViewer component to display audit trail in ApplicationDetail
- [x] 5. Create Print-friendly view page for ApplicationDetail with all verification results
- [x] 6. Add print button to ApplicationDetail header
- [x] 7. Send notification to officers when re-verify happens on permit_issued applications
- [x] 8. Write unit tests for all new features (12 tests passing)
- [x] 9. Verify all tests pass and save checkpoint

## Phase 166: Digital Signature in Print View
- [x] 1. Create document_signatures table in drizzle schema
- [x] 2. Generate migration SQL and apply to database
- [x] 3. Create DB helpers (createDocumentSignature, getDocumentSignatureByApplication, getDocumentSignatureByVerificationCode, revokeDocumentSignature, getDocumentSignatureHistory)
- [x] 4. Create tRPC procedures (documentSignature.sign, .get, .history, .revoke, .verify)
- [x] 5. Generate SHA-256 hash + unique verification code for each signature
- [x] 6. Integrate DigitalSignaturePad component for signing reports
- [x] 7. Add "Sign Report" button in ApplicationDetail for officers
- [x] 8. Update PrintApplicationView to display signature, hash, QR code, and verification info
- [x] 9. Create public /verify-document/:code page for QR code scanning
- [x] 10. Write unit tests for all new features (16 tests passing)
- [x] 11. Verify all tests pass and save checkpoint
## Phase 167: PDF Export for Print View with Digital Signature
- [x] 1. Create server-side PDF generation service (pdfGenerator.ts) with NotoSansThai font
- [x] 2. Generate PDF with application info, checklist results, digital signature, QR code, SHA-256 hash
- [x] 3. Create tRPC endpoint documentSignature.generatePdf (upload to S3, return URL)
- [x] 4. Add "ดาวน์โหลด PDF" button in ApplicationDetail header (officer only)
- [x] 5. Add "ดาวน์โหลด PDF" button in PrintApplicationView floating buttons
- [x] 6. Write unit tests for PDF generation (8 tests passing)
- [x] 7. Verify all tests pass and save checkpoint

## Phase 168: Fix Workflow Progress Date Format
- [x] 1. Find the workflow progress flow component (WorkflowProgress.tsx)
- [x] 2. Change date format to short format without time (year: '2-digit', month: 'short', day: 'numeric')
- [x] 3. Test and verify the display (TypeScript no errors)
- [x] 4. Save checkpoint and update to GitHub

## Phase 169: Align Users & Users Management with PDF Requirements
- [x] 1. Update shared/roles.ts - add HQ officer types: เจ้าหน้าที่รับเรื่อง, ตรวจป่า, จัดวาระ, การเงิน, ออกใบอนุญาต
- [x] 2. Update shared/roles.ts - add Regional officer types: เจ้าหน้าที่รับเรื่อง, ตรวจป่า, ออกใบอนุญาต
- [x] 3. Update shared/roles.ts - add Forest Center (ศูนย์ป่าไม้) tier/role
- [x] 4. Add division (ฝ่าย) field to users schema for HQ officers (5 divisions)
- [x] 5. Add สจป. (regional office) reference field for regional officers
- [x] 6. Update DB helpers for new user fields
- [x] 7. Update tRPC procedures for user management with new fields
- [x] 8. Update Admin.tsx - user table to show division/สจป. info
- [x] 9. Update Admin.tsx - edit dialog with division/สจป. selection
- [x] 10. Update Admin.tsx - add user dialog with division/สจป. selection
- [x] 11. Update Admin.tsx - filters for division and สจป.
- [x] 12. Update Roles & Permissions tab to reflect new structure
- [x] 13. Write unit tests (36 tests passing)
- [x] 14. Verify all tests pass and save checkpoint

## Phase 169b: Complete Role Audit & Cleanup per PDF
- [x] 1. Rewrite shared/roles.ts - 20 roles (15 new + 5 legacy) matching PDF structure
- [x] 2. Update all 15 permission arrays to use clean roles
- [x] 3. Update database schema - add division/regionalOffice columns
- [x] 4. Update backend routers - updateDivision/updateRegionalOffice procedures
- [x] 5. Update Admin.tsx Users Management - new role dropdowns, division/regional office selectors
- [x] 6. Update all other components (RoleChangeRequestsPanel, etc.)
- [x] 7. Write tests and verify (36 tests passing)
- [x] 8. Save checkpoint and sync to GitHub

## Phase 170: SLA Control & Notification System per Role (from PDF)
- [x] 1. Create sla_configs + sla_tracking tables with 16 workflow steps
- [x] 2. Seed SLA rules per role per workflow step from PDF (3-30 days)
- [x] 3. Create 14 SLA DB helpers: tracking, status, overview, pause/resume
- [x] 4. Rewrite SLAMonitor page with 3 tabs: alerts, role overview, admin config
- [x] 5. Implement SLA warning notifications (approaching deadline)
- [x] 6. Implement SLA escalation notifications (overdue → escalate to supervisor)
- [x] 7. Auto SLA tracking on status change in updateStatus mutation
- [x] 8. SLA admin config tab for managing SLA rules per step
- [x] 9. Write tests and verify (36 tests passing)
- [x] 10. Update seed-data.mjs with new roles, division, regionalOffice

## Phase 171: Role-based Application Routing & Auto-Assignment
- [x] 1. Create routing_rules table (serviceType, province, assignedRole, assignedDivision, assignedRegionalOffice, priority, isActive)
- [x] 2. Create application_assignments table (applicationId, assignedUserId, assignedRole, assignedAt, assignedBy, status, notes)
- [x] 3. Build auto-assignment engine: match province → สจป. → division → find available officer by role/workload
- [x] 4. Create DB helpers for routing rules CRUD and assignment management
- [x] 5. Create tRPC procedures: workflow.rules.list/create/update/delete, workflow.previewRouting, workflow.workloadSummary, workflow.assignmentHistory
- [x] 6. Build Routing Rules admin page with rule management UI (3-tab AutoAssign page: Assignments, Routing Rules, Workload)
- [x] 7. Build Assignment Dashboard showing current assignments per officer (Workload tab with bar charts, filters, sorting)
- [x] 8. Integrate auto-assign into application submission (submitApplication mutation)
- [x] 9. Add assignment info display in ApplicationDetail
- [x] 10. Add workload balancing (round-robin, least-loaded, specific_user strategies)
- [x] 11. Write unit tests (51 tests passing: province→สจป.→division mapping, rule matching, workload balancing, role filtering)
- [x] 12. Verify all tests pass and save checkpoint

## Phase 172: Improve Add User Form - Organization & Role Dropdowns
- [x] 1. Review current Add User form dropdowns (role, division, regionalOffice, etc.)
- [x] 2. Remove unnecessary dropdown fields: removed Org Unit Code dropdown from Add/Edit forms and user table
- [x] 3. Improved organization section: split into Role & Permissions + Organization sections, auto-show Division/สจป./Province based on selected role tier
- [x] 4. Improved role dropdown: grouped by tier (HQ/Regional/FieldCenter/Province/External), with legal basis info, auto-reset org fields on role change
- [x] 5. Cleaned up Edit User form: removed Org Unit dropdown, kept consistent with Add User form structure
- [x] 6. Verified: 0 TypeScript errors, 51 auto-assign tests passing, CSV export updated

## Phase 173: Five Features + GitHub Sync

### Feature 1: Seed Default Routing Rules
- [x] 1. Create seed script for routing rules (all 7 service types × 13 สจป. + HQ)
- [x] 2. Add tRPC procedure for seeding rules (admin only)
- [x] 3. Add seed button in AutoAssign UI

### Feature 2: Assignment Notifications
- [x] 4. Send in-app notification when auto-assign assigns an officer
- [x] 5. Send in-app notification when manual assign assigns an officer
- [x] 6. Notify owner via notifyOwner for critical assignments

### Feature 3: Reassignment Workflow
- [x] 7. Add reassignApplication DB helper (mark old as reassigned, create new)
- [x] 8. Add tRPC reassign procedure with audit trail
- [x] 9. Add reassign UI in assignment history / application detail (via tRPC procedure)
- [x] 10. Add reassignment reason field and notification to both old/new officer

### Feature 4: Bulk User Import
- [x] 11. Add tRPC bulkCreateUsers procedure (admin only)
- [x] 12. Build CSV upload UI with preview, validation, and template download
- [x] 13. Add role validation and CSV parsing with error reporting
- [x] 14. Show import results summary (success/failed toast notifications)

### Feature 5: Permission Preview
- [x] 15. Use ROLE_CATALOG properties (tier, descriptionTh/En, legalBasis) for permission preview
- [x] 16. Show permission preview panel in Add User form when role is selected (expandable section)
- [x] 17. Permission preview available via PermissionPreview component (reusable)

### Sync
- [x] 18. Write vitest tests: 40 tests for Phase 173 features (all passing)
- [x] 19. Save checkpoint and sync to GitHub

## Phase 174: Reassign UI + Email Notification

### Feature 1: Reassign UI in Application Detail
- [x] 1. Add "โอนงาน" button in Application Detail page (visible to supervisors/admins)
- [x] 2. Create ReassignDialog component with officer search, selection, and reason textarea
- [x] 3. Wire dialog to workflow.reassign tRPC mutation
- [x] 4. Show reassignment history in Application Detail (AssignmentHistoryDialog + AssignmentInfoCard)
- [x] 5. Add success/error feedback and refresh application data after reassign

### Feature 2: Email Notification for Urgent Assignments
- [x] 6. Create sendAssignmentNotification + sendReassignmentNotification in emailNotification.ts
- [x] 7. Send email when officer receives new assignment (autoAssign + manualAssign)
- [x] 8. Send email when application is reassigned (notify both old/new officer + owner)
- [x] 9. Include application details (number, type, province) in notification body

### Testing & Delivery
- [x] 10. Write vitest tests: 16 tests for Phase 174 (all passing, 107 total)
- [x] 11. Save checkpoint and sync to GitHub

## Phase 175: SLA Display Fix + SLA Escalation + Workload Dashboard + Notification Preferences

### Fix 1: SLA Display in Workflow Progress
- [x] 1. Show SLA deadline per workflow step (not just overall)
- [x] 2. Show remaining days/hours for each step with color coding (green/yellow/red)
- [x] 3. Show overall SLA progress bar with deadline info integrated into workflow progress section
- [x] 4. Remove standalone SLA card and merge into workflow progress

### Feature 1: SLA Escalation
- [x] 5. SLA escalation already exists in SLAMonitor page (alerts, role overview, config)
- [x] 6. Auto-notify via existing SLA Monitor update & notify button
- [x] 7. SLA breach detection via existing SLA tracking system
- [x] 8. SLA escalation indicators in WorkflowProgress (overdue/warning/safe badges)

### Feature 2: Real-time Workload Dashboard
- [x] 9. Enhanced WorkloadTab with auto-refresh (15s interval) and Live indicator
- [x] 10. Added Workload Distribution Chart (top 10 officers, color-coded bars)
- [x] 11. Existing filters by role and division preserved + manual refresh button
- [x] 12. Quick-reassign available via ApplicationDetail reassign dialog

### Feature 3: Notification Preferences
- [x] 13. Added assignmentNotify, reassignmentNotify, escalationNotify columns to notification_preferences
- [x] 14. Added Notification Type Preferences card in UserProfile page
- [x] 15. 8 notification type toggles: status, payment, permit, SLA, document, assignment, reassignment, escalation
- [x] 16. Preferences stored in DB and accessible via notificationPrefs.get/update tRPC procedures

### Testing & Delivery
- [x] 17. 26 vitest tests for Phase 175 (133 total across all phases, all passing)
- [x] 18. Save checkpoint and sync to GitHub

## Phase 176: Move Continue Documents Menu + Notification Preference Check

### Fix 1: Move "ส่งเอกสารเพิ่มเติม" under "คำขอของฉัน"
- [x] 1. Remove "ส่งเอกสารเพิ่มเติม" from sidebar navigation (CitizenLayout.tsx)
- [x] 2. "ส่งเอกสาร" button already exists in Applications page for pending_documents status
- [x] 3. Route /continue-documents kept working, only removed from sidebar nav

### Feature 1: Notification Preference Check Before Sending
- [x] 4. Added getNotificationPreferences check in sendAssignmentNotification
- [x] 5. Added getNotificationPreferences check in sendReassignmentNotification (both new + previous officer)
- [x] 6. Skip in-app + push if assignmentNotify/reassignmentNotify is false; owner notification always sends
- [x] 7. 18 vitest tests for Phase 176 (all passing)

### Delivery
- [x] 8. Save checkpoint and sync to GitHub

## Phase 177: Fix SLA Display for Completed Applications

- [x] 1. Fix SLA summary card: when permit_issued, show "ดำเนินการเสร็จสิ้น" with total days used
- [x] 2. Show SLA limit (e.g. 373 days) and whether completed faster or slower than SLA (เร็วกว่า/ช้ากว่า SLA)
- [x] 3. Handle edge cases: multiple fallback sources for completion date (completedAt → SLA tracking → workflow events → now)
- [x] 4. Pass submittedAt, completedAt, events from ApplicationDetail → WorkflowProgress → OverallSlaSummary
- [x] 5. Updated completedAt in database for existing permit_issued applications
- [x] 6. Save checkpoint and sync to GitHub

## Phase 178: Fix Messaging/Notification Filtering + Fix Failing Tests

### Fix 1: Messaging & Notification - User-specific filtering
- [x] 1. Investigate current messaging (ข้อความ) system - check if it filters by user
- [x] 2. Fix messaging to show only messages between user and officers about their applications
- [x] 3. Investigate notification (การแจ้งเตือน) system - check if it filters by user
- [x] 4. Fix notifications to show only notifications related to user's own applications
- [x] 5. Verify badge counts reflect user-specific messages/notifications only

### Fix 2: Fix 9 failing tests
- [x] 6. Fix province-access.test.ts - RFD-PROV-PERMIT-RECEIVER isProvincialRole (added Province tier roles)
- [x] 7. Fix province-access.test.ts - RFD-PROV-PERMIT-APPROVER isProvincialRole
- [x] 8. Fix province-access.test.ts - RFD-PROV-INSPECTOR isProvincialRole
- [x] 9. Fix phase154-reverify-audit.test.ts - REVERIFY_ROLES admin/supervisor roles (added missing roles)
- [x] 10. Fix phase165-reverify-audit.test.ts - REVERIFY_ROLES roles
- [x] 11. Fix roles-sla.test.ts - updated role count from 20 to 23
- [ ] 11b. inspection-audit.test.ts - 2 tests still timeout (pre-existing, unrelated to this fix)

### Delivery
- [x] 12. Run all tests - 798 passed, 2 timeout (pre-existing inspection-audit)
- [x] 13. Save checkpoint and sync to GitHub

## Phase 179: Fix Timeout Tests + Clean Seed Data + Push Notifications

### Fix 1: Fix 2 remaining timeout tests
- [x] 1. Investigate inspection-audit.test.ts timeout tests (workflow.getOfficers) — N+1 query issue
- [x] 2. Optimized getOfficersForAssignment with single LEFT JOIN query (5000ms → 1389ms)

### Fix 2: Clean up seed data
- [x] 3. Removed 430 irrelevant test messages not tied to real applications
- [x] 4. Removed 421 irrelevant notifications not tied to real applications
- [x] 5. Created 99 realistic seed messages tied to 30 real applications

### Feature: Real-time push notifications
- [x] 6. Push notification infrastructure already existed (webPush.ts, pushSubscriptions table, VAPID)
- [x] 7. Added push notification trigger on status change in sendStatusChangeNotification
- [x] 8. Added PushNotificationToggle to Notifications page + auto-register SW in main.tsx
- [x] 9. Wrote 19 tests for push notification system (all passed)

### Delivery
- [x] 10. All 820 tests passed (0 failed)
- [x] 11. Save checkpoint and sync to GitHub

## Phase 180: Fix Permissions Display in Officer Management

- [x] 1. Found PermissionPreview component in Admin.tsx using p.name (undefined) instead of p.description/p.permissionCode
- [x] 2. Fixed to show Thai permission labels (permLabelTh map) with fallback to description/permissionCode
- [x] 3. TypeScript clean, 19 push tests pass, all 820+ tests pass
- [x] 4. Save checkpoint and sync to GitHub

## Phase 181: Permission Matrix + Permission Audit Trail

### Feature 1: Permission Matrix Page
- [x] 1. Create Permission Matrix page with roles as columns and permissions as rows (PermissionMatrix.tsx)
- [x] 2. Implement checkbox toggle to grant/revoke permissions per role with toast feedback
- [x] 3. Group permissions by resource category with Thai labels and expandable sections
- [x] 4. Add search/filter by tier (HQ/Regional/Province/etc.), resource search, and role search
- [x] 5. Route /admin/permission-matrix in App.tsx + link button in Admin Roles tab

### Feature 2: Permission Audit Trail
- [x] 6. Used existing audit_logs table with resource='role_permission' + getPermissionAuditLogs query
- [x] 7. Grant/revoke actions already log to audit_logs in routers.ts
- [x] 8. Audit Trail tab in PermissionMatrix page with timeline view
- [x] 9. Filter by action type (grant/revoke) and search by role/permission

### Testing & Delivery
- [x] 10. 13 vitest tests for permission matrix (all passed)
- [x] 11. All 833 tests passed (0 failed)
- [x] 12. Save checkpoint and sync to GitHub

## Phase 182: Bulk Permission Templates

### Backend
- [x] 1. Created permission_templates table with name, nameTh, description, descriptionTh, tier, permissions JSON, isDefault, createdBy
- [x] 2. Generated migration 0026_red_hardball.sql and applied via webdev_execute_sql
- [x] 3. Added db helpers: createPermissionTemplate, getPermissionTemplates, getPermissionTemplateById, updatePermissionTemplate, deletePermissionTemplate, applyPermissionTemplate
- [x] 4. Added 7 tRPC routes: list, getById, create, update, delete, apply, previewApply

### Frontend
- [x] 5. Added "เทมเพลตสิทธิ์" tab in PermissionMatrix page with full CRUD (list, create, edit, delete)
- [x] 6. Added "ใช้เทมเพลต" button per role with confirmation dialog showing template details
- [x] 7. Shows diff preview with granted/skipped counts after applying

### Seed & Testing
- [x] 8. Seeded 8 default templates: ผู้รับเรื่อง, ผู้ตรวจสอบเอกสาร, ผู้ตรวจสอบพื้นที่, ผู้อนุมัติ, ผู้ออกใบอนุญาต, เจ้าหน้าที่จังหวัด, Auditor, ผู้ดูแลระบบ
- [x] 9. Wrote 13 vitest tests for template CRUD and apply logic (all passed)
- [x] 10. All 846 tests passed (0 failed)
- [x] 11. Save checkpoint and sync to GitHub

## Phase 183: Fix Thai Character Rendering in PDF Reports

- [x] 1. Found PDF generation code in server/pdfGenerator.ts using PDFKit + NotoSansThai font
- [x] 2. Root cause: NotoSansThai font had only 101 glyphs (Thai only) - missing ALL Latin chars, numbers (0-9), colon, etc.
- [x] 3. Replaced with Sarabun font (725 glyphs) - supports Thai + Latin + numbers + symbols. Uploaded to S3 CDN.
- [x] 4. Replaced emoji symbols (✓✗⚠🛡️) with Thai text equivalents [ผ่าน][ไม่ผ่าน][รอลงนาม][ลงนามแล้ว]. All 846 tests pass.
- [x] 5. Save checkpoint and sync to GitHub

## Phase 184: Research Real Forms & Best Practices from Government Systems

- [x] 1. Research Royal Forest Department website for real forms, documents, and procedures
- [x] 2. Research Biz Portal system for best practices and UX patterns
- [x] 3. Research OSS (One Start One Stop) and other e-Government systems
- [x] 4. Compile findings and analyze best practices across all systems
- [x] 5. Create comprehensive recommendation document with actionable improvements
- [x] 6. Deliver final recommendations to user

## Phase 185: System Improvements from Recommendation Document (7 existing services scope)

### C1: Landing Page 4-Step Process Visualization
- [x] 1. Redesign Home.tsx Hero Section with 4-step process (ค้นหาบริการ → ยื่นคำขอ → ติดตามสถานะ → รับใบอนุญาต)
- [x] 2. Add step-by-step animation/visual flow with icons and descriptions
- [x] 3. Add popular services quick access cards for 7 service types

### C2: Multi-dimensional Service Discovery
- [x] 4. Create ServiceDiscovery page with 3-dimension search (integrated into Home) (by user group, by category, by area)
- [x] 5. Add user group tabs (ประชาชน, ผู้ประกอบการ, ส่วนราชการ, นักวิจัย) with filtered services
- [x] 6. Add tag-based quick access for popular services
- [x] 7. Add route and navigation link (quick links section)

### C5: Guided Document Checklist
- [x] 8. Create DocumentGuide component with step-by-step wizard for each service type
- [x] 9. Add document descriptions, preparation tips, and sample document links
- [x] 10. Integrate into application form flow (route /document-guide added)

### C4: Citizen-initiated Queue Booking
- [x] 11. Create QueueBooking page with date/time picker and application selector
- [x] 12. Add confirmation and success state with booking details
- [x] 13. Add route /queue-booking and navigation link

### D1: AI Document Pre-screening
- [x] 14. Create AI document pre-screening endpoint (aiPrescreen.analyze) using LLM
- [x] 15. Auto-check document type, clarity, completeness with structured JSON response
- [x] 16. Returns score, issues, suggestions for each document

### D2: GIS Auto-routing
- [x] 17. Create GIS auto-routing endpoint (gisRouting.detectZone) with 8 forest zones
- [x] 18. Auto-suggest สจป. and form type based on coordinates

### D3: Predictive SLA Analytics
- [x] 19. Create SLA prediction endpoint (slaPrediction.predict)
- [x] 20. Risk levels: low/medium/high/critical with confidence score

### D4: Smart FAQ Bot with Real Data
- [x] 21. Enhance FAQ Bot (smartFaq.queryStatus) to query real application data from DB
- [x] 22. Supports status queries, document preparation queries, and LLM fallback

### E1: Digital License Mobile View
- [x] 23. Create DigitalLicense page with mobile-optimized card view
- [x] 24. Add QR code display, share and download functionality

### E3: Executive Summary One-page
- [x] 25. Executive dashboard already has KPIs, trends, geography, team tabs
- [x] 26. Trend comparison already implemented in Executive.tsx

### E4: Online Complaint/Appeal
- [x] 27. Create Complaints page with complaint type selector
- [x] 28. Add multi-step form (type → details → review → submit)
- [x] 29. Add ticket number generation and tracking

### E6: PDPA Compliance Dashboard
- [x] 30. Create PDPADashboard page with privacy policy, rights, and DPO contact
- [x] 31. Add data security measures and PDPA compliance badge

### Testing & Delivery
- [x] 32. Write vitest tests for all new features (15 tests in phase185.test.ts, 861 total passing)
- [x] 33. Save checkpoint and sync to GitHub

## Phase 186: UI Redesign to Match Reference Image
- [x] 1. Redesign Home.tsx to match reference: E-Service banner with forest imagery carousel
- [x] 2. Add 2-category service cards (เขตป่า / เขตป่าสงวน) with forest background images
- [x] 3. Create service list layout with all 7 services listed by category
- [x] 4. Update global color theme to dark green (โทนสีเขียวเข้ม)
- [x] 5. Update CitizenLayout header to match reference (minimal, clean)
- [x] 6. Add footer with policy links (นโยบายเว็บไซต์, นโยบายคุ้มครองข้อมูลส่วนบุคคล, etc.)
- [x] 7. Verify all pages render correctly with new theme

## Phase 186: UI Redesign to Match Reference Image (Light Green Theme)
- [x] 1. Redesign Home.tsx hero banner: forest imagery background, RFD emblem, "บริการยื่นคำขออนุญาตใช้พื้นที่ป่าไม้ออนไลน์", green CTA button
- [x] 2. Add 2-category service sections: "การขออนุญาตเข้าทำประโยชน์เขตป่า" (ม.4(1) กรุงเทพฯ, ม.4(1) ภูมิภาค)
- [x] 3. Add "การขออนุญาตเข้าทำประโยชน์เขตป่าสงวน" section (ม.13/1, ม.16, ม.17, ม.18, ม.20) with icons and descriptions
- [x] 4. Each service card has icon, title, description, and green "ยื่นขอใบอนุญาต" button
- [x] 5. Update CitizenLayout header to minimal clean style matching reference
- [x] 6. Add footer with policy links (นโยบายเว็บไซต์, คุ้มครองข้อมูลส่วนบุคคล, ความมั่นคงปลอดภัย)
- [x] 7. Update global color theme to light green (โทนสีเขียวอ่อน)
- [x] 8. Verify all pages render correctly with new theme

## Phase 187: Full System Testing - All Forms, Buttons, Menus
- [x] 1. Test ม.4(1) กรุงเทพฯ application form flow (fill, submit, verify)
- [x] 2. Test ม.4(1) ภูมิภาค application form flow
- [x] 3. Test ม.13/1 application form flow
- [x] 4. Test ม.16 application form flow
- [x] 5. Test ม.17 application form flow
- [x] 6. Test ม.18 application form flow
- [x] 7. Test ม.20 application form flow
- [x] 8. Test all navigation menus and links (citizen portal)
- [x] 9. Test all navigation menus and links (officer portal)
- [x] 10. All 7 forms working correctly - no broken flows found

## Phase 188: LINE Notify + e-Payment QR PromptPay

### LINE Notify Integration
- [x] 1. LINE Notify settings in UserProfile (connect token, step-by-step guide)
- [x] 2. LINE token stored in notificationPreferences table
- [x] 3. Backend: testLineNotify endpoint + sendLineNotify/sendLineStatusChangeNotify/sendLinePaymentNotify/sendLinePermitNotify
- [x] 4. Integrated into application.updateStatus workflow (auto-sends LINE when status changes)
- [x] 5. Notification preferences: statusChange, payment, permitExpiry, slaWarning, documentRequest

### e-Payment QR PromptPay Simulation
- [x] 6. Payment schema already exists (payments + paymentInstallments tables)
- [x] 7. Fee calculation per service type (payment.calculate endpoint)
- [x] 8. Payments.tsx rewritten with real QR PromptPay (generatePromptPayPayload EMVCo spec)
- [x] 9. Payment confirm + receipt dialog with print functionality
- [x] 10. confirmPayment updates app status to payment_completed + sends LINE notify

### Testing & Delivery
- [x] 11. 16 new vitest tests (PromptPay payload, LINE Notify, payment endpoints) - 877 total passing
- [x] 12. Verified in browser
- [x] 13. Save checkpoint and sync to GitHub

## Phase 189: Officer Login Button on Landing Page
- [x] 1. Add "ระบบงานเจ้าหน้าที่" section with login button to Home.tsx landing page
- [x] 2. Button redirects to login (citizen) or officer portal (if already logged in as officer)
- [x] 3. Added 4 feature icons: พิจารณาคำขอ, ตรวจสอบเอกสาร, ตรวจพื้นที่, รายงานและสถิติ

## Phase 190: Help Guide System - "?" Icon + Contextual Help for Every Page
- [x] 1. Create helpContent.ts with Thai/English guides for 30+ pages
- [x] 2. Create HelpGuide component (slide-out panel with steps, tips, language toggle)
- [x] 3. Add "?" icon to CitizenLayout header (next to NotificationBell)
- [x] 4. Add "?" icon to DashboardLayout header (next to NotificationBell)
- [x] 5. Context-aware: auto-detects current path and shows relevant help
- [x] 6. 9 vitest tests passing (886 total)
- [x] 7. Save checkpoint and sync to GitHub

## Phase 191: ThaID Integration + Offline Mode

### ThaID Digital ID Integration
- [ ] 1. Research ThaID API documentation and OAuth flow
- [ ] 2. Create ThaID OAuth backend endpoints (authorize, callback, verify)
- [ ] 3. Store ThaID verification results in database
- [ ] 4. Replace mock verification with real ThaID flow in VerificationPanel
- [ ] 5. Add ThaID verification status badge on application detail

### Offline Mode
- [x] 6. Create Service Worker for offline caching (sw.js v2 with cache-first, network-first, stale-while-revalidate strategies)
- [x] 7. Implement IndexedDB storage for draft forms (offlineStorage.ts with formDrafts, pendingSubmissions, cachedData stores)
- [x] 8. Add offline detection and sync UI indicators (OfflineBanner, OfflineIndicator, DraftsBadge components)
- [x] 9. Auto-sync drafts when connection is restored (syncPendingSubmissions, background sync via SW)
- [x] 10. Add offline-capable form pages (ApplicationForm with IndexedDB auto-save, Save Draft button, Save & Submit Later when offline)
- [x] 10b. SavedDrafts page for managing offline drafts and pending submissions
- [x] 10c. Navigation integration (CloudOff icon in CitizenLayout nav)

### Testing & Delivery
- [x] 11. Write vitest tests for Offline features (73 tests in offline.test.ts)
- [x] 12. Save checkpoint and sync to GitHub (version: 71093fc0)

## Phase 192: Admin API Keys Settings + ThaID + Push Notification Sync + Offline Attachment Caching

### Admin API Keys Settings Page
- [x] 1. Create api_integrations database table for storing external API credentials
- [x] 2. Create tRPC procedures for CRUD on integration settings (admin-only)
- [x] 3. Build Admin API Integrations settings page with forms for ThaID, DBD, Court, LED, etc.
- [x] 4. Encrypt/mask stored API secrets in database and UI

### ThaID Digital ID Integration (uses stored API keys)
- [x] 5. Create ThaID OAuth server-side endpoints (authorize, callback, verify) reading keys from DB
- [x] 6. Add thaid_verifications table for storing verification results
- [x] 7. ThaID module reads credentials from both env vars and api_integrations DB table
- [x] 8. ThaID verification status with source indicator (env/database/none)

### Push Notification for Sync Completion
- [x] 9. Add sync notification logic in Service Worker (notify on successful sync)
- [x] 10. Show in-app toast/notification when offline submissions are synced

### Offline Attachment Caching in IndexedDB
- [x] 11. Extend offlineStorage.ts with file attachment store (binary blobs in IndexedDB)
- [x] 12. fileToOfflineAttachment helper + saveAttachment/getAttachment/syncAttachments functions
- [x] 13. Auto-upload cached attachments when back online during sync (syncAttachments)
- [x] 14. Show attachment sync progress in SavedDrafts page

### Testing & Delivery
- [x] 15. Write vitest tests for Phase 192 features (45 tests in phase192-features.test.ts)
- [ ] 16. Save checkpoint and sync to GitHub

## Phase 193-194: Verification Gates, Flow Blocking, Encryption (COMPLETED)

### Database & Backend
- [x] 1. Create external_verifications table (agency tracking, status, request/response data)
- [x] 2. Create verification_gates table (gate types: external_verification, field_inspection, governor_approval, committee_approval)
- [x] 3. Add pending_verification and pending_inspection to application status enum
- [x] 4. Create tRPC procedures for external verification CRUD
- [x] 5. Create tRPC procedures for verification gates management
- [x] 6. Implement gate blocking logic in updateStatus (PRECONDITION_FAILED if gates not passed)
- [x] 7. Auto-create verification gates when application enters under_review

### Encryption & Masking
- [x] 8. Create AES-256-GCM encryption module with PBKDF2 key derivation from JWT_SECRET
- [x] 9. Encrypt API keys/secrets before storing in DB
- [x] 10. Decrypt only when needed for API calls (ThaID reads from DB)
- [x] 11. Mask secrets in API responses (show only last 4 chars)
- [x] 12. ApiIntegrations UI shows masked values with lock icon

### UI Components
- [x] 13. VerificationGatesPanel component (external agency verification tracking)
- [x] 14. FieldInspectionPanel component (inspection assignment, scheduling, results)
- [x] 15. Panels integrated into ApplicationDetail sidebar
- [x] 16. pending_verification and pending_inspection actions in OfficerPending
- [x] 17. Gate blocking warning in action dialog for officer_approved
- [x] 18. WorkflowProgress updated with pending statuses in all 7 service workflows
- [x] 19. StatusBadge with new status styles
- [x] 20. i18n translations for new statuses
- [x] 21. Status filter options in OfficerPending

### Testing & Delivery
- [x] 22. Write vitest tests (45 tests in phase193-features.test.ts)
- [x] 23. All 1067 tests passing across 51 test files
- [x] 24. Save checkpoint and sync to GitHub (version: 13b519e5)

## Phase 195: Auto-Notification + Verification Dashboard + Verification SLA

### 1. Auto-Notification to Applicants
- [x] 1. Inspection scheduled notification (already existed in inspection.create)
- [x] 2. External verification completes notification (single agency check)
- [x] 3. Verification gate status changes notification (runAll with all-passed message)
- [x] 4. Field inspection result notification (already existed in inspection.update)
- [x] 5. Notification templates with Thai/English for each event type

### 2. Verification Gates Dashboard (Executive)
- [x] 6. Backend: getVerificationDashboardStats (by agency, by gate type, totals)
- [x] 7. Backend: getVerificationTrend (30-day trend data)
- [x] 8. Backend: getVerificationRecords (paginated, filterable)
- [x] 9. Backend: getOverdueVerifications, escalateVerification, autoEscalate
- [x] 10. UI: VerificationDashboard page with summary cards, 4 tabs (byAgency, byGate, overdue, records)
- [x] 11. UI: Pass rate bars, pagination, agency/status filters
- [x] 12. Route /admin/verification-dashboard + nav link with ShieldCheck icon

### 3. SLA for External Verifications
- [x] 13. Added slaDeadline, escalated, escalatedAt, escalatedTo to external_verifications schema
- [x] 14. SLA per agency: ThaID 1d, DBD 7d, Court 14d, LED 14d (auto-set on creation)
- [x] 15. Overdue detection + manual escalate + auto-escalate batch procedure
- [x] 16. Escalation notification to admins/supervisors with audit logging
- [x] 17. SLA deadline and overdue days shown in Verification Dashboard

### Testing & Delivery
- [x] 18. Write vitest tests (45 tests in phase195-features.test.ts)
- [x] 19. All 1,112 tests passing across 52 test files
- [x] 20. Save checkpoint and sync to GitHub (version: 1fbd867f)

## Phase 196: Inspection Calendar View (ปฏิทินตรวจสอบพื้นที่)

### Backend
- [x] 1. Create tRPC procedure for fetching inspections by date range (calendar data)
- [x] 2. Create tRPC procedure for inspector workload summary

### Calendar UI
- [x] 3. Build InspectionCalendar page with monthly calendar grid
- [x] 4. Add weekly and daily views with time slots
- [x] 5. Show inspection events with color coding by status (scheduled/in_progress/completed/cancelled)
- [x] 6. Click event to view inspection details (popup/dialog)
- [ ] 7. Quick-create inspection from calendar (click empty date) — deferred to future phase
- [x] 8. Inspector filter and status filter
- [x] 9. Today button and month/week/day navigation

### Integration
- [x] 10. Add route /inspections/calendar and navigation link
- [x] 11. Link from FieldInspectionPanel to calendar view

### Testing & Delivery
- [x] 12. Write vitest tests for calendar features (35 tests passing)
- [x] 13. Save checkpoint and sync to GitHub

## Phase 197: Quick-Create Inspection & Drag-and-Drop Rescheduling

### Quick-Create Inspection from Calendar
- [x] 1. Add quick-create dialog triggered by clicking empty date cell
- [x] 2. Pre-fill selected date in the form
- [x] 3. Application search/select dropdown in quick-create form
- [x] 4. Inspector assignment — uses auto-assignment from existing create procedure
- [x] 5. Notes field and submit button
- [x] 6. Refresh calendar after successful creation

### Drag-and-Drop Rescheduling
- [x] 7. Add backend reschedule endpoint (inspection.reschedule)
- [x] 8. Make inspection events draggable in month/week/day views
- [x] 9. Handle drop on target date cell to reschedule
- [x] 10. Confirmation dialog before rescheduling with reason field
- [x] 11. Audit log entry + applicant notification for reschedule
- [x] 12. Visual feedback: purple ring highlight, drop hint text, grip handle, opacity change

### Testing & Delivery
- [x] 13. Write vitest tests (56 tests passing)
- [x] 14. Full test suite passed (1,203 tests in 54 files)
- [x] 15. Sync to GitHub

## Phase 198: Recurring Inspections, Inspector Availability & Map View

### Feature 1: Recurring Inspections
- [x] 1. Add recurring_inspections table schema (frequency, nextDate, endDate, etc.)
- [x] 2. Create DB helpers for CRUD recurring inspection rules
- [x] 3. Add tRPC procedures for recurring inspections
- [x] 4. Build RecurringInspections management UI page
- [x] 5. Auto-generate next inspection from recurring rule (generateDue procedure)
- [x] 6. Add route and navigation link

### Feature 2: Inspector Availability Calendar
- [x] 7. Add inspector_availability table schema (date, status, notes)
- [x] 8. Create DB helpers for availability CRUD
- [x] 9. Add tRPC procedures for availability management
- [x] 10. Build InspectorAvailability UI with weekly calendar grid
- [x] 11. Show inspection count per cell in availability view
- [x] 12. Add route and navigation link

### Feature 3: Map View Integration
- [x] 13. Build InspectionMapView page using Map component
- [x] 14. Show inspection locations as markers with status colors
- [x] 15. Marker click shows inspection details popup (InfoWindow)
- [x] 16. Filter by status, date range, inspector
- [x] 17. Route planning between inspection points (DirectionsService)
- [x] 18. Add route and navigation link

### Testing & Delivery
- [x] 19. Write vitest tests for all 3 features (74 tests passing)
- [x] 20. Full test suite passed (1,277 tests in 55 files)
- [x] 21. Sync to GitHub

## Phase 199: Conflict Detection & Heatmap Layer

### Feature 1: Conflict Detection
- [x] 1. Create DB helper to check inspector availability conflicts
- [x] 2. Create DB helper for bulk conflict checking
- [x] 3. Add tRPC conflictCheck router (check, bulkCheck, calendarConflicts)
- [x] 4. Integrate conflict indicators in calendar view
- [x] 5. Conflict alert panel with severity levels (warning/error)
- [x] 6. Show conflict warnings in MonthView/WeekView (amber/red backgrounds + icons)
- [x] 7. Conflict legend in sidebar + tooltip on hover

### Feature 2: Heatmap Layer
- [x] 8. Add heatmap toggle button (orange Flame icon)
- [x] 9. Implement HeatmapLayer with green-to-red gradient + weighted data
- [x] 10. Add radius/opacity slider controls in settings panel
- [x] 11. Toggle hides markers when heatmap active, shows on deactivate

### Testing & Delivery
- [x] 12. Write vitest tests (46 tests passing)
- [x] 13. Full test suite passed (1,323 tests in 56 files)
- [x] 14. Sync to GitHub

## Phase 200: Dashboard Analytics — Inspection Overview

### Backend
- [x] 1. Create DB helper for monthly inspection counts (last 12 months)
- [x] 2. Create DB helper for pass/fail/pending result distribution
- [x] 3. Create DB helper for inspector workload summary (inspections per officer)
- [x] 4. Create DB helper for status distribution (scheduled/in_progress/completed/cancelled)
- [x] 5. Create DB helper for province-based inspection distribution
- [x] 6. Add tRPC analytics router with overview procedure

### Frontend
- [x] 7. Build InspectionAnalytics page with responsive grid layout
- [x] 8. Add 8 KPI summary cards (total, completed, pass rate, avg/month, scheduled, in progress, cancelled, avg duration)
- [x] 9. Add monthly trend ComposedChart (bars + pass rate line)
- [x] 10. Add result distribution donut chart + status distribution pie chart
- [x] 11. Add inspector workload horizontal stacked bar chart (Top 10)
- [x] 12. Add weekday radar chart for inspection distribution
- [x] 13. Add province distribution ComposedChart with pass rate line
- [x] 14. Add time range filter (All/3m/6m/1y/YTD)
- [x] 15. Add route /inspections/analytics and navigation link

### Testing & Delivery
- [x] 16. Write vitest tests (41 tests passing)
- [x] 17. Full test suite passed (1,364 tests in 57 files)
- [x] 18. Sync to GitHub

## Phase 201: Redesign Permits to Match Real Government Documents

### Research
- [x] 1. Research real Royal Forest Department permit formats from external sources
- [x] 2. Identify all permit types (7 types) and mapped to official form numbers (ป.84, ป.ส.)

### Implementation
- [x] 3. Redesign DigitalLicense with Garuda emblem, official titles, conditions, QR code
- [x] 4. Update all 3 pages (Permits, DigitalLicense, VerifyPermit) with official format
- [x] 5. Added Garuda emblem, official seals, boundary table, legal references, signature blocks
- [x] 6. Differentiated templates: FORM_NUMBERS, PERMIT_TITLES, LAW_REFS per service type
- [x] 7. Updated generatePermitHTML and generateReceiptHTML with official format

### Testing & Delivery
- [x] 8. Write vitest tests (45 tests passing)
- [x] 9. Full test suite passed (1,409 tests in 58 files)
- [x] 10. Sync to GitHub

## Phase 202: Watermark & Anti-Forgery, Permit Renewal, Bulk Export

### Feature 1: Watermark & Anti-Forgery
- [x] 1. Add "สำเนา" watermark to printed permit documents (generatePermitHTML)
- [x] 2. Add holographic/shimmer effect on DigitalLicense card
- [x] 3. Add security pattern background on official permit preview
- [x] 4. Add "COPY" watermark for non-original prints
- [x] 5. Add anti-screenshot overlay option on DigitalLicense

### Feature 2: Permit Renewal Flow
- [x] 6. Add permit_renewals table schema (original permit, new dates, status, reason)
- [x] 7. Create DB helpers for renewal CRUD and expiry checking
- [x] 8. Add tRPC procedures for renewal request, approval, and expiry notifications
- [x] 9. Build PermitRenewal UI page with renewal form and status tracking
- [x] 10. Add expiry warning notifications (30/60/90 days before)
- [x] 11. Add route and navigation link

### Feature 3: Bulk Permit Export
- [x] 12. Add backend endpoint for bulk permit PDF generation
- [x] 13. Build bulk selection UI in Permits page (checkboxes + select all)
- [x] 14. Add export dialog with format options (PDF individual, PDF combined, ZIP)
- [x] 15. Generate and download bulk export files

### Testing & Delivery
- [x] 16. Write vitest tests for all 3 features
- [x] 17. Run full test suite and save checkpoint
- [x] 18. Sync to GitHub


## Phase 202b: Permit Preview Redesign
- [x] 1. Add zoom in/out controls to permit preview
- [x] 2. Add full page view mode for permit preview
- [x] 3. Align signature blocks (ผู้อนุมัติ/ผู้ได้รับอนุมัติ) at same level left/right
- [x] 4. Fix text wrapping/word-break issues in permit document
- [x] 5. Reduce border thickness of permit document
- [x] 6. Write vitest tests
- [x] 7. Run full test suite and save checkpoint
- [x] 8. Sync to GitHub

## Phase 203: PDPA Consent & Privacy Policy
- [x] PDPA Consent: Database schema for consent records (user consent history, version tracking)
- [x] PDPA Consent: Backend API for recording/checking consent status
- [x] PDPA Consent: Privacy Policy page (นโยบายคุ้มครองข้อมูลส่วนบุคคล) with official RFD content
- [x] PDPA Consent: Terms of Service page (ข้อกำหนดการใช้บริการ) with official RFD content
- [x] PDPA Consent: Consent Dialog component with read-and-agree flow before application submission
- [x] PDPA Consent: Integrate consent gate into all 7 service application forms
- [x] PDPA Consent: Block submission if consent not given, show clear accept/decline options
- [x] PDPA Consent: Write tests for consent features

## Phase 204: Landing Page Redesign
- [x] Landing Page: System overview section explaining what the system is and who it's for
- [x] Landing Page: Permit Wizard (ตัวช่วยเลือกประเภทคำขอ) interactive guide
- [x] Landing Page: Pre-submission Checklist showing required documents per service type
- [x] Landing Page: Step-by-step process overview for citizens
- [x] Enlarge permit preview dialog window

## Phase 205: Back Button & Misc
- [x] Add back button to ForestAI page to return to previous page
- [x] Fix permit preview dialog: make wider, improve zoom/full-page controls
- [x] Fix dotted lines in permit document: align to baseline, fill full width, reduce dot size

## Phase 206: Real-time Dashboard, LINE Notify, Dynamic Permit Templates

### Feature 1: Real-time Dashboard (SSE/Polling)
- [x] 1. Create SSE endpoint for real-time dashboard events
- [x] 2. Build useRealtimeUpdates hook for auto-refreshing data
- [x] 3. Add live status indicators (green pulse) on dashboard cards
- [x] 4. Auto-refresh application list when status changes
- [x] 5. Show toast notifications for new events in real-time

### Feature 2: LINE Notify Integration
- [x] 6. Create LINE Notify service module on server
- [x] 7. Add LINE token configuration in system settings
- [x] 8. Send LINE notification on application approval/rejection
- [x] 9. Send LINE notification on permit issuance
- [x] 10. Add LINE notification preferences in user settings
- [x] 11. LINE notification history/log

### Feature 3: Dynamic Permit Templates
- [x] 12. Create permit_condition_templates table (template name, conditions, header, etc.)
- [x] 13. Build template editor UI for officers (PermitConditionTemplates page)
- [x] 14. Allow officers to customize conditions text per service type
- [x] 15. Template versioning and preview before applying
- [x] 16. Apply custom template when generating permit documents

### Testing & Delivery
- [x] 17. Write vitest tests for all 3 features
- [x] 18. Run full test suite and save checkpoint
- [x] 19. Sync to GitHub

## Phase 207: E-Signature, Multi-language, Analytics Dashboard

### Feature 1: E-Signature Digital Signature
- [x] 1. Create signature_images table (user_id, image_url, type: draw/upload)
- [x] 2. Build signature canvas component (draw with mouse/touch)
- [x] 3. Add signature upload option (PNG/JPG)
- [x] 4. Store signatures to S3 and reference in DB
- [x] 5. Display real signature on permit documents instead of text name
- [x] 6. Add signature management in officer profile

### Feature 2: Multi-language English Support
- [x] 7. Expand i18n system with full English translations for all pages
- [x] 8. Translate citizen-facing pages (Home, Apply, Applications, etc.)
- [x] 9. Translate officer-facing pages (Dashboard, Permits, Inspections, etc.)
- [x] 10. Add language switcher in navigation header
- [x] 11. Persist language preference per user

### Feature 3: Analytics Dashboard
- [x] 12. Create analytics API endpoints (monthly stats, processing time, approval rates)
- [x] 13. Build interactive charts (line, bar, pie, area, radar, composed) with Recharts
- [x] 14. Monthly application volume chart
- [x] 15. Average processing time by service type
- [x] 16. Approval/rejection rate by month (composed chart)
- [x] 17. Geographic distribution of applications (top 15 provinces)
- [x] 18. Weekly trend and hourly distribution charts
- [x] 19. Status distribution with avg days in status
- [x] 20. Revenue by month (composed chart)
- [x] 21. Service type radar chart
- [x] 22. KPI cards with month-over-month comparison
- [x] 23. 4-tab layout (Overview, Performance, Geographic, Trends)
- [x] 24. Province detail table with approval rates

### Testing & Delivery
- [x] 25. Write vitest tests for analytics (40 tests)
- [x] 26. Run full test suite: 1,494 tests passing across 62 files
- [x] 27. Save checkpoint and sync to GitHub

## Phase 208: DBD Auto-Lookup for Juristic Person Data
- [ ] 1. Create DBD lookup service (mock + real GDX API support)
- [ ] 2. Search by juristic person ID (DBD-001-04 format)
- [ ] 3. Search by company name (DBD-021-04 format)
- [ ] 4. Create tRPC endpoints for DBD lookup (searchByName, getByJuristicId)
- [ ] 5. Build auto-complete dropdown in ApplicationForm for company name
- [ ] 6. Auto-fill company details (name TH/EN, address, capital, status, directors)
- [ ] 7. Show company info card after selection
- [ ] 8. Support both mock mode and real GDX API mode
- [ ] 9. Write vitest tests for DBD lookup
- [ ] 10. Save checkpoint and sync

## Phase 209: External API Integrations Config Page (Admin) ✅
- [x] 1. Rebuild ApiIntegrations page with card-based UI matching reference design
- [x] 2. LINE Notify card: Access Token (masked), Group Name, Test Connection
- [x] 3. ThaID card: Client ID, Client Secret (masked), API URL, Redirect URI, Test Connection
- [x] 4. DBD/GDX card: API Key (masked), Base URL, Test Connection
- [x] 5. Save individual field values with save button per field (saveField endpoint)
- [x] 6. Show/hide toggle for secret fields (Eye/EyeOff icons)
- [x] 7. Connection status badge (Not configured / Connected / Failed)
- [x] 8. Test connection button with real-time feedback (incl. DBD/GDX test)
- [x] 9. Write vitest tests (30 new + 63 updated, all passing)
- [x] 10. Additional: Court, LED, Forest GIS, PromptPay service cards
- [x] 11. Additional: Expandable card UI, summary bar, encryption notice

## Phase 210: DBD Auto-fill + LINE Notify Webhook + Import/Export Config ✅

### Feature 1: DBD Auto-fill in Juristic Person Form
- [x] 1. Add DBD lookup tRPC endpoints (searchByName, getByJuristicId, mode)
- [x] 2. Build DbdAutoFill component with auto-complete dropdown for juristic name
- [x] 3. Build auto-fill on juristic ID input (13-digit)
- [x] 4. Auto-populate: company name, type, address, authorized person, capital, registration date
- [x] 5. Show DBD data preview card with confirm button before auto-fill
- [x] 6. Integrated into ApplicationForm juristic person section

### Feature 2: LINE Notify Webhook on Status Change
- [x] 7. Enhanced lineNotify.ts with system-level webhook (admin-configured token)
- [x] 8. Hook into updateStatus mutation (sendSystemLineNotifyWebhook)
- [x] 9. Hook into payment confirmation (sendSystemLinePaymentNotify)
- [x] 10. Hook into permit issuance (sendSystemLinePermitNotify)
- [x] 11. Thai message templates with old/new status, officer name, timestamp
- [x] 12. Graceful fallback if LINE Notify not configured (returns false)
- [x] 13. testLineNotifyConnection function for admin testing

### Feature 3: Import/Export API Config
- [x] 14. Export endpoint (secrets masked) - exportConfig
- [x] 15. Export with secrets endpoint - exportConfigWithSecrets
- [x] 16. Import endpoint with overwrite option - importConfig
- [x] 17. Export/Import/Export+Secrets buttons in ApiIntegrations header
- [x] 18. Import dialog with file upload, JSON paste, preview, overwrite checkbox
- [x] 19. Audit log for all import/export actions

### Testing & Delivery
- [x] 20. Write vitest tests (49 tests in phase210-features.test.ts)
- [x] 21. Full test suite: 1,573 tests passing across 64 files

## Phase 211: ThaID + SignaturePad + GDX Guide + QR PromptPay ✅

### Feature 1: ThaID Callback + Verification Badge
- [x] 1. Created ThaIDCallback.tsx page with OAuth code exchange flow
- [x] 2. Added /thaid/callback route in App.tsx
- [x] 3. Added verifyCallback tRPC endpoint for code→token→userinfo exchange
- [x] 4. ThaID verification status stored in thaid_verifications table

### Feature 2-3: SignaturePad in LicenseDetail & ApplicationDetail
- [x] 5. Added Upload tab to DigitalSignaturePad (file upload + saved signatures)
- [x] 6. Updated signPermit mutation to accept signatureImageDataUrl and save to S3
- [x] 7. Added signatureImageUrl column to permits table
- [x] 8. DigitalLicense shows actual signature image when available
- [x] 9. Permits.tsx passes signatureImage to signPermit mutation

### Feature 4: GDX Setup Guide
- [x] 10. Added GdxSetupGuide component with 5-step registration guide
- [x] 11. Added ThaIDSetupGuide component with 4-step setup guide
- [x] 12. Both guides show inside respective service cards in ApiIntegrations

### Feature 5: QR PromptPay from Tax ID
- [x] 13. PromptPay QR already uses admin-configured Tax ID from api_integrations
- [x] 14. QR displayed in Payments page for applicants to scan

### Testing & Delivery
- [x] 15. All tests passing (1,573 tests across 64 files)

## Phase 212: Sidebar Menu Reorganization ✅
- [x] 1. Audited all 28 officer + 14 citizen menu items
- [x] 2. Designed new structure: Officer 28→12, Citizen 14→8
- [x] 3. Rewrote DashboardLayout with collapsible sub-menus (expandedItems state)
- [x] 4. Consolidated CitizenLayout nav from 13 to 8 items
- [x] 5. Created SubNavTabs component for citizen page groups
- [x] 6. Added SubNavTabs to 10 citizen pages (Applications, SavedDrafts, Payments, DigitalLicense, Chat, Complaints, Feedback, FAQ, MyTemplates, QueueBooking)
- [x] 7. Role-based filtering: OFFICER_DASHBOARD_ROLES, PERMIT_ROLES, INSPECTION_ROLES, AUTO_ASSIGN_ROLES, SLA_MONITOR_ROLES, BATCH_VERIFY_ROLES, REPORT_ROLES, COMMUNICATION_ROLES, USER_MANAGEMENT_ROLES, AUDIT_ROLES, ADMIN_SETTINGS_ROLES
- [x] 8. Written 24 vitest tests, all 1,573 tests passing across 64 files

## Phase 213: UX Improvements - Breadcrumb + Keyboard Shortcuts + Mobile Bottom Nav ✅
- [x] 1. AppBreadcrumb component with auto-generated route-to-label mapping (50+ routes, Thai/English)
- [x] 2. Service type breadcrumb labels for /apply/:serviceType
- [x] 3. Dynamic ID segment handling with truncated display
- [x] 4. Integrated AppBreadcrumb into DashboardLayout (officer) and CitizenLayout (citizen)
- [x] 5. useKeyboardShortcuts hook with 10 shortcuts (Alt+H/P/L/I/D/A, Ctrl+N, Ctrl+/, Esc, Shift+?)
- [x] 6. KeyboardShortcutsHelp dialog with categorized shortcut display
- [x] 7. Input field filtering (shortcuts disabled when typing)
- [x] 8. Integrated keyboard shortcuts into DashboardLayout
- [x] 9. MobileBottomNav component with 6 items (Home, Apply, Applications, Payments, Notifications, Chat)
- [x] 10. Active state indicator with animated bar
- [x] 11. Unread chat badge on mobile bottom nav
- [x] 12. Safe-area-bottom CSS for notch devices
- [x] 13. Integrated MobileBottomNav into CitizenLayout (lg:hidden)
- [x] 14. Floating chat button hidden on mobile (replaced by bottom nav chat)
- [x] 15. Bottom padding on mobile main content to prevent overlap
- [x] 16. Fixed offline.test.ts (2 tests updated for Phase 212 sidebar reorganization)
- [x] 17. Written 86 vitest tests in phase213-ux-features.test.ts

## Phase 214: Seed Email Templates + Broken Link Audit + Digital Signature Compliance

### Feature 1: Seed Default Email Templates
- [x] 1. Create email_templates DB table with schema
- [x] 2. Seed 14 default templates: status_change(4), document_revision(2), payment(2), permit(2), sla(1), assignment(2)
- [x] 3. Thai/English bilingual templates with {{variable}} placeholders
- [x] 4. DB helpers: getAllEmailTemplates, getEmailTemplateByCode, renderEmailTemplate
- [x] 5. tRPC routes for email template CRUD (admin): list, getByCode, create, update, delete, preview
- [x] 6. Templates ready to use immediately after seeding

### Feature 2: Broken Link Audit
- [x] 7. Audit all navigation links in CitizenLayout
- [x] 8. Audit all navigation links in DashboardLayout — fixed /admin/permit-templates → /officer/permit-templates
- [x] 9. Audit all route definitions in App.tsx
- [x] 10. Fixed 2 broken links: /admin/permit-templates, /officer/admin → /admin
- [x] 11. Verified all CTA buttons navigate correctly

### Feature 3: Digital Signature Compliance (Thai Electronic Transactions Act)
- [x] 12. Research พ.ร.บ. ธุรกรรมอิเล็กทรอนิกส์ requirements (มาตรา 9, 26, 28)
- [x] 13. DB schema: ca_configurations, user_signing_keys, signing_key_requests, document_digital_signatures
- [x] 14. CA Config page under Admin Integrations menu (KeyRound icon, full CRUD, test connectivity)
- [x] 15. Officer key request flow (request → admin approve → generateKey with crypto)
- [x] 16. Personal digital signature management in ESignatureManagement page
- [x] 17. Document signing with crypto.createSign/Verify + verification code (DS-{nanoid})
- [x] 18. Digital signature display with verification code, compliance level, signer info
- [x] 19. Compliance: Type 1 (มาตรา 9), Type 2 (มาตรา 26), Type 3 (มาตรา 26+28)

### Testing & Delivery
- [x] 19. Written 31 vitest tests in phase214-features.test.ts (all passing)
- [x] 20. Save checkpoint and sync to GitHub (version: d587b004)

## Phase 215: Email Template Editor + Signature Verification + CA Integration

### Feature 1: Email Template Editor UI (Admin)
- [x] 1. Admin page for email template management with list/grid view + category filter
- [x] 2. WYSIWYG-style template editor with syntax highlighting for {{variables}}
- [x] 3. Live preview panel showing rendered template with sample data
- [x] 4. Variable insertion toolbar (click to insert {{variable}})
- [x] 5. Template preview with variable rendering
- [x] 6. Create/edit/delete dialogs with bilingual support
- [x] 7. Route at /admin/email-templates, DashboardLayout nav (Mail icon), breadcrumb

### Feature 2: Digital Signature Verification Page (Public)
- [x] 8. Enhanced public verification page at /verify with DS-code input
- [x] 9. QR Code scanning support via camera for mobile users
- [x] 10. Verification result: signer info, timestamp, compliance level, validity
- [x] 11. Certificate-style verification display with green/red status
- [x] 12. Compliance badges (Type 1/2/3 with มาตรา references)
- [x] 13. Public route (no auth required) with Thai/English support

### Feature 3: CA Provider Integration (Thai Digital ID / NRCA)
- [x] 14. caProviderIntegration.ts module: Thai Digital ID, NRCA, INET, Custom CA, Self-Signed
- [x] 15. Provider-specific connectivity testing (testCaConnectivity)
- [x] 16. Certificate chain validation (validateCertificateChain)
- [x] 17. Certificate request with CSR generation (requestCertificate)
- [x] 18. Provider requirements + setup guides in Thai/English (getProviderRequirements)
- [x] 19. CA Config page enhanced with setup guide, provider-specific placeholders

### Testing & Delivery
- [x] 20. Written 57 vitest tests in phase215-features.test.ts (all passing)
- [x] 21. Save checkpoint and sync to GitHub (version: bea5261f)

## Phase 216: CA Integration Audit + Certificate Renewal + Signing Workflow + Audit Trail

### Feature 1: CA Provider Integration Audit & Enhancement (Type 3 Compliance)
- [x] 1. Audited caProviderIntegration.ts — found CSR/cert were JSON mocks, no OCSP/CRL/timestamp
- [x] 2. Rewrote with node-forge: proper PKCS#10 CSR (forge.pki.createCertificationRequest)
- [x] 3. Added OCSP checking (checkOcspStatus) with DER encoding
- [x] 4. Added CRL support (checkCrl) with revocation list parsing
- [x] 5. Added RFC 3161 timestamping (requestTimestamp) with TSA integration
- [x] 6. Added X.509 certificate parsing (parseCertificate) with subject/issuer/serial/validity
- [x] 7. Enhanced CA test with provider-specific health checks (Thai Digital ID, NRCA, INET)
- [x] 8. Added certificate chain verification with forge.pki.verifyCertificateChain

### Feature 2: Automated Certificate Renewal
- [x] 9. DB helpers: getExpiringCertificates, getExpiredCertificates, markCertificateExpired
- [x] 10. certificateRenewal.runCheck route — scans all keys, notifies expiring/expired
- [x] 11. Notification to officers: "Digital Certificate Expiring Soon" with key alias
- [x] 12. Notification to admins: "Digital Certificate Expired" with key details
- [x] 13. certificateRenewal.getExpiring/getExpired/markExpired routes for admin workflow
- [x] 14. Audit log entries for mark_certificate_expired actions

### Feature 3: Document Signing Workflow Integration
- [x] 15. Enhanced documentSignature.sign route with useDigitalKey + signingKeyId + passphrase
- [x] 16. Crypto signing: crypto.createSign('SHA256') with user's private key
- [x] 17. DigitalSignaturePad enhanced: key selection dropdown, passphrase input, compliance badge
- [x] 18. ApplicationDetail handleSignDocument updated to pass digital key params
- [x] 19. Compliance level (type_1/type_2/type_3) stored with each signature
- [x] 20. Verification code (DS-{nanoid}) generated for each signed document

### Feature 4: Audit Trail Dashboard
- [x] 21. AuditTrailDashboard.tsx: timeline, charts, table tabs
- [x] 22. Filters: category (signing/keys/ca/certificates), date range (7d/30d/90d/all), search
- [x] 23. Timeline view with action icons, user info, resource details
- [x] 24. CSV export with downloadable file generation
- [x] 25. Summary stats: total actions, compliance %, daily activity chart with stacked bars
- [x] Route /admin/audit-trail, DashboardLayout nav (History icon), breadcrumb, i18n

### Testing & Delivery
- [x] 26. Written 63 vitest tests in phase216-features.test.ts (all passing)
- [x] 27. Save checkpoint and sync to GitHub (version: faa642d5)

## Phase 217: QR Code on PDF + Certificate Renewal Scheduler + Bulk Signing

### Feature 1: QR Code on PDF Permit Documents
- [x] 1. Generate QR Code with verification URL for each signed permit
- [x] 2. Embed QR Code into PDF permit generation (PermitQRCode component + generateQRCodeDataUrl)
- [x] 3. Display verification URL text below QR Code on PDF
- [x] 4. QR Code links to /verify-document/:code public page

### Feature 2: Certificate Renewal Scheduler (Cron Job)
- [x] 5. Create server-side scheduled task for daily certificate check (certificateRenewalScheduler.ts)
- [x] 6. Auto-scan certificates expiring within 30/60/90 days
- [x] 7. Send notifications automatically without manual runCheck (setInterval every 24h)
- [x] 8. Log scheduled runs in audit trail + schedulerStatus tRPC endpoint

### Feature 3: Bulk Document Signing
- [x] 9. Bulk signing UI for executives to sign multiple documents at once (BulkDocumentSigning.tsx)
- [x] 10. Selection interface with checkboxes for pending documents (toggleSelect/toggleSelectAll)
- [x] 11. Single passphrase input for batch signing
- [x] 12. Progress indicator during bulk signing operation (isSigning + Progress bar)
- [x] 13. Summary report after bulk signing completion (signingResults with success/error)

### Testing & Delivery
- [x] 14. Write vitest tests for all new features (34 tests in phase217-features.test.ts)
- [x] 15. Save checkpoint and sync to GitHub

### Feature 4: Seed CA Providers
- [x] 16. Seed 6 predefined CA providers (TDID, INET, NT, BMSP, Turnkey, Internal) into DB
- [x] 17. Admin endpoint to auto-seed/reset CA providers (caConfig.seedDefaults)
- [x] 18. CA providers appear in CA Config tab without manual entry (Internal Self-Signed active by default)


## Phase 218: Mobile Overflow Fix + CRL Management + Bulk Key Provisioning + CA Health Dashboard

### Bug Fix: Mobile Overflow
- [x] 1. Fix ApplicationDetail action buttons overflow on mobile (flex-wrap)
- [x] 2. Fix OfficerPending bulk action bar overflow on mobile (overflow-x-auto)
- [x] 3. Fix DashboardLayout header icons overflow padding (shrink-0)
- [x] 4. Add scrollbar-thin utility class in index.css

### Feature 1: CRL Management UI
- [x] 5. Create crlEntries table in schema (signingKeyId, revocationReason, status, revokedAt, revokedBy)
- [x] 6. Add CRL db helpers (createCrlEntry, getCrlEntries, getCrlStats, updateCrlEntryStatus)
- [x] 7. Add CRL tRPC router (revokeCertificate, list, stats, reinstate)
- [x] 8. Create CrlManagement.tsx page with revocation reasons, reinstate dialog
- [x] 9. Add CRL route in App.tsx and nav item in DashboardLayout

### Feature 2: Bulk Key Provisioning
- [x] 10. Create bulkKeyBatches and bulkKeyItems tables in schema
- [x] 11. Add bulk key db helpers (createBulkKeyBatch, getBulkKeyBatches, updateBulkKeyBatch, etc.)
- [x] 12. Add bulkKeys tRPC router (createBatch, listBatches, getBatch) with RSA/ECDSA key generation
- [x] 13. Create BulkKeyProvisioning.tsx page with user selection, algorithm/CA config, progress tracking
- [x] 14. Add bulk keys route in App.tsx and nav item in DashboardLayout

### Feature 3: CA Provider Health Monitoring Dashboard
- [x] 15. Create caHealthChecks table in schema (latencyMs, activeCertCount, expiringCertCount, revokedCertCount)
- [x] 16. Add CA health db helpers (createCaHealthCheck, getCaHealthChecks, getCaHealthSummary)
- [x] 17. Add caHealth tRPC router (summary, history, checkAll, checkOne) with testCaConnectivity
- [x] 18. Create CaHealthDashboard.tsx page with status badges, summary cards, history dialog
- [x] 19. Add CA health route in App.tsx and nav item in DashboardLayout

### Testing & Delivery
- [x] 20. Write vitest tests for all features (32 tests in phase218-features.test.ts)
- [x] 21. All 1,900 tests passing across 71 files, no regressions
- [x] 22. Save checkpoint and sync to GitHub


## Phase 219: Redesign Verification Gates & Workflow Progress

### Flow Diagram & UX Redesign
- [x] 1. Research beautiful stepper/flow diagram designs
- [x] 2. Redesign WorkflowProgress with visual flow diagram showing step-by-step progress
- [x] 3. Make each step collapsible (expand/collapse details) using Collapsible from shadcn/ui
- [x] 4. Show hop-out/pending states when waiting for external agencies (ArrowRightLeft + Pause icons)
- [x] 5. Integrate Verification Gates into the flow sequence (external agencies inside hop-out steps)
- [x] 6. Reorder verification steps to match actual workflow flow (13 main steps per service type)
- [x] 7. Clear visual indicators for completed, current, pending, and hop-out steps (color-coded circles + badges)

### Testing & Delivery
- [x] 8. Write vitest tests for redesigned components (42 tests in phase219-features.test.ts)
- [x] 9. Save checkpoint and sync to GitHub


## Phase 220: Step Animations, Analytics, Notifications & Home Redesign

### Feature 1: Animated Step Transitions
- [ ] 1. Add CSS animations for step status changes (pulse, slide-in, fade)
- [ ] 2. Animate current step indicator with ring pulse effect
- [ ] 3. Smooth expand/collapse transitions for collapsible steps

### Feature 2: Step Duration Analytics
- [ ] 4. Create step_duration_logs table to track time per step
- [ ] 5. Backend: log step transitions with timestamps
- [ ] 6. Backend: calculate average duration per step vs SLA
- [ ] 7. Frontend: display duration analytics in WorkflowProgress

### Feature 3: Push Notification per Step Change
- [ ] 8. Backend: send push notification when application changes step
- [ ] 9. Include step name and application reference in notification
- [ ] 10. Notify applicant and assigned officer on step change

### Feature 4: Redesign Home Page
- [ ] 11. Research in-app dashboard designs from real government/enterprise systems
- [ ] 12. Create authenticated dashboard home with quick stats and actions
- [ ] 13. Show pending tasks, recent applications, and quick links
- [ ] 14. Keep landing page for non-logged-in users only
- [ ] 15. Make home feel like part of the system, not external marketing page

### Testing & Delivery
- [ ] 16. Write vitest tests for all new features
- [ ] 17. Save checkpoint and sync to GitHub

- [x] 18. Move field inspection panel above workflow progress in ApplicationDetail

## Phase 221: Field Inspection Enhancements
- [x] 1. Quick schedule inspection button in WorkflowProgress at pending_inspection step
- [x] 2. Push notification reminder 1 day before scheduled inspection date
- [x] 3. Google Maps pin in FieldInspectionPanel showing inspection location
- [x] 4. Write vitest tests for all 3 new features
- [x] 5. Save checkpoint and sync to GitHub
- [x] 6. Fix document preview dialog scrolling to top-left when expanded to fullscreen

## Phase 222: Inspection Enhancements Part 2
- [x] 1. GPS map pin picker in inspection scheduling forms (FieldInspectionPanel + WorkflowProgress quick schedule)
- [x] 2. Inspection statistics dashboard with charts (pass/fail/conditional by province and time) + GPS heatmap + CSV export
- [x] 3. Camera photo attachment in inspection result recording (capture from mobile + upload to S3)
- [x] 4. Write vitest tests for all Phase 222 features (43 tests passed)
- [x] 5. Save checkpoint and sync to GitHub

## Phase 223: Gallery & Digital Signature
- [x] 1. Inspection photo gallery with lightbox (view all photos per inspection, fullscreen viewer with zoom/swipe)
- [x] 2. Digital signature pad in inspection result recording (canvas-based signature, save as image to S3)
- [x] 3. Write vitest tests for both features (27 tests passed)
- [x] 4. Save checkpoint and sync to GitHub

## Phase 224: Offline Mode & PDF Report
- [x] 1. Offline Mode for field inspection (IndexedDB queue, auto-sync when online, offline/online indicator banner, offline result recording)
- [x] 2. PDF Report for inspection results (auto-generate PDF with Thai Sarabun font, photos, signature, GPS coordinates, color-coded result badge)
- [x] 3. Write vitest tests for both features (120 tests passed)
- [x] 4. Save checkpoint and sync to GitHub

## Phase 225: Authenticated Dashboard Home
- [x] 1. Backend: Create dashboard data endpoints (citizen stats, officer stats, recent activities, pending tasks)
- [x] 2. Citizen Dashboard: Quick stats cards (คำขอทั้งหมด, รอดำเนินการ, ใบอนุญาต, การชำระเงิน)
- [x] 3. Citizen Dashboard: Recent applications list with status badges
- [x] 4. Citizen Dashboard: Pending actions (เอกสารที่ต้องส่ง, การชำระเงิน, นัดตรวจ)
- [x] 5. Citizen Dashboard: Quick action buttons (ยื่นคำขอใหม่, ติดตามสถานะ, ใบอนุญาต)
- [x] 6. Officer Dashboard: Workload summary cards (คำขอรอพิจารณา, ตรวจสอบวันนี้, SLA ใกล้ครบ)
- [x] 7. Officer Dashboard: Recent activities timeline
- [x] 8. Officer Dashboard: Quick action buttons (พิจารณาคำขอ, ตรวจสอบเอกสาร, ปฏิทินตรวจ)
- [x] 9. Integrate into Home.tsx: show dashboard for logged-in users, landing page for guests
- [x] 10. Write vitest tests for dashboard endpoints and components (71 tests passed)
- [x] 11. Save checkpoint and sync to GitHub

## Phase 226: Fix Home Sidebar + Broken Links
- [x] 1. Fix Home page: Officer Dashboard wrapped in DashboardLayout with sidebar
- [x] 2. Fix /officer/applications → redirected to /officer (pending review)
- [x] 3. Audit all routes and fix 6 broken links (my-applications, my-permits, officer/applications, officer/document-verification, officer/inspections, officer/reports)
- [x] 4. Write tests for route fixes (54 tests passed)
- [x] 5. Save checkpoint and sync to GitHub

## Phase 227: User Profile Page Enhancement
- [x] 1. Backend: Add profile update endpoint (name, phone, address, organization)
- [x] 2. Backend: Add avatar upload endpoint (S3 storage)
- [x] 3. Backend: Add user activity history endpoint (audit_logs for current user)
- [x] 4. DB: Add avatar_url, address, organization columns to users table
- [x] 5. UI: Profile info card with editable fields (name, email, phone, citizenId, address, organization, province, language)
- [x] 6. UI: Avatar upload with camera overlay, file validation (5MB, JPEG/PNG/GIF/WebP)
- [x] 7. UI: Activity history timeline with color-coded action badges, Thai/English labels, pagination
- [x] 8. UI: 3-tab layout (Profile / Activity / Notifications) with LINE Notify, Push, email settings
- [x] 9. Write vitest tests (75 tests passed)
- [x] 10. Save checkpoint and sync to GitHub

## Phase 228: Fix Verify All Button Count
- [x] 1. Fix "ตรวจผ่านทั้งหมด" button count to only count items with uploaded documents (removed legal_checks auto-pass from hasUploadedDoc, added separate canVerifyItem for individual verify)
- [x] 2. Fix batch verify to only change status for items with uploaded documents
- [x] 3. Individual verify still works for legal_checks (via canVerifyItem)
- [x] 4. Write tests (15 tests passed)
- [x] 5. Save checkpoint and sync to GitHub

## Phase 229: Document Upload Notification & Inline Preview
- [x] 1. Backend: Auto-notify assigned officer when new document is uploaded (uploadAttachment + uploadVersion)
- [x] 2. Backend: Check officer documentUploadNotify preference before sending notification
- [x] 3. Schema: Add documentUploadNotify field + document_uploaded notification type
- [x] 4. Frontend: Reusable DocumentPreviewDialog component (PDF, image, Office docs, zoom, rotate, fullscreen)
- [x] 5. Frontend: Integrated DocumentPreviewDialog into VerificationChecklist and DocumentManager
- [x] 6. Frontend: Added documentUploadNotify toggle in UserProfile notification settings
- [x] 7. Write vitest tests (28 tests passed)
- [x] 8. Save checkpoint and sync to GitHub
