import { sprite, icon } from './icons.js';

// Escapes text for HTML. A word joiner after an unspaced en dash keeps ranges such as
// "8:00–19:00", "Mon–Sat" or "2–3 days" on one line.
const esc = (s) =>
  String(s)
    .replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
    .replace(/(\S)–(?=\S)/g, '$1–\u2060');

const shield = (e) => `<span class="shield">${esc(e)}</span>`;

// Legs of the journey: E-roads and the km mark where each leg ends (from the generated route)
const LEG_ROADS = [['E35'], ['E35', 'E56'], ['E60', 'E75'], ['E68', 'E70', 'E79'], ['E79', 'E80']];

function truckSVG(capacity) {
  // Side view, driving right. Slots: upper deck front->back, then lower deck front->back.
  const slotX = [623, 436, 249, 62];
  const slots = [];
  for (let i = 0; i < capacity; i++) {
    const deck = i < 4 ? 'up' : 'low';
    const x = slotX[i % 4];
    const y = deck === 'up' ? 60 : 154;
    slots.push(`<use class="slot" data-slot="${i}" href="#car-sedan" x="${x}" y="${y}" width="168" height="62"/>`);
  }
  return `<svg class="truck" viewBox="0 0 1000 300" role="img" aria-labelledby="truck-t" data-truck>
<title id="truck-t"></title>
<path class="tr-road" d="M0 289H1000"/>
<path class="tr-lane" d="M0 298H1000"/>
<g class="tr-body">
  <rect x="38" y="118" width="772" height="8" rx="2"/>
  <rect x="38" y="212" width="772" height="9" rx="2"/>
  <rect x="44" y="104" width="7" height="122" rx="2"/><rect x="238" y="112" width="7" height="114" rx="2"/><rect x="425" y="112" width="7" height="114" rx="2"/><rect x="612" y="112" width="7" height="114" rx="2"/><rect x="796" y="104" width="8" height="122" rx="2"/>
  <rect x="44" y="104" width="760" height="4" rx="2" opacity=".55"/>
  <rect x="34" y="224" width="790" height="16" rx="4"/>
  <path d="M810 224h66v18h-66z"/>
  <path d="M838 222V92q0-22 22-22h82q22 0 26 22l6 40v90Z"/>
  <rect x="822" y="222" width="156" height="18" rx="4"/>
  <rect x="952" y="186" width="26" height="40" rx="4"/>
</g>
<path class="tr-glass" d="M924 86h22q10 0 12 10l6 50h-40Z"/>
<rect class="tr-glass" x="852" y="88" width="56" height="52" rx="6"/>
<g class="slots" data-slots>${slots.join('')}</g>
<g class="tr-wheels">
  <circle cx="122" cy="262" r="24"/><circle cx="184" cy="262" r="24"/><circle cx="246" cy="262" r="24"/>
  <circle cx="866" cy="262" r="24"/><circle cx="944" cy="262" r="24"/>
</g>
<g class="tr-hubs">
  <circle cx="122" cy="262" r="7"/><circle cx="184" cy="262" r="7"/><circle cx="246" cy="262" r="7"/>
  <circle cx="866" cy="262" r="7"/><circle cx="944" cy="262" r="7"/>
</g>
</svg>`;
}

export function renderPage(c) {
  const { t, site, base, langs, legsKm, route0 } = c;
  const L = t.lang;
  const collator = new Intl.Collator(t.locale);
  const countriesSorted = [...c.countries].sort((a, b) => collator.compare(a.name[t.nameIdx], b.name[t.nameIdx]));
  const placeName = (id) => c.places.find((p) => p.id === id).name[t.nameIdx];
  const selectOpts = (sel) =>
    countriesSorted
      .map(
        (cn) =>
          `<optgroup label="${esc(cn.name[t.nameIdx])}">${c.places
            .filter((p) => p.cc === cn.cc)
            .map((p) => `<option value="${p.id}"${p.id === sel ? ' selected' : ''}>${esc(p.name[t.nameIdx])}</option>`)
            .join('')}</optgroup>`
      )
      .join('');
  const arrow = `<svg viewBox="0 0 40 12" aria-hidden="true"><path d="M1 6h35M31 1l6 5-6 5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const langLinks = (cls) =>
    langs
      .map((l) => `<a class="${cls}${l.lang === L ? ' is-on' : ''}" href="${l.rel}" hreflang="${l.lang}" lang="${l.lang}"${l.lang === L ? ' aria-current="true"' : ''} title="${esc(l.label)}">${l.short}</a>`)
      .join('');

  const navItems = [
    ['#how', t.nav.how],
    ['#business', t.nav.business],
    ['#faq', t.nav.faq],
    ['#contact', t.nav.contact],
  ];

  return `<!DOCTYPE html>
<html lang="${L}" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(t.meta.title)}</title>
<meta name="description" content="${esc(t.meta.description)}">
${c.head}
<style>${c.css}</style>
<script type="application/ld+json">${c.jsonld}</script>
</head>
<body>
<a class="skip" href="#main">${esc(t.skip)}</a>
${sprite}
<header class="hdr" data-hdr>
  <div class="hdr__in">
    <a class="brand" href="${c.homeRel}" aria-label="${esc(t.nav.home)}">${icon('i-logo', 'brand__mark')}<span class="brand__name">${esc(site.brand)}</span></a>
    <nav class="nav" aria-label="${esc(t.nav.menu)}">
      <ul class="nav__list">${navItems.map(([h, l]) => `<li><a class="nav__a" href="${h}">${esc(l)}</a></li>`).join('')}</ul>
    </nav>
    <div class="hdr__end">
      <div class="langs" role="group" aria-label="${esc(t.nav.langs)}">${langLinks('langs__a')}</div>
      <a class="btn btn--go btn--sm hdr__cta" href="#quote" data-magnet>${esc(t.nav.cta)}</a>
      <button class="burger" type="button" aria-expanded="false" aria-controls="menu" data-burger>${icon('i-menu')}<span class="sr">${esc(t.nav.menu)}</span></button>
    </div>
  </div>
  <div class="progress" aria-hidden="true"><span class="progress__bar" data-progress></span></div>
</header>

<div class="menu" id="menu" data-menu hidden>
  <div class="menu__top">
    <span class="brand">${icon('i-logo', 'brand__mark')}<span class="brand__name">${esc(site.brand)}</span></span>
    <button class="burger" type="button" data-menu-close>${icon('i-cross')}<span class="sr">${esc(t.nav.close)}</span></button>
  </div>
  <nav aria-label="${esc(t.nav.menu)}"><ul class="menu__list">${navItems.map(([h, l]) => `<li><a class="menu__a" href="${h}">${esc(l)}</a></li>`).join('')}</ul></nav>
  <div class="menu__foot">
    <div class="langs langs--big" role="group" aria-label="${esc(t.nav.langs)}">${langLinks('langs__a')}</div>
    <a class="btn btn--go" href="#quote">${esc(t.nav.cta)}</a>
  </div>
</div>

<main id="main">
<div class="stage" data-stage>
  <div class="stage__sticky" aria-hidden="true">
    <picture class="stage__poster"><source media="(max-aspect-ratio: 3/4)" srcset="${base}assets/map-tall.webp" width="860" height="1864"><img src="${base}assets/map-wide.webp" alt="" width="1600" height="1000" decoding="async" fetchpriority="low" data-poster></picture>
    <canvas class="stage__map" data-map></canvas>
    <div class="stage__shade"></div>
    <div class="stage__labels" data-labels></div>
    <div class="hud" data-hud>
      <span class="hud__roads" data-hud-road>${shield('E35')}</span>
      <span class="hud__row"><span class="hud__city">${esc(c.sofiaName)}</span><span class="hud__km"><b data-hud-left>${c.fmt(c.routeKm)}</b> ${esc(t.kmUnit)}</span></span>
      <span class="hud__sub"><b data-hud-done>0</b> ${esc(t.route.driven)}</span>
    </div>
  </div>

  <section class="hero" aria-labelledby="hero-title">
    <div class="hero__copy">
      <h1 class="hero__title" id="hero-title" data-split>${t.hero.h1.map((l) => `<span class="hero__line"><span>${esc(l)}</span></span>`).join(' ')}</h1>
      <p class="hero__lead">${esc(t.hero.lead)}</p>
      <div class="hero__ctas">
        <a class="btn btn--go btn--lg" href="#quote" data-magnet>${esc(t.hero.cta)}</a>
        <a class="btn btn--ghost btn--lg" href="${c.waHref}" rel="noopener" target="_blank">${icon('i-chat')}${esc(t.hero.cta2)}</a>
      </div>
    </div>
    <div class="hero__foot">
      <dl class="facts">${t.hero.facts.map(([v, l]) => `<div class="fact"><dt>${esc(l)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      <p class="plates"><span class="sr">${esc(t.hero.roads)}: </span>${[...c.countries]
        .sort((a, b) => a.code.localeCompare(b.code))
        .map((cn) => `<span class="plate" title="${esc(cn.name[t.nameIdx])}">${cn.code}</span>`)
        .join('')}</p>
    </div>
  </section>

  <section class="route" id="how" aria-labelledby="route-title" data-journey>
    <div class="route__intro">
      <h2 class="h2" id="route-title">${esc(t.route.h2)}</h2>
      <p class="lead">${esc(t.route.intro)}</p>
    </div>
    <ol class="legs">
      ${t.route.legs
        .map(
          (leg, i) => `<li class="leg" data-leg="${i}">
        <article class="leg__card">
          <p class="leg__meta"><span class="leg__km">${esc(t.kmUnit)} ${c.fmt(legsKm[i])}</span><span class="leg__roads">${LEG_ROADS[i].map(shield).join('')}</span></p>
          <h3 class="leg__title">${esc(leg.title)}</h3>
          <p class="leg__text">${esc(leg.text)}</p>
        </article>
      </li>`
        )
        .join('')}
    </ol>
  </section>
</div>

<section class="band lanes" aria-labelledby="lanes-title">
  <div class="wrap">
    <div class="head">
      <h2 class="h2" id="lanes-title">${esc(t.lanes.h2)}</h2>
      <p class="lead">${esc(t.lanes.intro)}</p>
    </div>
    <div class="gantry">
      ${t.lanes.items
        .map(
          (it, i) => `<article class="lane">
        <div class="lane__sign"><h3 class="lane__title">${esc(it.sign)}</h3>${icon('i-down', 'lane__arrow')}</div>
        <p class="lane__text">${esc(it.text)}</p>
        <a class="lane__cta" href="#quote" data-preset="${i}">${esc(it.cta)}</a>
      </article>`
        )
        .join('')}
    </div>
  </div>
</section>


<section class="band portal" id="portal" aria-labelledby="portal-title">
  <div class="wrap portal__grid">
    <div class="portal__copy">
      <h2 class="h2" id="portal-title">${esc(t.portal.h2)}</h2>
      <p class="lead">${esc(t.portal.intro)}</p>
      <ul class="pfeats">
        ${t.portal.items
          .map((it, i) => `<li class="pfeat">${icon(['i-pin', 'i-doc', 'i-camera'][i], 'pfeat__ic')}<div><h3 class="pfeat__t">${esc(it.title)}</h3><p class="pfeat__x">${esc(it.text)}</p></div></li>`)
          .join('')}
      </ul>
    </div>
    <div class="pmock__wrap">
      <figure class="pmock" role="img" aria-label="${esc(t.portal.mock.label)}">
        <div class="pmock__bar"><span class="pmock__brand">${icon('i-logo', 'pmock__logo')}${esc(site.brand)}</span><span class="pmock__order">${esc(t.portal.mock.order)}</span></div>
        <div class="pmock__head">
          <div><p class="pmock__car">${esc(t.portal.mock.car)}</p><p class="pmock__route">${esc(placeName('amsterdam'))} – ${esc(placeName('sofia'))}</p></div>
          <span class="pmock__status"><i></i>${esc(t.portal.mock.status)}</span>
        </div>
        <div class="pmock__map">
          <svg viewBox="0 0 400 150" aria-hidden="true">
            <polyline class="pm-road" points="24,112 92,74 150,96 214,70 282,52 340,78 378,60"/>
            <polyline class="pm-done" points="24,112 92,74 150,96 214,70"/>
            <circle class="pm-city" cx="24" cy="112" r="5"/><circle class="pm-city" cx="378" cy="60" r="5"/>
            <text class="pm-label" x="18" y="136">${esc(placeName('amsterdam'))}</text><text class="pm-label" x="384" y="44" text-anchor="end">${esc(placeName('sofia'))}</text>
            <circle class="pm-pulse" cx="214" cy="70" r="9"/><circle class="pm-truck" cx="214" cy="70" r="7"/>
          </svg>
          <span class="pmock__live"><i></i>${esc(t.portal.mock.live)}</span>
          <p class="pmock__where">${icon('i-pin')}<span><b>${esc(t.portal.mock.where)}</b> · ${esc(t.portal.mock.eta)}</span></p>
        </div>
        <div class="pmock__cols">
          <div>
            <p class="pmock__h">${esc(t.portal.mock.docs)}</p>
            <ul class="pmock__docs">${t.portal.mock.docList
              .map((d) => `<li class="${d.done ? 'is-done' : ''}">${icon(d.done ? 'i-check' : 'i-clock', 'pmock__dic')}<span>${esc(d.name)}<small>${esc(d.state)}</small></span></li>`)
              .join('')}</ul>
          </div>
          <div>
            <p class="pmock__h">${esc(t.portal.mock.photos)}</p>
            <div class="pmock__photos">${t.portal.mock.photoLabels
              .map((l, i) => `<span class="pph pph--${i}">${i === 3 ? `<b class="pph__odo">124 380</b>` : `<svg viewBox="0 0 120 44"><use href="#car-${i === 1 ? 'suv' : 'sedan'}"/></svg>`}<small>${esc(l)} · 09:4${i}</small></span>`)
              .join('')}</div>
          </div>
        </div>
      </figure>
    </div>
  </div>
</section>

<section class="band calc" id="quote" aria-labelledby="calc-title">
  <div class="wrap">
    <div class="head">
      <h2 class="h2" id="calc-title">${esc(t.calc.h2)}</h2>
      <p class="lead">${esc(t.calc.intro)}</p>
    </div>
    <div class="routes">
      <div class="routes__head"><h3 class="routes__title">${esc(t.calc.popular)}</h3><p class="routes__note">${esc(t.calc.popularNote)}</p></div>
      <ul class="rcards">
        ${c.routeCards
          .map(
            (r) => `<li><button type="button" class="rcard" data-route="${r.a}:${r.b}" aria-pressed="${r.on}"><span class="rcard__way"><span>${esc(r.nameA)}</span>${arrow}<span>${esc(r.nameB)}</span></span><span class="rcard__meta">${esc(r.meta)}</span></button></li>`
          )
          .join('')}
      </ul>
    </div>
    <form class="calc__grid" data-calc data-form novalidate>
      <div class="calc__route">
          <div class="row2">
            <div class="field"><label for="q-from">${esc(t.calc.from)}</label><div class="select"><select id="q-from" name="from">${selectOpts(c.defaultFrom)}</select></div></div>
            <div class="field"><label for="q-to">${esc(t.calc.to)}</label><div class="select"><select id="q-to" name="to">${selectOpts(c.defaultTo)}</select></div></div>
          </div>
          <fieldset class="field">
            <legend>${esc(t.calc.vehicle)}</legend>
            <div class="seg seg--cars" data-seg="vehicle">
              ${['compact', 'sedan', 'suv', 'van']
                .map(
                  (v) => `<label class="seg__opt"><input type="radio" name="vehicle" id="q-v-${v}" value="${v}"${v === 'sedan' ? ' checked' : ''}><span class="seg__in">${`<svg class="seg__car" viewBox="0 0 120 44" aria-hidden="true"><use href="#car-${v}"/></svg>`}<span>${esc(t.calc.vehicles[v])}</span></span></label>`
                )
                .join('')}
            </div>
          </fieldset>
          <div class="row2">
            <div class="field">
              <label for="q-cars">${esc(t.calc.cars)}</label>
              <div class="stepper">
                <button type="button" class="stepper__b" data-step="-1" aria-controls="q-cars">${icon('i-minus')}<span class="sr">${esc(t.calc.less)}</span></button>
                <input id="q-cars" name="cars" type="number" inputmode="numeric" min="1" max="${site.capacity}" value="1">
                <button type="button" class="stepper__b" data-step="1" aria-controls="q-cars">${icon('i-plus')}<span class="sr">${esc(t.calc.more)}</span></button>
              </div>
              <p class="hint" data-cars-hint>${esc(t.calc.carsHint)}</p>
            </div>
            <fieldset class="field">
              <legend>${esc(t.calc.condition)}</legend>
              <div class="seg seg--two" data-seg="running">
                <label class="seg__opt"><input type="radio" name="running" id="q-run-1" value="1" checked><span class="seg__in">${esc(t.calc.running)}</span></label>
                <label class="seg__opt"><input type="radio" name="running" id="q-run-0" value="0"><span class="seg__in">${esc(t.calc.nonRunning)}</span></label>
              </div>
            </fieldset>
          </div>
          <fieldset class="field">
            <legend>${esc(t.calc.extras)}</legend>
            <div class="checks">
              ${['express', 'inspection', 'insurance']
                .map((k) => `<label class="check"><input type="checkbox" name="${k}" id="q-${k}"><span class="check__box">${icon('i-check')}</span><span>${esc(t.calc[k])}</span></label>`)
                .join('')}
            </div>
          </fieldset>
          <fieldset class="field">
            <legend>${esc(t.calc.customer)}</legend>
            <div class="seg seg--two" data-seg="customer">
              <label class="seg__opt"><input type="radio" name="customer" id="q-c-private" value="private" checked><span class="seg__in">${esc(t.calc.private)}</span></label>
              <label class="seg__opt"><input type="radio" name="customer" id="q-c-business" value="business"><span class="seg__in">${esc(t.calc.business)}</span></label>
            </div>
          </fieldset>
      </div>

      <div class="result" data-result>
        <div class="result__pic">${truckSVG(site.capacity)}</div>
        <p class="result__load" data-load>${esc(t.calc.shared)}</p>
        <div class="result__route"><span data-r-from>${esc(placeName(c.defaultFrom))}</span><svg class="result__arrow" viewBox="0 0 40 12" aria-hidden="true"><path d="M1 6h35M31 1l6 5-6 5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg><span data-r-to>${esc(placeName(c.defaultTo))}</span></div>
        <div class="price" aria-hidden="true"><span class="price__num" data-kmnum>${c.fmt(route0.km)}</span><span class="price__unit">${esc(t.calc.kmApprox)}<br><span data-days>${esc(t.calc.onRoad.replace('{d}', `${route0.days[0]}–${route0.days[1]}`))}</span></span></div>
        <p class="sr" aria-live="polite" data-live>${esc(placeName(c.defaultFrom))} – ${esc(placeName(c.defaultTo))}: ${esc(t.calc.approx)} ${c.fmt(route0.km)} ${esc(t.kmUnit)}, ${esc(t.calc.onRoad.replace('{d}', `${route0.days[0]}–${route0.days[1]}`))}</p>
        <div class="promise">
          <p class="promise__num">${esc(t.calc.promiseNum)}</p>
          <p class="promise__text">${esc(t.calc.promise)} ${esc(t.calc.promise2)}</p>
        </div>
        <a class="btn btn--ghost" href="${c.waHref}" target="_blank" rel="noopener" data-wa>${icon('i-chat')}${esc(t.calc.whatsapp)}</a>
      </div>

      <div class="calc__you">
        <h3 class="calc__h3">${esc(t.calc.you)}</h3>
        <div class="row2">
          <div class="field"><label for="f-name">${esc(t.contact.name)}</label><input id="f-name" name="name" autocomplete="name" required></div>
          <div class="field"><label for="f-phone">${esc(t.contact.phone)}</label><input id="f-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel"></div>
        </div>
        <div class="field"><label for="f-email">${esc(t.contact.email)}</label><input id="f-email" name="email" type="email" autocomplete="email"></div>
        <div class="field"><label for="f-msg">${esc(t.contact.message)}</label><textarea id="f-msg" name="message" rows="3"></textarea></div>
        <label class="check check--consent"><input type="checkbox" name="consent" id="f-consent" required><span class="check__box">${icon('i-check')}</span><span>${esc(t.contact.consent)}</span></label>
        <div class="qform__end">
          <button class="btn btn--go btn--lg" type="submit" data-submit>${esc(t.contact.submit)}</button>
          <p class="qform__privacy">${esc(t.contact.privacy)}</p>
        </div>
        <div class="qform__status" data-status role="status" aria-live="polite"></div>
      </div>
    </form>
  </div>
</section>

<section class="band cmp" aria-labelledby="cmp-title">
  <div class="wrap">
    <div class="head">
      <h2 class="h2" id="cmp-title">${esc(t.compare.h2)}</h2>
      <p class="lead">${esc(t.compare.intro)}</p>
    </div>
    <div class="scroll">
      <table class="cmp__t stack">
        <thead><tr>${t.compare.cols.map((h, i) => `<th scope="col"${i === 2 ? ' class="is-us"' : ''}>${i === 0 ? `<span class="sr">${esc(t.compare.h2)}</span>` : esc(h)}</th>`).join('')}</tr></thead>
        <tbody>${t.compare.rows.map((r) => `<tr><th scope="row">${esc(r[0])}</th><td data-l="${esc(t.compare.cols[1])}">${icon('i-cross', 'ic ic--no')}${esc(r[1])}</td><td class="is-us" data-l="${esc(t.compare.cols[2])}">${icon('i-check', 'ic ic--yes')}${esc(r[2])}</td></tr>`).join('')}</tbody>
      </table>
    </div>
  </div>
</section>

<section class="band dealers" id="business" aria-labelledby="dealers-title">
  <div class="wrap dealers__grid">
    <div>
      <h2 class="h2" id="dealers-title">${esc(t.dealers.h2)}</h2>
      <p class="lead">${esc(t.dealers.text)}</p>
      <a class="btn btn--go btn--lg" href="#quote" data-preset="0">${esc(t.dealers.cta)}</a>
    </div>
    <ul class="ticks">${t.dealers.points.map((p) => `<li>${icon('i-check', 'ic ic--tick')}<span>${esc(p)}</span></li>`).join('')}</ul>
  </div>
</section>

<section class="band faq" id="faq" aria-labelledby="faq-title">
  <div class="wrap faq__grid">
    <div class="faq__head">
      <h2 class="h2" id="faq-title">${esc(t.faq.h2)}</h2>
      <p class="faq__ask"><a href="#contact">${esc(t.contact.direct)}</a></p>
    </div>
    <div class="acc" data-acc>
      ${t.faq.items
        .map(
          (f, i) => `<div class="acc__item">
        <h3 class="acc__h"><button class="acc__btn" type="button" aria-expanded="${i === 0 ? 'true' : 'false'}" aria-controls="faq-${i}" id="faq-b-${i}"><span>${esc(f.q)}</span><span class="acc__ic" aria-hidden="true"></span></button></h3>
        <div class="acc__panel${i === 0 ? ' is-open' : ''}" id="faq-${i}" role="region" aria-labelledby="faq-b-${i}"><div class="acc__inner"><p>${esc(f.a)}</p></div></div>
      </div>`
        )
        .join('')}
    </div>
  </div>
</section>

<section class="band contact" id="contact" aria-labelledby="contact-title">
  <div class="wrap contact__grid">
    <div class="contact__info">
      <h2 class="h2" id="contact-title">${esc(t.contact.h2)}</h2>
      <p class="lead">${esc(t.contact.intro)} ${esc(t.contact.languages)}</p>
    </div>
    <ul class="direct">
      <li><a href="tel:${site.phoneE164}">${icon('i-phone')}<span><small>${esc(t.contact.phoneLabel)}</small>${esc(site.phone)}</span></a></li>
      <li><a href="${c.waHref}" target="_blank" rel="noopener">${icon('i-chat')}<span><small>WhatsApp</small>${esc(site.phone)}</span></a></li>
      <li><a href="viber://chat?number=%2B${site.whatsapp}">${icon('i-viber')}<span><small>Viber</small>${esc(site.phone)}</span></a></li>
      <li><a href="mailto:${site.email}">${icon('i-mail')}<span><small>${esc(t.contact.emailLabel)}</small>${esc(site.email)}</span></a></li>
    </ul>
  </div>
</section>
</main>

<footer class="ftr">
  <div class="wrap ftr__grid">
    <div class="ftr__brand">
      <span class="brand">${icon('i-logo', 'brand__mark')}<span class="brand__name">${esc(site.brand)}</span></span>
      <p>${esc(t.footer.tagline)}</p>
      <div class="langs" role="group" aria-label="${esc(t.nav.langs)}">${langLinks('langs__a')}</div>
    </div>
    <div>
      <h2 class="ftr__h">${esc(t.footer.company)}</h2>
      <p>${esc(site.legalName)}<br>${esc(c.cityName)}<br>${esc(t.footer.companyId)} ${esc(site.companyId)}<br>${esc(t.footer.vat)} ${esc(site.vatId)}</p>
    </div>
    <div>
      <h2 class="ftr__h">${esc(t.nav.contact)}</h2>
      <p><a href="tel:${site.phoneE164}">${esc(site.phone)}</a><br><a href="mailto:${site.email}">${esc(site.email)}</a><br>${esc(t.contact.hours)}</p>
    </div>
    <div>
      <h2 class="ftr__h">${esc(t.nav.menu)}</h2>
      <ul class="ftr__nav">${navItems.map(([h, l]) => `<li><a href="${h}">${esc(l)}</a></li>`).join('')}</ul>
    </div>
  </div>
  <div class="wrap ftr__base">
    <p>© ${c.year} ${esc(site.brand)}. ${esc(t.footer.rights)}</p>
    ${site.showPlaceholderNote ? `<p>${esc(t.footer.placeholder)}</p>` : ''}
  </div>
</footer>

<div class="toast" data-toast hidden>
  <p data-toast-text></p>
  <a class="btn btn--go btn--sm" data-toast-go href="#"></a>
  <button class="toast__x" type="button" data-toast-x>${icon('i-cross')}<span class="sr" data-toast-close></span></button>
</div>

<script type="application/json" id="app-data">${c.appData}</script>
<script type="module" src="${base}assets/${c.appFile}"></script>
</body>
</html>
`;
}
