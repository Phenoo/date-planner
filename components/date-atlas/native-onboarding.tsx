"use client";

import Image from "next/image";
import { ChevronLeft } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import { onboardingMoods, type OnboardingMood } from "@/lib/planner/native-onboarding";
import { AtlasIcon } from "./atlas-icon";
import { ticketArt } from "./date-ticket-art";
import { ticketPalettes } from "./date-ticket-palette";
import { usePlannerAppearance } from "./page-surface";
import styles from "./native-onboarding.module.css";

const ideas = {
  pottery: {
    label: "Get creative", illustration: "creative", title: "Pottery for two",
    description: "Make a mug for each other at a pottery workshop. Swap them at the end.",
    time: "Saturday · 4:00 pm", places: "pottery studios", action: "Find a studio",
  },
  outdoors: {
    label: "Go outdoors", illustration: "outdoors", title: "A picnic for two",
    description: "Bring one favourite snack each and find a shady spot to share them.",
    time: "Sunday · 3:00 pm", places: "picnic spots", action: "Find a park",
  },
  dining: {
    label: "Go for dinner", illustration: "food-and-dining", title: "Dinner for two",
    description: "Try a new restaurant and order a dish for each other. Save room for a shared dessert.",
    time: "Friday · 7:00 pm", places: "restaurants", action: "Find a restaurant",
  },
  games: {
    label: "Get playful", illustration: "playful", title: "Game night",
    description: "Pick a board game neither of you knows. Whoever wins gets to choose dessert.",
    time: "Friday · 6:00 pm", places: "board game cafés", action: "Find a games café",
  },
};

type Step = "mood" | "ticket" | "location" | "city";
type Props = {
  onLocate: (mood: OnboardingMood | null) => void;
  onCancelLocation: () => void;
  onChooseCity: (city: string, country: string, mood: OnboardingMood | null) => void;
  locating: boolean;
  locationError: string;
  locationAvailable: boolean;
};

export function NativeOnboarding({ onLocate, onCancelLocation, onChooseCity, locating, locationError, locationAvailable }: Props) {
  const [step, setStep] = useState<Step>("mood");
  const [selection, setSelection] = useState<OnboardingMood>(onboardingMoods[0]);
  const [skipped, setSkipped] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const theme = usePlannerAppearance();
  const progress = step === "mood" ? 1 : step === "ticket" ? 2 : 3;
  const pick = ideas[selection];
  const mood = skipped ? null : selection;

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    heading.current?.focus({ preventScroll: true });
  }, [step]);

  function back() {
    if (step === "location") onCancelLocation();
    if (step === "city") setStep("location");
    else if (step === "location" && !skipped) setStep("ticket");
    else setStep("mood");
  }

  return <main className={styles.screen} data-step={step}>
    <div className={styles.content}>
      <header className={styles.header}>
        {step !== "mood" && <button type="button" aria-label="Back" onClick={back}><ChevronLeft size={23} aria-hidden="true" /></button>}
        <div className={styles.progress} role="img" aria-label={`Step ${progress} of 3`}>
          {[1, 2, 3].map(index => <span key={index} data-filled={progress >= index} />)}
        </div>
        {step === "mood" && <button type="button" onClick={() => { setSkipped(true); setStep("location"); }}>Skip</button>}
      </header>

      {step === "mood" && <>
        <h1 ref={heading} tabIndex={-1}>What sounds fun<br />for <span>you two?</span></h1>
        <p>Pick a mood to see a sample date.</p>
        <div className={styles.grid} role="group" aria-label="Pick a mood">
          {onboardingMoods.map(id => <button key={id} type="button" data-mood={id} aria-pressed={selection === id} onClick={() => setSelection(id)}>
            <Image src={`/illustrations/vibes/editorial-v2/${ideas[id].illustration}.webp`} alt="" width={720} height={480} loading="eager" sizes="(max-width: 480px) 42vw, 200px" />
            {ideas[id].label}
            {selection === id && <span className={styles.check}><AtlasIcon name="check" size={15} /></span>}
          </button>)}
        </div>
        <div className={styles.actions}>
          <small>You can change your pick later.</small>
          <button type="button" className={styles.primary} onClick={() => { setSkipped(false); setStep("ticket"); }}>Preview my date<AtlasIcon name="arrow-right" size={19} /></button>
        </div>
      </>}

      {step === "ticket" && <>
        <h1 ref={heading} tabIndex={-1}>How about this?</h1>
        <article className={styles.ticket}>
          <div className={styles.cover}>
            <Image src={`/illustrations/date-story/original-v1/${selection}.webp`} alt="" fill loading="eager" sizes="(max-width: 480px) 90vw, 430px" />
            <span>Sample date</span>
          </div>
          <div className={styles.summary}><h2>{pick.title}</h2><p>{pick.description}</p></div>
          <div className={styles.stub}>
            <div><span><AtlasIcon name="calendar-heart" size={15} />For two</span><strong>{pick.time}</strong></div>
            <Image className={styles.art} unoptimized src={ticketArt(selection, ticketPalettes.white)} alt="" width={280} height={148} />
          </div>
        </article>
        <button type="button" className={styles.primary} onClick={() => setStep("location")}>{pick.action}<AtlasIcon name="arrow-right" size={19} /></button>
        <button type="button" className={styles.change} onClick={back}>Pick a different mood</button>
      </>}

      {step === "location" && <>
        {!skipped && <div className={styles.pick}>
          <div><span>Your pick</span><strong>{pick.title}</strong></div>
          <Image className={styles.art} unoptimized src={ticketArt(selection, ticketPalettes[theme])} alt="" width={280} height={148} />
        </div>}
        <DateMap />
        <h1 ref={heading} tabIndex={-1}>Where should<br />we look?</h1>
        <p>{locationAvailable
          ? `Use your location to find ${skipped ? "date spots" : pick.places} nearby, or choose a city yourself.`
          : "Choose a city to find date spots there."}</p>
        {locationAvailable && <small>We don’t save your exact location.</small>}
        {locationError && <p role="alert" className={styles.error}>{locationError}</p>}
        <div className={styles.actions}>
          {locationAvailable && <button type="button" className={styles.primary} disabled={locating} onClick={() => onLocate(mood)}>
            <AtlasIcon name="navigation" size={19} />{locating ? "Finding your location…" : "Use my location"}
          </button>}
          <button type="button" className={locationAvailable ? styles.secondary : styles.primary} onClick={() => { onCancelLocation(); setStep("city"); }}>
            <AtlasIcon name="map-pin" size={19} />Choose a city
          </button>
        </div>
      </>}

      {step === "city" && <form className={styles.city} onSubmit={event => {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        onChooseCity(String(fields.get("city") ?? "").trim(), String(fields.get("country") ?? "").trim(), mood);
      }}>
        <DateMap />
        <h1 ref={heading} tabIndex={-1}>Choose a city.</h1>
        <p>Where would you like to go on a date?</p>
        <label>City<input name="city" autoComplete="address-level2" placeholder="Enugu" required minLength={2} maxLength={80} pattern=".*\S.*\S.*" /></label>
        <label>Country<input name="country" autoComplete="country-name" placeholder="Nigeria" required minLength={2} maxLength={80} pattern=".*\S.*\S.*" /></label>
        <button type="submit" className={styles.primary}>Show me places<AtlasIcon name="arrow-right" size={19} /></button>
      </form>}
    </div>
  </main>;
}

function DateMap() {
  return <svg className={styles.map} aria-hidden="true" viewBox="0 0 320 230" fill="none" strokeLinejoin="round" strokeLinecap="round">
    <ellipse cx="159" cy="201" rx="126" ry="13" fill="#b33f56" opacity=".12" />
    <g transform="rotate(-4 160 129)" stroke="#512032" strokeWidth="2.7">
      <path fill="#fff7dc" d="M35 69 115 49 205 73 284 57 301 184 211 205 112 178 15 196Z" />
      <path d="M115 49 205 73 211 205 112 178Z" fill="#ffdfbb" strokeWidth="2" />
      <path d="M39 77 83 66 94 98 47 112 35 100Zm-7 46 28-6-3 38-30 3Zm46 29 32-5v23l-31 6Zm162-45-8-31 45-9 6 36Zm22 35 22-4 6 40-28 7Z" stroke="none" fill="#f5c8bc" />
      <path d="M102 57c-9 19-4 29 10 37l-1 24-36 6-4 29 35-6m111 30 1-46 22-4 10 63m-35-110 4 35 68-12" stroke="#d87671" strokeWidth="3.5" />
      <path d="M26 173c37-24 68-2 96-28s37-25 58-16 44 29 72 3l35-14" stroke="#94c9cc" strokeWidth="15" />
      <path d="M124 63c7 15 24 18 40 38m-44 12 22 4 25 48 42 12" stroke="#fff5de" strokeWidth="11" />
      <path d="M58 96c-12 20 19 38 46 28s14-34-10-29c-43 9-15 70 31 63s65-56 116-15" stroke="#972543" strokeWidth="3.1" strokeDasharray="3 7" />
      <circle cx="58" cy="96" r="6" fill="#e21f41" />
      <path d="m237 138 10 11m-10 0 10-11" strokeWidth="4.5" />
      <path d="M112 178l3-129m90 24 6 131" strokeWidth="1.65" />
    </g>
    <ellipse cx="174" cy="131" rx="28" ry="7" fill="#9d112c" opacity=".21" />
    <g transform="rotate(8 174 126)" stroke="#591728" strokeWidth="3.25">
      <path d="M174 131c-9-13-48-46-48-75a48 48 0 1 1 96 0c0 31-38 61-48 75Z" fill="#df153b" />
      <circle cx="174" cy="55" r="30.6" fill="#fff6e3" />
      <path transform="translate(174 57) rotate(-10) scale(1.9)" fill="#d91335" d="M0 8C-3 6-12 0-9-6Q-6-12 0-6Q6-12 9-6C12 0 3 6 0 8Z" />
      <path d="M137 48q3-16 17-23" stroke="#ff8d96" strokeWidth="4.5" />
    </g>
    <path transform="translate(84 29) scale(1.28)" fill="#efae35" d="M0-12Q1-1 9 0Q1 0 0 12Q-1 0-9 0Q-1-1 0-12Z" />
    <path transform="translate(65 47) scale(.65)" fill="#e48955" d="M0-12Q1-1 9 0Q1 0 0 12Q-1 0-9 0Q-1-1 0-12Z" />
    <path transform="translate(282 22) scale(1.05)" fill="#efae35" d="M0-12Q1-1 9 0Q1 0 0 12Q-1 0-9 0Q-1-1 0-12Z" />
    <path transform="translate(251 43) rotate(22) scale(1.1)" fill="#ff899f" d="M0 8C-3 6-12 0-9-6Q-6-12 0-6Q6-12 9-6C12 0 3 6 0 8Z" />
  </svg>;
}
