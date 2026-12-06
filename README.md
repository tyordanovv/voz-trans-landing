# Voz-Trans: car transport across Europe

Landing page in English, Bulgarian and German for EU-wide car transport by car carrier. It is a static
site: three pre-rendered HTML pages with full SEO markup, a 3D map of the route network across Europe
(three.js), scroll animation (GSAP + Lenis) and a quote request form for any pair of 120 places in 23 EU
countries. The page shows no prices: a person quotes every transport, and the promise is an answer
within 15 minutes during opening hours. The "How a transport works" section follows one example route, Amsterdam to Sofia, and says
that it is an example; the hero, the copy and the quote form are EU-wide.

```
/            English (also x-default for visitors in other languages, e.g. Dutch)
/bg/         Bulgarian
/de/         German
```

## Build and deploy

```bash
npm install
npm run build          # -> dist/
```

**GitHub Pages (current):** every push to `main` runs `.github/workflows/pages.yml`, which builds the site
with `SITE_URL=https://tyordanovv.github.io/voz-trans-landing` and publishes `dist/` to the `gh-pages`
branch. Pages serves that branch (Settings → Pages → Deploy from a branch → `gh-pages` / root). With a
custom domain later: add it under Settings → Pages, then change `SITE_URL` in the workflow to the domain.

Any other static host: upload `dist/`. Netlify and Cloudflare Pages also pick up the `_headers` file
(long caching for hashed assets, security headers). Turn on gzip or brotli if your host doesn't do it by default.

After going live:
1. Set `url` in `src/config.js` to the real domain and rebuild. Canonical URLs, hreflang links, the sitemap,
   social previews and structured data all use it.
2. Add the site to Google Search Console and Bing Webmaster Tools and submit `/sitemap.xml`.
3. Test a page in Google's Rich Results Test and the share preview in WhatsApp, Viber and LinkedIn.

## What to change before launch

All in `src/config.js`:

| Setting | What it does |
|---|---|
| `brand`, `legalName` | Logo text, page titles, structured data, footer |
| `url` | Production domain |
| `email`, `phone`, `phoneE164`, `whatsapp` | Contact links, WhatsApp and Viber buttons |
| `companyId`, `vatId`, `city` | Company data in the footer (needed as legal notice for German visitors) |
| `formEndpoint` | Where the quote form posts JSON (Formspree, Web3Forms, a webhook or your own API). While empty, the form offers copy, WhatsApp, Viber and email instead of pretending to send. |
| `replyMinutes` | The reply promise ("we answer within 15 minutes"): hero fact, quote form, FAQ, contact section, meta description |
| `hours` | Opening hours in Bulgarian time. After sending, the form promises an answer within `replyMinutes` inside these hours and "next working day from 8:00" outside them. The same hours are written out in `src/i18n/*.js` (`contact.hours` and a few sentences); change both. |
| `examplePrice` | The one price on the page, in the FAQ answer about cost (Amsterdam–Sofia €600–800 incl. VAT). Set to `null` and the answer drops the example. |
| `capacity` | Cars per load: hero fact, truck picture and maximum in the quote form |
| `showPlaceholderNote` | Footer line saying the data are placeholders; set to `false` |

Statements in the copy that must match how you actually operate (edit them in `src/i18n/*.js`):
23 mainland EU countries, regular routes in both directions between Western and Eastern Europe, weekly
departures Netherlands–Bulgaria (mentioned once, in the FAQ about fixed departures), GPS tracking link,
own truck with 8 places, the free client portal (live location, documents, photos), winch for non-running cars, the example route via Romania (no non-EU borders),
the 15-minute reply, opening hours, the example price.

The 15-minute promise only holds if a request reaches someone's phone at once. Point `formEndpoint` at
something that pushes it (a Make/n8n/Zapier webhook that forwards to WhatsApp, Telegram or a shared inbox
with notifications). The form posts:

```json
{
  "lang": "de", "name": "…", "phone": "…", "email": "…", "message": "…", "consent": true,
  "route": { "from": "amsterdam", "to": "milano", "fromName": "Amsterdam", "toName": "Mailand", "km": 1080, "days": [2, 3] },
  "vehicle": "sedan", "cars": 1, "running": true, "extras": ["insurance"], "customer": "private",
  "summary": "Angebotsanfrage: Amsterdam – Mailand …",
  "request": "the summary plus name, phone, email and message as readable text"
}
```

Also needed before launch: a privacy policy page (the form collects personal data) and, for German
visitors, an Impressum. The footer already shows the company data.

## Client portal section

"Follow your car live, free of charge" (`#portal`, between "Who we drive for" and the quote form) promises
every client free access to an online portal: live location, all documents (CMR waybill, photo reports,
handover protocol, invoice, plus the papers the client uploads) and photos at pickup and delivery. The
screen next to it is an illustration built in HTML (`t.portal.mock` in `src/i18n/*.js`); the portal itself
is not part of this site. The tracking step of the journey, the dealer list and a FAQ answer say the same.

## Quote form

One form at `#quote`: route cards, pickup and delivery (120 places in 23 countries), vehicle, number of
cars, condition, extras and invoice type, then the contact details. The panel next to it shows the truck
with the visitor's cars, the road distance (rolling like an odometer) and the days on the road, worked
out from `routing` in `src/config.js`:

```
road km      = straight-line distance × roadFactor (1.307, so Amsterdam–Sofia = 2,280 km)
transit days = ceil(road km / kmPerDay) … +1
```

There are no prices in the form. The lane cards ("Who we drive for") and the dealer button preset the
customer type and number of cars. The bottom section ("Rather talk to someone?") lists phone, WhatsApp,
Viber and email.

Places, countries and the example routes are in `src/data/cities.js`. `popularRoutes` sets the route
cards; `defaultRoute` picks the card that is preselected per language (Amsterdam–Milan on the English
and German pages, Munich–Sofia on the Bulgarian page). Islands, Ireland and Finland are left out of the
form because they need a ferry; the FAQ says "on request".

The earlier version with live prices per route is the `voz-trans-site.zip` from before this change, if
you ever want it back.

## Content, colours and translations

- Every word on the page: `src/i18n/en.js`, `bg.js`, `de.js`. `{km}`, `{capacity}`, `{count}`, `{countries}`,
  `{brand}`, `{reply}` (minutes) and `{exFrom}`, `{exTo}`, `{exPrice}` (the FAQ example) are filled in at
  build time. A FAQ answer can carry an `aNoPrice` version, used when `examplePrice` is `null`.
- Page structure: `src/template.js`. Styles: `src/styles.css`.
- Palette: motorway green `#104a36` (with darker `#0b3b2b` and `#082c20`), white, signal yellow `#ffd23f`,
  ink `#10241b`. The CSS tokens are at the top of `src/styles.css`; the map colours are in `src/js/scene.js`,
  the logo in `src/icons.js` and `build.mjs`.

## Images

`public/` holds the social preview images (`assets/og-*.jpg`), icons and the map posters. After changing
the brand, colours or hero text, regenerate them (needs Python Playwright and Chrome), then rebuild:

```bash
npm run build && python3 scripts/render-images.py && npm run build
```

Or replace the files by hand (OG images are 1200 × 630).

The dotted map, the route network and the example route come from `scripts/gen-map.mjs`
(`npm run map`). Run it only if the routes change. In the hero all routes look the same and the cities
along them are labelled; the example route lights up only when the visitor scrolls into "How a transport works".

## Technical notes

- No cookies, no analytics and no third-party requests: fonts and libraries are self-hosted. That keeps
  it GDPR-friendly and means no cookie banner is needed.
- Fonts: the same type as elev8x.eu. Open Sauce Sans (500/600) for headings, buttons and labels, Inter for
  text, and Onest for Bulgarian headings, since Open Sauce has no Cyrillic. All self-hosted; only the
  subsets that are used are shipped. On the Bulgarian page, Bulgarian-style letter shapes are switched off
  (`font-feature-settings: 'locl' 0` in `src/styles.css`) so headings and text use the same standard
  Cyrillic; delete that rule if you prefer the Bulgarian shapes.
- Corners: small radii (4–8 px) on cards, panels, buttons and fields; only the country stickers are oval.
- The 3D map loads after the page is interactive (separate ~145 kB gzipped chunk). Devices without hardware
  WebGL (and Lighthouse or PageSpeed test machines) get a static poster of the same map. Add `?map=force`
  to the URL to see the 3D map anyway.
- `prefers-reduced-motion` turns off smooth scrolling and animation. The truck still follows the scroll position.
- Lighthouse (lab): desktop 100 / 100 / 100 / 100; mobile about 87–88 performance and 100 for
  accessibility, best practices and SEO, measured from a local server without compression.
- Visitors whose browser language differs from the page get a small suggestion to switch once they scroll
  past the hero. There is no automatic redirect, so search engines can crawl every language.
