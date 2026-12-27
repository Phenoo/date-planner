import assert from "node:assert/strict";
import test from "node:test";
import { fallbackDateStory } from "../lib/planner/date-story";
import { chosenDateSchema } from "../lib/planner/invitations";
import { savedRecipeSchema } from "../lib/planner/saved";
import { homeWeek, upcomingHomeDate } from "../lib/planner/upcoming-date";
import { savedDateTicket } from "../components/date-atlas/date-ticket-image";

const now = new Date("2026-11-27T17:30:00Z");
const chosen = chosenDateSchema.parse({
  id: "a".repeat(64), token: "a".repeat(32), dateStatus: "planned", date: "2026-11-27",
  startTime: "19:00", timeZone: "Africa/Lagos", datePreference: "weekday", city: "Lagos",
  country: "Nigeria", placeId: "cafe", place: null, story: fallbackDateStory("Cafe"),
  response: "pending", createdAt: "2026-11-01T12:00:00Z",
});
const recipe = savedRecipeSchema.parse({
  id: "dinner", title: "Dinner for two", type: "Best overall match", experienceIds: ["venue"],
  total: 60, image: "/images/restaurant.jpg", demo: false, savedAt: "2026-10-01T12:00:00Z",
  request: { city: "New York", area: "Soho", occasion: "Casual date", budget: 80,
    vibes: ["Romantic"], date: "2026-11-27", startTime: "12:45", timeZone: "America/New_York" },
});

test("Home compares scheduled dates across sources in each destination’s time zone", () => {
  assert.equal(upcomingHomeDate([chosen], [recipe], now)?.value, recipe);
  assert.equal(upcomingHomeDate([chosen], [recipe], new Date("2026-11-27T17:50Z"))?.value, chosen);
});

test("completed, undated and elapsed dates leave room for an idea or a draft", () => {
  assert.equal(upcomingHomeDate([
    { ...chosen, dateStatus: "completed" }, { ...chosen, date: "" }, { ...chosen, startTime: "18:00" },
  ], [], now), undefined);
  const undecidedTime = { ...chosen, startTime: "" };
  assert.equal(upcomingHomeDate([undecidedTime], [], now)?.value, undecidedTime);
});

test("the mobile week starts on Monday and keeps calendar dates across a year boundary", () => {
  const week = homeWeek([], [], now, "2026-12-31", "2027-01-03");
  assert.equal(week.selected, "2027-01-03");
  assert.equal(week.days[0].date, "2026-12-28");
  assert.equal(week.days[6].date, "2027-01-03");
  assert.equal(week.plan, undefined);
  assert.equal(homeWeek([], [], now, "2027-01-04", "2027-01-03").selected, "2027-01-04");
});

test("the first upcoming plan sets the initial day without overriding a manual selection", () => {
  const saturday = { ...chosen, date: "2026-11-28" };
  const initial = homeWeek([saturday], [], now, "2026-11-27", null);
  assert.equal(initial.selected, saturday.date);
  assert.equal(initial.plan?.value, saturday);
  const selected = homeWeek([chosen, saturday], [recipe], now, "2026-11-27", "2026-11-29");
  assert.equal(selected.selected, "2026-11-29");
  assert.equal(selected.plan, undefined);
  assert.equal(selected.days[4].plan?.value, recipe);
  assert.equal(selected.days[5].plan?.value, saturday);
});

test("a saved ticket uses the venue and its local time without invitation or account data", () => {
  const ticket = savedDateTicket({
    ...chosen, title: "Private name", message: "Private message",
    place: { id: "cafe", name: "The Coffee Room", category: "Cafe", address: "Private address", mapsUrl: "https://example.com/", attributions: [] },
  });
  assert.equal(ticket.venue, "The Coffee Room");
  assert.equal(ticket.activity, "coffee");
  assert.equal(ticket.time, "7:00 pm");
  assert.doesNotMatch(JSON.stringify(ticket), /Private|token|address/);
  assert.equal(savedDateTicket({ ...chosen, title: "Private name" }).venue, chosen.story.title);
});
