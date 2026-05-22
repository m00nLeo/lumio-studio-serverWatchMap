import { useState, useMemo } from "react";
import { mockServers } from "./data/mockServers";
import { mockActivity } from "./data/mockActivity";
import { useDashboardStore } from "./store/dashboardStore";
import DashboardLayout from "./components/layout/DashboardLayout";
import KPICard from "./components/stats/KPICard";
import WorldMap from "./components/map/WorldMap";
import ActivityFeed from "./components/activity/ActivityFeed";
import TimeFilter from "./components/filters/TimeFilter";
import OSChart from "./components/stats/charts/OSChart";
import PlatformChart from "./components/stats/charts/PlatformChart";
import ArchChart from "./components/stats/charts/ArchChart";
import TimelineChart from "./components/stats/charts/TimelineChart";
import ComingSoon from "./pages/ComingSoon";
import type { Server, ActivityItem } from "./types";

function App() {
  const [servers] = useState<Server[]>(mockServers);
  const [activity] = useState<ActivityItem[]>(mockActivity);
  const [searchQuery, setSearchQuery] = useState("");

  const currentPage = useDashboardStore((s) => s.currentPage);
  const timeFilter = useDashboardStore((s) => s.timeFilter);
  const customRange = useDashboardStore((s) => s.customRange);

  const filteredServers = searchQuery.trim()
    ? servers.filter(
        (s) =>
          s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.ip.includes(searchQuery) ||
          s.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.countryCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.os.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : servers;

  const now = useMemo(() => new Date(), [timeFilter]);

  const timeFilteredServers = useMemo((): Server[] => {
    if (timeFilter === "custom") {
      if (customRange.from && customRange.to) {
        return filteredServers.filter((s) => {
          const d = new Date(s.lastUpdated);
          return d >= customRange.from! && d <= customRange.to!;
        });
      }
      return filteredServers;
    }
    const MS_PER_DAY = 86_400_000;
    const cutoffs: Record<string, number> = {
      last24h: 1 * MS_PER_DAY,
      lastWeek: 7 * MS_PER_DAY,
      lastMonth: 30 * MS_PER_DAY,
      lastYear: 365 * MS_PER_DAY,
    };
    const offset = cutoffs[timeFilter];
    if (!offset) return filteredServers;
    const cutoff = new Date(now.getTime() - offset);
    return filteredServers.filter((s) => new Date(s.lastUpdated) >= cutoff);
  }, [filteredServers, timeFilter, customRange, now]);

  const onlineCount = filteredServers.filter(
    (s) => s.status === "online",
  ).length;
  const offlineCount = filteredServers.filter(
    (s) => s.status === "offline",
  ).length;
  const uptime = filteredServers.length
    ? ((onlineCount / filteredServers.length) * 100).toFixed(1)
    : "0.0";

  if (currentPage !== "dashboard") {
    return (
      <DashboardLayout
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      >
        <ComingSoon />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout searchQuery={searchQuery} onSearchChange={setSearchQuery}>
      <div className="p-4 lg:p-6 space-y-6">
        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard
            label={searchQuery.trim() ? "Matched Servers" : "Total Servers"}
            value={filteredServers.length}
            trend={searchQuery.trim() ? `of ${servers.length} total` : "+12%"}
            trendUp={true}
            icon="server"
          />
          <KPICard
            label="Online"
            value={onlineCount}
            trend="+5%"
            trendUp={true}
            icon="activity"
            accent="green"
          />
          <KPICard
            label="Offline"
            value={offlineCount}
            trend="-2%"
            trendUp={false}
            icon="alert"
            accent="red"
          />
          <KPICard
            label="Avg. Uptime"
            value={`${uptime}%`}
            trend="+0.3%"
            trendUp={true}
            icon="trending"
          />
        </div>

        {/* Map + Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <WorldMap servers={filteredServers} />
          </div>
          <div className="lg:col-span-1">
            <ActivityFeed activity={activity} searchQuery={searchQuery} />
          </div>
        </div>

        {/* Time Filter */}
        <TimeFilter />

        {/* Charts — OSChart and PlatformChart react to the active time filter */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <OSChart servers={timeFilteredServers} />
          <PlatformChart servers={timeFilteredServers} />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <TimelineChart servers={filteredServers} />
          </div>
          <div className="lg:col-span-1">
            <ArchChart servers={timeFilteredServers} />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default App;
