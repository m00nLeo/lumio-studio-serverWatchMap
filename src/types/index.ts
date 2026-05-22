export type ServerStatus = "online" | "offline" | "warning";
export type PageKey =
  | "dashboard"
  | "servers"
  | "analytics"
  | "alerts"
  | "settings";
export type TimeFilterKey =
  | "last24h"
  | "lastWeek"
  | "lastMonth"
  | "lastYear"
  | "custom";
export type AccentColor = "green" | "red";

export interface Server {
  id: string;
  name: string;
  ip: string;
  country: string;
  city: string;
  countryCode: string;
  imgFlag: string;
  latitude: number;
  longitude: number;
  os: string;
  version: string;
  platform: string;
  arch: string;
  status: ServerStatus;
  createdTime: string;
  lastUpdated: string;
}

export interface ActivityItem {
  id: string;
  serverId: string;
  serverName: string;
  message: string;
  timestamp: string;
  type: string;
  country: string;
  countryCode: string;
  city: string;
  imgFlag: string;
}

export interface CountryStat {
  countryName: string;
  region: string;
  financialTrend: number;
  trafficVolume: string;
  monthlyRequestsRaw: number;
}

export interface CustomRange {
  from: Date | null;
  to: Date | null;
}

export interface DashboardState {
  timeFilter: TimeFilterKey;
  customRange: CustomRange;
  sidebarExpanded: boolean;
  selectedServer: Server | null;
  mapZoom: number;
  currentPage: PageKey;
  setTimeFilter: (filter: TimeFilterKey) => void;
  setCustomRange: (range: CustomRange) => void;
  toggleSidebar: () => void;
  setSelectedServer: (server: Server | null) => void;
  setMapZoom: (zoom: number) => void;
  setCurrentPage: (page: PageKey) => void;
}
