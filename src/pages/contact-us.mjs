import { site } from '../site.mjs';
import { sign, check, link } from '../components/ui.mjs';
import { form, field } from '../components/forms.mjs';

const a = site.address;
const directions = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${a.street}, ${a.city}, ${a.state} ${a.zip}`)}`;
const faq = [
  ['How quickly can I get a quote?', 'We reply to quote requests within 24 hours. If the load is urgent, call instead of using the form.'],
  ['How quickly can I start with dispatch?', 'Most customers are set up within 24 to 48 hours. We guide you through setup and provide training.'],
  ['When can I reach someone?', `By phone Monday to Friday, 6 AM to 10 PM, and at weekends, 8 AM to 6 PM. Email us at any time.`],
  ['Is there a long-term contract for dispatch?', 'No. Plans run month to month, and you can change or cancel at any time.'],
];

export default {
  path: '/contact-us',
  title: 'Contact us in High Point, NC',
  description: 'Call Gaire Freight Line at (336) 442-1139, email ops@gairefreight.com, or send a message. Office at 707 Westchester Ave, Suite 204, High Point, NC 27265.',
  scripts: ['forms'],
  schema: { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, t]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: t } })) },
  body: `
<header class="wrap contact-head">
  <h1 class="sr">Contact Gaire Freight Line</h1>
  ${sign({ cls: 'contact-sign', body: `<p class="open-now" data-open-now><span class="open-dot" aria-hidden="true"></span><span data-open-text>${site.hours[0].days}, ${site.hours[0].time}</span></p><p class="contact-phone"><a href="${site.phone.href}">${site.phone.label}</a></p><p class="contact-mail"><a href="mailto:${site.email}">${site.email}</a></p>` })}
  <dl class="contact-facts">
    <div ${check('Street name. The live site says "Westchester Av".')}><dt>Office</dt><dd>${a.street}<br>${a.city}, ${a.state} ${a.zip}<br>${link(directions, 'Get directions', 'target="_blank" rel="noopener"')}</dd></div>
    <div ${check('Hours are Eastern Time. The live FAQ also claims 24/7 support.')}><dt>Hours, Eastern Time</dt><dd>${site.hours.map((h) => `${h.days}<br>${h.time}`).join('<br>')}</dd></div>
    <div ${check('Keep this Gmail address public?')}><dt>Other email</dt><dd><a href="mailto:${site.emailAlt}">${site.emailAlt}</a></dd></div>
  </dl>
</header>
<section class="section"><div class="wrap apply-grid">
  <div class="apply-side"><h2>Send a message</h2><p class="lead">We reply within 24 hours. Shipping something? The <a href="/get-a-quote">quote form</a> asks the right questions.</p></div>
  <div>${form({
    id: 'contact', subject: 'Website message', action: 'Review my message',
    steps: [{
      title: '<span class="sr">Your message</span>',
      body: field({ name: 'name', label: 'Full name', required: true, half: true, attrs: 'autocomplete="name"' }) +
        field({ name: 'email', label: 'Email address', type: 'email', required: true, rule: 'email', half: true, attrs: 'autocomplete="email"' }) +
        field({ name: 'subject', label: 'What is it about?', type: 'select', options: ['Shipping freight', 'Dispatch for my truck', 'Driving for Gaire', 'Regular lane or partnership', 'Something else'] }) +
        field({ name: 'message', label: 'Message', type: 'textarea', required: true }),
    }],
  })}</div>
</div></section>
<section class="section faq"><div class="wrap story-grid"><h2 data-rise>Common questions</h2><div data-rise>${faq.map(([q, t]) => `<details><summary>${q}</summary><p>${t}</p></details>`).join('')}</div></div></section>`,
};
