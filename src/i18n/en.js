// English. {km}, {kmRound}, {capacity}, {brand}, {count}, {countries}, {reply}, {exFrom}, {exTo} and {exPrice} are filled in at build time; {d} and {n} in the browser.
export default {
  lang: 'en',
  locale: 'en-GB',
  ogLocale: 'en_GB',
  nameIdx: 0, // index into the name arrays in src/data/cities.js
  label: 'English',
  kmUnit: 'km',
  short: 'EN',

  meta: {
    title: 'Car transport across Europe by car carrier | {brand}',
    description:
      'International car transport between all EU countries on our own car carrier: door to door, CMR-insured, at a fixed price. Send us your route and we answer within {reply} minutes.',
    ogAlt: 'Map of Europe with the car transport routes of Voz-Trans',
    serviceName: 'International car transport in the EU',
    serviceType: 'Car transport by car carrier',
  },

  skip: 'Skip to content',
  nav: {
    how: 'How it works',
    business: 'For companies',
    faq: 'FAQ',
    contact: 'Contact',
    cta: 'Get a quote',
    menu: 'Menu',
    close: 'Close menu',
    langs: 'Language',
    home: '{brand} home',
  },

  hero: {
    h1: ['Car transport', 'across Europe,', 'door to door'],
    lead:
      'We move cars between any two EU countries on our own car carrier, for dealers, exporters, fleets and private buyers. Door to door, insured under CMR, at a fixed price.',
    cta: 'Get a quote',
    cta2: 'Message us on WhatsApp',
    facts: [
      ['{reply} min', 'until we reply'],
      ['{count}', 'EU countries'],
      ['{capacity} cars', 'per load'],
      ['CMR', 'insured door to door'],
    ],
    roads: 'Countries we drive in',
  },

  route: {
    h2: 'How a transport works',
    intro:
      'Shown on one example route, Amsterdam to Sofia ({km} km). Pickup, paperwork, tracking and handover work the same way on every route across the EU.',
    legs: [
      {
        title: 'Pickup and photo report',
        text: 'We collect the car from the dealer, auction or private seller, check it and photograph it with date and time. You don’t need to be there.',
      },
      { title: 'Loaded and insured', text: 'The car is strapped down on our car carrier and travels under our CMR insurance, with the CMR waybill.' },
      { title: 'Tracked all the way', text: 'You get free access to our client portal: live location, documents and photos of your car, in English, German or Bulgarian.' },
      { title: 'No customs inside the EU', text: 'Cars move freely in the EU single market: no customs papers and no clearance at the borders.' },
      { title: 'Handover at your door', text: 'Delivery to your address or a place you choose, with a second photo report. Sign, take the keys, done.' },
    ],
    driven: 'km driven',
    toGo: 'km to go',
  },

  lanes: {
    h2: 'Who we drive for',
    intro: 'Four kinds of customers, one standard of care. Pick yours and we fill in the quote form for you.',
    items: [
      {
        sign: 'Dealers and exporters',
        text: 'Regular loads between EU countries, volume prices from two cars and invoices with reverse charge.',
        cta: 'Dealer quote',
      },
      {
        sign: 'Leasing and fleet companies',
        text: 'Lease returns, transfers between branches and cars registered in another country. One contact person and a photo report for every car.',
        cta: 'Quote for a full load',
      },
      {
        sign: 'Private buyers',
        text: 'Found a car on mobile.de, AutoScout24 or Marktplaats? We pick it up from the seller and deliver it to your door.',
        cta: 'Quote for one car',
      },
      {
        sign: 'Moving within the EU',
        text: 'Relocating to another country? Your car rides on the truck, with no transit plates and no extra kilometres on the clock.',
        cta: 'Quote for my car',
      },
    ],
  },

  portal: {
    h2: "Follow your car live, free of charge",
    intro: "Every client gets free access to our online portal from the day we pick the car up: where it is right now, every document and the photos, in one place.",
    items: [
      { title: "Live location", text: "See on the map where your car is right now and when it arrives. No calling the driver." },
      { title: "All documents in one place", text: "Download the CMR waybill, photo reports, the handover protocol and the invoice. Upload what we need from you, like the purchase contract, in the same place." },
      { title: "Photos of your car", text: "Dated photos at pickup and at delivery, so you see its condition with your own eyes before it reaches you." },
    ],
    // the example screen next to it
    mock: {
      label: "Example of the client portal",
      order: "Order VT-2412-031",
      car: "BMW 320d Touring",
      status: "On the road",
      where: "near Budapest",
      eta: "Arrives Thu, 14:00",
      live: "Live",
      docs: "Documents",
      photos: "Photos at pickup",
      docList: [
        { name: "CMR waybill", state: "ready", done: true },
        { name: "Pickup photo report, 24 photos", state: "ready", done: true },
        { name: "Purchase contract", state: "uploaded by you", done: true },
        { name: "Handover protocol", state: "after delivery", done: false },
        { name: "Invoice", state: "after delivery", done: false },
      ],
      photoLabels: ["Front", "Side", "Rear", "Odometer"],
    },
  },

  calc: {
    h2: 'Get a quote',
    intro: 'Tell us the route and the car. We answer within {reply} minutes, Mon–Sat 8:00–19:00, and you get a fixed price before anything is booked.',
    popular: 'Popular routes',
    popularNote: 'We drive between any two EU countries. Tap a route to fill it in.',
    from: 'Pickup',
    to: 'Delivery',
    vehicle: 'Vehicle',
    vehicles: { compact: 'Small car', sedan: 'Sedan or estate', suv: 'SUV or 4×4', van: 'Van or pickup' },
    cars: 'Number of cars',
    carsHint: 'Better rates from 2 cars',
    less: 'One car less',
    more: 'One car more',
    condition: 'Condition',
    running: 'Drives',
    nonRunning: 'Doesn’t drive',
    extras: 'Extras',
    express: 'Express pickup within 48 h',
    inspection: 'Pre-purchase check at the seller',
    insurance: 'Full-value insurance',
    customer: 'Invoice to',
    private: 'Private person',
    business: 'Company',
    approx: 'about',
    kmApprox: 'km, approx.',
    onRoad: '{d} days on the road',
    days: 'days',
    shared: 'Shared load: other customers’ cars fill the free places',
    full: 'Full load: the whole truck is yours',
    promiseNum: '{reply} min',
    promise: 'We answer within {reply} minutes, Mon–Sat 8:00–19:00.',
    promise2: 'You get a fixed price before anything is booked.',
    whatsapp: 'Send it on WhatsApp',
    you: 'Your contact details',
    truckAlt: 'Car carrier with {n} of {capacity} places taken by your cars',
    summary: 'Quote request',
  },

  compare: {
    h2: 'Drive it there yourself, or put it on the truck?',
    intro: 'Driving a car across Europe yourself looks cheaper until you add everything up.',
    cols: ['', 'Drive it yourself', 'On our car carrier'],
    rows: [
      ['Kilometres on the car', 'the whole trip, often 1,000–3,000 km', 'none'],
      ['Your time', 'a flight there and days of driving back', 'none, we collect and deliver'],
      ['Plates and insurance', 'transit plates and temporary insurance', 'not needed, the car rides on the truck'],
      ['Tolls', 'vignettes and tolls in every country on the way', 'included'],
      ['If something happens', 'breakdowns and stone chips are your problem', 'insured door to door'],
      ['What you pay', 'fuel, tolls, a flight and hotels', 'one fixed price'],
    ],
  },

  dealers: {
    h2: 'For dealers, exporters and fleets',
    text: 'A carrier that knows the paperwork: regular routes across the EU, one contact person and every car documented.',
    points: [
      'Regular routes between Western and Eastern Europe, planned every week',
      'One contact person, in English, German or Bulgarian',
      'Live location, CMR waybill and photos of every car in one portal',
      'Invoices with reverse charge for EU companies',
      'Full loads of {capacity} cars at the best price per car',
    ],
    cta: 'Ask for a dealer rate',
  },

  faq: {
    h2: 'Questions we get asked',
    items: [
      {
        q: 'How long does car transport within Europe take?',
        a: 'Our truck covers about 650 km a day under EU driving-time rules, so most routes take 2–6 days after loading. The quote form shows the time for your route.',
      },
      {
        q: 'How much does it cost to transport a car in Europe?',
        a: 'It depends on the route, the date, the size of the car and how many cars travel together, so we quote every transport individually. As an example, a standard car from {exFrom} to {exTo} on a shared load usually costs {exPrice} including VAT. Send us your route and we answer within {reply} minutes.',
        aNoPrice: 'It depends on the route, the date, the size of the car and how many cars travel together, so we quote every transport individually. Send us your route and we answer within {reply} minutes with a fixed price.',
      },
      {
        q: 'How fast do you answer?',
        a: 'Within {reply} minutes, Monday to Saturday from 8:00 to 19:00. Requests that arrive outside these hours are answered on the next working day from 8:00.',
      },
      {
        q: 'Which countries do you drive to?',
        a: 'All mainland EU countries: {countries}. Ireland, Finland, Cyprus and Malta on request.',
      },
      {
        q: 'Do you have fixed departures?',
        a: 'We plan routes across the EU every week as orders come in and combine loads, so the truck rarely drives empty. Between the Netherlands and Bulgaria we drive every week. Ask us for the next free date on your route.',
      },
      {
        q: "Can I see where my car is?",
        a: "Yes. Every client gets free access to our online portal: the live location of the truck, the expected arrival time, all documents (CMR waybill, photo reports, handover protocol, invoice) and the photos taken at pickup and delivery. You also upload the papers we need from you there.",
      },
      {
        q: 'Is my car insured during transport?',
        a: 'Yes. Every car travels under our CMR carrier’s liability insurance from pickup to delivery. CMR liability is capped by weight (8.33 SDR per kilogram, roughly €15,000 for a 1,500 kg car), so for more valuable cars we recommend our full-value insurance.',
      },
      {
        q: 'What documents do I need?',
        a: 'The purchase contract or invoice, the registration documents and both keys. If the seller has deregistered the car for export, include the export papers. The car rides on our truck, so it needs no plates or road insurance for the trip.',
      },
      {
        q: 'Do I need to be there when the car is collected?',
        a: 'No. Tell the seller we are coming, and we check the car, photograph it and send you the photos before we leave.',
      },
      {
        q: 'Can you transport a car that doesn’t drive?',
        a: 'Yes. We load non-running and damaged cars with a winch. Choose “Doesn’t drive” in the quote form so we can plan the loading.',
      },
      {
        q: 'Do you drive in both directions, east and west?',
        a: 'Yes. We take cars from Western to Eastern Europe and back, for example from Bulgaria, Romania or Hungary to Germany, the Netherlands or Italy. Ask us for dates.',
      },
      {
        q: 'How are companies invoiced?',
        a: 'Companies registered in another EU country get an invoice without VAT under the reverse charge rule. Bulgarian companies pay 20% VAT. Prices for private customers always include VAT.',
      },
    ],
  },

  contact: {
    h2: 'Rather talk to someone?',
    intro: 'Call or message us. We answer within {reply} minutes, Mon–Sat 8:00–19:00.',
    name: 'Name',
    phone: 'Phone or WhatsApp',
    email: 'Email',
    message: 'Exact addresses, link to the car, preferred date (optional)',
    consent: 'I agree that you use my details to answer this request.',
    submit: 'Send request',
    sending: 'Sending…',
    sent: 'Thank you, your request has arrived. We answer within {reply} minutes.',
    sentLater: 'Thank you, your request has arrived. Our office is closed right now, so we answer on the next working day from 8:00.',
    error: 'The request could not be sent. Please try again or message us on WhatsApp.',
    required: 'Please fill in your name and a phone number or email.',
    noInbox: 'This preview is not connected to an inbox yet. Copy your request, or send it on WhatsApp or Viber.',
    copy: 'Copy request',
    copied: 'Copied',
    direct: 'Talk to us directly',
    phoneLabel: 'Phone',
    emailLabel: 'Email',
    hours: 'Mon–Sat, 8:00–19:00',
    languages: 'We speak English, German and Bulgarian.',
    privacy: 'We only use your details to answer your request. No cookies, no tracking.',
  },

  footer: {
    tagline: 'Car transport across Europe, door to door.',
    company: 'Company',
    companyId: 'Company ID',
    vat: 'VAT',
    placeholder: 'Contact details and company data are placeholders.',
    rights: 'All rights reserved.',
  },

  toast: { text: 'This page is also available in English.', go: 'Switch to English', close: 'Close' },
};
