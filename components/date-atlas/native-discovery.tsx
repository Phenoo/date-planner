"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Dialog } from "@/components/ui/dialog";
import { discoveryCategories, filterDiscoveryPlaces, type DiscoveryCategory } from "@/lib/maps/discovery-filters";
import type { CityDiscoveryResult } from "@/lib/maps/place-discovery";
import type { Coordinates } from "@/lib/maps/schema";
import { dateTicketActivity, type DateTicketActivity } from "@/lib/planner/date-ticket-activity";
import { calendarLabel } from "@/lib/planner/schedule";
import { fallbackDateStory } from "@/lib/planner/date-story";
import { AtlasIcon, type AtlasIconName } from "./atlas-icon";
import { PlacePhoto, PhotoCredit, type DiscoveryPlace } from "./place-photo";
import type { PlannerMode } from "@/lib/planner/intake";
import type { SavedRecipe } from "@/lib/planner/saved";
import { NativeDateHero, useHomeWeek } from "./native-date-hero";
import { useNativeWishlist } from "./use-native-wishlist";
import styles from "./native-discovery.module.css";
import appStyles from "./native-app.module.css";

type Destination = { city: string; country: string; coordinates?: Coordinates };
const categoryIcons: Record<DiscoveryCategory, AtlasIconName> = { "For you": "heart-tag", Dinner: "dinner", Playful: "dice", "Slow days": "coffee-date" };

const ideaTitles: Record<DateTicketActivity, string> = {
  coffee: "A coffee date", dining: "Dinner for two", nightlife: "Evening drinks",
  creative: "An art date", pottery: "Pottery for two", outdoors: "Time outdoors",
  cinema: "Movie night", music: "Live music", games: "Game night",
  active: "Get moving", together: "Time together",
};

export function NativeDiscovery({ recipes, onOpenRecipe, data, destination, loading, locating, error, locationMessage, ownerId, onLocation, onReload, onPlan, onPlanPlace, onAuth, onResume, navigation, onBrowse }: {
  data: CityDiscoveryResult | null;
  destination: Destination;
  loading: boolean;
  locating: boolean;
  error: string;
  locationMessage: string;
  ownerId: string | null;
  onLocation: () => void;
  onReload: () => void;
  recipes: SavedRecipe[];
  onOpenRecipe: (recipe: SavedRecipe) => void;
  onPlan: (mode: PlannerMode, date: string) => void;
  onPlanPlace: (place: DiscoveryPlace, destination: Destination, date: string) => void;
  onAuth: () => void;
  onResume?: () => void;
  navigation?: ReactNode;
  onBrowse?: (date: string) => void;
}) {
  const [category, setCategory] = useState<DiscoveryCategory>("For you");
  const [query, setQuery] = useState("");
  const [radius, setRadius] = useState(50);
  const [searchOpen, setSearchOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [details, setDetails] = useState<DiscoveryPlace | null>(null);
  const wishlist = useNativeWishlist(ownerId);
  const places = filterDiscoveryPlaces(data?.places ?? [], { category, query, radius });
  const week = useHomeWeek(ownerId, recipes, destination.city, destination.country);
  const planDay = week.selected < week.today ? week.today : week.selected;
  const weekday = calendarLabel(planDay, { weekday: "long" });
  const chat = () => onPlan("chat", planDay);
  const daysAhead = (Date.parse(planDay) - Date.parse(week.today)) / 86_400_000;
  const offset = places.length ? daysAhead % places.length : 0;
  const suggestions = [...places.slice(offset), ...places.slice(0, offset)];
  const first = suggestions[0];
  const second = first && (suggestions.find(place => dateTicketActivity(place.category, place.name) !== dateTicketActivity(first.category, first.name)) ?? suggestions[1]);
  const saved = (id: string) => wishlist.list?.entries.some(entry => entry.placeId === id) ?? false;
  function save(place: DiscoveryPlace) {
    if (!ownerId) { onAuth(); return; }
    void wishlist.toggle({ placeId: place.id, city: destination.city, country: destination.country });
  }
  function saveButton(place: DiscoveryPlace) {
    return <button type="button" className={styles.save} aria-pressed={saved(place.id)} aria-label={`${saved(place.id) ? "Unsave" : "Save"} ${place.name}`} disabled={Boolean(wishlist.saving) || Boolean(ownerId) && wishlist.loading} onClick={() => save(place)}><AtlasIcon name="heart" size={22} /></button>;
  }
  function mini(place: DiscoveryPlace) {
    const activity = dateTicketActivity(place.category, place.name);
    return <article key={place.id} className={styles.mini}>
      <button type="button" onClick={() => { week.select(planDay); setDetails(place); }}>
        <span className={styles.miniPhoto}>
          <Image src={`/illustrations/date-story/original-v1/${activity}.webp`} alt="" fill loading="eager" sizes="(max-width: 680px) 45vw, (max-width: 820px) 310px, (max-width: 1184px) 46vw, 548px" />
        </span>
        <span className={styles.miniCopy}><strong>{ideaTitles[activity]}</strong><span>{place.name}</span></span>
      </button>
      {saveButton(place)}
    </article>;
  }
  const story = details ? details.story ?? fallbackDateStory(details.category) : null;
  return <>
    <main className={styles.feed}>
      <header className={styles.top}>
        <button type="button" className={styles.location} onClick={onLocation} aria-label={`Change destination, currently ${destination.city}, ${destination.country}`}>
          <AtlasIcon name="map-pin" size={18} /><strong>{destination.city}</strong><AtlasIcon name="chevron-down" size={14} />
        </button>
        {navigation}
        <button type="button" className={styles.plan} onClick={() => onPlan("steps", planDay)}><AtlasIcon name="plus" size={17} />Plan a date</button>
      </header>
      <NativeDateHero week={week} onOpenRecipe={onOpenRecipe} onChat={chat} onResume={onResume} />
      <section className={styles.collection} aria-label="Date ideas" aria-busy={loading}>
        <div className={styles.sectionHead}>
          <h2>Ideas for {weekday}</h2>
          <button type="button" onClick={() => { week.select(planDay); setSearchOpen(true); }}>See all<AtlasIcon name="chevron-right" size={15} /></button>
        </div>
        {locationMessage && <button type="button" className={styles.locationNotice} onClick={onLocation}><AtlasIcon name="navigation" size={18} /><span>{locationMessage}</span></button>}
        {loading ? <div className={styles.skeleton} role="status"><AtlasIcon name="discover-map" size={32} /><p>{locating ? "Finding your location…" : `Finding places around ${destination.city}…`}</p></div>
          : error ? <div className={styles.empty}><p role="alert">{error}</p><button type="button" className={appStyles.primary} onClick={onReload}>Try again</button><button type="button" onClick={onLocation}>Choose another city</button></div>
          : first ? <div className={styles.grid}>{mini(first)}{second && mini(second)}</div>
          : <div className={styles.empty}><AtlasIcon name="discover-map" size={32} /><h2>{data?.places.length ? "No matches this time." : "Looking a little further?"}</h2><p>{data?.places.length ? "Try another search or a wider distance." : `We couldn’t find date spots in ${destination.city} that match our category and rating filters.`}</p>{!!data?.places.length && <button type="button" onClick={() => { setCategory("For you"); setQuery(""); setRadius(50); }}>Clear filters</button>}<button type="button" onClick={onLocation}>Change city</button></div>}
      </section>
      {wishlist.error && <p className={styles.notice} role="alert">{wishlist.error}</p>}
    </main>
    <Dialog open={searchOpen} onOpenChange={setSearchOpen} title="Find your kind of date" className={`week-dialog ${styles.searchDialog}`}>
      <h2>Ideas for {weekday}</h2>
      <div className={styles.searchRow}>
        <label className="field"><span>Search in {destination.city}</span><input type="search" placeholder="Dinner, games, coffee…" value={query} onChange={event => setQuery(event.target.value)} /></label>
        <button type="button" className={styles.filters} aria-label="Filter date ideas" aria-expanded={filtersOpen} onClick={() => setFiltersOpen(!filtersOpen)}><AtlasIcon name="sliders-horizontal" size={20} /></button>
      </div>
      {filtersOpen && <>
        <div className={styles.filterCategories}>{discoveryCategories.map(item => <button type="button" key={item} aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}</div>
        <label className="field"><span>Distance {destination.coordinates ? "from you" : "from city centre"} · Up to {radius} km</span><input type="range" min={1} max={50} value={radius} onChange={event => setRadius(Number(event.target.value))} /></label>
        <p>We look for date spots by category and check that their Google rating is above 3.75.</p>
      </>}
      {onBrowse && !!data?.places.length && <button type="button" className={styles.more} onClick={() => { setSearchOpen(false); onBrowse(planDay); }}>Browse by photo<AtlasIcon name="arrow-right" size={17} /></button>}
      <div className={styles.searchResults}>{places.map(place => <button type="button" key={place.id} onClick={() => { setSearchOpen(false); setDetails(place); }}><AtlasIcon name={categoryIcons[category]} /><span><strong>{place.name}</strong><small>{place.category} · {place.distanceKm.toFixed(1)} km</small></span><AtlasIcon name="chevron-right" size={16} /></button>)}</div>
      {!places.length && <p>{loading ? "Finding nearby places…" : "No matching places in this collection. Try another search or change city."}</p>}
      {!loading && !error && <button type="button" className={styles.more} onClick={() => { setSearchOpen(false); onReload(); }}>Find more places<AtlasIcon name="arrow-right" size={17} /></button>}
      {onResume && week.plan && <button type="button" className={styles.more} onClick={onResume}>Continue planning<AtlasIcon name="arrow-right" size={17} /></button>}
      <div className={styles.links}>
        <Link href="/wishlist"><AtlasIcon name="heart-tag" size={18} />Our wishlist</Link>
        <button type="button" onClick={chat}><AtlasIcon name="oge-face" size={18} />Ask Oge</button>
      </div>
    </Dialog>
    <Dialog open={details !== null} onOpenChange={open => { if (!open) setDetails(null); }} title={details?.name ?? "Place details"} className={`week-dialog ${styles.detailDialog}`}>
      {details && story && <div className={styles.detailLayout}>
        <div className={styles.detailScroll}><div className={styles.detailHero}><PlacePhoto key={details.id} place={details} priority /><div className={styles.detailControls}><button type="button" className={appStyles.iconButton} onClick={() => setDetails(null)} aria-label="Go home"><AtlasIcon name="house" /></button>{saveButton(details)}</div><span className={styles.detailTag}>{details.category}</span><div className={styles.detailCredit}><PhotoCredit place={details} /></div></div>
          <div className={styles.detailBody}><h2>{details.name}</h2><p>{details.details?.description || details.reason || details.address}</p><div className={styles.facts}><div><AtlasIcon name="map-pin" /><strong>{details.distanceKm.toFixed(1)} km</strong><span>{destination.coordinates ? "From you" : "From city centre"}</span></div><div><AtlasIcon name="heart-tag" /><strong>{details.details?.rating?.toFixed(1) ?? "Listed"}</strong><span>Google rating</span></div><div><AtlasIcon name="users-round" /><strong>Time together</strong><span>Made around you</span></div></div><section><h3>Make a moment of it</h3><div className={styles.moments}>{story.moments.map((moment, index) => <div key={moment.title}><span>{index + 1}</span><div><h4>{moment.title}</h4><p>{moment.text}</p></div></div>)}</div></section>
          {!!details.details?.hours.length && <details className={styles.hours}><summary>Opening hours</summary>{details.details.hours.map(day => <p key={day}>{day}</p>)}</details>}
          <p className={styles.detailNote}>We’ll check your budget, timing and preferences in the planner. Confirm current prices and reservations with the venue.</p><a href={details.mapsUrl} target="_blank" rel="noreferrer" className={styles.mapsLink}>See the place on Google Maps<AtlasIcon name="arrow-up-right" size={17} /></a></div>
        </div>
        <footer className={styles.detailDock}><span><strong>Your kind of date.</strong><small>Plan around this place.</small></span><button type="button" className={appStyles.primary} onClick={() => { const place = details; setDetails(null); onPlanPlace(place, destination, planDay); }}>Plan this date</button></footer>
      </div>}
    </Dialog>
  </>;
}
