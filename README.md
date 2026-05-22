# Server Dashboard

A dashboard for monitoring and managing server infrastructure. Built as part of a technical test — the goal was to make something that actually looks useful, not just a table of data.

---

## What it does

You get a visual overview of all your servers across the globe — where they are, how many are online, which ones are having issues, and how things have changed over time.

**The main features:**

- **World map** — shows every server pinned to its real location. If a bunch of servers share the same city, they're grouped into a cluster with a count badge. Hover over any pin and you'll see the server names, IPs, and status at a glance.
- **KPI cards** — quick numbers at the top: total servers, how many are online, how many are offline, and average uptime across the fleet.
- **Charts** — breakdowns by OS, platform (Nginx, Apache, etc.), and system architecture (x64, arm64, x86). All of them react to whichever time filter you've selected.
- **Timeline** — an area chart showing total online servers and newly deployed servers over the selected period.
- **Activity feed** — a scrollable log of recent events across all servers (restarts, config changes, warnings, etc.).
- **Time filters** — Last 24 Hours, Last Week, Last Month, Last Year, or a custom date range you pick yourself.
- **Dark / Light mode** — toggle in the header, preference is saved so it sticks between sessions.
- **Fully responsive** — works on desktop and mobile, sidebar collapses on smaller screens.

---

## Tech stack

- React 18 + TypeScript
- Vite
- Tailwind CSS
- Zustand (state management)
- Recharts (charts)
- react-simple-maps + d3-geo (world map)
- date-fns
- lucide-react (icons)

---

## How to run

You only need Node.js installed (v18 or newer should be fine).

**1. Go into the frontend folder**

```bash
cd server-dashboard/frontend
```

**2. Install dependencies**

```bash
npm install
```

**3. Start the dev server**

```bash
npm run dev
```

Then open your browser and go to `http://localhost:5173`. That's it.

---

## Other commands

| Command | What it does |
|---|---|
| `npm run dev` | Start local dev server with hot reload |
| `npm run build` | Build for production (output goes to `dist/`) |
| `npm run preview` | Preview the production build locally |

---

## Notes

- All data is currently mocked — no backend or database needed. Everything runs purely in the browser.
- The world map pulls geographic data from a public CDN (`jsdelivr.net`) to render country outlines, so an internet connection is required for the map to render correctly.
- Sidebar state and theme preference are saved to `localStorage`, so your settings persist across page refreshes.
