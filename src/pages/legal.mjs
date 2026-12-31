import { site } from '../site.mjs';
import { pageHead } from '../components/ui.mjs';

const draft = '<p class="notice"><b>Draft.</b> The current website links to this page but it does not exist. This text is a starting point for the owner and a lawyer to review before launch.</p>';
const contact = `<h2>Contact</h2><p>Questions about this page: <a href="mailto:${site.email}">${site.email}</a> or <a href="${site.phone.href}">${site.phone.label}</a>.</p>`;
const doc = (title, body) => `${pageHead({ title })}<div class="wrap"><div class="prose legal">${draft}${body}${contact}</div></div>`;

export default [
  {
    path: '/privacy', title: 'Privacy Policy', noindex: true,
    description: 'Draft privacy policy for the Gaire Freight Line website.',
    body: doc('Privacy Policy', `
<h2>What we collect</h2><p>When you ask for a quote, send a message or apply to drive, we collect what you type into the form: your name, contact details, and details of your shipment or experience.</p>
<h2>What we do not ask for online</h2><p>We do not ask for Social Security numbers, dates of birth, bank details or copies of documents through this website.</p>
<h2>How we use it</h2><p>We use your details to answer you, prepare a quote or consider your application. If you agree to SMS updates about an application, we use your number for that purpose.</p>
<h2>Your browser</h2><p>This site stores your day or night display choice in your browser. The pallet planner passes your pallet count to the quote form for the current visit.</p>`),
  },
  {
    path: '/terms', title: 'Terms of Service', noindex: true,
    description: 'Draft terms of service for the Gaire Freight Line website.',
    body: doc('Terms of Service', `
<h2>Using this website</h2><p>This website describes the services of ${site.legalName}. You may use it to contact us, request a quote or apply to drive.</p>
<h2>Quotes</h2><p>A request made here is not a booking. A shipment is agreed only when both sides confirm it in writing.</p>
<h2>Applications</h2><p>Sending a driver application is not an offer of employment.</p>
<h2>Articles</h2><p>Articles are general information. Check current rules with the FMCSA before relying on them.</p>`),
  },
  {
    path: '/404', title: 'Page not found', noindex: true,
    description: 'There is no page at this address on the Gaire Freight Line website.',
    body: `<div class="wrap lost"><div class="sign sign-green"><div class="sign-face" data-lamp><h1>You missed the exit</h1><p>There is no page at this address. Pick a route and carry on.</p><ul class="lost-list"><li><a href="/">Home</a></li><li><a href="/get-a-quote">Get a quote</a></li><li><a href="/become-a-driver">Drive with us</a></li><li><a href="/contact-us">Contact</a></li></ul></div></div></div>`,
  },
];
