import type { Server } from ".";

export interface ServerCluster {
  id: string;
  latitude: number;
  longitude: number;
  city: string;
  country: string;
  countryCode: string;
  servers: Server[];
  hasOffline: boolean;
}

export interface CountryServerEntry {
  countryCode: string;
  country: string;
  imgFlag: string;
  total: number;
  online: number;
}

export interface TooltipPos {
  x: number;
  y: number;
}
