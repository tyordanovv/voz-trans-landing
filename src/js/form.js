// Quote request: the route part of the form (calc.js) plus contact details, sent as one request.
// Posts JSON to site.formEndpoint when one is configured; otherwise it offers
// copy / WhatsApp / Viber / email instead of pretending to send.
export function initForm(D, { quote }) {
  const form = document.querySelector('[data-form]');
  if (!form) return;
  const T = D.t.contact;
  const status = form.querySelector('[data-status]');
  const submit = form.querySelector('[data-submit]');
  const el = (n) => form.elements.namedItem(n);
  const val = (n) => ((el(n) && el(n).value) || '').trim();

  function requestText() {
    const q = quote();
    const rows = q ? [q.text, ''] : [];
    [
      [T.name, val('name')],
      [T.phone, val('phone')],
      [T.email, val('email')],
    ]
      .filter(([, v]) => v)
      .forEach(([k, v]) => rows.push(`${k}: ${v}`));
    if (val('message')) rows.push('', val('message'));
    return rows.join('\n').trim();
  }

  // Are we inside opening hours (company time zone)? Decides what the thank-you message promises.
  function openNow() {
    const h = D.site.hours;
    if (!h) return true;
    try {
      const parts = Object.fromEntries(
        new Intl.DateTimeFormat('en-GB', { timeZone: h.tz, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
          .formatToParts(new Date())
          .map((p) => [p.type, p.value])
      );
      const day = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(parts.weekday) + 1;
      const now = `${parts.hour}:${parts.minute}`;
      return h.days.includes(day) && now >= h.opens && now < h.closes;
    } catch {
      return true;
    }
  }

  function show(kind, msg) {
    status.className = 'qform__status' + (kind ? ` is-${kind}` : '');
    status.textContent = msg;
  }

  function mk(tag, cls, text, attrs = {}) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
    return n;
  }

  function showNoInbox(txt) {
    show('', '');
    const p = mk('p', '', T.noInbox);
    p.style.margin = '0';
    const row = mk('div', 'row');
    const copy = mk('button', 'btn btn--line', T.copy, { type: 'button' });
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(txt);
        copy.textContent = T.copied;
      } catch {
        const ta = el('message');
        ta.value = txt;
        ta.focus();
        ta.select();
      }
    });
    const enc = encodeURIComponent(txt);
    row.append(
      copy,
      mk('a', 'btn btn--go', 'WhatsApp', { href: `https://wa.me/${D.site.whatsapp}?text=${enc}`, target: '_blank', rel: 'noopener' }),
      mk('a', 'btn btn--line', 'Viber', { href: `viber://forward?text=${enc}` }),
      mk('a', 'btn btn--line', T.emailLabel, { href: `mailto:${D.site.email}?subject=${encodeURIComponent(D.site.brand)}&body=${enc}` })
    );
    status.append(p, row);
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const okContact = val('name') && (val('phone') || val('email'));
    const consent = el('consent').checked;
    if (!okContact || !consent) {
      show('err', T.required);
      const first = !val('name') ? el('name') : !(val('phone') || val('email')) ? el('phone') : el('consent');
      first && first.focus();
      return;
    }
    const txt = requestText();
    if (!D.site.formEndpoint) {
      showNoInbox(txt);
      return;
    }
    submit.disabled = true;
    const label = submit.textContent;
    submit.textContent = T.sending;
    try {
      // Structured fields for whoever handles the request, plus the same text a person would read
      const { text: summary = '', ...details } = quote() || {};
      const body = {
        lang: D.lang,
        name: val('name'),
        phone: val('phone'),
        email: val('email'),
        message: val('message'),
        consent: true,
        ...details, // route {from, to, km, days}, vehicle, cars, running, extras, customer
        summary,
        request: txt, // everything above as readable text
      };
      const r = await fetch(D.site.formEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(body),
      });
      if (!r.ok) throw new Error(String(r.status));
      show('ok', openNow() ? T.sent : T.sentLater);
      ['name', 'phone', 'email', 'message'].forEach((n) => (el(n).value = ''));
      el('consent').checked = false;
    } catch {
      show('err', T.error);
    } finally {
      submit.disabled = false;
      submit.textContent = label;
    }
  });
}
