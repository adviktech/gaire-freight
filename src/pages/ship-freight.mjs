import { pageHead, button, link, fork, check, sign, plate } from '../components/ui.mjs';
import { planner } from '../components/planner.mjs';

const modes = [
  ['Full truckload', 'FTL', 'The whole trailer for one shipment. Suits larger loads and freight that should not be rehandled on the way.'],
  ['Less than truckload', 'LTL', 'A few pallets sharing the trailer with other shipments. You pay for the space and weight you use.'],
  ['Intermodal', '', 'A container that travels by more than one mode, usually rail for the long stretch and truck at each end.'],
  ['Air and ocean', '', 'For freight that has to cross an ocean or arrive sooner than a truck can manage.'],
];

export default {
  path: '/ship-freight',
  title: 'Ship freight: FTL, LTL and general freight',
  description: 'Ship general freight with Gaire Freight Line. Compare full truckload and less than truckload, plan your pallets, and request a quote with a reply within 24 hours.',
  scripts: ['planner'],
  body: `
${pageHead({ title: 'Ship general freight', lead: 'We carry general freight for shippers, brokers and businesses that want it handled with care. Send the details and we will price it within 24 hours.', extra: `<div class="head-actions">${button({ href: '/get-a-quote', label: 'Get a quote' })}${button({ href: '/contact-us', label: 'Ask a question', kind: 'line' })}</div>` })}
<section class="wrap planner-head">${planner()}</section>
<section class="section"><div class="wrap modes-grid">
  <h2 data-rise>Ways to ship</h2>
  <dl class="modes" ${check('Which of these you run yourselves and which you arrange. All appear in the live quote form.')}>${modes.map(([t, a, d]) => `<div data-rise><dt>${t}${a ? ` <span>${a}</span>` : ''}</dt><dd>${d}</dd></div>`).join('')}</dl>
</div></section>
<section class="section need"><div class="wrap need-grid">
  ${sign({ tag: 'section', attrs: 'data-rise aria-label="What to have ready"', body: `<h2>Have this ready and your quote comes back sooner</h2><ul class="ticks"><li>Pickup and delivery city or ZIP</li><li>Pickup date, and any delivery deadline</li><li>Pallet count, weight and dimensions</li><li>What the freight is, and any special handling</li></ul>`, plate: plate('/get-a-quote', 'Start a quote') })}
  <div class="need-side" data-rise style="--i:1"><h3>Ship the same lane often?</h3><p>Tell us how often in the quote form. We work with shippers and brokers over the long term, and regular freight is easier to plan for on both sides.</p>${link('/contact-us?topic=partnership', 'Talk about a regular lane')}</div>
</div></section>
${fork()}`,
};
