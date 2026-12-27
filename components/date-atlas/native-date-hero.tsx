"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { plannerFetch, readPlanningResponse } from "@/lib/firebase/planner-client";
import { cityTimeZone } from "@/lib/maps/destination-time-zone";
import { dateTicketActivity } from "@/lib/planner/date-ticket-activity";
import { dateHistoryResponseSchema, type ChosenDate } from "@/lib/planner/invitations";
import type { SavedRecipe } from "@/lib/planner/saved";
import { addCalendarDays, calendarLabel, clockLabel, timeMinutes, zonedNow } from "@/lib/planner/schedule";
import { homeWeek } from "@/lib/planner/upcoming-date";
import { AtlasIcon } from "./atlas-icon";
import { TicketPreview } from "./date-ticket";
import { ticketArt } from "./date-ticket-art";
import { savedDateTicket } from "./date-ticket-image";
import { ticketPalettes } from "./date-ticket-palette";
import { usePlannerAppearance } from "./page-surface";
import styles from "./native-discovery.module.css";

export function useHomeWeek(ownerId: string | null, recipes: SavedRecipe[], city: string, country: string) {
  const [selection, select] = useState<string | null>(null);
  const [now, setNow] = useState(() => new Date());
  const [history, setHistory] = useState<{ owner: string; dates: ChosenDate[] } | null>(null);

  useEffect(() => {
    const refresh = () => { if (!document.hidden) setNow(new Date()); };
    const timer = window.setInterval(refresh, 60_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  useEffect(() => {
    if (!ownerId) return;
    const controller = new AbortController();
    async function load(owner: string) {
      try {
        const response = await plannerFetch("/api/date-history?status=planned", { cache: "no-store", signal: controller.signal });
        const data = dateHistoryResponseSchema.parse(await readPlanningResponse(response, () => {}));
        if (!controller.signal.aborted) setHistory({ owner, dates: data.dates });
      } catch { /* Planning remains available if history cannot be refreshed. */ }
    }
    void load(ownerId);
    return () => controller.abort();
  }, [ownerId]);

  const week = useMemo(() => {
    const zone = cityTimeZone(city, country) ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
    return homeWeek(history?.owner === ownerId ? history.dates : [], recipes, now, zonedNow(zone, now).date, selection);
  }, [history, ownerId, recipes, now, city, country, selection]);
  return { ...week, select };
}

export function NativeDateHero({ week, onOpenRecipe, onChat, onResume }: {
  week: ReturnType<typeof useHomeWeek>;
  onOpenRecipe: (recipe: SavedRecipe) => void;
  onChat: () => void;
  onResume?: () => void;
}) {
  const { selected, days, today, select, plan } = week;
  const theme = usePlannerAppearance();
  const [preview, setPreview] = useState<ChosenDate | null>(null);
  const recipe = plan?.kind === "recipe" ? plan.value : undefined;
  const chosen = plan?.kind === "chosen" ? plan.value : undefined;
  const ticket = chosen && savedDateTicket(chosen);
  const activity = ticket?.activity ?? dateTicketActivity("", recipe?.title);
  const time = recipe?.request.startTime ?? chosen?.startTime;
  const label = plan ? time ? clockLabel(timeMinutes(time)).toLowerCase() : "Time to decide"
    : onResume ? "In progress" : calendarLabel(selected, { weekday: "long", day: "numeric", month: "short" });
  const title = recipe?.title || chosen?.title || chosen?.place?.name || chosen?.story.title
    || (onResume ? "Your date plan" : "What’s the plan?");
  const location = chosen?.place && chosen.place.name !== title ? `${chosen.place.name}, ${chosen.city}` : chosen?.city ?? recipe?.request.city;
  const action = chosen ? "View ticket" : recipe ? "Open date plan" : onResume ? "Continue planning" : "Ask Oge for ideas";
  const previous = addCalendarDays(selected, -7);

  function open() {
    if (chosen) setPreview(chosen);
    else if (recipe) onOpenRecipe(recipe);
    else if (onResume) onResume();
    else onChat();
  }

  return <>
    <section className={styles.calendar} aria-label="Your week">
      <div className={styles.month}>
        <h1 aria-live="polite">{calendarLabel(selected, { month: "long" })} <span>{selected.slice(0, 4)}</span></h1>
        <button type="button" aria-label="Previous week" disabled={days[0].date <= today} onClick={() => select(previous < today ? today : previous)}><ChevronLeft size={21} /></button>
        <button type="button" aria-label="Next week" onClick={() => select(addCalendarDays(selected, 7))}><ChevronRight size={21} /></button>
      </div>
      <div className={styles.week}>
        {days.map(({ date, plan: scheduled }) => <button key={date} type="button" aria-pressed={date === selected} aria-current={date === today ? "date" : undefined}
          aria-label={calendarLabel(date, { weekday: "long", day: "numeric", month: "long", year: "numeric" }) + (scheduled ? ", date planned" : "")}
          disabled={date < today && !scheduled} onClick={() => select(date)}>
          <span>{calendarLabel(date, { weekday: "short" })}</span><strong>{Number(date.slice(-2))}</strong>
          <i data-scheduled={!!scheduled} />
        </button>)}
      </div>
    </section>
    <button type="button" className={styles.feature} onClick={open} aria-haspopup={chosen ? "dialog" : undefined}>
      <span className={styles.summary}>
        <small><AtlasIcon name={plan ? "clock-3" : "calendar-heart"} size={16} />{label}</small>
        <strong>{title}</strong>
        {location && <span>{location}</span>}
        <span className={styles.action}>{action}<AtlasIcon name="arrow-right" size={16} /></span>
      </span>
      <span className={styles.art}><Image unoptimized src={ticketArt(activity, ticketPalettes[theme])} alt="" width={280} height={160} /></span>
    </button>
    {preview && <Dialog open title="Your date ticket" onOpenChange={open => { if (!open) setPreview(null); }}>
      <TicketPreview key={theme} ticket={savedDateTicket(preview)} theme={theme} />
    </Dialog>}
  </>;
}
