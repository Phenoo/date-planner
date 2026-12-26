"use client";

import Image from "next/image";
import { Download, Send } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { PlannerAppearance } from "@/lib/planner/page-surface";
import type { DatePlace } from "@/lib/planner/readiness";
import type { DatePlan, PlanRequest } from "@/lib/planner/schema";
import { Dialog } from "@/components/ui/dialog";
import { dateTicketDetails, makeTicketFile } from "./date-ticket-image";
import { useNativeService } from "./native-services";
import { usePlannerAppearance } from "./page-surface";
import { useNativeApp } from "./use-native-app";
import styles from "./date-ticket.module.css";

type Props = { place: DatePlace; request: PlanRequest; plan?: DatePlan; disabled?: boolean };
type Preview = { file: File; url: string; shareable: boolean };

function canShareFile(file: File) {
  try {
    return typeof navigator.share === "function" && navigator.canShare?.({ files: [file] }) === true;
  } catch {
    return false;
  }
}

function base64(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === "string" ? resolve(reader.result.split(",")[1]) : reject();
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export function DateTicket({ place, request, plan, disabled }: Props) {
  const theme = usePlannerAppearance();
  const ticket = dateTicketDetails(place, request, plan);
  return <TicketPreview key={JSON.stringify([theme, ticket])} theme={theme} ticket={ticket} disabled={disabled} />;
}

function TicketPreview({ ticket, theme, disabled }: { ticket: ReturnType<typeof dateTicketDetails>; theme: PlannerAppearance; disabled?: boolean }) {
  const [preview, setPreview] = useState<Preview | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const active = useRef(false);
  const sharing = useRef(false);
  const native = useNativeApp();
  const nativeShare = useNativeService("ticket");
  const { activity, headline, venue, location, day, time, source } = ticket;

  // Prepare before the click so Web Share still has the user's activation.
  useEffect(() => {
    active.current = true;
    let cancelled = false;
    let url: string | undefined;
    void makeTicketFile({ activity, headline, venue, location, day, time, source }, theme).then(file => {
      if (cancelled) return;
      url = URL.createObjectURL(file);
      setPreview({ file, url, shareable: canShareFile(file) });
    }).catch(() => {
      if (!cancelled) setError("Couldn’t create the ticket image.");
    });
    return () => {
      active.current = false;
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [activity, headline, venue, location, day, time, source, theme]);

  async function share() {
    if (!preview || sharing.current || disabled) return;
    sharing.current = true;
    setBusy(true);
    setError("");
    try {
      if (native && window.__dateAtlasShareTicket) {
        const png = await base64(preview.file);
        if (active.current) await window.__dateAtlasShareTicket(png);
      } else if (!native) {
        await navigator.share({ files: [preview.file] });
      }
    } catch (failure) {
      if (active.current && !(failure instanceof Error && failure.name === "AbortError")) {
        setError(native ? "Couldn’t open sharing. Try again." : "Couldn’t open sharing. Download the ticket to send it.");
      }
    } finally {
      sharing.current = false;
      if (active.current) setBusy(false);
    }
  }

  const canShare = native ? nativeShare : preview?.shareable;
  return <figure className={styles.ticket} data-theme={theme} aria-label="Date ticket">
    {preview ? <>
      <Image unoptimized src={preview.url} width={1080} height={1350} loading="eager" className={styles.image}
        alt={`${source === "demo" ? "Demo ticket. " : ""}${headline} at ${venue}, ${location}. ${day}, ${time}.`} />
      <figcaption className={styles.actions}>
        {canShare && <button type="button" disabled={disabled || busy} onClick={() => void share()}>
          <Send size={18} aria-hidden="true" />{busy ? "Sharing…" : "Share ticket"}
        </button>}
        {!native && !disabled && <a href={preview.url} download={preview.file.name} aria-label="Download ticket">
          <Download size={19} aria-hidden="true" />{!canShare && "Download ticket"}
        </a>}
        {native && !nativeShare && <span>Update the app to share ticket images.</span>}
      </figcaption>
    </> : !error && <div className={styles.loading} role="status">Drawing your ticket…</div>}
    {error && <span role="alert">
      {!preview && <><strong>{venue}</strong><br />{location} · {day} · {time}<br /></>}
      {error}
    </span>}
  </figure>;
}

export function DateTicketButton({ children, ...props }: Props & { children?: ReactNode }) {
  const [trigger, setTrigger] = useState<HTMLButtonElement | null>(null);
  return <>
    <button className={styles.trigger} type="button" aria-haspopup="dialog" disabled={props.disabled} onClick={event => setTrigger(event.currentTarget)}>
      <Send size={18} aria-hidden="true" />{children ? "Share date" : "Share ticket"}
    </button>
    {trigger && <Dialog open title="Share your date" className={styles.dialog} onOpenChange={open => { if (!open) setTrigger(null); }}
      onCloseAutoFocus={event => { event.preventDefault(); trigger.focus({ preventScroll: true }); }}>
      <h2>Share your date</h2>
      <DateTicket {...props} />
      {children && <div className={styles.details}>{children}</div>}
    </Dialog>}
  </>;
}
