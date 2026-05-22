import { useDashboardStore } from "../../store/dashboardStore";
import type { PageKey } from "../../types";
import {
  LayoutDashboard,
  Server,
  BarChart3,
  Bell,
  Settings,
  ChevronLeft,
  ChevronRight,
  LucideProps,
} from "lucide-react";

interface NavItem {
  icon: React.ComponentType<LucideProps>;
  label: string;
  page: PageKey;
}

const navItems: NavItem[] = [
  { icon: LayoutDashboard, label: "Dashboard", page: "dashboard" },
  { icon: Server, label: "Servers", page: "servers" },
  { icon: BarChart3, label: "Analytics", page: "analytics" },
  { icon: Bell, label: "Alerts", page: "alerts" },
  { icon: Settings, label: "Settings", page: "settings" },
];

interface SidebarProps {
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export default function Sidebar({ mobileOpen, onMobileClose }: SidebarProps) {
  const expanded = useDashboardStore((state) => state.sidebarExpanded);
  const toggleSidebar = useDashboardStore((state) => state.toggleSidebar);
  const currentPage = useDashboardStore((state) => state.currentPage);
  const setCurrentPage = useDashboardStore((state) => state.setCurrentPage);

  const handleNav = (page: PageKey) => {
    setCurrentPage(page);
    onMobileClose();
  };

  return (
    <div
      className={[
        "fixed lg:relative inset-y-0 left-0 z-50 lg:z-auto",
        expanded ? "w-64" : "lg:w-16 w-64",
        mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        "bg-[var(--bg-surface)] border-r border-[var(--border)] flex flex-col",
        "transition-all duration-300 ease-in-out",
        "flex-shrink-0",
      ].join(" ")}
    >
      <div className="h-16 flex items-center px-4 border-b border-[var(--border)]">
        <Server className="w-6 h-6 text-[var(--accent)] flex-shrink-0" />
        {(expanded || mobileOpen) && (
          <span className="ml-3 font-bold text-lg text-[var(--text-primary)] whitespace-nowrap">
            ServerWatch
          </span>
        )}
        {/* Close button on mobile */}
        {mobileOpen && (
          <button
            onClick={onMobileClose}
            className="ml-auto p-1 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-card)] lg:hidden"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 py-4 px-2 space-y-1">
        {navItems.map((item) => {
          const isActive = currentPage === item.page;
          return (
            <button
              key={item.label}
              onClick={() => handleNav(item.page)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                isActive
                  ? "bg-[var(--accent)] text-white"
                  : "text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
              }`}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {(expanded || mobileOpen) && (
                <span className="text-sm font-medium">{item.label}</span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Collapse toggle — desktop only */}
      <div className="p-2 border-t border-[var(--border)] hidden lg:block">
        <button
          onClick={toggleSidebar}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)] transition-colors"
        >
          {expanded ? (
            <>
              <ChevronLeft className="w-5 h-5 flex-shrink-0" />
              <span className="text-sm font-medium">Collapse</span>
            </>
          ) : (
            <ChevronRight className="w-5 h-5 flex-shrink-0 mx-auto" />
          )}
        </button>
      </div>
    </div>
  );
}
