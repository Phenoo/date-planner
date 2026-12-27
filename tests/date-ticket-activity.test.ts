import test from "node:test";
import assert from "node:assert/strict";
import { ticketArt } from "../components/date-atlas/date-ticket-art";
import { dateTicketDetails } from "../components/date-atlas/date-ticket-image";
import { ticketPalettes } from "../components/date-atlas/date-ticket-palette";
import { calendarLabel } from "../lib/planner/schedule";
import { requestSchema } from "../lib/planner/schema";
import { dateTicketActivity, type DateTicketActivity } from "../lib/planner/date-ticket-activity";

test("date tickets select artwork for provider categories and catalog activities", () => {
  const examples: [string, string, DateTicketActivity][] = [
    ["Italian restaurant", "The Garden Table", "dining"],
    ["Coffee_shop", "Sunny Days", "coffee"],
    ["Cafe", "Dice & Cards Board Game Café", "games"],
    ["Cocktail bar", "Art House", "nightlife"],
    ["Movie theater", "The Park", "cinema"],
    ["Performing arts theater", "The Stage", "music"],
    ["Bowling alley", "Playhouse", "games"],
    ["Art & culture", "Clay & Company · Demo studio", "pottery"],
    ["Art & culture", "V&A South Kensington", "creative"],
    ["Nature & outdoors", "Kirstenbosch National Botanical Garden", "outdoors"],
    ["Ice skating rink", "The Arena", "active"],
    ["Food & dining", "Little Chapter · Demo book café", "coffee"],
    ["Food & dining", "The Garden Table · Demo restaurant", "dining"],
    ["Unique experiences", "Two Aprons · Demo cooking studio", "dining"],
    ["Unique experiences", "Golden Hour · Demo rooftop", "nightlife"],
    ["Unique experiences", "Make a little music together", "music"],
  ];
  for (const [category, name, expected] of examples) {
    assert.equal(dateTicketActivity(category, name), expected, name);
  }
});

test("missing categories use a clear venue clue or the generic ticket", () => {
  assert.equal(dateTicketActivity("Place to explore", "Orchid Ceramics"), "pottery");
  assert.equal(dateTicketActivity(undefined, "Night Owl Cinemas"), "cinema");
  assert.equal(dateTicketActivity("Place to explore", "Barker House"), "together");
  assert.equal(dateTicketActivity(), "together");
});

test("every ticket illustration follows the selected theme", () => {
  const activities: DateTicketActivity[] = ["nightlife", "coffee", "dining", "cinema", "music", "games", "pottery", "creative", "outdoors", "active", "together"];
  for (const activity of activities) {
    const variants = Object.values(ticketPalettes).map(colors => {
      const svg = decodeURIComponent(ticketArt(activity, colors));
      assert.ok(svg.includes(`stroke="${colors.outline}"`), activity);
      assert.ok(svg.includes(`fill="${colors.fill}"`), activity);
      assert.doesNotMatch(svg, /undefined/);
      return svg;
    });
    assert.equal(new Set(variants).size, 3, activity);
  }
});

test("ticket data includes only the selected place, party size and local schedule", () => {
  const request = requestSchema.parse({
    city: "Lagos", area: "Private area", startingArea: "Private start", occasion: "Private event",
    vibes: ["Romantic"], budget: 40000, notes: "A private note", date: "2027-01-15", startTime: "18:00",
  });
  const place = {
    id: "private-id", name: "Sora Terrace", category: "Cocktail bar", address: "123 Private Street", reason: "Private",
    distanceKm: 1, mapsUrl: "https://example.com/private", attributions: [],
  };
  const ticket = dateTicketDetails(place, request);
  assert.deepEqual(ticket, {
    activity: "nightlife", headline: "A date for two", venue: "Sora Terrace", location: "Lagos",
    day: calendarLabel("2027-01-15", { weekday: "short", day: "numeric", month: "short" }), time: "6:00 pm", source: "google",
  });
  const flexible = dateTicketDetails(place, { ...request, date: "", startTime: "", guests: 4 });
  assert.equal(flexible.day, "Weekend");
  assert.equal(flexible.time, "To decide");
  assert.equal(flexible.headline, "A date for 4");
  assert.equal(dateTicketDetails(place, { ...request, guests: 1 }).headline, "A solo date");
});
