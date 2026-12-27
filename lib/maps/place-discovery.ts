import { z } from "zod";
import { onboardingMoods } from "../planner/native-onboarding";
import { citySearchSchema } from "./cities";
import { coordinatesSchema, nearbyPlaceSchema, nearbyResultSchema } from "./schema";
import { hasQualifyingGoogleRating } from "./recommendation-quality";

export const cityDiscoverySearchSchema = citySearchSchema.extend({
  mood: z.enum(onboardingMoods).optional(),
  coordinates: coordinatesSchema.optional(),
  excludeIds: z.array(z.string().trim().min(1).max(200)).max(60).default([]),
}).strict();

export const cityDiscoveryResultSchema = nearbyResultSchema.pick({ city: true, country: true, area: true, warnings: true, searchIssues: true }).extend({
  places: z.array(nearbyPlaceSchema.refine((place) => hasQualifyingGoogleRating(place.details?.rating), "A confirmed Google rating above 3.75 is required.")).max(12),
});

export type CityDiscoverySearch = z.infer<typeof cityDiscoverySearchSchema>;
export type CityDiscoveryResult = z.infer<typeof cityDiscoveryResultSchema>;
