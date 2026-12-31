import { site, freightTypes, industries } from '../site.mjs';
import { form, field } from '../components/forms.mjs';
import { corner } from '../components/ui.mjs';

export default {
  path: '/get-a-quote',
  title: 'Get a freight quote within 24 hours',
  description: 'Request a freight quote from Gaire Freight Line. Tell us the lane, the load and how to reach you, and we will reply within 24 hours.',
  scripts: ['forms'],
  bodyClass: 'page-quote',
  body: `
<div class="wrap quote-grid">
  <div class="quote-side">
    <h1>Get a quote</h1>
    <p class="lead">Three short steps. We reply within 24 hours.</p>
    <div class="sign sign-black lane-sign" data-lane-sign aria-hidden="true"><div class="sign-face">
      <p class="lane-row"><span data-lane="from">Pickup</span></p>
      <p class="lane-row"><span data-lane="to">Delivery</span>${corner}</p>
      <p class="lane-load" data-lane="load">Your load</p>
    </div></div>
    <p class="quote-call">Urgent load? Call <a href="${site.phone.href}">${site.phone.label}</a>.</p>
  </div>
  <div>${form({
    id: 'quote', subject: 'Freight quote request', action: 'Review my request',
    steps: [
      { title: 'Where is it going?', next: 'Next: the load',
        body: field({ name: 'pickup', label: 'Pickup city or ZIP', required: true, half: true, attrs: 'maxlength="60" data-lane-in="from"' }) +
          field({ name: 'delivery', label: 'Delivery city or ZIP', required: true, half: true, attrs: 'maxlength="60" data-lane-in="to"' }) +
          field({ name: 'pickupDate', label: 'Pickup date', type: 'date', rule: 'future', half: true, hint: 'Your best guess is fine.' }) +
          field({ name: 'frequency', label: 'How often?', type: 'select', half: true, hint: 'Regular lanes are easier to plan.', options: ['One time', 'Weekly', 'Monthly', 'It varies'] }) },
      { title: 'What are you shipping?', next: 'Next: your details',
        body: field({ name: 'freightType', label: 'Freight type', type: 'select', options: freightTypes, half: true, attrs: 'data-lane-in="type"' }) +
          field({ name: 'industry', label: 'Industry', type: 'select', options: industries, half: true }) +
          field({ name: 'pallets', label: 'Pallets', type: 'number', half: true, rule: 'count', attrs: 'min="1" max="999" inputmode="numeric" data-lane-in="pallets"' }) +
          field({ name: 'weight', label: 'Total weight in pounds', type: 'number', half: true, rule: 'count', attrs: 'min="1" inputmode="numeric"' }) +
          field({ name: 'details', label: 'Tell us more', type: 'textarea', hint: 'What it is, dimensions, special handling, delivery deadline.' }) },
      { title: 'Where should we send the quote?',
        body: field({ name: 'fullName', label: 'Full name', required: true, half: true, attrs: 'autocomplete="name"' }) +
          field({ name: 'company', label: 'Company name', half: true, attrs: 'autocomplete="organization"' }) +
          field({ name: 'email', label: 'Email address', type: 'email', required: true, rule: 'email', half: true, attrs: 'autocomplete="email"' }) +
          field({ name: 'phone', label: 'Phone number', type: 'tel', rule: 'phone', half: true, attrs: 'autocomplete="tel"' }) },
    ],
  })}</div>
</div>`,
};
