import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fetchAirQuality, geocodeCity } from './air-quality.js';
import { generatePlan } from './gemini.js';
import { estimateImpact } from './risk.js';
import { planRequestSchema } from './schema.js';

const app = express();
const port = Number(process.env.PORT || 8080);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const webRoot = path.resolve(__dirname, '../dist');
app.set('trust proxy', 1);
app.use(helmet({ contentSecurityPolicy: { directives: { 'script-src': ["'self'"], 'img-src': ["'self'", 'data:'], 'connect-src': ["'self'"] } } }));
app.use(express.json({ limit: '32kb' }));
app.use('/api', rateLimit({ windowMs: 60_000, limit: 40, standardHeaders: 'draft-8', legacyHeaders: false }));

app.get('/api/health', (_request, response) => response.json({ status: 'ok', modelConfigured: Boolean(process.env.GOOGLE_CLOUD_PROJECT || process.env.GOOGLE_API_KEY) }));
app.get('/api/locations', async (request, response) => {
  const query = String(request.query.q || '').trim().slice(0, 80);
  if (query.length < 2) return response.status(400).json({ error: 'Enter at least two characters.' });
  try { return response.json({ results: await geocodeCity(query) }); }
  catch { return response.status(503).json({ error: 'Location search is temporarily unavailable.' }); }
});
app.get('/api/air-quality', async (request, response) => {
  const latitude = Number(request.query.lat); const longitude = Number(request.query.lon);
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90 || !Number.isFinite(longitude) || longitude < -180 || longitude > 180) return response.status(400).json({ error: 'Valid latitude and longitude are required.' });
  try { return response.json(await fetchAirQuality(latitude, longitude)); }
  catch { return response.status(503).json({ error: 'Live air-quality data is temporarily unavailable. Please try again.' }); }
});
app.post('/api/plan', rateLimit({ windowMs: 600_000, limit: 12, standardHeaders: 'draft-8', legacyHeaders: false }), async (request, response) => {
  const parsed = planRequestSchema.safeParse(request.body);
  if (!parsed.success) return response.status(400).json({ error: 'Please check the household details and try again.' });
  const { profile, air } = parsed.data;
  return response.json({ plan: await generatePlan(profile, air), impact: estimateImpact(profile) });
});
app.use(express.static(webRoot, { maxAge: process.env.NODE_ENV === 'production' ? '1h' : 0 }));
app.get(/.*/, (_request, response) => response.sendFile(path.join(webRoot, 'index.html')));
if (process.env.NODE_ENV !== 'test') app.listen(port, () => console.log(`Saans Saathi listening on ${port}`));
export { app };
