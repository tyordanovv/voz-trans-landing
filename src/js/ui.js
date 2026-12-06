// Header, navigation, menu, accordion, scroll details, language suggestion.
export function initUI(D, { gsap, ScrollTrigger, lenis, reduce, scrollTo, calc }) {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const hdr = $('[data-hdr]');

  // In-page links glide (Lenis) and close the menu
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const el = document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    closeMenu();
    scrollTo(el);
  });

  // Header: sits inside the hero's sign edge, then docks as a bar; light over white sections
  const themed = $$('[data-stage], .band, .ftr').map((el) => ({ el, light: !el.matches('[data-stage], .dealers, .contact, .ftr') }));
  function syncHeader() {
    const y = window.scrollY;
    hdr.classList.toggle('is-stuck', y > 48);
    const line = 44;
    for (const s of themed) {
      const r = s.el.getBoundingClientRect();
      if (r.top <= line && r.bottom > line) {
        hdr.classList.toggle('is-light', s.light);
        break;
      }
    }
  }
  if (lenis) lenis.on('scroll', syncHeader);
  window.addEventListener('scroll', syncHeader, { passive: true });
  window.addEventListener('resize', syncHeader);
  syncHeader();

  // Nav: mark the section in view
  const navLinks = $$('.nav__a');
  navLinks.forEach((a) => {
    const sec = document.querySelector(a.getAttribute('href'));
    if (!sec) return;
    ScrollTrigger.create({
      trigger: sec,
      start: 'top 50%',
      end: 'bottom 50%',
      onToggle: (self) => a.classList.toggle('is-here', self.isActive),
    });
  });

  // Reading progress: a thin orange lane under the docked header
  const bar = $('[data-progress]');
  if (bar) gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

  // Steps: the road marking fills as you read
  const road = $('[data-road]');
  if (road) {
    if (reduce) road.style.setProperty('--p', 1);
    else gsap.fromTo(road, { '--p': 0 }, { '--p': 1, ease: 'none', scrollTrigger: { trigger: road, start: 'top 80%', end: 'bottom 60%', scrub: 0.6 } });
  }

  // Journey legs and the stage state
  const stage = $('[data-stage]');
  const route = $('[data-journey]');
  if (stage && route) {
    ScrollTrigger.create({
      trigger: route.querySelector('.legs'),
      start: 'top 85%',
      end: 'bottom 70%',
      onToggle: (self) => stage.classList.toggle('is-journey', self.isActive),
    });
    $$('[data-leg]', route).forEach((leg) =>
      ScrollTrigger.create({ trigger: leg, start: 'top 62%', end: 'bottom 38%', toggleClass: { targets: leg, className: 'is-on' } })
    );
  }

  // Mobile menu
  const menu = $('[data-menu]');
  const burger = $('[data-burger]');
  let lastFocus = null;
  function openMenu() {
    if (!menu) return;
    lastFocus = document.activeElement;
    menu.hidden = false;
    burger.setAttribute('aria-expanded', 'true');
    lenis && lenis.stop();
    document.documentElement.style.overflow = 'hidden';
    if (!reduce) gsap.fromTo(menu.querySelectorAll('.menu__a'), { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, stagger: 0.05, ease: 'power3.out' });
    menu.querySelector('.menu__a')?.focus();
  }
  function closeMenu() {
    if (!menu || menu.hidden) return;
    menu.hidden = true;
    burger.setAttribute('aria-expanded', 'false');
    document.documentElement.style.overflow = '';
    lenis && lenis.start();
    lastFocus && lastFocus.focus && lastFocus.focus();
  }
  burger && burger.addEventListener('click', openMenu);
  $('[data-menu-close]')?.addEventListener('click', closeMenu);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });

  // Accordion
  $$('.acc__btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      document.getElementById(btn.getAttribute('aria-controls')).classList.toggle('is-open', !open);
      setTimeout(() => ScrollTrigger.refresh(), 480);
    });
  });

  // Lane and dealer presets fill in the quote form
  $$('[data-preset]').forEach((a) =>
    a.addEventListener('click', () => {
      calc.preset(Number(a.dataset.preset));
    })
  );

  // Magnetic primary buttons (fine pointers only)
  if (!reduce && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    $$('[data-magnet]').forEach((el) => {
      const xTo = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3.out' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3.out' });
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * 0.18);
        yTo((e.clientY - (r.top + r.height / 2)) * 0.3);
      });
      el.addEventListener('pointerleave', () => {
        xTo(0);
        yTo(0);
      });
    });
  }

  // Suggest the visitor's language, never redirect (keeps every version crawlable)
  const toast = $('[data-toast]');
  try {
    const key = 'lang-toast';
    const pageLang = document.documentElement.lang;
    const prefs = (navigator.languages || [navigator.language || '']).map((l) => String(l).slice(0, 2).toLowerCase());
    const match = prefs.find((l) => D.langs.some((x) => x.lang === l));
    const target = D.langs.find((x) => x.lang === match);
    if (toast && target && target.lang !== pageLang && !localStorage.getItem(key)) {
      $('[data-toast-text]', toast).textContent = target.toast.text;
      const go = $('[data-toast-go]', toast);
      go.textContent = target.toast.go;
      go.href = target.rel;
      go.lang = target.lang;
      $('[data-toast-close]', toast).textContent = target.toast.close;
      toast.lang = target.lang;
      toast.hidden = false;
      // Wait until the visitor has scrolled past the hero, so the hint never covers the main buttons
      const reveal = () => {
        if (window.scrollY < window.innerHeight * 0.6) return;
        toast.classList.add('is-in');
        window.removeEventListener('scroll', reveal);
      };
      window.addEventListener('scroll', reveal, { passive: true });
      const dismiss = () => {
        toast.classList.remove('is-in');
        try {
          localStorage.setItem(key, '1');
        } catch {}
      };
      $('[data-toast-x]', toast).addEventListener('click', dismiss);
      go.addEventListener('click', () => {
        try {
          localStorage.setItem(key, '1');
        } catch {}
      });
    }
  } catch {}

  document.documentElement.classList.add('is-ready');
}
