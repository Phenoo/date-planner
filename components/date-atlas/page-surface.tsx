"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { applyPageSurface, readPlannerAppearance, subscribePlannerAppearance, type PlannerAppearance } from "@/lib/planner/page-surface";
import { isNativeApp, useNativeApp } from "./use-native-app";

const clientAppearance = () => readPlannerAppearance(isNativeApp() ? "white" : "red");
const serverAppearance = (): PlannerAppearance => "red";

export function usePlannerAppearance() {
  return useSyncExternalStore(subscribePlannerAppearance, clientAppearance, serverAppearance);
}

export function PageSurface() {
  const pathname = usePathname();
  const nativeApp = useNativeApp();
  useLayoutEffect(() => {
    if (isNativeApp()) document.documentElement.setAttribute("data-native-app", "true");
    else document.documentElement.removeAttribute("data-native-app");
    const synchronize = () => applyPageSurface(document.documentElement, window.location.pathname, clientAppearance());
    synchronize();
    return subscribePlannerAppearance(synchronize);
  }, [pathname, nativeApp]);
  return null;
}
