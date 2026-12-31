import { site } from '../site.mjs';
import { logo, record, fork, check, link } from '../components/ui.mjs';

const team = [
  ['Rajesh Gaire', 'CEO and founder', '15+ years', 'Started the company after years in trucking, having seen what shippers and drivers were up against.'],
  ['Bipin Gaire', 'CTO', '12+ years', 'Leads technology, with a background in AI and logistics.'],
  ['Prajwol Koirala', 'Head of operations', '8+ years', 'A former truck driver who keeps our tools and plans honest about life on the road.'],
  ['Damodar Aryal', 'Customer success manager', '8+ years', 'Leads support and training for customers.'],
  ['Ayush Ghimire', 'Head of sales', '10+ years', 'The first conversation for many trucking companies and shippers.'],
  ['Basant Rai', 'Marketing director', '9+ years', 'Looks after our connections with the trucking community.'],
];

export default {
  path: '/about-us',
  title: 'About our company and team',
  description: 'Founded in 2020 by Rajesh Gaire, Gaire Freight Line is a carrier in High Point, North Carolina, built on safe, on-time, professional freight transportation.',
  body: `
<header class="about-head"><div class="wrap about-grid">
  <div><h1>A carrier built by people who know the road</h1><p class="lead">We deliver freight safely, on schedule and with a high level of service. That has been the whole idea since ${site.founded}.</p></div>
  <figure class="anatomy" data-draw>
    ${logo()}
    <figcaption><ul><li>The load, kept whole</li><li>The road that carries it</li><li>The direction it is headed</li></ul></figcaption>
  </figure>
</div></header>
<section class="section story"><div class="wrap story-grid">
  <h2 data-rise>Our story</h2>
  <div class="prose" data-rise>
    <p>Rajesh Gaire founded Gaire Freight Line in ${site.founded}. After years in trucking he had seen the problems shippers and drivers run into, and he set out to build a carrier that was open about its work, efficient, and good to deal with.</p>
    <p>We work closely with shippers, brokers and partners so every load is handled with care, whether that means supporting an independent owner-operator or running several trucks at once.</p>
    <p>Today we serve customers across the country and build relationships the slow way, through consistent service.</p>
  </div>
</div></section>
<section class="section team"><div class="wrap">
  <h2 data-rise>The people behind the wheel and the desk</h2>
  <ul class="team-list" ${check('Names, roles and years. Photos needed: the live site uses clip art.')}>${team.map(([n, r, y, b]) => `<li data-rise><h3>${n}</h3><p class="team-role">${r}<br>${y} of experience</p><p>${b}</p></li>`).join('')}</ul>
</div></section>
<section class="section"><div class="wrap intro-grid">
  <div data-rise>${record()}</div>
  <div class="intro-text" data-rise style="--i:1"><h2>What we want to be known for</h2>
    <ul class="known"><li><b>Innovation.</b> Modern practices that make transportation safer, faster and more dependable.</li><li><b>Community.</b> Long relationships with drivers, shippers, brokers and partners.</li><li><b>Excellence.</b> Professional, reliable, on-time performance on every load.</li><li><b>Growth.</b> Freight our customers can build their own plans on.</li></ul>
    ${link('/contact-us', 'Contact the team')}</div>
</div></section>
${fork()}`,
};
