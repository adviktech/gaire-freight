// Single source for company facts, navigation and contact details.
// Everything here was taken from gairefreight.com. See REVIEW.md for items the owner should confirm.
export const site = {
  url: 'https://gairefreight.com',
  name: 'Gaire Freight Line',
  legalName: 'Gaire Freight Line Inc.',
  founded: 2020,
  mc: '1311697',
  dot: '3723689',
  phone: { label: '(336) 442-1139', href: 'tel:+13364421139' },
  email: 'ops@gairefreight.com',
  emailAlt: 'gairefreightline@gmail.com',
  address: { street: '707 Westchester Ave, Suite 204', city: 'High Point', state: 'NC', zip: '27265' },
  hours: [
    { days: 'Monday to Friday', time: '6 AM to 10 PM' },
    { days: 'Saturday and Sunday', time: '8 AM to 6 PM' },
  ],
  safer: 'https://safer.fmcsa.dot.gov/CompanySnapshot.aspx',
};

export const nav = [
  { href: '/ship-freight', label: 'Ship freight' },
  { href: '/become-a-driver', label: 'Drive with us' },
  { href: '/dispatch', label: 'Dispatch' },
  { href: '/about-us', label: 'About' },
  { href: '/blogs', label: 'Insights' },
  { href: '/contact-us', label: 'Contact' },
];

export const freightTypes = ['Full truckload (FTL)', 'Less than truckload (LTL)', 'Intermodal', 'Air freight', 'Ocean freight', 'Other'];
export const industries = ['Manufacturing', 'Retail', 'E-commerce', 'Automotive', 'Agriculture', 'Other'];
export const states = 'AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(' ');
