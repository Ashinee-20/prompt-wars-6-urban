import { GoogleGenAI } from '@google/genai';
import { createFallbackPlan } from './fallback.js';
import { getRiskBand, isSensitive, safestHours } from './risk.js';
import type { AirQuality, DailyPlan, Profile } from './schema.js';

const actionSchema = {
  type: 'object',
  properties: {
    title: { type: 'string', maxLength: 70 }, detail: { type: 'string', maxLength: 260 }, impact: { type: 'string', maxLength: 140 }, why: { type: 'string', maxLength: 180 },
    cost: { type: 'string', enum: ['Free', 'Low', 'Moderate'] },
  },
  required: ['title', 'detail', 'impact', 'why', 'cost'],
};
const responseJsonSchema = {
  type: 'object',
  properties: {
    greeting: { type: 'string', maxLength: 180 }, riskSummary: { type: 'string', maxLength: 360 },
    morning: { type: 'array', items: actionSchema, minItems: 2, maxItems: 3 },
    afternoon: { type: 'array', items: actionSchema, minItems: 2, maxItems: 3 },
    evening: { type: 'array', items: actionSchema, minItems: 2, maxItems: 3 },
    communityAction: actionSchema, emergencyNote: { type: 'string', maxLength: 360 },
  },
  required: ['greeting', 'riskSummary', 'morning', 'afternoon', 'evening', 'communityAction', 'emergencyNote'],
};

function client() {
  if (process.env.GOOGLE_API_KEY) return new GoogleGenAI({ apiKey: process.env.GOOGLE_API_KEY });
  const project = process.env.GOOGLE_CLOUD_PROJECT;
  if (!project) return null;
  return new GoogleGenAI({ enterprise: true, project, location: process.env.GOOGLE_CLOUD_LOCATION || 'global' });
}

export async function generatePlan(profile: Profile, air: AirQuality): Promise<DailyPlan> {
  const ai = client();
  if (!ai) return createFallbackPlan(profile, air);
  const context = {
    profile,
    air: { aqi: air.aqi, pm25: air.pm25, pm10: air.pm10, band: getRiskBand(air.aqi), safestHours: safestHours(air), source: air.source },
    sensitiveHousehold: isSensitive(profile),
  };
  const prompt = `You are Saans Saathi, a careful Indian urban-air-quality coach. Create a specific, realistic plan for the JSON context below.

Priorities: reduce pollution exposure AND household/community emissions; explain the direct impact of every choice. Prefer source control and low/no-cost options. Respect the user's home, budget, commute and vulnerable members. Do not invent precise health benefits or claim indoor hacks remove all pollution. Never advise ozone generators, unproven plants as air purifiers, unsafe DIY electrical devices, or medication changes. When AQI is high, advise reducing exertion and using a well-fitted certified particulate respirator outdoors, but do not imply it protects against all gases. Keep each field concise and use plain, supportive English. Include an emergency symptom disclaimer.

Context: ${JSON.stringify(context)}`;
  try {
    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || 'gemini-2.5-flash', contents: prompt,
      config: { responseMimeType: 'application/json', responseJsonSchema, temperature: 0.35, maxOutputTokens: 4096 },
    });
    if (!response.text) throw new Error('Empty model response');
    return { ...JSON.parse(response.text), generatedBy: 'gemini' } as DailyPlan;
  } catch (error) {
    console.error('Gemini plan generation failed; using safe fallback:', error instanceof Error ? error.message : 'unknown error');
    return createFallbackPlan(profile, air);
  }
}
