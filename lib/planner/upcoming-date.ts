import { calendarInstant } from "./calendar";
import type { ChosenDate } from "./invitations";
import type { SavedRecipe } from "./saved";
import { addCalendarDays, calendarDay } from "./schedule";

type HomeDate = { kind: "chosen"; value: ChosenDate } | { kind: "recipe"; value: SavedRecipe };

export function upcomingHomeDate(dates: readonly ChosenDate[], recipes: readonly SavedRecipe[], now: Date) {
  const candidates: HomeDate[] = [
    ...dates.map(value => ({ kind: "chosen" as const, value })),
    ...recipes.map(value => ({ kind: "recipe" as const, value })),
  ];
  let first: HomeDate | undefined;
  let earliest = Infinity;
  for (const candidate of candidates) {
    if (candidate.kind === "chosen" && candidate.value.dateStatus !== "planned") continue;
    const { date, startTime, timeZone } = candidate.kind === "chosen" ? candidate.value : candidate.value.request;
    if (!date) continue;
    try {
      const time = calendarInstant(date, startTime || "23:59", timeZone).getTime();
      if (time >= now.getTime() && time < earliest) { earliest = time; first = candidate; }
    } catch { /* An unschedulable local time can still be reviewed in Dates. */ }
  }
  return first;
}

export function homeWeek(dates: readonly ChosenDate[], recipes: readonly SavedRecipe[], now: Date, today: string, selection: string | null) {
  const next = !selection || selection < today ? upcomingHomeDate(dates, recipes, now) : undefined;
  const nextDay = next?.kind === "recipe" ? next.value.request.date : next?.value.date;
  const selected = selection && selection >= today ? selection : nextDay ?? today;
  const monday = addCalendarDays(selected, -((calendarDay(selected) + 6) % 7));
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = addCalendarDays(monday, index);
    const plan = upcomingHomeDate(dates.filter(item => item.date === date), recipes.filter(item => item.request.date === date), now);
    return { date, plan };
  });
  return { selected, days, today, plan: days.find(day => day.date === selected)?.plan };
}
