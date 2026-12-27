import { dateStoryActivity } from "./date-story-visuals";

export type DateTicketActivity = ReturnType<typeof dateStoryActivity>;

function activityFor(value: string): DateTicketActivity {
  const activity = dateStoryActivity(value);
  if (activity !== "together") return activity;

  const label = value.replace(/[_-]/g, " ");
  if (/\b(?:steak ?house|diner|cooking|brunch|dinner)\b/i.test(label)) return "dining";
  if (/\b(?:pub|gastropub|cocktails|nightlife)\b/i.test(label)) return "nightlife";
  if (/\bice cream\b/i.test(label)) return "coffee";
  if (/\b(?:scenic spot|observation deck|zoo)\b/i.test(label)) return "outdoors";
  if (/\b(?:paint(?:ing)?|planetarium)\b/i.test(label)) return "creative";
  if (/\bclay\b/i.test(label)) return "pottery";
  if (/\bopera\b/i.test(label)) return "music";
  if (/\b(?:movies|cinemas)\b/i.test(label)) return "cinema";
  return "together";
}

export function dateTicketActivity(category = "", name = ""): DateTicketActivity {
  const activity = activityFor(category);
  if ((activity === "coffee" || activity === "dining" || activity === "together") && /\bboard[ -]games?\b/i.test(category + " " + name)) return "games";
  if (!name) return activity;
  if (activity === "together") return activityFor(name);

  // Catalog categories group several distinct activities under a single label.
  if (activity === "creative" && activityFor(name) === "pottery") return "pottery";
  if (activity === "dining") {
    const detail = activityFor(name);
    if (detail === "coffee" || detail === "nightlife") return detail;
  }
  return activity;
}
