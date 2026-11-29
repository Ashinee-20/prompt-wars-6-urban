import { describe, expect, it } from 'vitest';
import { planRequestSchema } from './schema.js';

describe('API validation', () => {
  it('rejects impossible coordinates and excessive outdoor time', () => {
    const result = planRequestSchema.safeParse({ profile: { city: 'X', latitude: 999, longitude: 0, household: [], commute: 'car', home: 'shared', budget: 'free', outdoorMinutes: 9999 }, air: {} });
    expect(result.success).toBe(false);
  });
});
