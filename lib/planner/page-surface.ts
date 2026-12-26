export const plannerAppearanceKey = "date-atlas:planner-appearance:v1";
const appearanceChange = "dateatlas:appearance-change";
export type PlannerAppearance = "white" | "red" | "dark";

let unsavedAppearance: PlannerAppearance | undefined;

export function parsePlannerAppearance(value: unknown, fallback: PlannerAppearance = "red"): PlannerAppearance {
  return value === "white" || value === "dark" || value === "red" ? value : fallback;
}

export function readPlannerAppearance(fallback: PlannerAppearance = "red"): PlannerAppearance {
  if (unsavedAppearance) return unsavedAppearance;
  try { return parsePlannerAppearance(window.localStorage.getItem(plannerAppearanceKey), fallback); }
  catch { return fallback; }
}

export function savePlannerAppearance(appearance: PlannerAppearance) {
  try {
    window.localStorage.setItem(plannerAppearanceKey, appearance);
    unsavedAppearance = undefined;
  } catch { unsavedAppearance = appearance; }
  window.dispatchEvent(new Event(appearanceChange));
}

export function subscribePlannerAppearance(notify: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === plannerAppearanceKey || event.key === null) notify();
  };
  window.addEventListener(appearanceChange, notify);
  window.addEventListener("storage", onStorage);
  window.addEventListener("pageshow", notify);
  return () => {
    window.removeEventListener(appearanceChange, notify);
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("pageshow", notify);
  };
}

export function applyPageSurface(root: Pick<HTMLElement, "getAttribute" | "setAttribute" | "removeAttribute">, pathname: string, appearance: PlannerAppearance) {
  if (root.getAttribute("data-native-app") === "true") root.setAttribute("data-native-theme", appearance);
  else root.removeAttribute("data-native-theme");
  if (pathname !== "/") root.removeAttribute("data-home-account");
  if (pathname === "/plan" || pathname === "/" && root.getAttribute("data-home-account") !== "true") root.setAttribute("data-page-surface", pathname === "/" ? "home" : "planner");
  else root.removeAttribute("data-page-surface");
  if (pathname === "/plan") root.setAttribute("data-planner-appearance", appearance);
  else root.removeAttribute("data-planner-appearance");
}

// This runs while the document is parsed, before React or browser-storage effects.
export const pageSurfaceBootstrap = `(function(){
  var r=document.documentElement,p=window.location.pathname,b=window.ReactNativeWebView;
  var native=!!b&&typeof b==="object"&&typeof b.postMessage==="function",t=native?"white":"red";
  if(native||p==="/plan"){try{var s=window.localStorage.getItem(${JSON.stringify(plannerAppearanceKey)});if(s==="white"||s==="red"||s==="dark")t=s}catch(e){}}
  if(native){r.setAttribute("data-native-app","true");r.setAttribute("data-native-theme",t)}
  if(p==="/")r.setAttribute("data-page-surface","home");
  else if(p==="/plan"){r.setAttribute("data-page-surface","planner");r.setAttribute("data-planner-appearance",t)}
})();`;
