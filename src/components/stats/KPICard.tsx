import { useState, useEffect } from "react";
import {
  Server,
  Activity,
  AlertTriangle,
  TrendingUp,
  LucideProps,
} from "lucide-react";
import type { AccentColor } from "../../types";

type IconKey = "server" | "activity" | "alert" | "trending";

interface KPICardProps {
  label: string;
  value: number | string;
  trend: string;
  trendUp: boolean;
  icon: IconKey;
  accent?: AccentColor;
}

const iconMap: Record<IconKey, React.ComponentType<LucideProps>> = {
  server: Server,
  activity: Activity,
  alert: AlertTriangle,
  trending: TrendingUp,
};

export default function KPICard({
  label,
  value,
  trend,
  trendUp,
  icon,
  accent,
}: KPICardProps) {
  const [displayValue, setDisplayValue] = useState<number | string>(0);
  const Icon = iconMap[icon] || Server;

  useEffect(() => {
    if (typeof value === "number") {
      let start = 0;
      const end = value;
      const duration = 1000;
      const stepTime = 20;
      const steps = duration / stepTime;
      const increment = end / steps;

      const timer = setInterval(() => {
        start += increment;
        if (start >= end) {
          setDisplayValue(end);
          clearInterval(timer);
        } else {
          setDisplayValue(Math.floor(start));
        }
      }, stepTime);

      return () => clearInterval(timer);
    } else {
      setDisplayValue(value);
    }
  }, [value]);

  const accentColor =
    accent === "green"
      ? "text-green-500"
      : accent === "red"
        ? "text-red-500"
        : "text-[var(--accent)]";
  const trendColor = trendUp ? "text-green-500" : "text-red-500";

  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-5 hover:scale-[1.005] transition-transform">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-[var(--text-secondary)] mb-1">{label}</p>
          <p className={`text-3xl font-bold font-mono ${accentColor}`}>
            {typeof displayValue === "number"
              ? displayValue.toLocaleString()
              : displayValue}
          </p>
          <p className={`text-xs mt-2 ${trendColor} flex items-center gap-1`}>
            {trendUp ? "↑" : "↓"} {trend} vs last period
          </p>
        </div>
        <Icon className={`w-10 h-10 ${accentColor} opacity-50`} />
      </div>
    </div>
  );
}
