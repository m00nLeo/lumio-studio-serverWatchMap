import { countryStats } from "../../data/mockCountryStats";
import { flagImages } from "../../data/flagImages";
import type { ServerCluster, CountryServerEntry } from "../../types/mapTypes";

interface CountryInfraPanelProps {
  selectedCluster: ServerCluster | null;
  sortedCountries: CountryServerEntry[];
  countryServerMap: Record<string, CountryServerEntry>;
  maxServers: number;
  onClose: () => void;
}

export default function CountryInfraPanel({
  selectedCluster,
  sortedCountries,
  countryServerMap,
  maxServers,
  onClose,
}: CountryInfraPanelProps) {
  if (!selectedCluster) return null;
  const selectedCC = selectedCluster.countryCode;

  return (
    <div className="animate-fade-in absolute top-0 right-0 h-full w-[290px] bg-[var(--bg-surface)] border-l border-[var(--border)] z-10 flex flex-col overflow-hidden">
      <div className="px-4 pt-[14px] pb-3 border-b border-[var(--border)] flex items-start justify-between shrink-0">
        <div>
          <p className="text-[10px] text-[var(--text-secondary)] mb-0.5 uppercase tracking-[0.07em]">
            Global Server Infrastructure
          </p>
          <p className="text-2xl font-bold text-[var(--text-primary)] leading-[1.1]">
            {sortedCountries.reduce((sum, c) => sum + c.total, 0)} Servers
          </p>
        </div>
        <button
          onClick={onClose}
          className="bg-transparent border-none cursor-pointer text-[var(--text-secondary)] text-[20px] leading-none px-1.5 py-0.5"
          aria-label="Close panel"
        >
          ×
        </button>
      </div>

      <div className="overflow-y-auto flex-1 py-1">
        {sortedCountries.map((entry) => {
          const cc = entry.countryCode;
          const stats = countryStats[cc];
          const trend = stats?.financialTrend ?? 0;
          const trendPos = trend >= 0;
          const trendColor = trendPos ? "#4ade80" : "#f87171";
          const barPct = Math.round((entry.total / maxServers) * 100);
          const isSelected = cc === selectedCC;
          const flag = entry.imgFlag;

          return (
            <div
              key={cc}
              className={`px-4 py-[10px] transition-colors border-l-[3px] ${
                isSelected
                  ? "bg-[var(--accent-glow)] border-[var(--accent)]"
                  : "bg-transparent border-transparent"
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  {flagImages[cc] ? (
                    <img
                      src={flagImages[cc]}
                      alt={entry.country}
                      className="w-6 h-4 object-cover rounded-sm shrink-0"
                    />
                  ) : (
                    <span className="text-[15px] leading-none">{flag}</span>
                  )}
                  <span
                    className={`text-[13px] text-[var(--text-primary)] ${isSelected ? "font-semibold" : "font-normal"}`}
                  >
                    {stats?.countryName ?? entry.country}
                  </span>
                </div>
                <span
                  className="text-xs font-bold"
                  style={{ color: trendColor }}
                >
                  {trendPos ? "↑" : "↓"} {trendPos ? "+" : ""}
                  {trend.toFixed(1)}%
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-1 bg-[var(--border)] rounded-sm overflow-hidden">
                  <div
                    className={`h-full rounded-sm transition-[width] duration-[400ms] ease-in-out ${
                      isSelected ? "bg-[var(--accent)]" : "bg-[#22d3ee]"
                    }`}
                    style={{ width: `${barPct}%` }}
                  />
                </div>
                <span className="text-[11px] text-[var(--text-secondary)] min-w-6 text-right">
                  {entry.total}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="border-t border-[var(--border)] px-4 py-[10px] shrink-0">
        <p className="text-[11px] text-[var(--text-secondary)]">
          {countryStats[selectedCC]?.region} ·{" "}
          {countryServerMap[selectedCC]?.online ?? 0} online
        </p>
      </div>
    </div>
  );
}
