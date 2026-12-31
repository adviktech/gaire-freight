import { pageHead, button, sign, check, link } from '../components/ui.mjs';

const run = (parts) => parts.map(([k, w, t = '']) => `<span class="run-${k}" style="--w:${w}">${t}</span>`).join('');

export default {
  path: '/dispatch',
  title: 'AI-assisted dispatch for owner-operators',
  description: 'Dispatch for owner-operators and small fleets from Gaire Freight Line: AI-assisted load matching, route planning, booking and tracking from your phone, month to month.',
  body: `
${pageHead({ title: 'Dispatch for <span class="nw">owner-operators</span>', lead: 'You drive. We help find the next load, plan the route and keep the paperwork moving. Built by a carrier, for people who run their own trucks.', extra: `<div class="head-actions">${button({ href: '/contact-us?topic=dispatch', label: 'Talk to dispatch' })}</div>` })}
<section class="wrap runs" aria-labelledby="runs-title" data-rise>
  <h2 id="runs-title">The aim: fewer empty miles</h2>
  <div class="run"><p>Booking one load at a time</p><div class="run-bar" role="img" aria-label="Loaded, long empty stretch, loaded, long empty stretch, loaded.">${run([['full', 24, 'Loaded'], ['empty', 19, 'Empty'], ['full', 18, 'Loaded'], ['empty', 22, 'Empty'], ['full', 17, 'Loaded']])}</div></div>
  <div class="run"><p>Planned as one run</p><div class="run-bar" role="img" aria-label="Loaded, short empty stretch, loaded, short empty stretch, loaded.">${run([['full', 31, 'Loaded'], ['empty', 5], ['full', 28, 'Loaded'], ['empty', 6], ['full', 30, 'Loaded']])}</div></div>
  <p class="aside">An illustration of the idea, not a measured result.</p>
</section>
<section class="section"><div class="wrap tools-grid" ${check('Which of these dispatch features are live today, and the app name or download link')}>
  <h2 data-rise>What you get</h2>
  <dl class="modes">
    <div data-rise><dt>Load matching</dt><dd>Our AI-powered platform helps you find suitable loads and plan the route around them.</dd></div>
    <div data-rise><dt>One-click booking</dt><dd>Book a load in one step and get confirmation straight away.</dd></div>
    <div data-rise><dt>Everything on your phone</dt><dd>Book loads, track shipments, take payment and manage your account from the mobile app.</dd></div>
    <div data-rise><dt>Training</dt><dd>Sessions and ongoing support, so you get the most out of the platform.</dd></div>
  </dl>
</div></section>
<section class="section start"><div class="wrap need-grid">
  ${sign({ attrs: `data-rise ${check('Month-to-month terms, 24 to 48 hour onboarding, and the dispatch fee')}`, body: `<h2>On the road in 24 to 48 hours</h2><p>Most customers are set up within one to two days. Plans run month to month with no long-term contract, so you can change or cancel at any time.</p>` })}
  <div class="need-side" data-rise style="--i:1"><h3>Ask about the fee</h3><p>We'll tell you what dispatch costs for your truck before you commit to anything.</p>${link('/contact-us?topic=dispatch', 'Ask dispatch')}</div>
</div></section>`,
};
