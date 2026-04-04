import { Toaster } from "@/components/ui/sonner";
import { useState } from "react";
import Header from "./components/Header";
import OfflineBanner from "./components/OfflineBanner";
import Sidebar from "./components/Sidebar";
import Appointments from "./pages/Appointments";
import Billing from "./pages/Billing";
import Consultations from "./pages/Consultations";
import Dashboard from "./pages/Dashboard";
import LabOrders from "./pages/LabOrders";
import MedicineCatalog from "./pages/MedicineCatalog";
import Patients from "./pages/Patients";
import Prescriptions from "./pages/Prescriptions";
import Staff from "./pages/Staff";
import type { Page } from "./types";

export default function App() {
  const [activePage, setActivePage] = useState<Page>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  function renderPage() {
    switch (activePage) {
      case "dashboard":
        return <Dashboard onNavigate={setActivePage} />;
      case "patients":
        return <Patients />;
      case "appointments":
        return <Appointments />;
      case "consultations":
        return <Consultations onNavigate={setActivePage} />;
      case "prescriptions":
        return <Prescriptions />;
      case "medicineCatalog":
        return <MedicineCatalog />;
      case "lab":
        return <LabOrders />;
      case "billing":
        return <Billing />;
      case "staff":
        return <Staff />;
      default:
        return <Dashboard onNavigate={setActivePage} />;
    }
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Mobile overlay */}
      {sidebarOpen && (
        // biome-ignore lint/a11y/useKeyWithClickEvents: overlay backdrop
        <div
          role="presentation"
          className="fixed inset-0 z-20 bg-black/40 lg:hidden no-print"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`
          fixed inset-y-0 left-0 z-30 w-64 transform transition-transform duration-300 ease-in-out
          lg:relative lg:translate-x-0 no-print
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        <Sidebar
          activePage={activePage}
          onNavigate={(page) => {
            setActivePage(page);
            setSidebarOpen(false);
          }}
        />
      </div>

      {/* Main content */}
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        <Header
          onMenuClick={() => setSidebarOpen(true)}
          activePage={activePage}
        />
        <OfflineBanner />
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {renderPage()}
        </main>

        {/* Footer */}
        <footer className="no-print border-t border-border bg-card px-6 py-3 text-center text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} Barote Hospital &mdash; Gynecologist
          Hospital. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-foreground"
          >
            caffeine.ai
          </a>
        </footer>
      </div>

      <Toaster richColors position="top-right" />
    </div>
  );
}
