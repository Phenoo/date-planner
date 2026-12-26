"use client";

import { useSyncExternalStore } from "react";

declare global {
  interface Window {
    __dateAtlasShareTicket?: (png: string) => Promise<void>;
  }
}
const subscribe = (listener: () => void) => {
  window.addEventListener("dateatlas:native-ready", listener);
  return () => window.removeEventListener("dateatlas:native-ready", listener);
};
const noBridge = () => false;
const services = { ticket: "__dateAtlasShareTicket" } as const;
export function useNativeService(service: keyof typeof services) {
  return useSyncExternalStore(subscribe, () => typeof window[services[service]] === "function", noBridge);
}
