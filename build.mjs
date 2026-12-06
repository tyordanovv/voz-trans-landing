// Static build: one pre-rendered HTML page per language with full SEO markup.
//   node build.mjs              -> dist/          (clean URLs: /, /bg/, /de/)
//   node build.mjs --preview    -> dist-preview/  (links point at index.html files, for hosts without directory indexes)
import fs from 'node:fs';
import path from 'node:path';
import * as esbuild from 'esbuild';
import { site, routing, examplePrice } from './src/config.js';
import { routeInfo } from './src/distance.js';
import { countries, places, popularRoutes, defaultRoute, mapLabels } from './src/data/cities.js';
import en from './src/i18n/en.js';
import bg from './src/i18n/bg.js';
import de from './src/i18n/de.js';
import MAP from './src/generated/map-data.js';
import { renderPage } from './src/template.js';

const PREVIEW = process.argv.includes('--preview');
const OUT = PREVIEW ? 'dist-preview' : 'dist';
// SITE_URL overrides config.url, e.g. for the GitHub Pages build (see .github/workflows/pages.yml)
const SITE = (process.env.SITE_URL || site.url).replace(/\/$/, '');
const ROOT = new URL(`${SITE}/`).pathname; // "/" on a domain, "/voz-trans-landing/" on GitHub Pages
// English at the root is also the x-default for visitors in other languages (e.g. Dutch)
const LANGS = [
  { t: en, dir: '' },
  { t: bg, dir: 'bg/' },
  { t: de, dir: 'de/' },
];
const today = new Date().toISOString().slice(0, 10);

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(`${OUT}/assets/fonts`, { recursive: true });
fs.mkdirSync('.cache', { recursive: true });

// ---------- JavaScript (app + lazily loaded map chunk)
const js = await esbuild.build({
  entryPoints: { app: 'src/js/main.js' },
  bundle: true,
  splitting: true,
  format: 'esm',
  minify: true,
  target: ['es2022'],
  outdir: `${OUT}/assets`,
  entryNames: '[name]-[hash]',
  chunkNames: 'chunks/[name]-[hash]',
  metafile: true,
  legalComments: 'none',
  logLevel: 'warning',
});
const appFile = path.basename(Object.entries(js.metafile.outputs).find(([, o]) => o.entryPoint === 'src/js/main.js')[0]);

// ---------- Fonts: self-hosted (no third-party requests, GDPR-friendly), only the subsets we use.
// Same type as elev8x.eu: Open Sauce Sans for headings and controls, Inter for text, and Onest for
// Bulgarian headings (Open Sauce has no Cyrillic).
// [family, package, file stem, short name, subsets, weights ('var' = variable font)]
const FONTS = [
  ['Open Sauce Sans', '@fontsource/open-sauce-sans', 'open-sauce-sans', 'oss', ['latin'], [500, 600]],
  ['Inter', '@fontsource-variable/inter', 'inter', 'in', ['latin', 'latin-ext', 'cyrillic'], ['var']],
  ['Onest', '@fontsource-variable/onest', 'onest', 'on', ['latin', 'cyrillic'], ['var']],
];
let fontCss = '';
for (const [family, pkg, stem, short, subsets, weights] of FONTS) {
  for (const w of weights) {
    const css = fs.readFileSync(`node_modules/${pkg}/${w === 'var' ? 'index.css' : `${w}.css`}`, 'utf8');
    for (const sub of subsets) {
      const name = w === 'var' ? `${stem}-${sub}-wght-normal` : `${stem}-${sub}-${w}-normal`;
      const m = css.match(new RegExp(`/\\* ${name} \\*/[\\s\\S]*?unicode-range: ([^;]+);`));
      const file = w === 'var' ? `${short}-${sub}.woff2` : `${short}-${sub}-${w}.woff2`;
      fs.copyFileSync(`node_modules/${pkg}/files/${name}.woff2`, `${OUT}/assets/fonts/${file}`);
      const range = m ? `;unicode-range:${m[1]}` : '';
      fontCss += `@font-face{font-family:'${family}';font-style:normal;font-display:swap;font-weight:${w === 'var' ? '100 900' : w};src:url(__BASE__assets/fonts/${file}) format('woff2')${range}}\n`;
    }
  }
}
// Arial sized like Open Sauce Sans, so the swap to the web font barely moves the headings
fontCss += `@font-face{font-family:'Open Sauce Fallback';src:local('Arial'),local('Helvetica'),local('Liberation Sans');size-adjust:112%;ascent-override:89%;descent-override:21%;line-gap-override:0%}\n`;
const css = (
  await esbuild.transform(fs.readFileSync('src/styles.css', 'utf8').replace('__FONTS__', fontCss), { loader: 'css', minify: true, target: ['chrome100', 'safari15', 'firefox100'] })
).code;
fs.writeFileSync('.cache/fonts.css', fontCss);
fs.writeFileSync('.cache/map.json', JSON.stringify(MAP));

// ---------- Numbers used in the copy, derived from data so they never disagree
const routeKm = Math.round(MAP.route[MAP.route.length - 1].km / 10) * 10;
const kmRound = Math.round(routeKm / 100) * 100;
const byId = (list, id) => list.find((p) => p.id === id);
const info = (a, b) => routeInfo(byId(places, a), byId(places, b), routing);
const legsKm = [0, MAP.legs.passau, MAP.legs.szeged, MAP.legs.vidin, MAP.legs.sofia].map((v) => Math.round(v / 10) * 10);

function fill(obj, vars) {
  if (typeof obj === 'string') return obj.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
  if (Array.isArray(obj)) return obj.map((v) => fill(v, vars));
  if (obj && typeof obj === 'object') return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, fill(v, vars)]));
  return obj;
}
const jsonSafe = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
const abs = (dir) => `${SITE}/${dir}`;
const rel = (from, to) => {
  const up = from ? '../' : '';
  const target = to ? to : '';
  const href = up + target;
  if (PREVIEW) return (href || '') + 'index.html';
  return href || './';
};

for (const L of LANGS) {
  const fmt = new Intl.NumberFormat(L.t.locale);
  const collator = new Intl.Collator(L.t.locale);
  const countryList = new Intl.ListFormat(L.t.locale, { style: 'long', type: 'conjunction' }).format(
    countries.map((cn) => cn.name[L.t.nameIdx]).sort(collator.compare)
  );
  const money0 = new Intl.NumberFormat(L.t.locale, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
  const nm = (id) => byId(places, id).name[L.t.nameIdx];
  // The only price on the page: the example in the FAQ (config.js, examplePrice)
  const exVars = examplePrice
    ? {
        exFrom: nm(examplePrice.from),
        exTo: nm(examplePrice.to),
        exPrice: money0.formatRange
          ? money0.formatRange(examplePrice.min, examplePrice.max)
          : `${money0.format(examplePrice.min)}–${money0.format(examplePrice.max)}`,
      }
    : {};
  const t = fill(L.t, {
    km: fmt.format(routeKm),
    kmRound: fmt.format(kmRound),
    capacity: site.capacity,
    brand: site.brand,
    count: countries.length,
    countries: countryList,
    reply: site.replyMinutes,
    ...exVars,
  });
  // Without an example price, FAQ answers fall back to their price-free wording
  t.faq.items = t.faq.items.map(({ aNoPrice, ...f }) => (examplePrice || !aNoPrice ? f : { ...f, a: aNoPrice }));
  const defIdx = defaultRoute[t.lang] ?? 0;
  const [defaultFrom, defaultTo] = popularRoutes[defIdx];
  const routeCards = popularRoutes.map(([a, b], i) => {
    const r = info(a, b);
    return {
      a,
      b,
      nameA: nm(a),
      nameB: nm(b),
      meta: `${t.calc.approx} ${fmt.format(r.km)} ${t.kmUnit}, ${r.days[0]}–${r.days[1]} ${t.calc.days}`,
      on: i === defIdx,
    };
  });
  const route0 = info(defaultFrom, defaultTo);
  const base = L.dir ? '../' : '';
  const pageUrl = abs(L.dir);
  const ogImage = `${SITE}/assets/og-${t.lang}.jpg`;
  const nameOf = (id) => byId(places, id).name[t.nameIdx];

  const langs = LANGS.map((o) => ({
    lang: o.t.lang,
    label: o.t.label,
    short: o.t.short,
    rel: rel(L.dir, o.dir),
    toast: o.t.toast,
  }));

  const fontPreload = t.lang === 'bg' ? ['on-cyrillic', 'in-cyrillic'] : ['oss-latin-600', 'in-latin'];
  const head = [
    `<script>document.documentElement.classList.add('js')</script>`,
    `<link rel="canonical" href="${pageUrl}">`,
    ...LANGS.map((o) => `<link rel="alternate" hreflang="${o.t.lang}" href="${abs(o.dir)}">`),
    `<link rel="alternate" hreflang="x-default" href="${abs('')}">`,
    `<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1">`,
    `<meta name="theme-color" content="${site.themeColor}">`,
    `<meta name="format-detection" content="telephone=no">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="${site.brand}">`,
    `<meta property="og:title" content="${t.meta.title.replace(/"/g, '&quot;')}">`,
    `<meta property="og:description" content="${t.meta.description.replace(/"/g, '&quot;')}">`,
    `<meta property="og:url" content="${pageUrl}">`,
    `<meta property="og:image" content="${ogImage}">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta property="og:image:alt" content="${t.meta.ogAlt.replace(/"/g, '&quot;')}">`,
    `<meta property="og:locale" content="${t.ogLocale}">`,
    ...LANGS.filter((o) => o.t.lang !== t.lang).map((o) => `<meta property="og:locale:alternate" content="${o.t.ogLocale}">`),
    `<meta name="twitter:card" content="summary_large_image">`,
    `<link rel="icon" href="${base}favicon.svg" type="image/svg+xml">`,
    `<link rel="icon" href="${base}favicon-32.png" sizes="32x32" type="image/png">`,
    `<link rel="apple-touch-icon" href="${base}apple-touch-icon.png">`,
    `<link rel="manifest" href="${base}site.webmanifest">`,
    ...fontPreload.map((f) => `<link rel="preload" href="${base}assets/fonts/${f}.woff2" as="font" type="font/woff2" crossorigin>`),
    `<link rel="modulepreload" href="${base}assets/${appFile}">`,
  ].join('\n');

  // Structured data
  const org = {
    '@type': 'Organization',
    '@id': `${SITE}/#org`,
    name: site.brand,
    legalName: site.legalName,
    url: `${SITE}/`,
    logo: `${SITE}/icon-512.png`,
    email: site.email,
    telephone: site.phoneE164,
    vatID: site.vatId,
    address: { '@type': 'PostalAddress', addressLocality: site.city, addressCountry: site.countryCode },
    areaServed: countries.map((cn) => ({ '@type': 'Country', name: cn.name[0] })),
    contactPoint: [
      {
        '@type': 'ContactPoint',
        telephone: site.phoneE164,
        email: site.email,
        contactType: 'customer service',
        availableLanguage: ['bg', 'de', 'en'],
        hoursAvailable: {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: site.hours.days.map((d) => ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][d - 1]),
          opens: site.hours.opens,
          closes: site.hours.closes,
        },
      },
    ],
  };
  const graph = [
    org,
    { '@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: site.brand, inLanguage: LANGS.map((o) => o.t.lang), publisher: { '@id': `${SITE}/#org` } },
    {
      '@type': 'WebPage',
      '@id': `${pageUrl}#webpage`,
      url: pageUrl,
      name: t.meta.title,
      description: t.meta.description,
      inLanguage: t.lang,
      isPartOf: { '@id': `${SITE}/#website` },
      about: { '@id': `${pageUrl}#service` },
      primaryImageOfPage: { '@type': 'ImageObject', url: ogImage, width: 1200, height: 630 },
      dateModified: today,
    },
    {
      '@type': 'Service',
      '@id': `${pageUrl}#service`,
      name: t.meta.serviceName,
      serviceType: t.meta.serviceType,
      provider: { '@id': `${SITE}/#org` },
      areaServed: countries.map((cn) => ({ '@type': 'Country', name: cn.name[t.nameIdx] })),
    },
    {
      '@type': 'FAQPage',
      '@id': `${pageUrl}#faq`,
      inLanguage: t.lang,
      mainEntity: t.faq.items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
  ];

  const appData = {
    lang: t.lang,
    locale: t.locale,
    nameIdx: t.nameIdx,
    t: { calc: t.calc, contact: t.contact, kmUnit: t.kmUnit },
    site: { capacity: site.capacity, whatsapp: site.whatsapp, email: site.email, brand: site.brand, formEndpoint: site.formEndpoint, hours: site.hours },
    routing,
    places,
    mapLabels,
    langs,
    defaultRoute: [defaultFrom, defaultTo],
  };

  const html = renderPage({
    t,
    site,
    base,
    langs,
    legsKm,
    head,
    css: css.replaceAll('__BASE__', base),
    jsonld: jsonSafe({ '@context': 'https://schema.org', '@graph': graph }),
    appData: jsonSafe(appData),
    appFile,
    homeRel: rel(L.dir, L.dir),
    waHref: `https://wa.me/${site.whatsapp}`,
    places,
    countries,
    popularRoutes,
    routeCards,
    defaultFrom,
    defaultTo,
    fmt: (v) => fmt.format(v),
    routeKm,
    sofiaName: nameOf('sofia'),
    amsterdamName: nameOf('amsterdam'),
    cityName: { en: 'Burgas, Bulgaria', de: 'Burgas, Bulgarien', bg: 'Бургас, България' }[t.lang],
    year: new Date().getFullYear(),
    posterW: 1600,
    posterH: Math.round(1600 * MAP.halfH),
    route0,
  });
  fs.mkdirSync(`${OUT}/${L.dir}`, { recursive: true });
  fs.writeFileSync(`${OUT}/${L.dir}index.html`, html);

  // Template for the social preview image of this language (rendered by scripts/render-images.py)
  fs.writeFileSync(`.cache/og-${t.lang}.json`, JSON.stringify({ lines: t.hero.h1, facts: t.hero.facts.slice(0, 2), brand: site.brand, lang: t.lang }));
}

// ---------- Sitemap, robots, manifest, favicon, extras
const urlEntry = (dir) => `  <url>
    <loc>${abs(dir)}</loc>
    <lastmod>${today}</lastmod>
${LANGS.map((o) => `    <xhtml:link rel="alternate" hreflang="${o.t.lang}" href="${abs(o.dir)}"/>`).join('\n')}
    <xhtml:link rel="alternate" hreflang="x-default" href="${abs('')}"/>
  </url>`;
fs.writeFileSync(
  `${OUT}/sitemap.xml`,
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${LANGS.map((o) => urlEntry(o.dir)).join('\n')}
</urlset>
`
);
fs.writeFileSync(`${OUT}/robots.txt`, `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
fs.writeFileSync(
  `${OUT}/site.webmanifest`,
  JSON.stringify(
    {
      name: `${site.brand} – ${en.meta.serviceName}`,
      short_name: site.brand,
      start_url: './',
      display: 'browser',
      background_color: '#ffffff',
      theme_color: site.themeColor,
      icons: [
        { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
      ],
    },
    null,
    2
  )
);
const logoSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="1" y="1" width="30" height="30" rx="7" fill="#104a36"/><rect x="3.4" y="3.4" width="25.2" height="25.2" rx="4.6" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M9.2 25 14.7 8M22.8 25 17.3 8" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M16 24.6v-3.4M16 18.4v-2.5M16 13.4v-1.5" stroke="#ffd23f" stroke-width="2.3" stroke-linecap="round"/></svg>\n`;
fs.writeFileSync(`${OUT}/favicon.svg`, logoSvg);
fs.writeFileSync('.cache/logo.svg', logoSvg);
fs.writeFileSync(
  `${OUT}/llms.txt`,
  `# ${site.brand}

> ${en.meta.description}

- Car transport by car carrier between ${countries.length} mainland EU countries (${countries.map((c) => c.name[0]).join(', ')}); Ireland, Finland, Cyprus and Malta on request.
- Car carrier with ${site.capacity} places; shared loads for private buyers, regular routes for dealers, exporters and fleets, in both directions between Western and Eastern Europe.
- Free client portal for every customer: live location of the car, all documents (CMR waybill, photo reports, handover protocol, invoice, uploads from the customer) and photos at pickup and delivery.
- Every transport is quoted individually; requests get an answer within ${site.replyMinutes} minutes, Monday to Saturday ${site.hours.opens}–${site.hours.closes} (Bulgarian time).${examplePrice ? `\n- Example: a standard car ${byId(places, examplePrice.from).name[0]} to ${byId(places, examplePrice.to).name[0]} on a shared load usually costs EUR ${examplePrice.min}–${examplePrice.max} incl. VAT.` : ''}
- Weekly departures between the Netherlands and Bulgaria (about ${routeKm} km Amsterdam to Sofia, 4–5 days on the road).
- Languages: English, Bulgarian, German.

## Pages
- [English](${abs('')})
- [Български](${abs('bg/')})
- [Deutsch](${abs('de/')})
`
);
fs.writeFileSync(
  `${OUT}/404.html`,
  `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${site.brand}</title><link rel="icon" href="${ROOT}favicon.svg" type="image/svg+xml"><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#104a36;color:#fff;font:17px/1.5 system-ui,sans-serif}main{margin:18px;padding:48px;border:3px solid #fff;border-radius:8px;max-width:560px}h1{margin:0 0 12px;font-size:40px;line-height:1}a{color:#fff;font-weight:700;margin-right:18px}</style></head><body><main><h1>404</h1><p>This page doesn't exist. Тази страница не съществува. Diese Seite gibt es nicht.</p><p><a href="${ROOT}">English</a><a href="${ROOT}bg/">Български</a><a href="${ROOT}de/">Deutsch</a></p></main></body></html>\n`
);
if (!PREVIEW) {
  // Netlify / Cloudflare Pages: long cache for hashed assets, sane security headers
  fs.writeFileSync(
    `${OUT}/_headers`,
    `/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n`
  );
}

// Generated images (social previews, icons, map poster) live in public/
if (fs.existsSync('public')) {
  for (const f of fs.readdirSync('public', { recursive: true })) {
    const src = path.join('public', f);
    if (fs.statSync(src).isDirectory()) continue;
    const dest = path.join(OUT, f);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

const sizes = Object.entries(js.metafile.outputs).map(([f, o]) => `${path.relative(OUT, f)} ${(o.bytes / 1024).toFixed(1)} kB`);
console.log(`Built ${OUT}/ (${LANGS.length} languages, ${routeKm} km)\n  ${sizes.join('\n  ')}\n  css ${(css.length / 1024).toFixed(1)} kB`);
