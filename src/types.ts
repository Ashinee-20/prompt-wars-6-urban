export type Household = 'children' | 'seniors' | 'pregnancy' | 'asthma' | 'pets';
export type Profile = {
  city: string; latitude: number; longitude: number; household: Household[];
  commute: 'walk-cycle' | 'public' | 'carpool' | 'car' | 'remote';
  home: 'apartment' | 'independent' | 'shared'; budget: 'free' | 'low' | 'flexible'; outdoorMinutes: number;
};
export type AirQuality = { aqi: number; pm25: number; pm10: number; hourly: Array<{ time: string; aqi: number }>; source: string; observedAt: string };
export type Action = { title: string; detail: string; impact: string; why: string; cost: 'Free' | 'Low' | 'Moderate' };
export type Plan = { greeting: string; riskSummary: string; morning: Action[]; afternoon: Action[]; evening: Action[]; communityAction: Action; emergencyNote: string; generatedBy: 'gemini' | 'safe-fallback' };
export type Impact = { weeklyCo2SavedKg: number; cleanerTrips: number; assumption: string };
