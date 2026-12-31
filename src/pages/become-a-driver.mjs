import { button, sign, check, yard } from '../components/ui.mjs';
import { form, field, checkbox, radios } from '../components/forms.mjs';
import { states } from '../site.mjs';

const offers = [
  ['Pay', 'Competitive pay, with performance bonuses on top.', 'Pay range, bonus structure, and home time'],
  ['Equipment', 'Modern trucks with advanced safety features.', 'Fleet make, model years and trailer types'],
  ['Team', 'A supportive group of professional drivers, and an operations lead who used to drive.', ''],
];

export default {
  path: '/become-a-driver',
  title: 'Truck driving jobs: drive with us',
  description: 'Drive for Gaire Freight Line in High Point, North Carolina. Competitive pay, modern equipment and a supportive team. Send a short first application online.',
  scripts: ['forms', 'yard'],
  bodyClass: 'page-drivers',
  body: `
<header class="driver-head on-black">
  <div class="wrap"><h1>Drive with us</h1><div class="driver-side"><p class="lead">Competitive pay, modern equipment and a team that has your back, from a carrier based in High Point, North Carolina.</p>${button({ href: '#apply', label: 'Start your application' })}</div></div>
  ${yard({ cut: 'band', eager: true })}
</header>
<section class="section"><div class="wrap">
  <h2 class="sr">What we offer</h2>
  <dl class="offers">${offers.map(([t, d, c]) => `<div data-rise ${c ? check(c) : ''}><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>
</div></section>
<section class="section apply" id="apply"><div class="wrap apply-grid">
  <div class="apply-side">
    ${sign({ tone: 'green', body: `<h2>What happens next</h2><ol class="route"><li>You send this short first application.</li><li>We call you to talk about the work and your experience.</li><li>If it fits, you complete the full application and background check with us directly.</li></ol>`, attrs: check('The steps after someone applies') })}
    <p class="aside">We don't ask for your Social Security number or date of birth here. Never send them by web form or email.</p>
  </div>
  <div>${form({
    id: 'driver',
    subject: 'Driver application',
    action: 'Review my application',
    steps: [
      {
        title: 'About you', next: 'Next: your experience',
        body: field({ name: 'firstName', label: 'First name', required: true, half: true, attrs: 'autocomplete="given-name"' }) +
          field({ name: 'lastName', label: 'Last name', required: true, half: true, attrs: 'autocomplete="family-name"' }) +
          field({ name: 'phone', label: 'Phone number', type: 'tel', required: true, rule: 'phone', half: true, attrs: 'autocomplete="tel"' }) +
          field({ name: 'email', label: 'Email address', type: 'email', required: true, rule: 'email', half: true, attrs: 'autocomplete="email"' }) +
          field({ name: 'city', label: 'City', required: true, half: true, attrs: 'autocomplete="address-level2"' }) +
          field({ name: 'state', label: 'State', type: 'select', options: states, required: true, half: true, attrs: 'autocomplete="address-level1"' }),
      },
      {
        title: 'Experience and preferences', next: '',
        body: radios({ name: 'license', legend: 'Your license', options: ['CDL A', 'CDL B', 'Permit', 'Standard license', 'None yet'] }) +
          radios({ name: 'experience', legend: 'Have you worked in trucking before?', options: ['Yes', 'No'] }) +
          `<fieldset class="field"><legend>Are you open to any of these? <span class="opt">optional</span></legend><div class="stack">${checkbox({ name: 'challenging', label: 'Demanding conditions, such as weather or tight docks' })}${checkbox({ name: 'extraHours', label: 'Extra work when needed, within legal hours' })}${checkbox({ name: 'relocate', label: 'Changing work locations' })}</div></fieldset>` +
          field({ name: 'notes', label: 'Anything else we should know?', type: 'textarea', hint: 'Endorsements, years on the road, education, or the kind of runs you want.' }) +
          `<div class="stack agreements">${checkbox({ name: 'fit', label: 'I declare that I am fit for trucking and agree to background checks.', required: true, message: 'Confirm that you are fit to drive and agree to background checks.' })}${checkbox({ name: 'terms', label: 'I agree to the <a href="/privacy">Privacy Policy</a> and <a href="/terms">Terms of Service</a>.', required: true, message: 'Agree to the Privacy Policy and Terms of Service to continue.' })}${checkbox({ name: 'sms', label: 'I agree to receive SMS updates about my application. This is optional.' })}</div>`,
      },
    ],
  })}</div>
</div></section>`,
};
