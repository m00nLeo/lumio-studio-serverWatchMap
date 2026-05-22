import type { Server } from "../../../types";

interface ArchChartProps {
  servers: Server[];
}

const archColors: Record<string, string> = {
  x64: "#3b82f6",
  arm64: "#8b5cf6",
  x86: "#6b7280",
};

export default function ArchChart({ servers }: ArchChartProps) {
  const archCounts: Record<string, number> = {};
  servers.forEach((s) => {
    archCounts[s.arch] = (archCounts[s.arch] || 0) + 1;
  });

  const total = servers.length;

  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-5 h-full">
      <h3 className="font-semibold text-[var(--text-primary)] mb-4">
        Architecture
      </h3>
      <div className="space-y-3">
        {Object.entries(archCounts)
          .sort((a, b) => b[1] - a[1])
          .map(([arch, count]) => {
            const pct = ((count / total) * 100).toFixed(0);
            return (
              <div key={arch}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-mono text-[var(--text-primary)]">
                    {arch}
                  </span>
                  <span className="text-[var(--text-secondary)]">
                    {count} ({pct}%)
                  </span>
                </div>
                <div className="w-full h-2 bg-[var(--bg-primary)] rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: archColors[arch] || "#6366f1",
                    }}
                  />
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
}
