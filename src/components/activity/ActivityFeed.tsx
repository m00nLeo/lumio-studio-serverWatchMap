import { useState, useEffect } from "react";
import {
  PlusCircle,
  MinusCircle,
  RefreshCw,
  RotateCcw,
  Activity,
  Settings,
  AlertTriangle,
  Shield,
  Archive,
  Wrench,
  LucideProps,
} from "lucide-react";
import { formatDistanceToNow, parse } from "date-fns";
import type { ActivityItem } from "../../types";
import { flagImages } from "../../data/flagImages";

interface TypeIconEntry {
  icon: React.ComponentType<LucideProps>;
  color: string;
}

const typeIcons: Record<string, TypeIconEntry> = {
  add: { icon: PlusCircle, color: "text-green-500" },
  remove: { icon: MinusCircle, color: "text-red-500" },
  update: { icon: RefreshCw, color: "text-blue-500" },
  restart: { icon: RotateCcw, color: "text-orange-500" },
  status_change: { icon: Activity, color: "text-yellow-500" },
  config_change: { icon: Settings, color: "text-purple-500" },
  warning: { icon: AlertTriangle, color: "text-amber-500" },
  security_patch: { icon: Shield, color: "text-red-400" },
  backup: { icon: Archive, color: "text-cyan-500" },
  maintenance: { icon: Wrench, color: "text-slate-400" },
};

const alertTypes = new Set(["warning", "security_patch"]);

interface ActivityItemProps {
  activity: ActivityItem;
  showConnector: boolean;
}

function ActivityItemRow({ activity, showConnector }: ActivityItemProps) {
  const { icon: Icon, color } = typeIcons[activity.type] ?? {
    icon: Activity,
    color: "text-gray-500",
  };

  const isAlert = alertTypes.has(activity.type);

  let relativeTime = "";
  try {
    const parsedDate = parse(
      activity.timestamp,
      "yyyy-MM-dd HH:mm:ss",
      new Date(),
    );
    relativeTime = formatDistanceToNow(parsedDate, { addSuffix: true });
  } catch {
    relativeTime = activity.timestamp;
  }

  return (
    <div className="flex gap-3 group">
      <div className="relative flex flex-col items-center">
        <div
          className={`w-8 h-8 rounded-full bg-[var(--bg-primary)] border border-[var(--border)] flex items-center justify-center flex-shrink-0 ${color}`}
        >
          <Icon className="w-4 h-4" />
        </div>
        {showConnector && (
          <div className="w-px h-full bg-[var(--border)] absolute top-8" />
        )}
      </div>

      <div className="flex-1 pb-4">
        {/* Server name + country badge + alert badge */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-mono font-semibold text-sm text-[var(--text-primary)]">
            {activity.serverName}
          </span>

          <span className="inline-flex items-center gap-1.5 text-xs bg-[var(--bg-primary)] border border-[var(--border)] rounded px-1.5 py-0.5 text-[var(--text-secondary)]">
            {flagImages[activity.countryCode] ? (
              <img
                src={flagImages[activity.countryCode]}
                alt={activity.country}
                className="w-[18px] h-3 object-cover rounded-[2px] shrink-0"
              />
            ) : (
              <span>{activity.imgFlag}</span>
            )}
            {activity.countryCode}
          </span>

          {isAlert && (
            <span
              className={`inline-flex items-center gap-1 text-xs rounded px-1.5 py-0.5 font-medium border ${
                activity.type === "security_patch"
                  ? "bg-red-500/10 text-red-400 border-red-500/20"
                  : "bg-amber-500/10 text-amber-500 border-amber-500/20"
              }`}
            >
              <AlertTriangle className="w-3 h-3" />
              {activity.type === "security_patch" ? "Security" : "Warning"}
            </span>
          )}
        </div>

        {/* Message */}
        <p className="text-sm text-[var(--text-secondary)] mt-0.5">
          {activity.message.replace(activity.serverName, "").trim()}
        </p>

        {/* Timestamp + country name */}
        <div className="flex items-center gap-2 mt-1">
          <p
            className="text-xs text-[var(--text-secondary)]"
            title={activity.timestamp}
          >
            {relativeTime}
          </p>
          <span className="text-xs text-[var(--text-secondary)] opacity-50">
            ·
          </span>
          <span className="text-xs text-[var(--text-secondary)] opacity-70">
            {activity.city}, {activity.country}
          </span>
        </div>
      </div>
    </div>
  );
}

interface ActivityFeedProps {
  activity: ActivityItem[];
  searchQuery?: string;
}

export default function ActivityFeed({
  activity,
  searchQuery = "",
}: ActivityFeedProps) {
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    setShowAll(false);
  }, [searchQuery]);

  const filteredActivity = searchQuery.trim()
    ? activity.filter(
        (a) =>
          a.serverName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          a.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
          a.countryCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
          a.city.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : activity;

  const visibleItems = showAll
    ? filteredActivity
    : filteredActivity.slice(0, 10);

  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)]">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <h2 className="font-semibold text-[var(--text-primary)]">
            Recent Activity
          </h2>
        </div>
        <span className="text-xs text-[var(--text-secondary)]">
          {filteredActivity.length} events
          {searchQuery.trim() &&
            filteredActivity.length !== activity.length && (
              <span className="opacity-60"> of {activity.length}</span>
            )}
        </span>
      </div>

      <div className="max-h-[600px] overflow-y-auto p-4">
        <div className="space-y-0">
          {visibleItems.map((item, idx) => (
            <ActivityItemRow
              key={item.id}
              activity={item}
              showConnector={idx < visibleItems.length - 1}
            />
          ))}
        </div>

        {!showAll && filteredActivity.length > 10 && (
          <button
            onClick={() => setShowAll(true)}
            className="w-full mt-4 py-2 text-sm text-[var(--accent)] hover:underline font-medium"
          >
            Load more ({filteredActivity.length - 10} more)
          </button>
        )}
      </div>
    </div>
  );
}
