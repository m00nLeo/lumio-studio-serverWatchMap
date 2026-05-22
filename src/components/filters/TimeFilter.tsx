import { useState } from "react";
import { useDashboardStore } from "../../store/dashboardStore";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import type { TimeFilterKey } from "../../types";

interface FilterOption {
  key: TimeFilterKey;
  label: string;
}

const options: FilterOption[] = [
  { key: "last24h", label: "Last 24 Hours" },
  { key: "lastWeek", label: "Last Week" },
  { key: "lastMonth", label: "Last Month" },
  { key: "lastYear", label: "Last Year" },
  { key: "custom", label: "Custom" },
];

export default function TimeFilter() {
  const timeFilter = useDashboardStore((state) => state.timeFilter);
  const setTimeFilter = useDashboardStore((state) => state.setTimeFilter);
  const customRange = useDashboardStore((state) => state.customRange);
  const setCustomRange = useDashboardStore((state) => state.setCustomRange);
  const [showPicker, setShowPicker] = useState(false);

  const handleSelect = (key: TimeFilterKey) => {
    setTimeFilter(key);
    if (key === "custom") {
      setShowPicker(true);
    } else {
      setShowPicker(false);
    }
  };

  const handleApply = () => {
    if (
      customRange.from &&
      customRange.to &&
      customRange.from.getTime() <= customRange.to.getTime()
    ) {
      setShowPicker(false);
    }
  };

  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-4 relative z-50">
      <div className="flex flex-wrap items-center gap-2">
        {options.map((opt) => (
          <button
            key={opt.key}
            onClick={() => handleSelect(opt.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              timeFilter === opt.key
                ? "bg-[var(--accent)] text-white"
                : "bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border)]"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {showPicker && (
        <div className="mt-4 p-4 bg-[var(--bg-primary)] rounded-lg border border-[var(--border)] animate-fade-in">
          <div className="flex flex-wrap gap-4 items-end">
            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1">
                From
              </label>
              <DatePicker
                selected={customRange.from}
                onChange={(date: Date | null) =>
                  setCustomRange({ ...customRange, from: date })
                }
                selectsStart
                startDate={customRange.from ?? undefined}
                endDate={customRange.to ?? undefined}
                className="px-3 py-2 bg-[var(--bg-card)] border border-[var(--border)] rounded-lg text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
              />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1">
                To
              </label>
              <DatePicker
                selected={customRange.to}
                onChange={(date: Date | null) =>
                  setCustomRange({ ...customRange, to: date })
                }
                selectsEnd
                startDate={customRange.from ?? undefined}
                endDate={customRange.to ?? undefined}
                minDate={customRange.from ?? undefined}
                maxDate={new Date()}
                className="px-3 py-2 bg-[var(--bg-card)] border border-[var(--border)] rounded-lg text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
              />
            </div>
            <button
              onClick={handleApply}
              disabled={!customRange.from || !customRange.to}
              className="px-4 py-2 bg-[var(--accent)] text-white rounded-lg text-sm font-medium disabled:opacity-50 hover:opacity-90 transition-opacity"
            >
              Apply
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
