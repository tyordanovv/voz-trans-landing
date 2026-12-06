import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { initUI } from './ui.js';
import { initCalc } from './calc.js';
import { initForm } from './form.js';

gsap.registerPlugin(ScrollTrigger);

const D = JSON.parse(document.getElementById('app-data').textContent);
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const hdr = document.querySelector('[data-hdr]');

let lenis = null;
if (!reduce) {
  lenis = new Lenis({ lerp: 0.12, smoothWheel: true, syncTouch: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

function scrollTo(target) {
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  if (!el) return;
  const offset = -((hdr && hdr.offsetHeight) || 70) - 12;
  if (lenis) lenis.scrollTo(el, { offset, duration: 1.3 });
  else {
    const y = el.getBoundingClientRect().top + window.scrollY + offset;
    window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  }
}

const calc = initCalc(D, { gsap, reduce });
initForm(D, { quote: () => calc.current() });
initUI(D, { gsap, ScrollTrigger, lenis, reduce, scrollTo, calc });

// The map is the heaviest part: load it after the page is interactive.
const stage = document.querySelector('[data-stage]');
const canvas = stage && stage.querySelector('[data-map]');
// ?map=force (or localStorage map-mode=force) renders the map even on software WebGL, for testing
const mapFlag = new URLSearchParams(location.search).get('map') || (() => {
  try {
    return localStorage.getItem('map-mode');
  } catch {
    return null;
  }
})();
function hasFastWebGL() {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return false;
    if (mapFlag === 'force' || mapFlag === 'poster') return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '');
    // Software rasterisers draw 30k dots on the CPU: show the static poster instead
    return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer);
  } catch {
    return false;
  }
}
if (stage && canvas) {
  if (hasFastWebGL()) {
    const boot = () =>
      import('./scene.js')
        .then((m) => m.initScene({ D, stage, canvas, gsap, ScrollTrigger, reduce, poster: mapFlag === 'poster' }))
        .catch((err) => {
          console.warn('Map scene unavailable', err);
          stage.classList.add('no-webgl');
        });
    if ('requestIdleCallback' in window) window.requestIdleCallback(boot, { timeout: 700 });
    else setTimeout(boot, 150);
  } else {
    stage.classList.add('no-webgl');
  }
}
