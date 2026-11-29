import type { AirQuality } from './schema.js';

const cache = new Map<string, { expires: number; value: AirQuality }>();

export async function fetchAirQuality(latitude: number, longitude: number): Promise<AirQuality> {
  const key = `${latitude.toFixed(2)},${longitude.toFixed(2)}`;
  const cached = cache.get(key);
  if (cached && cached.expires > Date.now()) return cached.value;
  const params = new URLSearchParams({ latitude: String(latitude), longitude: String(longitude), current: 'us_aqi,pm2_5,pm10', hourly: 'us_aqi', forecast_days: '2', timezone: 'auto' });
  const response = await fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?${params}`, { signal: AbortSignal.timeout(6000) });
  if (!response.ok) throw new Error('Air-quality provider unavailable');
  const data = await response.json() as { current: { us_aqi: number; pm2_5: number; pm10: number; time: string }; hourly: { time: string[]; us_aqi: number[] } };
  const now = Date.now();
  const hourly = data.hourly.time.map((time, index) => ({ time, aqi: data.hourly.us_aqi[index] })).filter((point) => Number.isFinite(point.aqi) && new Date(point.time).getTime() >= now - 3_600_000).slice(0, 24);
  const value: AirQuality = { aqi: data.current.us_aqi, pm25: data.current.pm2_5, pm10: data.current.pm10, hourly, observedAt: data.current.time, source: 'Open-Meteo · CAMS' };
  cache.set(key, { expires: Date.now() + 900_000, value });
  return value;
}

export async function geocodeCity(name: string) {
  const params = new URLSearchParams({ name, count: '5', language: 'en', format: 'json' });
  const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${params}`, { signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error('Location search unavailable');
  const data = await response.json() as { results?: Array<{ id: number; name: string; admin1?: string; country: string; latitude: number; longitude: number }> };
  return (data.results ?? []).map(({ id, name: city, admin1, country, latitude, longitude }) => ({ id, label: [city, admin1, country].filter(Boolean).join(', '), latitude, longitude }));
}
