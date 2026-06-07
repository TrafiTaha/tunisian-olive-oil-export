import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import Dashboard from "@/pages/Dashboard";
import Shipments from "@/pages/Shipments";
import Compliance from "@/pages/Compliance";
import Lab from "@/pages/Lab";
import Logistics from "@/pages/Logistics";
import Manager from "@/pages/Manager";
import Mills from "@/pages/Mills";
import Exporters from "@/pages/Exporters";
import Analytics from "@/pages/Analytics";
import Alerts from "@/pages/Alerts";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Dashboard} />
      <Route path={"/dashboard"} component={Dashboard} />
      <Route path={"/shipments"} component={Shipments} />
      <Route path={"/compliance"} component={Compliance} />
      <Route path={"/lab"} component={Lab} />
      <Route path={"/logistics"} component={Logistics} />
      <Route path={"/manager"} component={Manager} />
      <Route path={"/mills"} component={Mills} />
      <Route path={"/exporters"} component={Exporters} />
      <Route path={"/analytics"} component={Analytics} />
      <Route path={"/alerts"} component={Alerts} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
