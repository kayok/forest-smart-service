import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { I18nProvider } from "./lib/i18n";
import Home from "./pages/Home";
import Apply from "./pages/Apply";
import Applications from "./pages/Applications";
import ApplicationDetail from "./pages/ApplicationDetail";
import OfficerPending from "./pages/OfficerPending";
import Dashboard from "./pages/Dashboard";
import Payments from "./pages/Payments";
import Notifications from "./pages/Notifications";
import Admin from "./pages/Admin";
import Permits from "./pages/Permits";
import ApplicationForm from "./pages/ApplicationForm";
import ForestAI from "./pages/ForestAI";
import Reports from "./pages/Reports";
import Executive from "./pages/Executive";
import VerifyPermit from "./pages/VerifyPermit";
import UserProfile from "./pages/UserProfile";
import PermissionManagement from "./pages/PermissionManagement";
import ContinueDocuments from "./pages/ContinueDocuments";
import FAQ from "./pages/FAQ";
import Feedback from "./pages/Feedback";
import AuditLog from "./pages/AuditLog";
import SiteInspections from "./pages/SiteInspections";
import InspectionDashboard from "./pages/InspectionDashboard";
import ChatPage from "./pages/ChatPage";
import Announcements from "./pages/Announcements";
import InspectionReport from "./pages/InspectionReport";
import AutoAssign from "./pages/AutoAssign";
import SLAMonitor from "./pages/SLAMonitor";
import VerificationStatsDashboard from "./pages/VerificationStatsDashboard";
import MyTemplates from "./pages/MyTemplates";
import BatchVerify from "./pages/BatchVerify";
import OfficerPerformance from "./pages/OfficerPerformance";
import CannedResponses from "./pages/CannedResponses";
import ScheduledReports from "./pages/ScheduledReports";
import SecurityAuditDashboard from "./pages/SecurityAuditDashboard";
import FaqAdmin from "./pages/FaqAdmin";
import ReportsHub from "./pages/ReportsHub";
import UnresolvedComments from "./pages/UnresolvedComments";
import PermissionMatrix from "./pages/PermissionMatrix";
import LegalCheckStatsReport from "./pages/LegalCheckStatsReport";
import PrintApplicationView from "./pages/PrintApplicationView";
import VerifyDocument from "./pages/VerifyDocument";
import DocumentGuide from "./pages/DocumentGuide";
import PDPADashboard from "./pages/PDPADashboard";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";
import Complaints from "./pages/Complaints";
import QueueBooking from "./pages/QueueBooking";
import DigitalLicense from "./pages/DigitalLicense";
import SavedDrafts from "./pages/SavedDrafts";
import ApiIntegrations from "./pages/ApiIntegrations";
import CaConfig from "./pages/CaConfig";
import EmailTemplateEditor from "./pages/EmailTemplateEditor";
import VerificationDashboard from "./pages/VerificationDashboard";
import InspectionCalendar from "./pages/InspectionCalendar";
import RecurringInspections from "./pages/RecurringInspections";
import InspectorAvailability from "./pages/InspectorAvailability";
import InspectionMapView from "./pages/InspectionMapView";
import InspectionAnalytics from "./pages/InspectionAnalytics";
import PermitRenewal from "./pages/PermitRenewal";
import PermitConditionTemplates from "./pages/PermitConditionTemplates";
import ESignatureManagement from "./pages/ESignatureManagement";
import AnalyticsDashboard from "./pages/AnalyticsDashboard";
import ThaIDCallback from "./pages/ThaIDCallback";
import AuditTrailDashboard from "./pages/AuditTrailDashboard";
import BulkDocumentSigning from "./pages/BulkDocumentSigning";
import CrlManagement from "./pages/CrlManagement";
import BulkKeyProvisioning from "./pages/BulkKeyProvisioning";
import CaHealthDashboard from "./pages/CaHealthDashboard";
import { OfflineBanner } from "./components/OfflineBanner";
import DashboardLayout from "./components/DashboardLayout";
import CitizenLayout from "./components/CitizenLayout";
import OfficerGuard from "./components/OfficerGuard";

/** Citizen pages: top-nav layout, no sidebar */
function CitizenRoute({ component: Component }: { component: React.ComponentType }) {
  return (
    <CitizenLayout>
      <Component />
    </CitizenLayout>
  );
}

/** Officer pages: sidebar dashboard layout + role guard */
function OfficerRoute({ component: Component }: { component: React.ComponentType }) {
  return (
    <DashboardLayout>
      <OfficerGuard>
        <Component />
      </OfficerGuard>
    </DashboardLayout>
  );
}

function Router() {
  return (
    <Switch>
      {/* Public */}
      <Route path={"/"} component={Home} />

      {/* Public - Permit Verification */}
      <Route path="/verify/:code" component={VerifyPermit} />
      <Route path={"verify"} component={VerifyPermit} />
      <Route path="/document-guide/:serviceType" component={DocumentGuide} />
      <Route path="/document-guide" component={DocumentGuide} />
      <Route path="/thaid/callback" component={ThaIDCallback} />
      <Route path="/pdpa" component={PDPADashboard} />
      <Route path="/privacy-policy" component={PrivacyPolicy} />
      <Route path="/terms-of-service" component={TermsOfService} />
      {/* Print-friendly Application View */}
      <Route path="/print/application/:id" component={PrintApplicationView} />

      {/* Public - Document Verification */}
      <Route path="/verify-document/:code" component={VerifyDocument} />
      <Route path="/verify-document" component={VerifyDocument} />

      {/* Citizen Portal */}
      <Route path={"/apply"}>{() => <CitizenRoute component={Apply} />}</Route>
      <Route path={"/apply/:serviceType"}>{() => <CitizenRoute component={ApplicationForm} />}</Route>
      <Route path={"/applications"}>{() => <CitizenRoute component={Applications} />}</Route>
      <Route path={"/applications/:id"}>{() => <CitizenRoute component={ApplicationDetail} />}</Route>
      <Route path={"/payments"}>{() => <CitizenRoute component={Payments} />}</Route>
      <Route path={"/notifications"}>{() => <CitizenRoute component={Notifications} />}</Route>
      <Route path={"/forest-ai"}>{() => <CitizenRoute component={ForestAI} />}</Route>
      <Route path={"/profile"}>{() => <CitizenRoute component={UserProfile} />}</Route>
      <Route path={"/continue-documents"}>{() => <CitizenRoute component={ContinueDocuments} />}</Route>
      <Route path={"/faq"}>{() => <CitizenRoute component={FAQ} />}</Route>
      <Route path={"/feedback"}>{() => <CitizenRoute component={Feedback} />}</Route>
      <Route path={"/chat/:conversationKey"}>{() => <CitizenRoute component={ChatPage} />}</Route>
      <Route path={"/chat"}>{() => <CitizenRoute component={ChatPage} />}</Route>
      <Route path={"/templates"}>{() => <CitizenRoute component={MyTemplates} />}</Route>
      <Route path={"/queue-booking"}>{() => <CitizenRoute component={QueueBooking} />}</Route>
      <Route path={"/digital-license"}>{() => <CitizenRoute component={DigitalLicense} />}</Route>
      <Route path={"/complaints"}>{() => <CitizenRoute component={Complaints} />}</Route>
      <Route path={"/saved-drafts"}>{() => <CitizenRoute component={SavedDrafts} />}</Route>

      {/* Officer Portal (requires officer/governor/committee/admin role) */}
      <Route path={"/officer"}>{() => <OfficerRoute component={OfficerPending} />}</Route>
      <Route path={"/officer/applications/:id"}>{() => <OfficerRoute component={ApplicationDetail} />}</Route>
      <Route path={"/dashboard"}>{() => <OfficerRoute component={ReportsHub} />}</Route>
      <Route path={"/permits"}>{() => <OfficerRoute component={Permits} />}</Route>
      <Route path={"/reports"}>{() => <OfficerRoute component={ReportsHub} />}</Route>
      <Route path={"/executive"}>{() => <OfficerRoute component={Executive} />}</Route>
      <Route path={"/admin"}>{() => <OfficerRoute component={Admin} />}</Route>
      <Route path={"/admin/permissions"}>{() => <OfficerRoute component={PermissionManagement} />}</Route>
      <Route path={"/admin/permission-matrix"}>{() => <OfficerRoute component={PermissionMatrix} />}</Route>
      <Route path={"/admin/audit-log"}>{() => <OfficerRoute component={AuditLog} />}</Route>
      <Route path={"/admin/security-audit"}>{() => <OfficerRoute component={SecurityAuditDashboard} />}</Route>
      <Route path={"/admin/faq"}>{() => <OfficerRoute component={FaqAdmin} />}</Route>
      <Route path={"/admin/api-integrations"}>{() => <OfficerRoute component={ApiIntegrations} />}</Route>
      <Route path={"/admin/ca-config"}>{() => <OfficerRoute component={CaConfig} />}</Route>
      <Route path={"/admin/email-templates"}>{() => <OfficerRoute component={EmailTemplateEditor} />}</Route>
      <Route path="/admin/audit-trail">{() => <OfficerRoute component={AuditTrailDashboard} />}</Route>
      <Route path="/officer/bulk-signing">{() => <OfficerRoute component={BulkDocumentSigning} />}</Route>
      <Route path="/officer/crl-management">{() => <OfficerRoute component={CrlManagement} />}</Route>
      <Route path="/officer/bulk-keys">{() => <OfficerRoute component={BulkKeyProvisioning} />}</Route>
      <Route path="/officer/ca-health">{() => <OfficerRoute component={CaHealthDashboard} />}</Route>
      <Route path={"/admin/verification-dashboard"}>{() => <OfficerRoute component={VerificationDashboard} />}</Route>
      <Route path={"/inspections"}>{() => <OfficerRoute component={SiteInspections} />}</Route>
      <Route path={"/inspections/dashboard"}>{() => <OfficerRoute component={ReportsHub} />}</Route>
      <Route path={"/inspections/report"}>{() => <OfficerRoute component={ReportsHub} />}</Route>
      <Route path={"/inspections/calendar"}>{() => <OfficerRoute component={InspectionCalendar} />}</Route>
      <Route path={"/inspections/recurring"}>{() => <OfficerRoute component={RecurringInspections} />}</Route>
      <Route path={"/inspections/availability"}>{() => <OfficerRoute component={InspectorAvailability} />}</Route>
      <Route path={"/inspections/map"}>{() => <OfficerRoute component={InspectionMapView} />}</Route>
      <Route path={"/inspections/analytics"}>{() => <OfficerRoute component={InspectionAnalytics} />}</Route>
      <Route path={"/permits/renewal"}>{() => <OfficerRoute component={PermitRenewal} />}</Route>
      <Route path={"/officer/permit-templates"}>{() => <OfficerRoute component={PermitConditionTemplates} />}</Route>
      <Route path={"/officer/e-signature"}>{() => <OfficerRoute component={ESignatureManagement} />}</Route>
      <Route path={"/officer/chat/:conversationKey"}>{() => <OfficerRoute component={ChatPage} />}</Route>
      <Route path={"/officer/chat"}>{() => <OfficerRoute component={ChatPage} />}</Route>
      <Route path={"/officer/announcements"}>{() => <OfficerRoute component={Announcements} />}</Route>
      <Route path={"/officer/auto-assign"}>{() => <OfficerRoute component={AutoAssign} />}</Route>
      <Route path={"/officer/sla-monitor"}>{() => <OfficerRoute component={SLAMonitor} />}</Route>
      <Route path={"/officer/batch-verify"}>{() => <OfficerRoute component={BatchVerify} />}</Route>
      <Route path={"/officer/performance"}>{() => <OfficerRoute component={ReportsHub} />}</Route>
      <Route path={"/officer/canned-responses"}>{() => <OfficerRoute component={CannedResponses} />}</Route>
      <Route path={"/officer/scheduled-reports"}>{() => <OfficerRoute component={ReportsHub} />}</Route>
      <Route path={"/officer/verification-stats"}>{() => <OfficerRoute component={VerificationStatsDashboard} />}</Route>
      <Route path={"/officer/unresolved-comments"}>{() => <OfficerRoute component={UnresolvedComments} />}</Route>
      <Route path={"/officer/legal-check-stats"}>{() => <OfficerRoute component={LegalCheckStatsReport} />}</Route>
      <Route path={"/analytics"}>{() => <OfficerRoute component={AnalyticsDashboard} />}</Route>

      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light" switchable>
        <I18nProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
            <OfflineBanner />
          </TooltipProvider>
        </I18nProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
