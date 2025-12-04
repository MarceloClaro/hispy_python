import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import OSINT from "./pages/OSINT";
import Tracking from "./pages/Tracking";

import Database from "./pages/Database";
import Forensic from "./pages/Forensic";
import Capture from "./pages/Capture";
import CaptureManager from "./pages/CaptureManager";
import CaptureViewer from "@/pages/CaptureViewer";
import CPFSearch from "@/pages/CPFSearch";
import AdminPanel from "@/pages/AdminPanel";
import AgentsDashboard from "@/pages/AgentsDashboard";
import Videos from "@/pages/Videos";



function Router() {
  return (
    <Switch>
      {/* Public capture route (no Layout) */}
      <Route path="/capture/:token" component={Capture} />
      
      {/* Protected routes with Layout */}
      <Route path="/">
        <Layout><Home /></Layout>
      </Route>
      <Route path="/osint">
        <Layout><OSINT /></Layout>
      </Route>
      <Route path="/tracking">
        <Layout><Tracking /></Layout>
      </Route>


      <Route path="/data">
        <Layout><Database /></Layout>
      </Route>
      <Route path="/forensic">
        <Layout><Forensic /></Layout>
      </Route>
      <Route path="/capture-manager">
        <Layout><CaptureManager /></Layout>
      </Route>
      <Route path="/capture-viewer">
        <Layout><CaptureViewer /></Layout>
      </Route>
      <Route path="/cpf">
        <Layout><CPFSearch /></Layout>
      </Route>
      <Route path="/admin">
        <Layout><AdminPanel /></Layout>
      </Route>
      <Route path="/agents-dashboard">
        <Layout><AgentsDashboard /></Layout>
      </Route>
      <Route path="/videos">
        <Layout><Videos /></Layout>
      </Route>

      <Route path="/404">
        <Layout><NotFound /></Layout>
      </Route>
      <Route>
        <Layout><NotFound /></Layout>
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster position="top-right" toastOptions={{
            className: "bg-card border-primary/30 text-foreground font-mono",
          }} />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
