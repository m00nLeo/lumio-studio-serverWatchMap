import { LayoutDashboard, Hammer, Cog } from "lucide-react";
import { useDashboardStore } from "../store/dashboardStore";
import type { PageKey } from "../types";

const PAGE_LABELS: Record<Exclude<PageKey, "dashboard">, string> = {
  servers: "Servers",
  analytics: "Analytics",
  alerts: "Alerts",
  settings: "Settings",
};

export default function ComingSoon() {
  const currentPage = useDashboardStore((s) => s.currentPage);
  const setCurrentPage = useDashboardStore((s) => s.setCurrentPage);

  const label =
    currentPage !== "dashboard"
      ? PAGE_LABELS[currentPage as Exclude<PageKey, "dashboard">]
      : "";

  return (
    <div className="flex-1 flex items-center justify-center min-h-full p-8">
      <div className="flex flex-col items-center gap-6 text-center max-w-md">
        {/* Warning icon cluster */}
        <div className="relative">
          <div className="w-24 h-24 rounded-full bg-yellow-500/10 flex items-center justify-center shadow-lg shadow-yellow-500/50">
            <Cog className="w-12 h-12 text-yellow-500 animate-spin [animation-duration:5s]" />
          </div>
          <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-[var(--bg-surface)] border border-[var(--border)] flex items-center justify-center">
            <Hammer className="w-4 h-4 text-[var(--text-secondary)]" />
          </div>
        </div>

        {/* Heading */}
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">
            {label} — Coming Soon
          </h1>
          <p className="text-[var(--text-secondary)] text-sm leading-relaxed">
            This page is currently under construction. We're working hard to
            bring you something great. Check back soon!
          </p>
        </div>

        {/* Status badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-yellow-500/10 border border-yellow-500/20">
          <span className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse" />
          <span className="text-xs font-medium text-yellow-500">
            In Progress
          </span>
        </div>

        {/* Back button */}
        <button
          onClick={() => setCurrentPage("dashboard")}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--accent)] text-white text-sm font-medium hover:opacity-90 active:scale-95 transition-all"
        >
          <LayoutDashboard className="w-4 h-4" />
          Back to Dashboard
        </button>
      </div>
    </div>
  );
}
