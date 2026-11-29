import { z } from 'zod';

export const profileSchema = z.object({
  city: z.string().trim().min(2).max(80),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  household: z.array(z.enum(['children', 'seniors', 'pregnancy', 'asthma', 'pets'])).max(5),
  commute: z.enum(['walk-cycle', 'public', 'carpool', 'car', 'remote']),
  home: z.enum(['apartment', 'independent', 'shared']),
  budget: z.enum(['free', 'low', 'flexible']),
  outdoorMinutes: z.number().int().min(0).max(720),
});

export const airQualitySchema = z.object({
  aqi: z.number().min(0).max(500),
  pm25: z.number().min(0).max(1000),
  pm10: z.number().min(0).max(1500),
  hourly: z.array(z.object({ time: z.string(), aqi: z.number() })).max(24),
  source: z.string(),
  observedAt: z.string(),
  isFallback: z.boolean().optional(),
});

export const planRequestSchema = z.object({ profile: profileSchema, air: airQualitySchema });
export type Profile = z.infer<typeof profileSchema>;
export type AirQuality = z.infer<typeof airQualitySchema>;
export type Action = { title: string; detail: string; impact: string; why: string; cost: 'Free' | 'Low' | 'Moderate' };
export type DailyPlan = {
  greeting: string; riskSummary: string; morning: Action[]; afternoon: Action[]; evening: Action[];
  communityAction: Action; emergencyNote: string; generatedBy: 'gemini' | 'safe-fallback';
};
