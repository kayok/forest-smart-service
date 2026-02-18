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
