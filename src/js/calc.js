import { routeInfo } from '../distance.js';

// Route part of the quote form: route cards, route/car fields, and the summary panel with the
// truck picture, distance and days on the road. No prices: a person quotes every transport.

const OTHERS = ['suv', 'sedan', 'compact', 'van', 'sedan', 'suv', 'compact', 'sedan'];
const PRESETS = [
  { customer: 'business', cars: 4 },
  { customer: 'business', cars: 8 },
  { customer: 'private', cars: 1 },
  { customer: 'private', cars: 1 },
];
const STORE = 'quote-v1';
const EXTRAS = ['express', 'inspection', 'insurance'];

export function initCalc(D, { gsap, reduce }) {
  const form = document.querySelector('[data-calc]');
  const res = document.querySelector('[data-result]');
  const part = form && form.querySelector('.calc__route');
  if (!form || !res || !part) return { preset() {}, current: () => null };

  const T = D.t.calc;
  const KM = D.t.kmUnit;
  const cap = D.site.capacity;
  const idx = D.nameIdx;
  const places = Object.fromEntries(D.places.map((p) => [p.id, p]));
  const cards = [...document.querySelectorAll('.rcard[data-route]')];
  const num = new Intl.NumberFormat(D.locale);
  const q$ = (s) => res.querySelector(s);
  const els = {
    kmnum: q$('[data-kmnum]'),
    days: q$('[data-days]'),
    live: q$('[data-live]'),
    load: q$('[data-load]'),
    from: q$('[data-r-from]'),
    to: q$('[data-r-to]'),
    wa: q$('[data-wa]'),
    truckTitle: document.getElementById('truck-t'),
    cars: form.querySelector('#q-cars'),
  };
  const slots = [...res.querySelectorAll('[data-slot]')];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const name = (id) => places[id].name[idx];

  function read() {
    const fd = new FormData(form);
    return {
      from: places[fd.get('from')] ? fd.get('from') : D.defaultRoute[0],
      to: places[fd.get('to')] ? fd.get('to') : D.defaultRoute[1],
      vehicle: fd.get('vehicle') || 'sedan',
      cars: clamp(parseInt(fd.get('cars'), 10) || 1, 1, cap),
      running: fd.get('running') !== '0',
      express: !!fd.get('express'),
      inspection: !!fd.get('inspection'),
      insurance: !!fd.get('insurance'),
      customer: fd.get('customer') === 'business' ? 'business' : 'private',
    };
  }

  function write(s) {
    if (places[s.from]) form.elements.from.value = s.from;
    if (places[s.to]) form.elements.to.value = s.to;
    const pick = (n, v) => {
      const el = form.querySelector(`input[name="${n}"][value="${v}"]`);
      if (el) el.checked = true;
    };
    pick('vehicle', s.vehicle);
    pick('running', s.running ? '1' : '0');
    pick('customer', s.customer);
    els.cars.value = clamp(Number(s.cars) || 1, 1, cap);
    EXTRAS.forEach((k) => (form.elements[k].checked = !!s[k]));
  }

  // Odometer-style rolling digits for the distance
  function rolling(el, str, animate) {
    const chars = [...str];
    const sig = chars.map((c) => (/\d/.test(c) ? '#' : c)).join('');
    let fresh = false;
    if (el.dataset.sig !== sig) {
      el.textContent = '';
      for (const c of chars) {
        if (/\d/.test(c)) {
          const w = document.createElement('span');
          w.className = 'rd';
          const s = document.createElement('span');
          s.className = 'rd__s';
          for (let i = 0; i < 10; i++) {
            const d = document.createElement('span');
            d.textContent = i;
            s.appendChild(d);
          }
          w.appendChild(s);
          el.appendChild(w);
        } else {
          const t = document.createElement('span');
          t.textContent = c;
          el.appendChild(t);
        }
      }
      el.dataset.sig = sig;
      fresh = true;
      if (animate) void el.offsetWidth;
    }
    const strips = el.querySelectorAll('.rd__s');
    let i = 0;
    for (const c of chars) {
      if (!/\d/.test(c)) continue;
      const s = strips[i++];
      if (fresh && !animate) s.style.transition = 'none';
      s.style.transform = `translateY(${-Number(c) * 10}%)`;
      if (fresh && !animate) requestAnimationFrame(() => (s.style.transition = ''));
    }
  }

  function paintTruck(s, prev, animate) {
    slots.forEach((u, i) => {
      const you = i < s.cars;
      u.setAttribute('href', `#car-${you ? s.vehicle : OTHERS[i % OTHERS.length]}`);
      u.classList.toggle('is-you', you);
    });
    if (els.truckTitle) els.truckTitle.textContent = T.truckAlt.replace('{n}', s.cars).replace('{capacity}', cap);
    if (!animate || reduce || !prev) return;
    if (s.cars > prev.cars) {
      for (let i = prev.cars; i < s.cars; i++) {
        gsap.fromTo(slots[i], { x: -80, opacity: 0.2 }, { x: 0, opacity: 1, duration: 0.75, ease: 'power3.out', delay: (i - prev.cars) * 0.07 });
      }
    }
    if (s.vehicle !== prev.vehicle) {
      gsap.fromTo(slots.slice(0, s.cars), { scaleY: 0.78, transformOrigin: '50% 100%' }, { scaleY: 1, duration: 0.6, ease: 'back.out(2.4)', stagger: 0.035 });
    }
  }

  const daysText = (r) => T.onRoad.replace('{d}', `${r.days[0]}–${r.days[1]}`);

  // Plain-text summary for the request, WhatsApp and the sales agent
  function summary(s, r) {
    const extras = EXTRAS.filter((k) => s[k]).map((k) => T[k]);
    return [
      `${T.summary}: ${name(s.from)} – ${name(s.to)}`,
      `${s.cars} × ${T.vehicles[s.vehicle]}, ${s.running ? T.running : T.nonRunning}`,
      extras.length ? `${T.extras}: ${extras.join(', ')}` : '',
      `${T.customer}: ${T[s.customer]}`,
      `${T.approx} ${num.format(r.km)} ${KM}, ${daysText(r)}`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  let prev = null;
  let current = null;
  function update(animate = true) {
    const s = read();
    const r = routeInfo(places[s.from], places[s.to], D.routing);
    rolling(els.kmnum, num.format(r.km), animate);
    els.days.textContent = daysText(r);
    els.live.textContent = `${name(s.from)} – ${name(s.to)}: ${T.approx} ${num.format(r.km)} ${KM}, ${daysText(r)}`;
    els.load.textContent = s.cars >= cap ? T.full : T.shared;
    els.from.textContent = name(s.from);
    els.to.textContent = name(s.to);
    paintTruck(s, prev, animate);
    const text = summary(s, r);
    els.wa.href = `https://wa.me/${D.site.whatsapp}?text=${encodeURIComponent(text)}`;
    current = {
      text,
      route: { from: s.from, to: s.to, fromName: name(s.from), toName: name(s.to), km: r.km, days: r.days },
      vehicle: s.vehicle,
      cars: s.cars,
      running: s.running,
      extras: EXTRAS.filter((k) => s[k]),
      customer: s.customer,
    };
    cards.forEach((ch) => ch.setAttribute('aria-pressed', String(ch.dataset.route === `${s.from}:${s.to}`)));
    prev = s;
    try {
      localStorage.setItem(STORE, JSON.stringify(s));
    } catch {}
  }

  // Segmented controls get a sliding pill
  const placers = [...form.querySelectorAll('[data-seg]')].map((seg) => {
    seg.classList.add('has-pill');
    const pill = document.createElement('span');
    pill.className = 'seg__pill';
    pill.setAttribute('aria-hidden', 'true');
    seg.prepend(pill);
    const place = (anim) => {
      const input = seg.querySelector('input:checked');
      if (!input) return;
      const lbl = input.closest('.seg__opt');
      const box = { x: lbl.offsetLeft, y: lbl.offsetTop, width: lbl.offsetWidth, height: lbl.offsetHeight };
      if (anim && !reduce) gsap.to(pill, { ...box, duration: 0.5, ease: 'power3.out', overwrite: true });
      else gsap.set(pill, box);
    };
    seg.addEventListener('change', () => place(true));
    if ('ResizeObserver' in window) new ResizeObserver(() => place(false)).observe(seg);
    place(false);
    return place;
  });

  form.querySelectorAll('[data-step]').forEach((b) =>
    b.addEventListener('click', () => {
      els.cars.value = clamp((parseInt(els.cars.value, 10) || 1) + Number(b.dataset.step), 1, cap);
      if (!reduce) gsap.fromTo(els.cars, { scale: 1.2 }, { scale: 1, duration: 0.45, ease: 'back.out(3)' });
      update();
    })
  );
  // Only the route part drives the summary; the contact fields below don't
  part.addEventListener('change', () => update());
  part.addEventListener('input', (e) => {
    if (e.target === els.cars && els.cars.value !== '') update();
  });
  els.cars.addEventListener('blur', () => {
    els.cars.value = clamp(parseInt(els.cars.value, 10) || 1, 1, cap);
    update();
  });
  cards.forEach((ch) =>
    ch.addEventListener('click', () => {
      const [a, b] = ch.dataset.route.split(':');
      write({ ...read(), from: a, to: b });
      update();
      if (!reduce) gsap.fromTo(res, { scale: 0.985 }, { scale: 1, duration: 0.55, ease: 'back.out(2)' });
    })
  );

  // Restore last inputs
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) || 'null');
    if (saved && typeof saved === 'object') write(saved);
  } catch {}
  update(false);
  placers.forEach((p) => p(false));

  return {
    current: () => current,
    preset(i) {
      const p = PRESETS[i];
      if (!p) return;
      write({ ...read(), ...p });
      update();
      placers.forEach((pl) => pl(true));
      if (!reduce) gsap.fromTo(res, { scale: 0.985 }, { scale: 1, duration: 0.6, ease: 'back.out(2)', delay: 0.9 });
    },
  };
}
