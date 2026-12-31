import { site } from '../site.mjs';
import { sign, corner, link, button, fork, yard, yardButton, markPaths, facts } from '../components/ui.mjs';
import { map, roads } from '../components/map.mjs';
import { planner } from '../components/planner.mjs';
import { articles } from '../content/articles.mjs';

const steps = [
  ['Tell us the lane', 'Where it picks up, where it delivers, and what is on the pallets.'],
  ['Get your quote', 'We reply to every request within 24 hours.'],
  ['We run the load', 'Picked up, handled with care, and delivered on schedule.'],
];

const values = [
  ['Reliability', 'We deliver on our promises, with consistent service you can count on every time.'],
  ['Efficiency', 'Time is money in freight. We plan each route and process to keep both under control.'],
  ['Excellence', 'High standards from the way cargo is handled to the way the phone is answered.'],
  ['Sustainability', 'Responsible practices that work toward a smaller footprint without cutting service.'],
];

export default {
  path: '/',
  title: 'Gaire Freight Line | General freight carrier, High Point NC',
  description: 'Gaire Freight Line is a general freight carrier in High Point, North Carolina. Get a freight quote within 24 hours, or apply to drive. MC 1311697, USDOT 3723689.',
  bodyClass: 'over-hero',
  scripts: ['yard', 'hero', 'planner', 'map'],
  body: `
<section class="hero on-black" data-hero aria-label="Introduction">
  <div class="hero-stage">
    <div class="hero-top">
      ${yard({ cut: 'wide', tall: true, eager: 'bare' })}
      <canvas aria-hidden="true"></canvas>
      <div class="hero-copy wrap">
        <h1>General freight, <em>delivered as promised</em></h1>
        <div class="hero-side">
          <form class="lane-form" action="/get-a-quote" data-lane-form>
            <div><label for="lane-from">Pickup</label><input id="lane-from" placeholder="City or ZIP" maxlength="60" autocomplete="off"></div>
            <div><label for="lane-to">Delivery</label><input id="lane-to" placeholder="City or ZIP" maxlength="60" autocomplete="off"></div>
            <button class="btn btn-plate" type="submit"><span>Get a quote</span>${corner}</button>
          </form>
          ${link('/become-a-driver', 'Drive with us')}
        </div>
        ${yardButton}
      </div>
    </div>
    <div class="hero-about wrap">
      <div class="hero-about-text">
        <h2>A High Point carrier since ${site.founded}</h2>
        <p class="lead">Every carrier has a public safety record. Look up ours before you book.</p>
        ${facts()}
        <p>${link(site.safer, 'Search the FMCSA register', 'target="_blank" rel="noopener"')}</p>
        <p class="aside">Opens the FMCSA company lookup. Choose USDOT number and enter ${site.dot}.</p>
      </div>
      <div class="hero-mark"><svg viewBox="0 0 168 253" aria-hidden="true" focusable="false"><clipPath id="g-window"><path d="${markPaths.ring}" clip-rule="evenodd"/><path d="${markPaths.half}"/></clipPath><image href="/media/yard-tall.jpg" x="0" y="-20" width="168" height="299" preserveAspectRatio="xMidYMid slice" clip-path="url(#g-window)"/><path d="${markPaths.corner}" fill="#36b36f"/></svg></div>
    </div>
  </div>
</section>

<section class="section planner-section">
  <div class="wrap">
    <div class="split-head" data-rise><h2>How much trailer do you need?</h2><p class="lead">Slide to your pallet count. We'll suggest the usual way to ship it.</p></div>
    ${planner()}
  </div>
</section>

<section class="moves on-black" aria-labelledby="moves-title">
  <div class="moves-pic"><img src="/media/yard-cab.jpg" width="1000" height="1127" alt="" loading="lazy"></div>
  <div class="moves-text">
    <h2 id="moves-title" data-rise>How a load moves</h2>
    <ol>${steps.map(([t, d], i) => `<li data-rise style="--i:${i}"><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>
    ${button({ href: '/get-a-quote', label: 'Get a quote' })}
  </div>
</section>

<section class="section roads on-black">
  <div class="wrap roads-grid">
    <div class="roads-text">
      <h2 data-rise>High Point sits where the interstates cross</h2>
      <p data-rise>I-74 runs through town. These five roads are the way out to the rest of the country.</p>
      <ul class="road-list">${roads.map((r) => `<li><button type="button" data-road-btn="${r.id}" aria-pressed="false"><b>${r.name}</b><span>${r.from} to ${r.to}<small>${r.note}</small></span></button></li>`).join('')}</ul>
      <p class="aside">The map shows public interstates, not a list of our lanes. ${link('/get-a-quote', 'Ask about your lane')}</p>
    </div>
    <div class="roads-map">${map()}</div>
  </div>
</section>

<section class="section values">
  <div class="wrap">
    <h2 data-rise>What we hold ourselves to</h2>
    <dl class="value-list">${values.map(([t, d], i) => `<div data-rise style="--i:${i % 2}"><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>
  </div>
</section>

<section class="section dispatch-band">
  <div class="wrap">
    ${sign({ tone: 'green', cls: 'dispatch-sign', attrs: 'data-rise', body: `<h2>Run your own truck? Let us find the loads.</h2><div><p class="lead">Our dispatch service uses AI to match loads and plan routes, with booking and tracking from your phone.</p><p>${link('/dispatch', 'See how dispatch works')}</p></div>` })}
  </div>
</section>

<section class="section reading">
  <div class="wrap">
    <div class="split-head"><h2 data-rise>From the cab and the office</h2><p data-rise>${link('/blogs', 'All insights')}</p></div>
    <ul class="post-list">${articles.slice(0, 3).map((a) => `<li data-rise><a href="/blogs/${a.slug}"><span class="post-cat">${a.category}</span><span class="post-title">${a.title}</span>${corner}</a></li>`).join('')}</ul>
  </div>
</section>
${fork()}`,
};
