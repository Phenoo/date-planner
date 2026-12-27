import assert from "node:assert/strict";
import test from "node:test";
import { nativeOnboardingKey, prioritizeMood, readNativeOnboarding, saveNativeCity } from "../lib/planner/native-onboarding";

test("only a valid city or an explicit completion marker skips mobile onboarding", () => {
  for (const value of [null, "", "broken", "null", "{}", '{"city":"Enugu","country":" "}']) {
    assert.equal(readNativeOnboarding(value), null);
  }
  assert.equal(readNativeOnboarding("complete"), "complete");
  assert.deepEqual(readNativeOnboarding('{"city":" Enugu ","country":"Nigeria"}'), { city: "Enugu", country: "Nigeria" });
});

test("mobile discovery remembers only the city and country and tolerates blocked storage", () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const values = new Map<string, string>();
  const destination = { city: "Enugu", country: "Nigeria", coordinates: { lat: 6.45, lng: 7.49 } };
  try {
    Object.defineProperty(globalThis, "localStorage", { configurable: true, value: { setItem: values.set.bind(values) } });
    saveNativeCity(destination);
    assert.deepEqual([...values], [[nativeOnboardingKey, '{"city":"Enugu","country":"Nigeria"}']]);
    Object.defineProperty(globalThis, "localStorage", { configurable: true, get() { throw new Error("blocked"); } });
    assert.doesNotThrow(() => saveNativeCity(destination));
  } finally {
    if (original) Object.defineProperty(globalThis, "localStorage", original);
    else Reflect.deleteProperty(globalThis, "localStorage");
  }
});

test("the first matching date leads discovery without losing other suggestions", () => {
  const cinema = { name: "Pavilion", category: "Cinema" };
  const clay = { name: "Clay House", category: "Art gallery" };
  const games = { name: "Board Game Café", category: "Cafe" };
  const picnic = { name: "Palm Garden", category: "Park" };
  const dinner = { name: "Olive", category: "Restaurant" };
  const places = [cinema, clay, games, picnic, dinner];
  assert.deepEqual(prioritizeMood(places, "pottery"), [clay, cinema, games, picnic, dinner]);
  assert.equal(prioritizeMood(places, "games")[0], games);
  assert.equal(prioritizeMood(places, "outdoors")[0], picnic);
  assert.equal(prioritizeMood(places, "dining")[0], dinner);
  assert.equal(places[0], cinema);
  const fallback = [cinema, picnic];
  assert.equal(prioritizeMood(fallback, "games"), fallback);
  assert.deepEqual(prioritizeMood([], "pottery"), []);
});
