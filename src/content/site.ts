// All text and business details for the AlderLatch website live here.
import type { ImageMetadata } from 'astro';
import heritageDashboard from '../assets/work/heritage-crops-dashboard.png';
import heritageMobile from '../assets/work/heritage-crops-mobile.png';
import dnDashboard from '../assets/work/dn-global-dashboard.png';
import dnMobile from '../assets/work/dn-global-mobile.png';
// Anything in [square brackets] is a placeholder to replace with real details.

export const site = {
  name: 'AlderLatch',
  tagline: 'Custom software for every kind of business',
  description:
    'AlderLatch designs and builds custom software for every kind of business, from stock and billing to HR, payroll and customer management. Based in Athurugiriya, Sri Lanka.',
  locality: 'Athurugiriya',
  country: 'Sri Lanka',
  countryCode: 'LK',
};

// Write numbers the Sri Lankan way (0750356705); the links add +94 on their own.
// Leave a value empty ('') if there is none: that line is then left out of the site.
export const contact = {
  phones: ['0750356705', '0764390987'], // the first number is used for every Call button
  whatsapp: '0750356705',
  email: '', // e.g. 'hello@alderlatch.com': appears in the footer and on the Contact page once added
  street: '', // while empty, only the town is shown
  hours: 'Open 24 hours',
  whatsappMessage: "Hello AlderLatch, I'd like to book a free consultation.",
};

const digits = (n: string) => n.replace(/\D/g, '');
const intl = (n: string) => digits(n).replace(/^0/, '94'); // 0750356705 -> 94750356705
const pretty = (n: string) => digits(n).replace(/^(\d{3})(\d{3})(\d{4})$/, '$1 $2 $3'); // -> 075 035 6705

export const phones = contact.phones.filter(Boolean).map((n) => ({ text: pretty(n), href: `tel:+${intl(n)}`, intl: `+${intl(n)}` }));

export const show = {
  phone: phones[0]?.text ?? '',
  whatsapp: contact.whatsapp ? pretty(contact.whatsapp) : '',
  email: contact.email,
  address: [contact.street, site.locality, site.country].filter(Boolean).join(', '),
  hours: contact.hours,
};

export const links = {
  book: '/contact#book',
  call: phones[0]?.href ?? '/contact#book',
  whatsapp: contact.whatsapp
    ? `https://wa.me/${intl(contact.whatsapp)}?text=${encodeURIComponent(contact.whatsappMessage)}`
    : '/contact#book',
  email: contact.email ? `mailto:${contact.email}` : '',
};

export const nav = [
  { label: 'Services', href: '/services' },
  { label: 'Work', href: '/work' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
];

export const cta = {
  main: 'Book a free consultation',
  short: 'Book consultation',
  header: 'Book a consultation',
};

export const home = {
  title: 'AlderLatch | Custom software for every business, Athurugiriya',
  hero: {
    h1: 'Turn scattered work into one system',
    lead: 'AlderLatch designs and builds custom software for every kind of business. Based in Athurugiriya, Sri Lanka.',
  },
  story: [
    {
      h2: 'Paper bills, Excel sheets, endless messages',
      p: 'Most businesses still run on work done by hand, and the same details get typed again and again.',
    },
    {
      h2: 'We bring it all into one system',
      p: 'We learn how your team really works, then build one system around it.',
    },
    {
      h2: 'Every part connected',
      p: 'An order updates your stock, stock updates your reports, and nobody types the same thing twice.',
    },
  ],
  // Example module names shown in the 3D scene. Examples only: AlderLatch builds every kind of system.
  modules: ['Orders', 'Stock', 'Staff', 'Customers', 'Reports', 'Payments'],
  capabilities: {
    h2: 'Four ways we can help',
    lead: 'Every business is different, so every system we build is too. Most projects start in one of these four ways.',
    examplesTitle: 'Systems we build include',
    examplesEnd: 'and anything else your business runs on.',
    workTitle: 'Recent work',
  },
  journey: {
    h2: 'From first call to a working system',
    lead: 'Four steps from your first call to a system your team uses every day.',
  },
  conversion: {
    h2: 'Tell us how your business works',
    lead: "Book a free consultation. Tell us what slows your business down, and we'll suggest a system that fits.",
  },
};

export const ways = [
  {
    title: 'A new system, built for you',
    text: 'Software designed from scratch around how your business works, not the other way round.',
    goodFor: 'Businesses still running on paper, Excel or WhatsApp.',
  },
  {
    title: 'Fix or replace an old system',
    text: 'If your current software is slow, outdated or no longer fits, we improve it or move you to something better.',
    goodFor: 'Growing companies that have outgrown their current software.',
  },
  {
    title: 'Connect the tools you already use',
    text: 'We link your systems, sheets and apps so information moves on its own instead of being typed twice.',
    goodFor: 'Teams typing the same details into more than one place.',
  },
  {
    title: 'Support after launch',
    text: 'We stay with you after your system goes live, with help, fixes and updates as your business changes.',
    goodFor: 'Keeping your system running smoothly as you grow.',
  },
];

export const examples = [
  'Stock and inventory',
  'Billing and invoicing',
  'Point of sale',
  'HR and payroll',
  'Customer management (CRM)',
  'Bookings and appointments',
  'Orders and delivery',
  'Reports and dashboards',
  'School, clinic and office management',
];

export const steps = [
  { title: 'Free consultation', text: 'Tell us how your business works today and what slows it down.' },
  { title: 'We learn how you work', text: "We map your process, your paperwork and your team's daily tasks." },
  { title: 'We build it and train your team', text: 'We build your system and show your team how to use it.' },
  { title: 'We stay for support', text: "After launch, we're here for help, fixes and updates." },
];

// [Replace with real projects. Keep `placeholder: true` until each one is real.]
// Work: real projects first. `shot` is the desktop screenshot and `mobile` the phone one (files go in src/assets/work/);
// they are shown together like a post. Until the phone screenshot exists, `mobileLabel` fills the phone frame.
// Projects marked placeholder show a labelled empty frame until a real one replaces them.
type Project = {
  name: string;
  business: string;
  summary: string;
  covers?: string[]; // what the system handles, shown as a short list on the Work page
  shot?: { src: ImageMetadata; alt: string };
  mobile?: { src: ImageMetadata; alt: string };
  mobileLabel?: string;
  image?: string; // placeholder label when there is no screenshot yet
  placeholder?: boolean;
};

export const projects: Project[] = [
  {
    name: 'Stock and payment voucher system',
    business: 'Heritage Crops Plantation and Exports (Pvt) Ltd',
    summary:
      'An internal system for stock and payment vouchers. Work that used to be done by hand now runs on its own, and the dashboard shows what needs attention each day.',
    covers: [
      'Items and stock movements',
      'Suppliers and purchases',
      'Office issues and requests',
      'Dispatches',
      'Petty cash',
      'Payment vouchers, recommendations and approvals',
      'Reports and audit log',
    ],
    shot: {
      src: heritageDashboard,
      alt: 'Dashboard of the Heritage Crops stock and payment voucher system: items below minimum stock, purchases waiting for delivery, spending this month, petty cash and requests waiting for review.',
    },
    mobile: {
      src: heritageMobile,
      alt: 'The same system on a phone, with the menu open: dashboard, items, suppliers, purchases, petty cash, payment vouchers, approvals, stock and reports.',
    },
  },
  {
    name: 'AC sales and service system',
    business: 'DN Global Company',
    summary:
      'An internal system that runs the whole company, from selling air conditioners to booking and dispatching service jobs. Sales, stock, payments and approvals sit in one place.',
    covers: [
      'Sales counter and customer orders',
      'Customer records',
      'Service jobs, dispatch and upcoming jobs',
      'Payments, bank transfers and cashier shifts',
      'Approvals',
      'Inventory and receiving stock',
      'Finance',
    ],
    shot: {
      src: dnDashboard,
      alt: 'Dashboard of the DN Global AC sales and service system: jobs today, sales this month, active customers, AC units available, transfers to verify, quick actions and a low stock alert.',
    },
    mobile: {
      src: dnMobile,
      alt: 'The same system on a phone, with the menu open: upcoming jobs, sales, customers, jobs and service, payments and inventory.',
    },
  },
];

export const pages = {
  services: {
    title: 'Services | AlderLatch custom software, Athurugiriya',
    description:
      'New custom systems, fixing or replacing old software, connecting your tools, and support after launch. AlderLatch builds every kind of business system.',
    h1: 'Custom software for every kind of business',
    lead: "We design, build and look after the systems your business runs on. Here's how we can help.",
  },
  work: {
    title: 'Work | AlderLatch',
    description: 'Systems AlderLatch has designed and built for businesses.',
    h1: 'Our work',
    lead: 'A few of the systems we have built for businesses.',
  },
  about: {
    title: 'About | AlderLatch, Athurugiriya, Sri Lanka',
    description: 'AlderLatch is a software team in Athurugiriya, Sri Lanka that designs and builds custom systems for businesses.',
    h1: 'A software team in Athurugiriya',
    lead: 'AlderLatch designs and builds custom systems for businesses of every kind.',
    story: [
      'AlderLatch is a software team based in Athurugiriya, Sri Lanka. We design and build the systems a business runs on: stock, sales, payments, staff, customers, and anything else it needs to keep track of.',
      'We see the same thing in business after business. Good teams lose hours to paper books, Excel sheets and messages, typing the same details again and again. Ready-made software rarely fits the way they really work, so we build systems that do.',
      'Every project starts with listening. We learn how your team works day to day, then build a system around it, from a plantation and export company to an air conditioning sales and service business. After launch we stay with you for help, fixes and updates, because a business keeps changing and its software should too.',
    ],
    whyTitle: 'Why custom software',
    why: [
      { title: 'It fits how you work', text: 'Ready-made software makes you change your process. A custom system is built around it.' },
      { title: 'It grows with you', text: 'New branch, new staff, new product line: the system changes when your business does.' },
      { title: 'Everything in one place', text: 'Orders, stock, staff and customers stay connected, so nothing is typed twice.' },
    ],
  },
  contact: {
    title: 'Book a free consultation | AlderLatch',
    description: 'Book a free consultation with AlderLatch. Choose a day and time, and we will call to confirm.',
    h1: 'Book a free consultation',
    lead: "Tell us a little about your business and pick a time. We'll call you to confirm.",
  },
};

export const form = {
  submit: 'Book my free consultation',
  sending: 'Sending…',
  success: "Thank you. We'll call you soon to confirm your consultation.",
  error: 'Something went wrong. Please try again, or message us on WhatsApp.',
  notConnected: 'This form is not connected yet. Please contact us by WhatsApp or phone for now.',
  privacy: 'We only use your details to contact you about your consultation.',
  times: ['Morning', 'Afternoon', 'Evening'],
};
