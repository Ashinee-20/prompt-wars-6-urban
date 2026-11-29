import { FormEvent, useEffect, useMemo, useState } from 'react';
import type { Action, AirQuality, Household, Impact, Plan, Profile } from './types';

const initialProfile: Profile = { city: 'New Delhi, Delhi, India', latitude: 28.6139, longitude: 77.209, household: ['children'], commute: 'public', home: 'apartment', budget: 'free', outdoorMinutes: 60 };
const householdOptions: Array<{ value: Household; label: string }> = [
  { value: 'children', label: 'Children' }, { value: 'seniors', label: 'Older adults' }, { value: 'pregnancy', label: 'Pregnancy' }, { value: 'asthma', label: 'Asthma / heart condition' }, { value: 'pets', label: 'Pets' },
];

function riskMeta(aqi: number) {
  if (aqi <= 50) return { label: 'Good', className: 'good' };
  if (aqi <= 100) return { label: 'Moderate', className: 'moderate' };
  if (aqi <= 150) return { label: 'Sensitive groups: take care', className: 'sensitive' };
  if (aqi <= 200) return { label: 'Unhealthy', className: 'unhealthy' };
  if (aqi <= 300) return { label: 'Very unhealthy', className: 'very-unhealthy' };
  return { label: 'Hazardous', className: 'hazardous' };
}

function Logo() {
  return <span className="logo-mark" aria-hidden="true"><span /><span /><span /></span>;
}

function AirChart({ air }: { air: AirQuality }) {
  const points = air.hourly.slice(0, 12);
  const max = Math.max(200, ...points.map((point) => point.aqi));
  return <div className="chart" aria-label={`12 hour AQI outlook. Lowest forecast is ${Math.min(...points.map((p) => p.aqi))}.`} role="img">
    {points.map((point) => <div className="bar-wrap" key={point.time}>
      <span className={`bar ${riskMeta(point.aqi).className}`} style={{ height: `${Math.max(8, point.aqi / max * 100)}%` }} title={`AQI ${Math.round(point.aqi)}`} />
      <span>{new Date(point.time).toLocaleTimeString('en-IN', { hour: 'numeric' }).replace(' ', '')}</span>
    </div>)}
  </div>;
}

function ActionCard({ action, index }: { action: Action; index: number }) {
  const [open, setOpen] = useState(false);
  return <article className="action-card">
    <div className="action-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</div>
    <div className="action-content">
      <div className="action-heading"><h4>{action.title}</h4><span className="cost">{action.cost}</span></div>
      <p>{action.detail}</p>
      <div className="impact"><span aria-hidden="true">↘</span><strong>Direct impact</strong> {action.impact}</div>
      <button className="why-button" type="button" aria-expanded={open} onClick={() => setOpen(!open)}>Why this works <span aria-hidden="true">{open ? '−' : '+'}</span></button>
      {open && <p className="why-copy">{action.why}</p>}
    </div>
  </article>;
}

function Timeline({ plan }: { plan: Plan }) {
  const sections = [
    { label: 'Morning', time: '6–10 AM', items: plan.morning },
    { label: 'Afternoon', time: '10 AM–5 PM', items: plan.afternoon },
    { label: 'Evening', time: '5–10 PM', items: plan.evening },
  ];
  return <div className="timeline">{sections.map((section) => <section className="time-section" key={section.label}>
    <header><div><span className="eyebrow">{section.time}</span><h3>{section.label}</h3></div><span className="step-count">{section.items.length} moves</span></header>
    <div className="action-list">{section.items.map((item, index) => <ActionCard action={item} index={index} key={`${section.label}-${item.title}`} />)}</div>
  </section>)}</div>;
}

export function App() {
  const [profile, setProfile] = useState<Profile>(initialProfile);
  const [cityQuery, setCityQuery] = useState('New Delhi');
  const [locations, setLocations] = useState<Array<{ id: number; label: string; latitude: number; longitude: number }>>([]);
  const [air, setAir] = useState<AirQuality | null>(null);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [impact, setImpact] = useState<Impact | null>(null);
  const [status, setStatus] = useState('Loading local air quality…');
  const [busy, setBusy] = useState(false);
  const risk = useMemo(() => air ? riskMeta(air.aqi) : null, [air]);

  async function loadAir(nextProfile = profile) {
    setStatus('Checking the latest local forecast…');
    const response = await fetch(`/api/air-quality?lat=${nextProfile.latitude}&lon=${nextProfile.longitude}`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Could not load air quality');
    setAir(data); setStatus(`Latest air quality loaded for ${nextProfile.city}.`); return data as AirQuality;
  }

  useEffect(() => { loadAir().catch((error) => setStatus(error.message)); }, []);

  async function searchCity() {
    if (cityQuery.trim().length < 2) { setStatus('Enter at least two characters.'); return; }
    setStatus('Searching locations…');
    try {
      const response = await fetch(`/api/locations?q=${encodeURIComponent(cityQuery)}`); const data = await response.json();
      if (!response.ok) throw new Error(data.error); setLocations(data.results); setStatus(`${data.results.length} locations found.`);
    } catch (error) { setStatus(error instanceof Error ? error.message : 'Location search failed.'); }
  }

  async function chooseLocation(location: typeof locations[number]) {
    const next = { ...profile, city: location.label, latitude: location.latitude, longitude: location.longitude };
    setProfile(next); setLocations([]); setCityQuery(location.label.split(',')[0]); setPlan(null);
    try { await loadAir(next); } catch (error) { setStatus(error instanceof Error ? error.message : 'Air quality unavailable.'); }
  }

  function toggleHousehold(value: Household) {
    setProfile((current) => ({ ...current, household: current.household.includes(value) ? current.household.filter((item) => item !== value) : [...current.household, value] }));
  }

  async function buildPlan(event: FormEvent) {
    event.preventDefault(); setBusy(true); setStatus('Gemini is shaping your safest, lowest-emission day…');
    try {
      const latestAir = air ?? await loadAir();
      const response = await fetch('/api/plan', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ profile, air: latestAir }) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error);
      setPlan(data.plan); setImpact(data.impact); setStatus('Your personal clean-air plan is ready.');
      setTimeout(() => document.getElementById('your-plan')?.focus(), 50);
    } catch (error) { setStatus(error instanceof Error ? error.message : 'Could not build your plan.'); }
    finally { setBusy(false); }
  }

  return <>
    <header className="site-header"><a className="brand" href="#top"><Logo /><span><strong>Saans</strong> Saathi</span></a><nav aria-label="Primary"><a href="#how">How it works</a><a href="#planner">Build my plan</a></nav></header>
    <main id="main">
      <section className="hero" id="top">
        <div className="hero-copy"><span className="kicker"><i /> Live air. Human choices.</span><h1>Breathe easier.<br /><em>Live lighter.</em></h1><p>Turn today’s smog into a clear plan for your home, commute and community—personalised around the people you care for.</p><a className="primary-button" href="#planner">Make today’s plan <span aria-hidden="true">→</span></a><p className="microcopy">Free · No account · Takes 60 seconds</p></div>
        <div className="air-card" aria-live="polite">
          <div className="air-card-top"><div><span className="eyebrow">Right now near</span><h2>{profile.city.split(',')[0]}</h2></div><span className={`status-dot ${risk?.className ?? ''}`}>{risk?.label ?? 'Loading'}</span></div>
          <div className="aqi-reading"><span className={`aqi-orb ${risk?.className ?? ''}`}><strong>{air ? Math.round(air.aqi) : '—'}</strong><small>US AQI</small></span><div><p><strong>PM₂.₅</strong> {air ? `${Math.round(air.pm25)} µg/m³` : '—'}</p><p><strong>PM₁₀</strong> {air ? `${Math.round(air.pm10)} µg/m³` : '—'}</p></div></div>
          {air && <><AirChart air={air} /><p className="source">Forecast: {air.source}. Updated {new Date(air.observedAt).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}</p></>}
        </div>
      </section>

      <section className="principles" id="how"><div><span>01</span><h3>Know your air</h3><p>Live local pollution, translated into plain language.</p></div><div><span>02</span><h3>Protect your people</h3><p>Stricter advice for children, elders and health conditions.</p></div><div><span>03</span><h3>Lower the source</h3><p>Each move explains what exposure or emission it changes.</p></div></section>

      <section className="planner" id="planner">
        <div className="section-intro"><span className="kicker"><i /> Your household, your plan</span><h2>Tell us what<br />today looks like.</h2><p>We use only these details to tailor today’s suggestions. Nothing is stored.</p></div>
        <form className="profile-form" onSubmit={buildPlan}>
          <fieldset><legend>1. Where are you today?</legend><div className="location-search"><label className="sr-only" htmlFor="city">Search city</label><input id="city" value={cityQuery} onChange={(e) => setCityQuery(e.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); void searchCity(); } }} placeholder="City or neighbourhood" minLength={2} required /><button type="button" onClick={() => void searchCity()}>Search</button></div>{locations.length > 0 && <ul className="location-results" aria-label="Location results">{locations.map((location) => <li key={location.id}><button type="button" onClick={() => chooseLocation(location)}>{location.label}</button></li>)}</ul>}<p className="selected-location">Selected: <strong>{profile.city}</strong></p></fieldset>
          <fieldset><legend>2. Who should we take extra care of?</legend><p className="field-help">Select all that apply. This changes exposure thresholds.</p><div className="choice-grid">{householdOptions.map((option) => <label className={profile.household.includes(option.value) ? 'selected' : ''} key={option.value}><input type="checkbox" checked={profile.household.includes(option.value)} onChange={() => toggleHousehold(option.value)} /><span>{option.label}</span></label>)}</div></fieldset>
          <div className="two-fields"><label><span>3. Usual commute</span><select value={profile.commute} onChange={(e) => setProfile({ ...profile, commute: e.target.value as Profile['commute'] })}><option value="walk-cycle">Walk or cycle</option><option value="public">Public transport</option><option value="carpool">Carpool / shared ride</option><option value="car">Solo car / taxi</option><option value="remote">Stay or work from home</option></select></label><label><span>4. Home type</span><select value={profile.home} onChange={(e) => setProfile({ ...profile, home: e.target.value as Profile['home'] })}><option value="apartment">Apartment</option><option value="independent">Independent house</option><option value="shared">Shared / hostel</option></select></label></div>
          <div className="two-fields"><label><span>5. Daily outdoor time</span><select value={profile.outdoorMinutes} onChange={(e) => setProfile({ ...profile, outdoorMinutes: Number(e.target.value) })}><option value="30">Under 30 minutes</option><option value="60">30–90 minutes</option><option value="150">1.5–3 hours</option><option value="300">Over 3 hours</option></select></label><label><span>6. Budget today</span><select value={profile.budget} onChange={(e) => setProfile({ ...profile, budget: e.target.value as Profile['budget'] })}><option value="free">Free actions only</option><option value="low">Up to ₹1,000</option><option value="flexible">Flexible</option></select></label></div>
          <button className="submit-button" disabled={busy || !air}>{busy ? <><span className="spinner" /> Building your plan…</> : <>Build my clean-air plan <span aria-hidden="true">→</span></>}</button><p className="form-status" role="status" aria-live="polite">{status}</p>
        </form>
      </section>

      {plan && <section className="results" aria-labelledby="your-plan"><header className="results-header"><div><span className="kicker"><i /> Made for {profile.city.split(',')[0]}</span><h2 id="your-plan" tabIndex={-1}>Your clean-air day.</h2><p>{plan.riskSummary}</p></div><span className="ai-badge">{plan.generatedBy === 'gemini' ? '✦ Gemini personalised' : '✓ Safety fallback active'}</span></header>
        {impact && <div className="impact-strip"><div><strong>{impact.weeklyCo2SavedKg} kg</strong><span>estimated CO₂e avoided / week</span></div><div><strong>{impact.cleanerTrips}</strong><span>trips ready to combine or swap</span></div><p>{impact.assumption}</p></div>}
        <Timeline plan={plan} />
        <section className="community-card"><span className="community-icon" aria-hidden="true">◎</span><div><span className="eyebrow">One move, multiplied</span><h3>{plan.communityAction.title}</h3><p>{plan.communityAction.detail}</p><div className="impact"><span aria-hidden="true">↘</span><strong>Collective impact</strong> {plan.communityAction.impact}</div></div></section>
        <aside className="medical-note"><strong>Health & emergency note</strong><p>{plan.emergencyNote}</p></aside>
      </section>}
    </main>
    <footer><div className="brand"><Logo /><span><strong>Saans</strong> Saathi</span></div><p>Guidance, not diagnosis. Built for cleaner choices and safer days.</p><p>Air-quality forecast by Open-Meteo using CAMS data.</p></footer>
  </>;
}
