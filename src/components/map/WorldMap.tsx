import { useState, useMemo, useEffect, useRef } from "react";
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  ZoomableGroup,
} from "react-simple-maps";
import { Plus, Minus, RotateCcw } from "lucide-react";
import type { Server } from "../../types";
import type {
  ServerCluster,
  CountryServerEntry,
  TooltipPos,
} from "../../types/mapTypes";
import HoverTooltip from "./HoverTooltip";
import CountryInfraPanel from "./CountryInfraPanel";

const GEO_URL =
  "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

interface WorldMapProps {
  servers: Server[];
}

export default function WorldMap({ servers }: WorldMapProps) {
  const [zoom, setZoom] = useState(1.2);
  const [center, setCenter] = useState<[number, number]>([0, 20]);
  const [isDark, setIsDark] = useState(() =>
    document.documentElement.classList.contains("dark"),
  );
  const [selectedCluster, setSelectedCluster] = useState<ServerCluster | null>(
    null,
  );
  const [hoveredCluster, setHoveredCluster] = useState<ServerCluster | null>(
    null,
  );
  const [tooltipPos, setTooltipPos] = useState<TooltipPos>({ x: 0, y: 0 });
  const mapContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains("dark"));
    });
    observer.observe(document.documentElement, { attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  const clusters = useMemo((): ServerCluster[] => {
    const grouped: Record<string, ServerCluster> = {};
    servers.forEach((server) => {
      const key = `${server.countryCode}-${server.city}`;
      if (!grouped[key]) {
        grouped[key] = {
          id: key,
          latitude: server.latitude,
          longitude: server.longitude,
          city: server.city,
          country: server.country,
          countryCode: server.countryCode,
          servers: [],
          hasOffline: false,
        };
      }
      grouped[key].servers.push(server);
      if (server.status === "offline") grouped[key].hasOffline = true;
    });
    return Object.values(grouped);
  }, [servers]);

  const countryServerMap = useMemo((): Record<string, CountryServerEntry> => {
    const map: Record<string, CountryServerEntry> = {};
    clusters.forEach((cluster) => {
      const cc = cluster.countryCode;
      if (!map[cc]) {
        map[cc] = {
          countryCode: cc,
          country: cluster.country,
          imgFlag: cluster.servers[0]?.imgFlag ?? "",
          total: 0,
          online: 0,
        };
      }
      map[cc].total += cluster.servers.length;
      map[cc].online += cluster.servers.filter(
        (s) => s.status === "online",
      ).length;
    });
    return map;
  }, [clusters]);

  const sortedCountries = useMemo(
    () => Object.values(countryServerMap).sort((a, b) => b.total - a.total),
    [countryServerMap],
  );

  const maxServers = useMemo(
    () => Math.max(...sortedCountries.map((c) => c.total), 1),
    [sortedCountries],
  );

  const handleZoomIn = () => setZoom((z) => Math.min(z * 1.5, 8));
  const handleZoomOut = () => setZoom((z) => Math.max(z / 1.5, 0.8));
  const handleReset = () => {
    setZoom(1.2);
    setCenter([0, 20]);
  };

  const handleMarkerMouseEnter = (
    cluster: ServerCluster,
    e: React.MouseEvent,
  ) => {
    if (!mapContainerRef.current) return;
    const rect = mapContainerRef.current.getBoundingClientRect();
    setTooltipPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    setHoveredCluster(cluster);
  };

  const handleMarkerMouseMove = (e: React.MouseEvent) => {
    if (!hoveredCluster || !mapContainerRef.current) return;
    const rect = mapContainerRef.current.getBoundingClientRect();
    setTooltipPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  const handleMarkerMouseLeave = () => setHoveredCluster(null);

  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)]">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
          <h2 className="font-semibold text-[var(--text-primary)]">
            Global Server Map
          </h2>
          <span className="text-xs text-[var(--text-secondary)] ml-2">
            {servers.length} servers
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={handleZoomIn}
            className="p-1.5 rounded hover:bg-[var(--bg-primary)] transition-colors"
          >
            <Plus className="w-4 h-4 text-[var(--text-secondary)]" />
          </button>
          <button
            onClick={handleZoomOut}
            className="p-1.5 rounded hover:bg-[var(--bg-primary)] transition-colors"
          >
            <Minus className="w-4 h-4 text-[var(--text-secondary)]" />
          </button>
          <button
            onClick={handleReset}
            className="p-1.5 rounded hover:bg-[var(--bg-primary)] transition-colors"
          >
            <RotateCcw className="w-4 h-4 text-[var(--text-secondary)]" />
          </button>
        </div>
      </div>

      <div
        className="relative h-[240px] sm:h-[300px] md:h-[400px] lg:h-[600px]"
        ref={mapContainerRef}
      >
        <ComposableMap
          projection="geoMercator"
          projectionConfig={{ scale: 120 }}
        >
          <ZoomableGroup
            center={center}
            zoom={zoom}
            onMoveEnd={({
              coordinates,
              zoom: newZoom,
            }: {
              coordinates: [number, number];
              zoom: number;
            }) => {
              setCenter(coordinates);
              setZoom(newZoom);
            }}
            minZoom={0.5}
            maxZoom={8}
          >
            <Geographies geography={GEO_URL}>
              {({ geographies }: { geographies: any[] }) =>
                geographies.map((geo) => {
                  const hasServers = servers.some(
                    (s) =>
                      s.countryCode ===
                        geo.properties.iso_a3?.substring(0, 2) ||
                      s.country
                        .toLowerCase()
                        .includes(geo.properties.name?.toLowerCase() || ""),
                  );
                  return (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      fill={
                        isDark
                          ? hasServers
                            ? "#162a4a"
                            : "#0e2240"
                          : hasServers
                            ? "#c8ddf0"
                            : "#dde8f5"
                      }
                      stroke={isDark ? "#1e3a5f" : "#b8c9e1"}
                      strokeWidth={0.5}
                      style={{
                        default: { outline: "none" },
                        hover: {
                          fill: isDark ? "#1a3555" : "#d0e0f0",
                          outline: "none",
                        },
                        pressed: { outline: "none" },
                      }}
                    />
                  );
                })
              }
            </Geographies>

            {clusters.map((cluster) => (
              <Marker
                key={cluster.id}
                coordinates={[cluster.longitude, cluster.latitude]}
              >
                <g
                  className="cursor-pointer"
                  onMouseEnter={(e) => handleMarkerMouseEnter(cluster, e)}
                  onMouseMove={handleMarkerMouseMove}
                  onMouseLeave={handleMarkerMouseLeave}
                  onClick={() =>
                    setSelectedCluster((prev) =>
                      prev?.id === cluster.id ? null : cluster,
                    )
                  }
                >
                  {cluster.servers.some((s) => s.status === "online") && (
                    <circle
                      r={cluster.servers.length > 1 ? 9 : 6}
                      fill="none"
                      stroke={cluster.hasOffline ? "#f59e0b" : "#22d3ee"}
                      strokeWidth={1}
                      opacity={0.5}
                      className="animate-ping-slow"
                    />
                  )}
                  <circle
                    r={cluster.servers.length > 1 ? 7 : 4}
                    fill={
                      cluster.hasOffline
                        ? "#f59e0b"
                        : cluster.servers.some((s) => s.status === "online")
                          ? "#22d3ee"
                          : "#ef4444"
                    }
                    opacity={0.9}
                  />
                  {cluster.servers.length > 1 && (
                    <text
                      textAnchor="middle"
                      dy="0.35em"
                      fill="white"
                      fontSize={7}
                      fontWeight="bold"
                      pointerEvents="none"
                    >
                      {cluster.servers.length}
                    </text>
                  )}
                </g>
              </Marker>
            ))}
          </ZoomableGroup>
        </ComposableMap>

        {/* Legend */}
        <div className="absolute bottom-3 left-3 bg-[var(--bg-surface)]/90 backdrop-blur border border-[var(--border)] rounded-lg px-3 py-2 text-xs space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#22d3ee]"></span>
            <span className="text-[var(--text-secondary)]">Online</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#ef4444]"></span>
            <span className="text-[var(--text-secondary)]">Offline</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#f59e0b]"></span>
            <span className="text-[var(--text-secondary)]">Mixed</span>
          </div>
        </div>

        <HoverTooltip
          cluster={hoveredCluster}
          pos={tooltipPos}
          containerRef={mapContainerRef}
        />

        <CountryInfraPanel
          selectedCluster={selectedCluster}
          sortedCountries={sortedCountries}
          countryServerMap={countryServerMap}
          maxServers={maxServers}
          onClose={() => setSelectedCluster(null)}
        />
      </div>
    </div>
  );
}
