import type { AirQuality, Profile } from './schema.js';

export type RiskBand = 'Good' | 'Moderate' | 'Unhealthy for sensitive groups' | 'Unhealthy' | 'Very unhealthy' | 'Hazardous';

export function getRiskBand(aqi: number): RiskBand {
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Moderate';
  if (aqi <= 150) return 'Unhealthy for sensitive groups';
  if (aqi <= 200) return 'Unhealthy';
  if (aqi <= 300) return 'Very unhealthy';
  return 'Hazardous';
}

export function isSensitive(profile: Profile): boolean {
  return profile.household.some((item) => ['children', 'seniors', 'pregnancy', 'asthma'].includes(item));
}

export function safestHours(air: AirQuality, count = 3): string[] {
  return [...air.hourly].sort((a, b) => a.aqi - b.aqi).slice(0, count).map((point) => point.time);
}

export function estimateImpact(profile: Profile) {
  const weeklyKm = Math.max(5, profile.outdoorMinutes / 6);
  const carKg = weeklyKm * 0.192;
  const alternativeKg = profile.commute === 'public' ? weeklyKm * 0.105 : profile.commute === 'walk-cycle' || profile.commute === 'remote' ? 0 : weeklyKm * 0.096;
  return {
    weeklyCo2SavedKg: Math.max(0, Number((carKg - alternativeKg).toFixed(1))),
    cleanerTrips: Math.max(1, Math.round(weeklyKm / 4)),
    assumption: `${weeklyKm.toFixed(0)} km/week; average car 192 g CO₂e/km. Directional estimate, not a carbon audit.`,
  };
}
