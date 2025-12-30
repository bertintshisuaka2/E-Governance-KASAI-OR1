import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import DashboardLayout from "./components/DashboardLayout";
import AuthGate from "./components/AuthGate";

// Pages
import Home from "./pages/Home";
import Gouvernorat from "./pages/Gouvernorat";
import Recettes from "./pages/Recettes";
import Agriculture from "./pages/Agriculture";
import Education from "./pages/Education";
import Health from "./pages/Health";
import Employment from "./pages/Employment";
import Roadmap from "./pages/Roadmap";
import Partnerships from "./pages/Partnerships";
import Meetings from "./pages/Meetings";
import PhoneCalls from "./pages/PhoneCalls";
import Trips from "./pages/Trips";
import CitizenPortal from "./pages/CitizenPortal";
import Budget from "./pages/Budget";
import Announcements from "./pages/Announcements";
import Messaging from "./pages/Messaging";
import Analytics from "./pages/Analytics";
import Peages from "./pages/Peages";
import Entites from "./pages/Entites";
import Documentation from "./pages/Documentation";
import UserManagement from "./pages/UserManagement";

function Router() {
  return (
    <DashboardLayout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/gouvernorat" component={Gouvernorat} />
        <Route path="/recettes" component={Recettes} />
        <Route path="/agriculture" component={Agriculture} />
        <Route path="/education" component={Education} />
        <Route path="/health" component={Health} />
        <Route path="/employment" component={Employment} />
        <Route path="/roadmap" component={Roadmap} />
        <Route path="/partnerships" component={Partnerships} />
        <Route path="/meetings" component={Meetings} />
        <Route path="/phone-calls" component={PhoneCalls} />
        <Route path="/trips" component={Trips} />
        <Route path="/citizen-portal" component={CitizenPortal} />
        <Route path="/budget" component={Budget} />
        <Route path="/announcements" component={Announcements} />
        <Route path="/messaging" component={Messaging} />
        <Route path="/analytics" component={Analytics} />
        <Route path="/peages" component={Peages} />
        <Route path="/entites" component={Entites} />
        <Route path="/users" component={UserManagement} />
        <Route path="/404" component={NotFound} />
        <Route component={NotFound} />
      </Switch>
    </DashboardLayout>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <AuthGate>
            <Switch>
              <Route path="/documentation" component={Documentation} />
              <Route>
                <Router />
              </Route>
            </Switch>
          </AuthGate>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
