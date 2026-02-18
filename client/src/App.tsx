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
import DashboardLayout from "./components/DashboardLayout";

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  return (
    <DashboardLayout>
      <Component />
    </DashboardLayout>
  );
}

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/apply"}>{() => <ProtectedRoute component={Apply} />}</Route>
      <Route path={"/applications"}>{() => <ProtectedRoute component={Applications} />}</Route>
      <Route path={"/apply/:serviceType"}>{() => <ProtectedRoute component={ApplicationForm} />}</Route>
      <Route path={"/applications/:id"}>{() => <ProtectedRoute component={ApplicationDetail} />}</Route>
      <Route path={"/officer"}>{() => <ProtectedRoute component={OfficerPending} />}</Route>
      <Route path={"/dashboard"}>{() => <ProtectedRoute component={Dashboard} />}</Route>
      <Route path={"/payments"}>{() => <ProtectedRoute component={Payments} />}</Route>
      <Route path={"/notifications"}>{() => <ProtectedRoute component={Notifications} />}</Route>
      <Route path={"/admin"}>{() => <ProtectedRoute component={Admin} />}</Route>
      <Route path={"/permits"}>{() => <ProtectedRoute component={Permits} />}</Route>
      <Route path={"/forest-ai"}>{() => <ProtectedRoute component={ForestAI} />}</Route>
      <Route path={"/reports"}>{() => <ProtectedRoute component={Reports} />}</Route>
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
          </TooltipProvider>
        </I18nProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
