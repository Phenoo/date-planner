import { dateTicketActivity } from "@/lib/planner/date-ticket-activity";
import type { ChosenDate } from "@/lib/planner/invitations";
import type { PlannerAppearance } from "@/lib/planner/page-surface";
import type { DatePlace } from "@/lib/planner/readiness";
import { calendarLabel, clockLabel, timeMinutes } from "@/lib/planner/schedule";
import type { DatePlan, PlanRequest } from "@/lib/planner/schema";
import { ticketArt } from "./date-ticket-art";
import { ticketPalettes } from "./date-ticket-palette";

function ticketTiming({ date, startTime, datePreference }: Pick<PlanRequest, "date" | "startTime" | "datePreference">) {
  return {
    day: date ? calendarLabel(date, { weekday: "short", day: "numeric", month: "short" }) : datePreference === "weekend" ? "Weekend" : "Weekday",
    time: startTime ? clockLabel(timeMinutes(startTime)).toLowerCase() : "To decide",
  };
}

export function dateTicketDetails(place: DatePlace, request: PlanRequest, plan?: DatePlan) {
  const experience = plan?.activities[0].experience;
  const { guests, city } = request;
  return {
    activity: dateTicketActivity(place.category, [experience?.name, place.name].join(" ")),
    headline: guests === 2 ? "A date for two" : guests === 1 ? "A solo date" : `A date for ${guests}`,
    venue: place.name,
    location: experience?.area && experience.area !== city ? `${experience.area}, ${city}` : city,
    ...ticketTiming(request),
    source: plan?.demo ? "demo" : plan ? "catalog" : "google",
  } as const;
}

export function savedDateTicket(date: ChosenDate) {
  const venue = date.place?.name || date.story.title;
  return {
    activity: dateTicketActivity(date.place?.category, venue),
    headline: "A date together",
    venue,
    location: date.city,
    ...ticketTiming(date),
    source: date.source,
  } as const;
}

export type Ticket = ReturnType<typeof dateTicketDetails | typeof savedDateTicket>;

function fitLine(ctx: CanvasRenderingContext2D, text: string, width: number) {
  if (ctx.measureText(text).width <= width) return text;
  const chars = Array.from(text);
  let end = 0;
  while (end < chars.length && ctx.measureText(chars.slice(0, end + 1).join("") + "…").width <= width) end++;
  return chars.slice(0, end).join("").trimEnd() + "…";
}

function venueLines(ctx: CanvasRenderingContext2D, text: string) {
  const first = fitLine(ctx, text, 274);
  if (first === text) return [first];
  const split = first.lastIndexOf(" ");
  const line = first.slice(0, split > 0 ? split : -1);
  return [line, fitLine(ctx, text.slice(line.length).trimStart(), 274)];
}

function drawTicket(ctx: CanvasRenderingContext2D, ticket: Ticket, image: HTMLImageElement, family: string, theme: PlannerAppearance) {
  const colors = ticketPalettes[theme];
  ctx.scale(3, 3);
  ctx.fillStyle = colors.frame;
  ctx.fillRect(0, 0, 360, 450);

  ctx.fillStyle = colors.paper;
  ctx.fillRect(18, 17, 324, 416);
  ctx.fillStyle = colors.frame;
  function punch(x: number, y: number, radius: number) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const y of [17, 433]) {
    for (let x = 26; x < 342; x += 16.2) punch(x, y, 4);
  }
  for (const x of [18, 342]) punch(x, 314, 13);
  ctx.drawImage(image, 40, 51, 280, 148);

  ctx.strokeStyle = colors.perforation;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(38, 314);
  ctx.lineTo(322, 314);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = colors.divider;
  ctx.fillRect(179.5, 333, 1, 45);
  ctx.fillStyle = colors.accent;
  function font(size: number, weight: number, spacing = 0) {
    ctx.font = `${weight} ${size}px ${family}`;
    ctx.letterSpacing = `${spacing}px`;
  }
  font(26, 800, -1.8);
  ctx.fillText("adal.", 38, 56);
  ctx.textAlign = "right";
  font(10.5, 700, 1.5);
  ctx.fillText(ticket.source === "demo" ? "DEMO TICKET" : "AN INVITATION", 322, 51, 160);
  ctx.textAlign = "center";
  ctx.fillStyle = colors.ink;
  font(42, 800, -2.5);
  ctx.fillText(ticket.headline, 180, 237, 284);

  font(19, 650, -.6);
  if (ctx.measureText(ticket.venue).width > 274) font(16, 650, -.4);
  const lines = venueLines(ctx, ticket.venue);
  lines.forEach((line, index) => ctx.fillText(line, 180, lines.length === 1 ? 268 : 259 + index * 18));
  ctx.fillStyle = colors.muted;
  font(14, 500, -.2);
  ctx.fillText(fitLine(ctx, ticket.location, 274), 180, lines.length === 1 ? 289 : 297);

  ctx.fillStyle = colors.accent;
  font(10.5, 700, 1.5);
  ctx.fillText("DATE", 108, 345);
  ctx.fillText("TIME", 252, 345);
  ctx.fillStyle = colors.ink;
  font(22, 700, -.9);
  ctx.fillText(ticket.day, 108, 374, 126);
  ctx.fillText(ticket.time, 252, 374, 126);
  ctx.fillStyle = colors.accent;
  font(12, theme === "red" ? 500 : 650);
  ctx.fillText("adateatlas.com", 180, 410);
}

export async function makeTicketFile(ticket: Ticket, theme: PlannerAppearance) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  const family = getComputedStyle(document.body).fontFamily;
  const image = new Image();
  image.src = ticketArt(ticket.activity, ticketPalettes[theme]);
  await Promise.all([image.decode(), document.fonts.load(`800 42px ${family}`).catch(() => [])]);
  drawTicket(ctx, ticket, image, family, theme);
  const png = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/png"));
  if (!png) throw new Error("Could not export ticket");
  return new File([png], "adal-date-ticket.png", { type: png.type });
}
