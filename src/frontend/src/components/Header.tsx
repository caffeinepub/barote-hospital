import { Input } from "@/components/ui/input";
import { Bell, Menu, Search } from "lucide-react";
import type { Page } from "../types";

const PAGE_TITLES: Record<Page, string> = {
  dashboard: "Dashboard",
  patients: "Patients",
  appointments: "Appointments",
  consultations: "Consultations",
  prescriptions: "Prescriptions",
  medicineCatalog: "Medicine Catalog",
  lab: "Lab & Diagnostics",
  billing: "Billing",
  staff: "Staff Management",
};

interface HeaderProps {
  onMenuClick: () => void;
  activePage: Page;
}

export default function Header({ onMenuClick, activePage }: HeaderProps) {
  return (
    <header className="no-print sticky top-0 z-10 flex h-16 items-center gap-4 border-b border-border bg-card px-4 md:px-6 shadow-xs">
      {/* Mobile hamburger */}
      <button
        type="button"
        data-ocid="nav.menu.button"
        className="lg:hidden p-2 rounded-lg hover:bg-muted transition-colors"
        onClick={onMenuClick}
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Page title */}
      <h1 className="text-base font-semibold text-foreground hidden sm:block">
        {PAGE_TITLES[activePage]}
      </h1>

      {/* Search */}
      <div className="flex-1 max-w-xs ml-auto sm:ml-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            data-ocid="header.search_input"
            placeholder="Search..."
            className="pl-9 h-9 text-sm bg-muted border-0 focus-visible:ring-1"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          className="relative p-2 rounded-lg hover:bg-muted transition-colors"
          aria-label="Notifications"
        >
          <Bell className="h-5 w-5 text-muted-foreground" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-pink-400" />
        </button>

        <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-border">
          <div className="h-8 w-8 rounded-full bg-pink-400 flex items-center justify-center">
            <span className="text-xs font-bold text-white">AB</span>
          </div>
          <div className="hidden md:block">
            <p className="text-xs font-semibold text-foreground leading-tight">
              Dr. Ashish R. Barote
            </p>
            <p className="text-[10px] text-muted-foreground">Gynecologist</p>
          </div>
        </div>
      </div>
    </header>
  );
}
