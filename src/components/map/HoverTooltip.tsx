import { countryStats } from "../../data/mockCountryStats";
import { flagImages } from "../../data/flagImages";
import type { ServerCluster, TooltipPos } from "../../types/mapTypes";

interface HoverTooltipProps {
  cluster: ServerCluster | null;
  pos: TooltipPos;
  containerRef: React.RefObject<HTMLDivElement | null>;
}

export default function HoverTooltip({
  cluster,
  pos,
  containerRef,
}: HoverTooltipProps) {
  if (!cluster || !containerRef.current) return null;

  const stats = countryStats[cluster.countryCode];
  const online = cluster.servers.filter((s) => s.status === "online").length;
  const total = cluster.servers.length;
  const flag = cluster.servers[0]?.imgFlag ?? "";
  const trend = stats?.financialTrend ?? 0;
  const trendPos = trend >= 0;
  const trendColor = trendPos ? "#4ade80" : "#f87171";
  const volume = stats?.trafficVolume ?? "—";

  const TOOLTIP_W = 230;
  const containerW = containerRef.current.clientWidth;

  const left =
    pos.x + 18 + TOOLTIP_W > containerW - 8
      ? pos.x - TOOLTIP_W - 14
      : pos.x + 18;
  const top = pos.y - 148 < 6 ? pos.y + 14 : pos.y - 148;

  return (
    <div
      className="animate-fade-in absolute z-30 pointer-events-none bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl px-3.5 py-3 shadow-[0_12px_32px_rgba(0,0,0,0.28)] w-[230px]"
      style={{ left, top }}
    >
      <div className="flex items-center gap-2.5 mb-2.5">
        {flagImages[cluster.countryCode] ? (
          <img
            src={flagImages[cluster.countryCode]}
            alt={cluster.country}
            className="w-11 h-7 object-cover rounded shrink-0"
          />
        ) : (
          <span className="text-[30px] leading-none shrink-0">{flag}</span>
        )}
        <div>
          <p className="font-bold text-[13px] text-[var(--text-primary)] m-0 leading-[1.3]">
            {cluster.country}
          </p>
          <p className="text-[11px] text-[var(--text-secondary)] m-0">
            {cluster.city}
          </p>
        </div>
      </div>

      <div className="flex justify-between mb-[5px]">
        <span className="text-[11px] text-[var(--text-secondary)]">
          Servers
        </span>
        <span className="text-[11px] font-semibold text-[var(--text-primary)]">
          {online} online / {total} total
        </span>
      </div>

      <div className="flex justify-between mb-[5px]">
        <span className="text-[11px] text-[var(--text-secondary)]">
          Monthly traffic
        </span>
        <span className="text-[11px] font-semibold text-[var(--text-primary)]">
          {volume}
        </span>
      </div>

      <div className="flex justify-between">
        <span className="text-[11px] text-[var(--text-secondary)]">
          Infra trend
        </span>
        <span className="text-[11px] font-bold" style={{ color: trendColor }}>
          {trendPos ? "↑" : "↓"} {trendPos ? "+" : ""}
          {trend.toFixed(1)}%
        </span>
      </div>

      <div className="mt-[9px] pt-[9px] border-t border-[var(--border)]">
        {(total <= 4 ? cluster.servers : cluster.servers.slice(0, 4)).map(
          (s) => (
            <div key={s.id} className="flex items-start gap-1.5 mb-1.5">
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0 mt-[3px]"
                style={{
                  background: s.status === "online" ? "#4ade80" : "#f87171",
                }}
              />
              <div className="min-w-0">
                <p className="text-[10px] text-[var(--text-primary)] font-semibold font-mono leading-none truncate">
                  {s.name}
                </p>
                <p className="text-[10px] text-[var(--text-secondary)] font-mono leading-none mt-[2px]">
                  {s.ip}
                </p>
              </div>
            </div>
          ),
        )}
        {total > 4 && (
          <p className="text-[10px] text-[var(--text-secondary)] mt-0.5">
            +{total - 4} more server{total - 4 > 1 ? "s" : ""}
          </p>
        )}
      </div>
    </div>
  );
}
