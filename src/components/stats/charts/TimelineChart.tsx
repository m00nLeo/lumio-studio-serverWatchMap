import { useMemo } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import {
  subDays,
  subHours,
  subWeeks,
  format,
  eachDayOfInterval,
  differenceInDays,
  startOfWeek,
} from "date-fns";
import { useDashboardStore } from "../../../store/dashboardStore";
import type { Server } from "../../../types";

interface TimelineChartProps {
  servers: Server[];
}

interface DataPoint {
  date: string;
  total: number;
  new: number;
}

function seeded(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

function hourlyLoad(hour: number): number {
  if (hour >= 2 && hour <= 5) return 0.8;
  if (hour >= 6 && hour <= 7) return 0.86;
  if (hour >= 8 && hour <= 11) return 0.93;
  if (hour >= 12 && hour <= 13) return 0.91;
  if (hour >= 14 && hour <= 17) return 0.95;
  if (hour >= 18 && hour <= 20) return 0.89;
  if (hour >= 21 && hour <= 23) return 0.84;
  return 0.82;
}

function weekdayLoad(dayOfWeek: number): number {
  const map = [0.83, 0.92, 0.95, 0.94, 0.93, 0.88, 0.85];
  return map[dayOfWeek] ?? 0.9;
}

function growthLoad(index: number, total: number): number {
  return 0.72 + (index / Math.max(total - 1, 1)) * 0.25;
}

function newServersAt(seed: number, filter: string): number {
  const r = seeded(seed + 7777);
  if (filter === "last24h") return r > 0.94 ? 1 : 0;
  if (filter === "lastWeek")
    return r > 0.8 ? Math.floor(seeded(seed + 1) * 3) + 1 : 0;
  if (filter === "lastYear")
    return r > 0.65 ? Math.floor(seeded(seed + 2) * 8) + 1 : 0;
  return r > 0.72 ? Math.floor(seeded(seed + 3) * 5) + 1 : 0;
}

function genHourly(serverCount: number): DataPoint[] {
  const now = new Date();
  return Array.from({ length: 24 }, (_, i) => {
    const date = subHours(now, 23 - i);
    const hour = date.getHours();
    const seed = Math.floor(date.getTime() / 3_600_000);
    const noise = seeded(seed) * 0.06 - 0.03;
    const total = Math.round(
      serverCount * Math.min(1, hourlyLoad(hour) + noise),
    );
    return {
      date: format(date, "HH:00"),
      total,
      new: newServersAt(seed, "last24h"),
    };
  });
}

function genDaily(serverCount: number, days: number): DataPoint[] {
  const now = new Date();
  return Array.from({ length: days }, (_, i) => {
    const date = subDays(now, days - 1 - i);
    const seed = Math.floor(date.getTime() / 86_400_000);
    const noise = seeded(seed) * 0.07 - 0.035;
    const load = weekdayLoad(date.getDay());
    const total = Math.round(serverCount * Math.min(1, load + noise));
    const filter = days <= 7 ? "lastWeek" : "lastMonth";
    return {
      date: format(date, "MMM dd"),
      total,
      new: newServersAt(seed, filter),
    };
  });
}

function genWeekly(serverCount: number): DataPoint[] {
  const now = new Date();
  return Array.from({ length: 52 }, (_, i) => {
    const date = subWeeks(startOfWeek(now), 51 - i);
    const seed = Math.floor(date.getTime() / (7 * 86_400_000));
    const noise = seeded(seed) * 0.06 - 0.03;
    const load = growthLoad(i, 52);
    const total = Math.round(serverCount * Math.min(1, load + noise));
    return {
      date: format(date, "MMM yy"),
      total,
      new: newServersAt(seed, "lastYear"),
    };
  });
}

function genCustomRange(
  serverCount: number,
  from: Date,
  to: Date,
): DataPoint[] {
  const days = eachDayOfInterval({ start: from, end: to });
  return days.map((date) => {
    const seed = Math.floor(date.getTime() / 86_400_000);
    const noise = seeded(seed) * 0.07 - 0.035;
    const load = weekdayLoad(date.getDay());
    const total = Math.round(serverCount * Math.min(1, load + noise));
    return {
      date: format(date, "MMM dd"),
      total,
      new: newServersAt(seed, "custom"),
    };
  });
}

export default function TimelineChart({ servers }: TimelineChartProps) {
  const timeFilter = useDashboardStore((state) => state.timeFilter);
  const customRange = useDashboardStore((state) => state.customRange);

  const data = useMemo((): DataPoint[] => {
    const n = servers.length;
    if (timeFilter === "last24h") return genHourly(n);
    if (timeFilter === "lastWeek") return genDaily(n, 7);
    if (timeFilter === "lastMonth") return genDaily(n, 30);
    if (timeFilter === "lastYear") return genWeekly(n);
    if (timeFilter === "custom" && customRange.from && customRange.to)
      return genCustomRange(n, customRange.from, customRange.to);
    return genDaily(n, 7);
  }, [timeFilter, customRange.from, customRange.to, servers.length]);

  const rangeLabel = useMemo((): string | null => {
    if (timeFilter === "custom" && customRange.from && customRange.to) {
      const days = differenceInDays(customRange.to, customRange.from) + 1;
      return `${format(customRange.from, "MMM d")} – ${format(customRange.to, "MMM d")} (${days}d)`;
    }
    return null;
  }, [timeFilter, customRange.from, customRange.to]);

  const xInterval = data.length <= 24 ? 2 : data.length <= 30 ? 4 : 7;

  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-[var(--text-primary)]">
          Server Timeline
        </h3>
        {rangeLabel && (
          <span className="text-xs text-[var(--text-secondary)] bg-[var(--bg-primary)] px-2 py-1 rounded-md">
            {rangeLabel}
          </span>
        )}
      </div>
      <ResponsiveContainer width="100%" height={250}>
        <AreaChart
          data={data}
          margin={{ top: 4, right: 4, bottom: 0, left: 0 }}
        >
          <defs>
            <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#6366f1" stopOpacity={0.02} />
            </linearGradient>
            <linearGradient id="colorNew" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.5} />
              <stop offset="95%" stopColor="#22d3ee" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis
            dataKey="date"
            stroke="var(--text-secondary)"
            fontSize={11}
            interval={xInterval}
            tick={{ fill: "var(--text-secondary)" }}
          />
          <YAxis
            stroke="var(--text-secondary)"
            fontSize={11}
            tick={{ fill: "var(--text-secondary)" }}
            width={32}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "var(--bg-surface)",
              border: "1px solid var(--border)",
              borderRadius: "8px",
              color: "var(--text-primary)",
              fontSize: 12,
            }}
          />
          <Legend
            verticalAlign="top"
            align="right"
            height={24}
            formatter={(value: string) => (
              <span className="text-[11px] text-[var(--text-secondary)]">
                {value === "total" ? "Online" : "Deployed"}
              </span>
            )}
          />
          <Area
            type="monotone"
            dataKey="total"
            stroke="#6366f1"
            fillOpacity={1}
            fill="url(#colorTotal)"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
          />
          <Area
            type="monotone"
            dataKey="new"
            stroke="#22d3ee"
            fillOpacity={1}
            fill="url(#colorNew)"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
