import { describe, expect, it } from 'vitest';
import { estimateImpact, getRiskBand, isSensitive, safestHours } from './risk.js';
import type { AirQuality, Profile } from './schema.js';

const profile: Profile = { city: 'Delhi', latitude: 28.61, longitude: 77.21, household: ['children'], commute: 'public', home: 'apartment', budget: 'free', outdoorMinutes: 60 };

describe('risk logic', () => {
  it.each([[0, 'Good'], [50, 'Good'], [51, 'Moderate'], [150, 'Unhealthy for sensitive groups'], [301, 'Hazardous']])('maps AQI %i to %s', (aqi, band) => expect(getRiskBand(aqi as number)).toBe(band));
  it('recognizes vulnerable household members', () => expect(isSensitive(profile)).toBe(true));
  it('sorts and selects the cleanest hours', () => {
    const air = { hourly: [{ time: 'late', aqi: 180 }, { time: 'early', aqi: 90 }] } as AirQuality;
    expect(safestHours(air, 1)).toEqual(['early']);
  });
  it('keeps impact estimates transparent and non-negative', () => {
    const impact = estimateImpact(profile);
    expect(impact.weeklyCo2SavedKg).toBeGreaterThanOrEqual(0);
    expect(impact.assumption).toContain('Directional estimate');
  });
});
