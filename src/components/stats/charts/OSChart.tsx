import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import type { Server } from "../../../types";

interface OSChartProps {
  servers: Server[];
}

interface OSDataPoint {
  name: string;
  count: number;
  percentage: string;
}

const osColors: Record<string, string> = {
  Ubuntu: "#f97316",
  CentOS: "#3b82f6",
  Debian: "#ef4444",
  "Windows Server": "#8b5cf6",
  Alpine: "#22d3ee",
};

export default function OSChart({ servers }: OSChartProps) {
  const osCounts: Record<string, number> = {};
  servers.forEach((s) => {
    osCounts[s.os] = (osCounts[s.os] || 0) + 1;
  });

  const data: OSDataPoint[] = Object.entries(osCounts)
    .map(([name, count]) => ({
      name,
      count,
      percentage: ((count / servers.length) * 100).toFixed(0),
    }))
    .sort((a, b) => b.count - a.count);

  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-5">
      <h3 className="font-semibold text-[var(--text-primary)] mb-4">
        OS Distribution
      </h3>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} layout="vertical" margin={{ left: 20 }}>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="var(--border)"
            horizontal={false}
          />
          <XAxis type="number" stroke="var(--text-secondary)" fontSize={12} />
          <YAxis
            dataKey="name"
            type="category"
            stroke="var(--text-secondary)"
            fontSize={12}
            width={100}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "var(--bg-surface)",
              border: "1px solid var(--border)",
              borderRadius: "8px",
              color: "var(--text-primary)",
            }}
          />
          <Bar dataKey="count" radius={[0, 6, 6, 0]} barSize={24}>
            {data.map((entry, idx) => (
              <Cell key={idx} fill={osColors[entry.name] || "#6366f1"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
