import { getRiskBand, isSensitive, safestHours } from './risk.js';
import type { Action, AirQuality, DailyPlan, Profile } from './schema.js';

const action = (title: string, detail: string, impact: string, why: string, cost: Action['cost'] = 'Free'): Action => ({ title, detail, impact, why, cost });

export function createFallbackPlan(profile: Profile, air: AirQuality): DailyPlan {
  const band = getRiskBand(air.aqi);
  const sensitive = isSensitive(profile);
  const hours = safestHours(air).map((time) => new Date(time).toLocaleTimeString('en-IN', { hour: 'numeric' })).join(', ');
  const highRisk = air.aqi > (sensitive ? 100 : 150);
  return {
    greeting: `A practical clean-air plan for your household in ${profile.city}.`,
    riskSummary: `AQI ${Math.round(air.aqi)} is ${band.toLowerCase()}. ${sensitive ? 'Your household includes someone more vulnerable to polluted air, so this plan uses a stricter threshold.' : 'Reduce prolonged or heavy outdoor exertion if symptoms appear.'}`,
    morning: [
      action('Check before opening windows', highRisk ? 'Keep street-facing windows shut during the polluted peak; ventilate briefly in the cleanest forecast hour.' : 'Cross-ventilate for 15 minutes while outdoor air is relatively cleaner.', 'Reduces avoidable particle entry', `Forecast cleaner hours: ${hours || 'check the hourly chart'}.`),
      action('Swap the solo car trip', profile.commute === 'car' ? 'Carpool or use the least-crowded public route; combine errands into one loop.' : 'Keep your lower-emission commute and choose a quieter side street.', 'One fewer solo-car trip cuts tailpipe emissions', 'Lower traffic exposure and fewer local emissions reinforce each other.'),
    ],
    afternoon: [
      action('Create a clean-air room', 'Close gaps, damp-dust surfaces, and run an exhaust fan while cooking. If available, use a correctly sized HEPA purifier—not an ozone generator.', 'Lowers indoor particle build-up', 'Cooking and resuspended dust can add to indoor PM₂.₅.', profile.budget === 'free' ? 'Free' : 'Low'),
      action('Move activity to the cleanest window', highRisk ? 'Shift exercise and children’s outdoor play indoors today.' : `Prefer one of these lower-AQI hours: ${hours}.`, 'Avoids exertion during the highest exposure', 'Dose rises with both pollution level and breathing rate.'),
    ],
    evening: [
      action('Cook with less smoke', 'Use lids, back burners and the chimney/exhaust; avoid incense, candles and smoking indoors.', 'Cuts indoor combustion particles at the source', 'Source control is usually more effective than trying to filter pollution later.'),
      action('Reset without waste burning', 'Segregate dry waste and compost wet waste; report nearby open burning rather than confronting anyone.', 'Prevents highly toxic neighbourhood smoke', 'Open burning creates PM₂.₅ and harmful gases close to where people breathe.'),
    ],
    communityAction: action('Start a clean-air check-in', 'Share the cleanest outdoor hour with neighbours and coordinate school pickups or errands to reduce repeat vehicle trips.', 'Multiplies one household choice across the block', 'Coordinated trips cut emissions while helping vulnerable neighbours.'),
    emergencyNote: 'This is educational guidance, not medical advice. If anyone has severe breathlessness, chest pain, confusion, or blue lips, seek emergency medical care now. Follow prescribed asthma or heart action plans.',
    generatedBy: 'safe-fallback',
  };
}
