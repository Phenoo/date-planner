import { citySearchSchema } from "../maps/cities";
import { dateTicketActivity } from "./date-ticket-activity";

export const onboardingMoods = ["pottery", "outdoors", "dining", "games"] as const;
export type OnboardingMood = typeof onboardingMoods[number];

export const nativeOnboardingKey = "date-atlas:native-onboarding:v1";
type City = { city: string; country: string };
export type NativeOnboardingState = City | "complete" | null;

// A cleared city should not make an existing device repeat onboarding.
export function readNativeOnboarding(value: string | null): NativeOnboardingState {
  if (value === "complete") return value;
  if (!value) return null;
  try {
    const parsed = citySearchSchema.safeParse(JSON.parse(value));
    return parsed.success ? parsed.data : null;
  } catch { return null; }
}

export function saveNativeCity({ city, country }: City) {
  try {
    localStorage.setItem(nativeOnboardingKey, JSON.stringify({ city, country }));
  } catch { /* Discovery can continue in memory when device storage is unavailable. */ }
}

export function prioritizeMood<T extends { name: string; category: string }>(places: T[], mood: OnboardingMood) {
  const index = places.findIndex(place => dateTicketActivity(place.category, place.name) === mood);
  if (index < 1) return places;
  return [places[index], ...places.slice(0, index), ...places.slice(index + 1)];
}
