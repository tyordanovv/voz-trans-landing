// Hero + journey map: a dotted Europe in perspective, the NL -> BG route in Dutch orange,
// and a truck that follows the scroll position from Amsterdam to Sofia.
import {
  WebGLRenderer,
  Scene,
  PerspectiveCamera,
  BufferGeometry,
  BufferAttribute,
  Points,
  PointsMaterial,
  ShaderMaterial,
  Color,
  Vector3,
  CatmullRomCurve3,
  TubeGeometry,
  Mesh,
  AdditiveBlending,
  NormalBlending,
  RingGeometry,
  MeshBasicMaterial,
  Sprite,
  SpriteMaterial,
  CanvasTexture,
} from 'three';
import MAP from '../generated/map-data.js';

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lerp = (a, b, t) => a + (b - a) * t;
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const FOV = 30;
const FOV_K = 2 * Math.tan((FOV * Math.PI) / 360);

const DOT_VS = /* glsl */ `
attribute float aCat;
attribute float aRnd;
uniform float uTime;
uniform float uSize;
uniform float uPR;
uniform float uReveal;
uniform vec2 uOrigin;
uniform vec3 uTruck;
uniform float uHot;
uniform float uHotR;
uniform float uHalfH;
varying float vCat;
varying float vA;
varying float vHot;
void main() {
  vec3 p = position;
  float fade = smoothstep(0.0, 0.28, 1.0 - abs(p.x)) * smoothstep(0.0, 0.2, uHalfH - abs(p.z));
  float d0 = distance(p.xz, uOrigin);
  float shown = 1.0 - smoothstep(uReveal * 2.7 - 0.35, uReveal * 2.7, d0);
  float hot = uHot * (1.0 - smoothstep(0.0, uHotR, distance(p.xz, uTruck.xz)));
  p.y += hot * 0.012;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = max(1.1, uSize * (1.0 + hot * 0.6) / -mv.z) * uPR * shown;
  vCat = aCat;
  vHot = hot;
  vA = shown * fade * (0.86 + 0.14 * sin(uTime * 1.1 + aRnd * 6.2831));
}`;

const DOT_FS = /* glsl */ `
uniform vec3 uLand;
uniform vec3 uCorr;
uniform vec3 uHome;
uniform vec3 uHeat;
varying float vCat;
varying float vA;
varying float vHot;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float r = length(c);
  if (r > 0.5) discard;
  float edge = 1.0 - smoothstep(0.3, 0.5, r);
  vec3 col = uLand;
  float a = 0.15;
  if (vCat > 1.5) { col = uCorr; a = 0.4; }
  col = mix(col, uHeat, vHot);
  a = mix(a, 1.0, vHot * 0.8);
  gl_FragColor = vec4(col, a * edge * vA);
  #include <colorspace_fragment>
}`;

const LINE_VS = /* glsl */ `
varying float vU;
void main() {
  vU = uv.x;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const LINE_FS = /* glsl */ `
uniform float uDraw;
uniform float uComet;
uniform float uCometA;
uniform float uHead;
uniform float uHeadA;
uniform float uAlpha;
uniform float uBase;
uniform float uBaseJ;
uniform vec3 uColor;
uniform vec3 uHi;
uniform float uDir;
varying float vU;
void main() {
  float u = mix(vU, 1.0 - vU, uDir);
  float drawn = 1.0 - smoothstep(uDraw - 0.006, uDraw, u);
  if (drawn <= 0.0) discard;
  float comet = smoothstep(uComet - 0.22, uComet, u) * (1.0 - smoothstep(uComet, uComet + 0.004, u));
  float lit = 1.0 - smoothstep(uHead - 0.002, uHead + 0.002, u);
  float tip = smoothstep(uHead - 0.09, uHead, u) * lit;
  float glow = max(comet * uCometA, (lit * 0.78 + tip * 0.22) * uHeadA);
  vec3 col = mix(uColor, uHi, max(comet * uCometA, tip * uHeadA) * 0.7);
  float a = mix(mix(uBase, uBaseJ, uHeadA), 1.0, glow);
  gl_FragColor = vec4(col, a * uAlpha * drawn);
  #include <colorspace_fragment>
}`;

function radialTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.35, 'rgba(255,255,255,0.55)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  return new CanvasTexture(c);
}

export function initScene({ D, stage, canvas, reduce, ScrollTrigger, poster = false }) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.01, 50);

  // ---------- Dots
  const { cols, rows, s: sp, dy, x0, y0 } = MAP;
  const cats = new Uint8Array(cols * rows);
  {
    let i = 0;
    for (const tok of MAP.rle.split(',')) {
      const v = +tok[0];
      const n = parseInt(tok.slice(1), 36);
      cats.fill(v, i, i + n);
      i += n;
    }
  }
  let count = 0;
  for (const c of cats) if (c) count++;
  const pos = new Float32Array(count * 3);
  const cat = new Float32Array(count);
  const rnd = new Float32Array(count);
  let k = 0;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const c = cats[j * cols + i];
      if (!c) continue;
      pos[k * 3] = x0 + i * sp + (j % 2 ? sp / 2 : 0);
      pos[k * 3 + 1] = 0;
      pos[k * 3 + 2] = -(y0 + j * dy);
      cat[k] = c;
      const h = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453;
      rnd[k] = h - Math.floor(h);
      k++;
    }
  }
  const dotGeo = new BufferGeometry();
  dotGeo.setAttribute('position', new BufferAttribute(pos, 3));
  dotGeo.setAttribute('aCat', new BufferAttribute(cat, 1));
  dotGeo.setAttribute('aRnd', new BufferAttribute(rnd, 1));

  const route = MAP.route;
  const v3 = (x, y, h = 0.004) => new Vector3(x, h, -y);
  const origin = route[0];
  const dotMat = new ShaderMaterial({
    vertexShader: DOT_VS,
    fragmentShader: DOT_FS,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uSize: { value: 8 },
      uPR: { value: 1 },
      uReveal: { value: reduce ? 1 : 0 },
      uOrigin: { value: { x: origin.x, y: -origin.y } },
      uTruck: { value: v3(origin.x, origin.y) },
      uHot: { value: 0 },
      uHotR: { value: 0.12 },
      uHalfH: { value: MAP.halfH },
      uLand: { value: new Color('#ffffff') },
      uCorr: { value: new Color('#e4f2e9') },
      uHome: { value: new Color('#ffffff') },
      uHeat: { value: new Color('#ffe066') },
    },
  });
  scene.add(new Points(dotGeo, dotMat));

  // ---------- Route
  const curve = new CatmullRomCurve3(route.map((p) => v3(p.x, p.y, 0.005)), false, 'centripetal', 0.5);
  const lengths = curve.getLengths(4000);
  const total = lengths[4000];
  const uAt = (i) => lengths[Math.round((i / (route.length - 1)) * 4000)] / total;
  const routeU = route.map((_, i) => uAt(i));
  const uOf = (id) => routeU[route.findIndex((p) => p.id === id)];
  const totalKm = route[route.length - 1].km;
  const kmAtU = (u) => {
    for (let i = 1; i < route.length; i++) {
      if (u <= routeU[i]) return lerp(route[i - 1].km, route[i].km, (u - routeU[i - 1]) / (routeU[i] - routeU[i - 1] || 1));
    }
    return totalKm;
  };

  const lineMat = (o) =>
    new ShaderMaterial({
      vertexShader: LINE_VS,
      fragmentShader: LINE_FS,
      transparent: true,
      depthWrite: false,
      blending: o.add ? AdditiveBlending : NormalBlending,
      uniforms: {
        uDraw: { value: reduce ? 1 : 0 },
        uComet: { value: 0 },
        uCometA: { value: 0 },
        uHead: { value: 0 },
        uHeadA: { value: 0 },
        uAlpha: { value: o.alpha },
        uBase: { value: o.base },
        uBaseJ: { value: o.baseJ ?? o.base },
        uColor: { value: new Color(o.color || '#ffd23f') },
        uHi: { value: new Color(o.hi || '#fffbe8') },
        uDir: { value: o.dir || 0 },
      },
    });
  const routeCore = lineMat({ alpha: 1, base: 1, baseJ: 0.5, color: '#ffd23f' });
  const routeGlow = lineMat({ alpha: 0.28, base: 0.5, baseJ: 0.15, color: '#ffd23f' });
  scene.add(new Mesh(new TubeGeometry(curve, 900, 0.0052, 8, false), routeCore));
  scene.add(new Mesh(new TubeGeometry(curve, 900, 0.013, 8, false), routeGlow));

  // Delivery spokes across Bulgaria
  const spokeMats = MAP.spokes.map((line) => {
    const c = new CatmullRomCurve3(line.map(([x, y]) => v3(x, y, 0.004)), false, 'centripetal', 0.5);
    const m = lineMat({ alpha: 0.95, base: 0.2, color: '#ffe08a' });
    m.uniforms.uDraw.value = 0;
    m.uniforms.uHead.value = 1;
    m.uniforms.uHeadA.value = 1;
    scene.add(new Mesh(new TubeGeometry(c, 200, 0.0024, 6, false), m));
    return m;
  });

  // Other lanes across the EU: a quiet white network with travelling lights
  const laneLines = [route.map((p) => [p.x, p.y]), ...MAP.lanes];
  const laneMats = laneLines.map((line, i) => {
    const c = new CatmullRomCurve3(line.map(([x, y]) => v3(x, y, 0.0045)), false, 'centripetal', 0.5);
    const m = lineMat({ alpha: 0.95, base: 0.5, color: '#ffd23f', hi: '#ffffff', dir: i % 2 });
    m.uniforms.uDraw.value = reduce ? 1 : 0;
    scene.add(new Mesh(new TubeGeometry(c, Math.max(80, line.length * 40), 0.0024, 6, false), m));
    return { m, period: 6 + (i % 5) * 1.15, offset: (i * 0.61) % 1 };
  });

  // City points and end rings
  const tex = radialTexture();
  const pointsOf = (ids) => {
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(ids.flatMap((id) => v3(...MAP.places[id], 0.007).toArray())), 3));
    return g;
  };
  const hubIds = ['lisboa', 'madrid', 'paris', 'amsterdam', 'hamburg', 'stockholm', 'tallinn', 'warszawa', 'milano', 'roma', 'wien', 'budapest', 'bucuresti', 'sofia', 'athina'];
  const stopIds = ['koeln', 'nuernberg', 'wien', 'budapest', 'timisoara', 'vidin', 'plovdiv', 'varna', 'burgas', 'ruse'];
  const hubMat = new PointsMaterial({ size: 0.017, map: tex, color: 0xffffff, transparent: true, depthWrite: false, opacity: 0 });
  const cityMat = new PointsMaterial({ size: 0.016, map: tex, color: 0xffffff, transparent: true, depthWrite: false, opacity: 0 });
  scene.add(new Points(pointsOf(hubIds), hubMat), new Points(pointsOf(stopIds), cityMat));

  const ringGeo = new RingGeometry(0.017, 0.022, 48);
  const rings = ['amsterdam', 'sofia'].map((id) => {
    const p = v3(...MAP.places[id], 0.006);
    const still = new Mesh(ringGeo, new MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
    const pulse = new Mesh(ringGeo, new MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0, depthWrite: false }));
    [still, pulse].forEach((m) => {
      m.rotation.x = -Math.PI / 2;
      m.position.copy(p);
      scene.add(m);
    });
    return { still, pulse };
  });

  const glow = new Sprite(new SpriteMaterial({ map: tex, color: 0xffd23f, transparent: true, depthWrite: false, opacity: 0 }));
  const core = new Sprite(new SpriteMaterial({ map: tex, color: 0xffffff, transparent: true, depthWrite: false, opacity: 0 }));
  glow.scale.set(0.085, 0.085, 1);
  core.scale.set(0.024, 0.024, 1);
  scene.add(glow, core);

  // ---------- HTML labels
  const labelsEl = stage.querySelector('[data-labels]');
  const L = D.nameIdx;
  const labelDefs = [
    { id: 'amsterdam', key: true },
    { id: 'koeln' },
    { id: 'nuernberg' },
    { id: 'wien' },
    { id: 'budapest' },
    { id: 'timisoara' },
    { id: 'vidin' },
    { id: 'sofia', key: true },
    { id: 'plovdiv', bg: true },
    { id: 'varna', bg: true },
    { id: 'burgas', bg: true },
    { id: 'ruse', bg: true },
    { id: 'lisboa', edge: true },
    { id: 'paris', edge: true },
    { id: 'milano', edge: true },
    { id: 'hamburg', edge: true },
    { id: 'stockholm', edge: true },
    { id: 'warszawa', edge: true },
    { id: 'bucuresti', edge: true },
    { id: 'athina', edge: true },
  ].map((d) => {
    const el = document.createElement('span');
    el.className = 'lbl' + (d.key ? ' is-key' : '');
    el.textContent = D.mapLabels[d.id][L];
    labelsEl.appendChild(el);
    return { ...d, el, p: v3(...MAP.places[d.id], 0.006), u: route.some((r) => r.id === d.id) ? uOf(d.id) : null, on: false, tx: '' };
  });

  // ---------- HUD
  const hud = {
    left: stage.querySelector('[data-hud-left]'),
    done: stage.querySelector('[data-hud-done]'),
    road: stage.querySelector('[data-hud-road]'),
  };
  const fmt = new Intl.NumberFormat(D.locale);
  const ROADS = [
    ['amsterdam', 'E35'],
    ['frankfurt', 'E41'],
    ['wuerzburg', 'E45'],
    ['nuernberg', 'E56'],
    ['linz', 'E60'],
    ['budapest', 'E75'],
    ['szeged', 'E68'],
    ['arad', 'E671'],
    ['timisoara', 'E70'],
    ['craiova', 'E79'],
  ].map(([id, e]) => [route.find((r) => r.id === id).km, e]);
  let hudKm = -1;
  let hudRoad = '';
  function updateHud(km) {
    const r = Math.round(km / 10) * 10;
    if (r === hudKm) return;
    hudKm = r;
    hud.left.textContent = fmt.format(Math.max(0, Math.round(totalKm / 10) * 10 - r));
    hud.done.textContent = fmt.format(r);
    let e = ROADS[0][1];
    for (const [k0, name] of ROADS) if (r >= k0) e = name;
    if (e !== hudRoad) {
      hudRoad = e;
      hud.road.innerHTML = `<span class="shield">${e}</span>`;
    }
  }

  // ---------- Scroll mapping
  const hero = stage.querySelector('.hero');
  const legs = [...stage.querySelectorAll('[data-leg]')];
  const legU = [0, uOf('passau'), uOf('szeged'), uOf('vidin'), 1];
  let anchors = [];
  let spokeStart = 0;
  let spokeLen = 1;
  function computeAnchors() {
    const vh = window.innerHeight;
    anchors = legs.map((el, i) => {
      const r = el.getBoundingClientRect();
      return { y: r.top + window.scrollY + r.height / 2 - vh / 2, u: legU[i] ?? 1 };
    });
    const last = anchors[anchors.length - 1];
    spokeStart = last ? last.y : 0;
    spokeLen = vh * 0.45;
  }
  function headAt(y) {
    if (!anchors.length || y <= anchors[0].y) return 0;
    for (let i = 0; i < anchors.length - 1; i++) {
      const a = anchors[i];
      const b = anchors[i + 1];
      if (y < b.y) return lerp(a.u, b.u, easeInOut(clamp01((y - a.y) / (b.y - a.y))));
    }
    return 1;
  }

  // ---------- Camera rig
  const P = (id) => MAP.places[id];
  const ams = P('amsterdam');
  const sof = P('sofia');
  const bgCenter = { x: (sof[0] + P('varna')[0] + P('burgas')[0]) / 3, y: (sof[1] + P('varna')[1] + P('burgas')[1]) / 3 };
  const routeMid = { x: (ams[0] + sof[0]) / 2, y: (ams[1] + sof[1]) / 2 };
  let W = 1;
  let H = 1;
  let wide = true;
  const views = { hero: {}, journey: {}, end: {} };
  function setViews() {
    const a = W / H;
    wide = a > 1.05;
    const tall = a < 0.8;
    const squeeze = Math.max(0, 1.55 - a); // laptops with 4:3 or 16:10 screens
    Object.assign(views.hero, wide
      ? { x: -0.1, z: -0.02, R: 3.8 + squeeze * 2.4, phi: 0.8, theta: -0.04, fx: 0.67 - squeeze * 0.06, fy: 0.51 }
      : { x: -0.12, z: 0.02, R: tall ? 7.0 : 5.0, phi: 0.62, theta: tall ? 0.12 : 0.06, fx: 0.5, fy: tall ? 0.47 : 0.5 });
    Object.assign(views.journey, wide ? { R: 1.25, phi: 0.92, theta: -0.06, fx: 0.67, fy: 0.5 } : { R: tall ? 2.05 : 1.7, phi: 0.86, theta: tall ? 0.4 : 0.15, fx: 0.5, fy: 0.34 });
    Object.assign(views.end, wide
      ? { x: bgCenter.x - 0.04, z: -bgCenter.y + 0.02, R: 1.55, phi: 0.86, theta: -0.04, fx: 0.66, fy: 0.5 }
      : { x: bgCenter.x - 0.02, z: -bgCenter.y, R: tall ? 2.5 : 2.1, phi: 0.82, theta: tall ? 0.3 : 0.1, fx: 0.5, fy: 0.36 });
  }
  const rig = { x: 0, z: 0, R: 3, phi: 0.8, theta: 0, fx: 0.5, fy: 0.5 };
  // Hero text blocks that small map labels must never cover (document coordinates)
  let avoid = [];
  function measureAvoid() {
    const sy = window.scrollY;
    const rects = [];
    // tight boxes: the lines of text themselves, not the full-width blocks around them
    const range = document.createRange();
    for (const el of stage.querySelectorAll('.hero__title, .hero__lead')) {
      const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        if (!n.data.trim()) continue;
        range.selectNodeContents(n);
        rects.push(...range.getClientRects());
      }
    }
    for (const el of stage.querySelectorAll('.hero__ctas > *, .facts, .plates')) rects.push(el.getBoundingClientRect());
    avoid = rects
      .filter((r) => r.width > 0 && r.height > 0)
      .map((r) => ({ l: r.left - 12, r: r.right + 12, t: r.top + sy - 10, b: r.bottom + sy + 10 }));
  }
  const want = { ...rig };
  let rigReady = false;

  function resize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    if (!w || !h) return;
    W = w;
    H = h;
    const pr = Math.min(window.devicePixelRatio || 1, W < 700 ? 2 : 1.75);
    renderer.setPixelRatio(pr);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    dotMat.uniforms.uPR.value = pr;
    dotMat.uniforms.uSize.value = (sp * 0.52 * H) / FOV_K;
    setViews();
    computeAnchors();
    measureAvoid();
  }

  // ---------- Loop
  const tmp = new Vector3();
  const ahead = new Vector3();
  let running = false;
  let visible = true;
  let last = performance.now();
  let t0 = last;
  let intro = reduce || poster ? 1 : 0;

  function frame(now) {
    if (!running) return;
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const time = (now - t0) / 1000;

    // intro: dots spread from Amsterdam, then the route draws itself
    if (!reduce && intro < 1) intro = Math.min(1, intro + dt / 2.6);
    const reveal = reduce ? 1 : easeInOut(clamp01(intro / 0.85));
    const draw = reduce ? 1 : easeInOut(clamp01((intro - 0.18) / 0.82));
    dotMat.uniforms.uReveal.value = reveal;
    dotMat.uniforms.uTime.value = time;
    routeCore.uniforms.uDraw.value = routeGlow.uniforms.uDraw.value = 1;

    // scroll state
    const y = window.scrollY;
    const hH = hero ? hero.offsetHeight : H;
    const h = clamp01(y / (hH * 0.85));
    const head = headAt(y);
    const spokes = clamp01((y - spokeStart) / spokeLen);
    const jb = reduce ? 0 : smooth(0.12, 0.92, h);
    const eb = reduce ? 0 : smooth(0, 1, spokes);
    const cometA = reduce || poster ? 0 : (1 - smooth(0.04, 0.3, h)) * smooth(0.95, 1, intro);
    const headA = reduce ? 1 : smooth(0.22, 0.5, h);
    // the example route only stands out once the visitor scrolls into "how a transport works"
    const jVis = smooth(0.12, 0.45, h);
    routeCore.uniforms.uAlpha.value = jVis;
    routeGlow.uniforms.uAlpha.value = 0.28 * jVis;
    for (const m of [routeCore, routeGlow]) {
      m.uniforms.uCometA.value = 0;
      m.uniforms.uHead.value = head;
      m.uniforms.uHeadA.value = headA;
    }
    hubMat.opacity = smooth(0.6, 1, intro) * 0.95 * (1 - 0.7 * jVis);
    hubMat.size = 0.0105 * rig.R; // same on-screen size whatever the camera distance
    cityMat.opacity = 0.95 * jVis;
    spokeMats.forEach((m, i) => (m.uniforms.uDraw.value = smooth(i * 0.12, 0.7 + i * 0.12, spokes)));
    const laneDraw = reduce ? 1 : easeInOut(clamp01((intro - 0.3) / 0.7));
    const laneFade = 1 - 0.65 * jb;
    for (const L of laneMats) {
      const cu = ((time / L.period + L.offset) % 1) * 1.3;
      L.m.uniforms.uDraw.value = laneDraw;
      L.m.uniforms.uComet.value = Math.min(1, cu);
      L.m.uniforms.uCometA.value = cometA * (1 - smooth(1, 1.25, cu));
      L.m.uniforms.uAlpha.value = 0.95 * laneFade;
    }

    // truck marker (journey only)
    curve.getPointAt(head, tmp);
    glow.position.copy(tmp).setY(0.012);
    core.position.copy(tmp).setY(0.013);
    const markA = headA * jVis;
    glow.material.opacity = markA * (0.75 + 0.25 * Math.sin(time * 5));
    core.material.opacity = markA;
    dotMat.uniforms.uTruck.value.copy(tmp);
    dotMat.uniforms.uHot.value = markA;
    dotMat.uniforms.uHotR.value = 0.13;

    // rings
    const pulseT = (time % 2.2) / 2.2;
    rings.forEach(({ still, pulse }) => {
      const on = jVis;
      still.material.opacity = on * 0.95;
      pulse.material.opacity = on * (1 - pulseT) * 0.8;
      const sc = 1 + pulseT * 2.4;
      pulse.scale.set(sc, sc, sc);
    });

    // camera targets
    const hv = views.hero;
    const jv = views.journey;
    const ev = views.end;
    curve.getPointAt(Math.min(1, head + 0.03), ahead);
    const jx = lerp(tmp.x, ahead.x, 0.5);
    const jz = lerp(tmp.z, ahead.z, 0.5);
    const mix3 = (a, b, c) => lerp(lerp(a, b, jb), c, eb);
    want.x = mix3(hv.x, jx, ev.x);
    want.z = mix3(hv.z, jz, ev.z);
    want.R = mix3(hv.R, jv.R, ev.R);
    want.phi = mix3(hv.phi, jv.phi, ev.phi);
    want.theta = mix3(hv.theta, jv.theta, ev.theta);
    want.fx = mix3(hv.fx, jv.fx, ev.fx);
    want.fy = mix3(hv.fy, jv.fy, ev.fy);
    const f = !rigReady || reduce ? 1 : 1 - Math.exp(-dt * 4.5);
    for (const key in want) rig[key] = lerp(rig[key], want[key], f);
    rigReady = true;

    const sp_ = Math.sin(rig.phi);
    camera.position.set(rig.x + rig.R * sp_ * Math.sin(rig.theta), rig.R * Math.cos(rig.phi), rig.z + rig.R * sp_ * Math.cos(rig.theta));
    camera.lookAt(rig.x, 0, rig.z);
    camera.setViewOffset(W, H, -(rig.fx - 0.5) * W, -(rig.fy - 0.5) * H, W, H);
    camera.updateProjectionMatrix();

    // labels
    for (const d of labelDefs) {
      let on;
      if (d.key) on = jVis > 0.5;
      else if (d.edge) on = intro > 0.97 && h < 0.18;
      else if (d.bg) on = spokes > 0.35;
      else on = headA > 0.5 && spokes < 0.05 && d.u !== null && head >= d.u - 0.04 && head <= Math.min(d.u + 0.14, 0.97);
      tmp.copy(d.p).project(camera);
      const sx = (tmp.x * 0.5 + 0.5) * W;
      const sy = (-tmp.y * 0.5 + 0.5) * H;
      const inView = tmp.z < 1 && sx > -40 && sx < W + 40 && sy > -40 && sy < H + 40;
      on = on && inView;
      if (on !== d.on) {
        d.on = on;
        d.el.classList.toggle('is-on', on);
      }
      if (on) {
        if (!d.w) d.w = d.el.offsetWidth;
        // keep labels inside the rounded frame drawn around the stage
        const lx = d.key ? Math.min(W - d.w - 26, Math.max(26, sx - d.w / 2)) : Math.min(W - d.w - 26, sx + 12);
        if (d.edge && avoid.some((a) => lx < a.r && lx + d.w > a.l && sy + 14 > a.t - y && sy - 14 < a.b - y)) {
          on = false;
          d.on = false;
          d.el.classList.remove('is-on');
          continue;
        }
        const tx = d.key
          ? `translate3d(${lx.toFixed(1)}px,${sy.toFixed(1)}px,0) translateY(calc(-100% - 16px))`
          : `translate3d(${lx.toFixed(1)}px,${sy.toFixed(1)}px,0) translateY(-50%)`;
        if (tx !== d.tx) {
          d.tx = tx;
          d.el.style.transform = tx;
        }
      }
    }

    updateHud(kmAtU(head));
    renderer.render(scene, camera);
  }

  function start() {
    if (running || !visible || document.hidden) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(frame);
  }
  function stop() {
    running = false;
  }

  resize();
  if ('ResizeObserver' in window) new ResizeObserver(() => resize()).observe(canvas);
  else window.addEventListener('resize', resize);
  ScrollTrigger.addEventListener('refresh', computeAnchors);
  window.addEventListener('load', () => {
    computeAnchors();
    measureAvoid();
  });
  // once web fonts and the hero entrance have settled, the text boxes are final
  document.fonts?.ready.then(measureAvoid);
  setTimeout(measureAvoid, 1700);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    visible ? start() : stop();
  }).observe(stage);
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    stop();
    stage.classList.add('no-webgl');
  });

  start();
  requestAnimationFrame(() => stage.classList.add('is-live'));
}
