import { useState } from "react";
import { Search, Bell, Plus, Sun, Moon, Menu } from "lucide-react";

interface HeaderProps {
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
  onMenuToggle?: () => void;
}

export default function Header({
  searchQuery = "",
  onSearchChange,
  onMenuToggle,
}: HeaderProps) {
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchVisible, setSearchVisible] = useState(false);
  const [isDark, setIsDark] = useState(() =>
    document.documentElement.classList.contains("dark"),
  );

  const toggleTheme = () => {
    const next = !isDark;
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
    setIsDark(next);
  };

  return (
    <header className="h-16 bg-[var(--bg-surface)] border-b border-[var(--border)] flex items-center justify-between px-4 lg:px-6 gap-2">
      <div className="flex items-center gap-2 min-w-0">
        {/* Hamburger — mobile only */}
        <button
          onClick={onMenuToggle}
          className="lg:hidden p-2 rounded-lg hover:bg-[var(--bg-card)] transition-colors flex-shrink-0"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5 text-[var(--text-secondary)]" />
        </button>

        <h1 className="text-lg sm:text-xl font-bold text-[var(--text-primary)] truncate">
          Dashboard
        </h1>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {/* Search */}
        <div
          className={`relative transition-all duration-300 ${
            searchVisible ? "flex" : "hidden sm:flex"
          } ${searchFocused ? "w-48 sm:w-64" : "w-36 sm:w-48"}`}
        >
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)]" />
          <input
            type="text"
            placeholder="Search servers..."
            value={searchQuery}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              onSearchChange?.(e.target.value)
            }
            className="w-full pl-10 pr-4 py-2 bg-[var(--bg-card)] border border-[var(--border)] rounded-lg text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            onFocus={() => setSearchFocused(true)}
            onBlur={() => {
              setSearchFocused(false);
              if (!searchQuery) setSearchVisible(false);
            }}
          />
        </div>

        {/* Search icon toggle */}
        <button
          onClick={() => setSearchVisible((v) => !v)}
          className="sm:hidden p-2 rounded-lg hover:bg-[var(--bg-card)] transition-colors"
          aria-label="Toggle search"
        >
          <Search className="w-5 h-5 text-[var(--text-secondary)]" />
        </button>

        <button className="relative p-2 rounded-lg hover:bg-[var(--bg-card)] transition-colors">
          <Bell className="w-5 h-5 text-[var(--text-secondary)]" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>

        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg hover:bg-[var(--bg-card)] transition-colors"
        >
          {isDark ? (
            <Sun className="w-5 h-5 text-[var(--text-secondary)]" />
          ) : (
            <Moon className="w-5 h-5 text-[var(--text-secondary)]" />
          )}
        </button>

        <button className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-[var(--accent)] text-white rounded-lg hover:opacity-90 transition-opacity text-sm font-medium flex-shrink-0">
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Add Server</span>
        </button>
      </div>
    </header>
  );
}
