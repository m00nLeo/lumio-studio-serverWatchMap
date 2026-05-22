import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";
import type { Server } from "../../../types";

interface PlatformChartProps {
  servers: Server[];
}

interface PlatformDataPoint {
  name: string;
  value: number;
}

const platformColors: Record<string, string> = {
  Nginx: "#22d3ee",
  Apache: "#3b82f6",
  IIS: "#8b5cf6",
  Caddy: "#f97316",
  LiteSpeed: "#22c55e",
};

export default function PlatformChart({ servers }: PlatformChartProps) {
  const platformCounts: Record<string, number> = {};
  servers.forEach((s) => {
    platformCounts[s.platform] = (platformCounts[s.platform] || 0) + 1;
  });

  const data: PlatformDataPoint[] = Object.entries(platformCounts).map(
    ([name, value]) => ({
      name,
      value,
    }),
  );

  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-5">
      <h3 className="font-semibold text-[var(--text-primary)] mb-4">
        Platform Distribution
      </h3>
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={90}
            paddingAngle={4}
            dataKey="value"
          >
            {data.map((entry, idx) => (
              <Cell key={idx} fill={platformColors[entry.name] || "#6366f1"} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: "var(--bg-surface)",
              border: "1px solid var(--border)",
              borderRadius: "8px",
              color: "var(--text-primary)",
            }}
          />
          <Legend
            verticalAlign="bottom"
            height={36}
            formatter={(value: string) => (
              <span className="text-sm text-[var(--text-secondary)]">
                {value}
              </span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
