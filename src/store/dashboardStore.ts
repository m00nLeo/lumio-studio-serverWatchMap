import { create } from "zustand";
import type { DashboardState } from "../types";

export const useDashboardStore = create<DashboardState>((set) => ({
  timeFilter: "last24h",
  customRange: { from: null, to: null },
  sidebarExpanded: true,
  selectedServer: null,
  mapZoom: 1.2,
  currentPage: "dashboard",

  setTimeFilter: (filter) => set({ timeFilter: filter }),
  setCustomRange: (range) => set({ customRange: range }),
  toggleSidebar: () =>
    set((state) => {
      const newState = !state.sidebarExpanded;
      localStorage.setItem("sidebarExpanded", JSON.stringify(newState));
      return { sidebarExpanded: newState };
    }),
  setSelectedServer: (server) => set({ selectedServer: server }),
  setMapZoom: (zoom) => set({ mapZoom: zoom }),
  setCurrentPage: (page) => set({ currentPage: page }),
}));
