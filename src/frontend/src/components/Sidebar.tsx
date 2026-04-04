import {
  CalendarDays,
  FileText,
  FlaskConical,
  Heart,
  LayoutDashboard,
  Pill,
  Receipt,
  Stethoscope,
  UserCog,
  Users,
} from "lucide-react";
import type { Page } from "../types";

const navItems: { id: Page; label: string; icon: React.ElementType }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "patients", label: "Patients", icon: Users },
  { id: "appointments", label: "Appointments", icon: CalendarDays },
  { id: "consultations", label: "Consultations", icon: Stethoscope },
  { id: "prescriptions", label: "Prescriptions", icon: FileText },
  { id: "medicineCatalog", label: "Medicine Catalog", icon: Pill },
  { id: "lab", label: "Lab & Diagnostics", icon: FlaskConical },
  { id: "billing", label: "Billing", icon: Receipt },
  { id: "staff", label: "Staff", icon: UserCog },
];

interface SidebarProps {
  activePage: Page;
  onNavigate: (page: Page) => void;
}

export default function Sidebar({ activePage, onNavigate }: SidebarProps) {
  return (
    <aside
      className="flex h-full flex-col"
      style={{
        background: "linear-gradient(180deg, #F6D7D7 0%, #F2CACA 100%)",
      }}
    >
      {/* Brand header */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-pink-200">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm flex-shrink-0">
          <img
            src="/assets/generated/barote-hospital-logo.dim_200x200.png"
            alt="Barote Hospital logo"
            className="h-8 w-8 rounded-lg object-cover"
          />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-bold text-gray-800 leading-tight truncate">
            Barote Hospital
          </p>
          <p className="text-[11px] text-pink-600 font-medium">
            Gynecologist Hospital
          </p>
        </div>
      </div>

      {/* Doctor profile */}
      <div className="mx-3 mt-4 mb-2 rounded-xl bg-white/50 px-3 py-3 flex items-center gap-3">
        <div className="h-9 w-9 rounded-full bg-pink-400 flex items-center justify-center flex-shrink-0">
          <Heart className="h-4 w-4 text-white" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-gray-800 truncate">
            Dr. Ashish R. Barote
          </p>
          <p className="text-[11px] text-gray-500">Gynecologist</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-0.5">
        <p className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-pink-500">
          Main Menu
        </p>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              type="button"
              key={item.id}
              data-ocid={`nav.${item.id}.link`}
              onClick={() => onNavigate(item.id)}
              className={`
                w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all
                ${
                  isActive
                    ? "bg-white shadow-sm text-gray-900 font-semibold"
                    : "text-gray-700 hover:bg-white/60 hover:text-gray-900"
                }
              `}
            >
              <Icon
                className={`h-4 w-4 flex-shrink-0 ${
                  isActive ? "text-pink-500" : "text-gray-500"
                }`}
              />
              {item.label}
              {isActive && (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-pink-400" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="px-3 pb-4 border-t border-pink-200 pt-3">
        <p className="text-center text-[10px] text-pink-400 font-medium">
          Barote Hospital &copy; {new Date().getFullYear()}
        </p>
      </div>
    </aside>
  );
}
