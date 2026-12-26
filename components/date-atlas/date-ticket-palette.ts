import type { PlannerAppearance } from "@/lib/planner/page-surface";

export const ticketPalettes = {
  red: {
    frame: "#ffdae2", paper: "#d91335", perforation: "#ffbfcc", divider: "#ff9fb3",
    accent: "#fff8ee", ink: "#fff8ee", muted: "#fff8ee",
    outline: "#45132a", fill: "#fff6dd", blush: "#ffb5c8", drink: "#ff8eaa", heart: "#ffb5c8",
    star: "#ffdb68", rays: "#ffda62", highlight: "#fff6dd", smallHeart: "#fff6dd",
  },
  white: {
    frame: "#ffdae2", paper: "#ffffff", perforation: "#f2b1c1", divider: "#f2b1c1",
    accent: "#cd1234", ink: "#2c2028", muted: "#775561",
    outline: "#45132a", fill: "#fff6dd", blush: "#ffb5c8", drink: "#ff8eaa", heart: "#ffb5c8",
    star: "#ffb733", rays: "#f19d19", highlight: "#ed6079", smallHeart: "#e92548",
  },
  dark: {
    frame: "#493340", paper: "#241d26", perforation: "#92576c", divider: "#92576c",
    accent: "#ff829e", ink: "#fff6f3", muted: "#dec3d0",
    outline: "#ffdbdf", fill: "#472936", blush: "#ac3456", drink: "#dc2854", heart: "#ff507c",
    star: "#ffdb68", rays: "#ffda62", highlight: "#fff6dd", smallHeart: "#ff7992",
  },
};

export type TicketPalette = (typeof ticketPalettes)[PlannerAppearance];
