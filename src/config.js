// Everything you are likely to change before launch lives in this file.
// After editing, run `npm run build` and upload the `dist/` folder.

export const site = {
  // Company name: the build puts it in the logo, titles, structured data and footer.
  brand: 'Voz-Trans',
  legalName: 'Voz-Trans EOOD',

  // Production address of the site, without a trailing slash. Used for canonical
  // URLs, hreflang links, the sitemap and social preview images.
  url: 'https://www.example.com',

  // Contact details (placeholders)
  email: 'info@example.com',
  phone: '+359 000 000 000',
  phoneE164: '+359000000000',
  whatsapp: '359000000000', // international format without + for wa.me links
  city: 'Burgas',
  countryCode: 'BG',
  companyId: '000000000', // ЕИК
  vatId: 'BG000000000',

  // Where the quote form posts JSON. Leave empty until you connect a form service
  // (e.g. Formspree, Web3Forms or your own endpoint). Without it, the form offers
  // copy / WhatsApp / Viber instead of pretending to send.
  formEndpoint: '',

  // Shown in the footer while the contact data above are placeholders.
  showPlaceholderNote: true,

  // Cars per load on the planned car carrier (used in copy and in the quote form picture)
  capacity: 8,

  // The reply promise: "we answer within 15 minutes". Used in the hero, the quote form,
  // the FAQ and the contact section. Keep it in line with the opening hours below.
  replyMinutes: 15,
  // Opening hours in Bulgarian time (also written out in src/i18n/*.js as contact.hours).
  // The form uses them to say "within 15 minutes" or "next working day" after sending.
  hours: { tz: 'Europe/Sofia', days: [1, 2, 3, 4, 5, 6], opens: '08:00', closes: '19:00' }, // 1 = Monday

  // Theme colour for browsers and the web app manifest
  themeColor: '#104a36',
};

// The page shows no prices: every transport is quoted by a person. The quote form only
// shows the road distance and the days on the road, worked out from these two numbers.
export const routing = {
  roadFactor: 1.307, // straight-line distance -> road distance (Amsterdam-Sofia = 2,280 km, as on the map)
  kmPerDay: 650, // EU driving-time rules, one driver
};

// The one price on the page: an example in the FAQ answer "How much does it cost…"
// (standard car, shared load, EUR incl. VAT). Set to null to show no price at all.
export const examplePrice = { from: 'amsterdam', to: 'sofia', min: 600, max: 800 };
