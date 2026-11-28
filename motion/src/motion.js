(() => {
'use strict';
/* AutoRouting product demo. Every frame is a function of time: render(beat, p) + window.seek(seconds). */
const SVGNS = 'http://www.w3.org/2000/svg';
const stage = document.getElementById('stage');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- math ---------- */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = t => 1 - Math.pow(1 - t, 3);
const lin = t => t;
const seg = (p, a, b, fn = ease) => fn(clamp((p - a) / (b - a)));
const bump = (p, t, w) => clamp(1 - Math.abs(p - t) / w);
const frac = v => v - Math.floor(v);

/* ---------- dom ---------- */
function h(tag, cls, parent, text) { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; if (parent) parent.appendChild(n); return n; }
function s(tag, attrs, parent) { const n = document.createElementNS(SVGNS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; }
const T = (parent, cls, x, y, text) => { const n = h('div', 't ' + (cls || ''), parent, text); n.style.left = x + 'px'; n.style.top = y + 'px'; return n; };
const TR = (parent, cls, xr, y, text) => { const n = h('div', 't ' + (cls || ''), parent, text); n.style.right = xr + 'px'; n.style.left = 'auto'; n.style.top = y + 'px'; return n; };
const B = (parent, cls, x, y, w, hh, text) => { const n = h('div', cls, parent, text); n.style.left = x + 'px'; n.style.top = y + 'px'; n.style.width = w + 'px'; if (hh != null) n.style.height = hh + 'px'; return n; };
const op = (n, o) => { n.style.opacity = o; n.style.visibility = o < .003 ? 'hidden' : 'visible'; };
const txt = (n, v) => { if (n._t !== v) { n._t = v; n.textContent = v; } };
const press = (n, k) => { n.style.transform = `scale(${1 - .035 * k})`; n.style.boxShadow = k > .01 ? `0 0 0 ${(5 * k).toFixed(2)}px rgba(221,164,136,${(.4 * k).toFixed(3)})` : 'none'; };
const typed = (str, k) => str.slice(0, Math.round(clamp(k) * str.length));

/* ---------- sample board model (same data as the storyboard) ---------- */
const COMPS = [
  { id: 'U1', t: 'ESP32-S3', x: 52, y: 31, w: 18, h: 18, pads: 57, fp: 'QFN-56 7×7' },
  { id: 'U2', t: 'LDO 3V3', x: 24, y: 14, w: 9, h: 6, pads: 5, fp: 'SOT-23-5' },
  { id: 'J1', t: 'USB-C', x: 7, y: 32, w: 7, h: 12, pads: 16, fp: 'USB-C 16P' },
  { id: 'Y1', t: '40 MHz', x: 74, y: 13, w: 7, h: 4, pads: 4, fp: '3225 crystal' },
  { id: 'U3', t: 'BME280', x: 82, y: 42, w: 7, h: 7, pads: 8, fp: 'LGA-8' },
  { id: 'J2', t: 'SWD', x: 84, y: 56, w: 10, h: 4, pads: 6, fp: '2×3 1.27 mm' },
  { id: 'D1', t: 'LED', x: 30, y: 52, w: 4, h: 3, pads: 2, fp: '0603 LED' },
  { id: 'C1', t: '10µF', x: 16, y: 22, w: 4, h: 2.4, pads: 2, fp: '0805' },
  { id: 'C2', t: '10µF', x: 34, y: 22, w: 4, h: 2.4, pads: 2, fp: '0805' },
  { id: 'C3', t: '100nF', x: 42, y: 18, w: 3.4, h: 2, pads: 2, fp: '0402' },
  { id: 'C4', t: '100nF', x: 66, y: 42, w: 3.4, h: 2, pads: 2, fp: '0402' },
  { id: 'R1', t: '5.1k', x: 16, y: 42, w: 3.4, h: 2, pads: 2, fp: '0402' },
  { id: 'R2', t: '5.1k', x: 16, y: 47, w: 3.4, h: 2, pads: 2, fp: '0402' },
  { id: 'R3', t: '330Ω', x: 38, y: 52, w: 3.4, h: 2, pads: 2, fp: '0402' },
  { id: 'R4', t: '10k', x: 70, y: 24, w: 3.4, h: 2, pads: 2, fp: '0402' },
  { id: 'ANT', t: 'Antenna', x: 52, y: 6, w: 20, h: 4, pads: 1, fp: 'PCB antenna' }];
const CMAP = Object.fromEntries(COMPS.map(c => [c.id, c]));
const NETS = [['J1', 'U2', 'VBUS'], ['U2', 'C1', 'VBUS'], ['U2', 'C2', '3V3'], ['C2', 'C3', '3V3'], ['C3', 'U1', '3V3'], ['J1', 'R1', 'CC1'], ['J1', 'R2', 'CC2'],
  ['J1', 'U1', 'USB_D+'], ['J1', 'U1', 'USB_D-'], ['Y1', 'U1', 'XTAL'], ['R4', 'U1', 'EN'], ['U1', 'C4', '3V3'], ['U1', 'U3', 'SDA'], ['U1', 'U3', 'SCL'],
  ['U1', 'J2', 'SWDIO'], ['U3', 'J2', 'GND'], ['U1', 'R3', 'GPIO2'], ['R3', 'D1', 'LED'], ['U1', 'ANT', 'RF']];
const MM = .5; /* 1 board unit = 0.5 mm; board 50 x 32 mm */
const PWR = new Set(['VBUS', '3V3']);
const LIVE = [0, 2, 4, 11];
const ORDER = [0, 1, 2, 3, 4, 11, 7, 8, 9, 10, 12, 13, 14, 15, 16, 17, 18, 5, 6];
const RANK = []; ORDER.forEach((n, j) => RANK[n] = j);
const PADS = COMPS.reduce((a, c) => a + c.pads, 0);
const at = (pos, id) => (pos && pos[id]) || [CMAP[id].x, CMAP[id].y];
const layerOf = i => (i % 3 === 1 ? 'B' : 'F');
function route(pos, i) {
  const n = NETS[i], a = at(pos, n[0]), b = at(pos, n[1]), off = ((i % 3) - 1) * 1.1;
  const ax = a[0], ay = a[1] + off, bx = b[0], by = b[1] + off, dx = bx - ax, dy = by - ay, sx = Math.sign(dx) || 1, sy = Math.sign(dy) || 1;
  const mid = Math.abs(dx) > Math.abs(dy) ? [bx - sx * Math.abs(dy), ay] : [ax, by - sy * Math.abs(dx)];
  const len = Math.hypot(mid[0] - ax, mid[1] - ay) + Math.hypot(bx - mid[0], by - mid[1]);
  return { d: `M${ax.toFixed(2)} ${ay.toFixed(2)}L${mid[0].toFixed(2)} ${mid[1].toFixed(2)}L${bx.toFixed(2)} ${by.toFixed(2)}`, len, a: [ax, ay], b: [bx, by] };
}
function metrics(pos) {
  const r = NETS.map((_, i) => route(pos, i));
  const y = at(pos, 'Y1'), u = at(pos, 'U1'), an = at(pos, 'ANT');
  const xd = Math.hypot(y[0] - u[0], y[1] - u[1]) * MM;
  return { len: r.reduce((a, x) => a + x.len, 0) * MM, vias: NETS.filter((_, i) => layerOf(i) === 'B').length * 2, xd,
    em: Math.round(clamp(20 + xd * 2 + Math.max(0, 30 - Math.hypot(an[0] - u[0], an[1] - u[1])) * 1.2, 0, 100)), r };
}
const M0 = metrics(null);
const EST = (() => { const base = PADS * .8 + NETS.length * 3 + COMPS.length * 2, sub = base * 1.6, emc = sub * .4;
  return { pads: PADS * .8, nets: NETS.length * 3, parts: COMPS.length * 2, sub: Math.round(sub), emc: Math.round(emc), total: Math.round(sub + emc) }; })();
const BAL = 500, LEFT = BAL - EST.total, FILE = 'esp32-sensor-node.kicad_sch', OUT = 'esp32-sensor-node-routed.kicad_pcb';

/* ---------- board renderer ---------- */
let BID = 0;
function Board(parent, x, y, w, fig) {
  const id = BID++;
  const svg = s('svg', { viewBox: '-2 -3 104 76', width: w, height: w * 76 / 104, class: 'abs' }, parent);
  svg.style.left = x + 'px'; svg.style.top = y + 'px'; svg.style.overflow = 'visible';
  const defs = s('defs', {}, svg), gr = s('radialGradient', { id: 'cg' + id }, defs);
  s('stop', { offset: 0, 'stop-color': '#dda488', 'stop-opacity': .6 }, gr); s('stop', { offset: 1, 'stop-color': '#dda488', 'stop-opacity': 0 }, gr);
  const gFrame = s('g', {}, svg);
  const outline = s('rect', { x: 0, y: 0, width: 100, height: 64, rx: 3, fill: '#050505', stroke: '#4a4a4d', 'stroke-width': .3, pathLength: 1, 'stroke-dasharray': 1 }, gFrame);
  const gDots = s('g', { fill: '#1f1f21' }, gFrame);
  for (let gx = 4; gx < 100; gx += 4) for (let gy = 4; gy < 64; gy += 4) s('circle', { cx: gx, cy: gy, r: .2 }, gDots);
  [[3, 3], [97, 3], [3, 61], [97, 61]].forEach(q => s('circle', { cx: q[0], cy: q[1], r: 1.4, fill: '#000', stroke: '#e6e6e6', 'stroke-width': .45 }, gFrame));
  const gSpec = s('g', { class: 'spec' }, svg);
  s('path', { d: 'M52 0V64M0 31H100', stroke: '#9c7a68', 'stroke-width': .15, 'stroke-dasharray': '1 1', opacity: .5, fill: 'none' }, gSpec);
  s('path', { d: 'M0 67.4H100M0 66.4V68.4M100 66.4V68.4', stroke: '#9c7a68', 'stroke-width': .2, fill: 'none' }, gSpec);
  s('text', { x: 50, y: 70.6, 'font-size': 1.7, 'text-anchor': 'middle', fill: '#9c7a68' }, gSpec).textContent = '50.00 mm';
  const figT = s('text', { x: 6, y: 4.6, 'font-size': 1.5, fill: '#9c7a68' }, gSpec); figT.textContent = fig || 'FIG_01 · F.Cu';
  const gRat = s('g', { stroke: '#e6e6e6', 'stroke-width': .22, 'stroke-dasharray': '.8 .7' }, svg);
  const gB = s('g', { fill: 'none', stroke: '#5e5e5e', 'stroke-width': .5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
  const gHalo = s('g', { fill: 'none', stroke: '#dda488', 'stroke-width': 2.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
  const gF = s('g', { fill: 'none', stroke: '#e6e6e6', 'stroke-width': .5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
  const gPow = s('g', { fill: 'none', stroke: '#dda488', 'stroke-width': .55, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
  const gVia = s('g', { fill: '#050505', stroke: '#e6e6e6', 'stroke-width': .4 }, svg);
  const gEm = s('g', {}, svg);
  const gParts = s('g', {}, svg);
  const gCh = s('g', {}, svg);
  const nets = NETS.map((n, i) => {
    const B_ = layerOf(i) === 'B', o = { rat: s('line', {}, gRat), tr: s('path', { pathLength: 1, 'stroke-dasharray': 1 }, B_ ? gB : gF), B: B_ };
    if (B_) o.via = [s('circle', { r: .85 }, gVia), s('circle', { r: .85 }, gVia)];
    if (PWR.has(n[2]) && !B_) { o.halo = s('path', {}, gHalo); o.pow = s('path', {}, gPow); }
    return o;
  });
  const ems = [['U1', 14], ['Y1', 7], ['ANT', 12]].map(e => ({ id: e[0], c: s('circle', { r: e[1], fill: `url(#cg${id})` }, gEm) }));
  const parts = COMPS.map(c => {
    const g = s('g', {}, gParts), pg = s('g', { fill: '#cfcfcf' }, g), n = c.w > 10 ? 10 : 2;
    if (c.w > 10 && c.id !== 'ANT') for (let k = 0; k < n; k++) { const px = -c.w / 2 + 1.2 + k * (c.w - 2.4) / (n - 1); s('rect', { x: px - .4, y: -c.h / 2 - 1, width: .8, height: 1.2 }, pg); s('rect', { x: px - .4, y: c.h / 2 - .2, width: .8, height: 1.2 }, pg); }
    else { s('rect', { x: -c.w / 2 - .6, y: -.7, width: 1, height: 1.4 }, pg); s('rect', { x: c.w / 2 - .4, y: -.7, width: 1, height: 1.4 }, pg); }
    const body = s('rect', { x: -c.w / 2, y: -c.h / 2, width: c.w, height: c.h, rx: .6, fill: c.id === 'ANT' ? 'none' : '#000', stroke: c.id === 'ANT' ? '#e6e6e6' : '#8a8a8d', 'stroke-width': c.id === 'ANT' ? .5 : .3 }, g);
    const lab = s('text', { x: 0, y: c.h > 5 ? -.4 : .55, 'font-size': c.w > 8 ? 2.2 : 1.5, 'text-anchor': 'middle', fill: '#e6e6e6' }, g); lab.textContent = c.id;
    let sub = null; if (c.h > 5) { sub = s('text', { x: 0, y: 2.4, 'font-size': 1.4, 'text-anchor': 'middle', fill: '#8e8e90' }, g); sub.textContent = c.t; }
    return { c, g, body, lab, sub };
  });
  const dots = LIVE.map(() => ({ halo: s('circle', { r: 3.2, fill: `url(#cg${id})` }, gCh), dot: s('circle', { r: .55, fill: '#f3c9b3' }, gCh) }));
  function update(st) {
    const pos = st.pos || null, k = st.k || (() => 1), rat = st.rat || (() => 0), pw = st.power == null ? 0 : st.power, sideB = st.sideB || 0;
    const fr = st.frame == null ? 1 : st.frame;
    gFrame.style.opacity = st.outline === false ? 0 : Math.min(1, fr * 3); outline.setAttribute('stroke-dashoffset', 1 - fr);
    outline.setAttribute('fill', st.hollow ? 'none' : '#050505'); gDots.style.opacity = st.hollow ? 0 : seg(fr, .5, 1, lin);
    gSpec.style.opacity = (st.spec == null ? 1 : st.spec) * seg(fr, .6, 1, lin) * (1 - sideB);
    gF.style.opacity = (st.F == null ? 1 : st.F) * lerp(1, .22, sideB); gB.style.opacity = st.B == null ? 1 : st.B; gVia.style.opacity = Math.max(st.B == null ? 1 : st.B, st.F == null ? 1 : st.F);
    gB.setAttribute('stroke', sideB > .5 ? '#e6e6e6' : '#5e5e5e');
    gPow.style.opacity = pw * (st.F == null ? 1 : st.F) * (1 - sideB); gHalo.style.opacity = .16 * pw * (st.F == null ? 1 : st.F) * (1 - sideB);
    nets.forEach((o, i) => {
      const r = route(pos, i), kk = clamp(k(i));
      o.tr.setAttribute('d', r.d); o.tr.setAttribute('stroke-dashoffset', (1 - kk).toFixed(4)); o.tr.style.visibility = kk < .002 ? 'hidden' : 'visible';
      const a = at(pos, NETS[i][0]), b = at(pos, NETS[i][1]), ro = clamp(rat(i)) * .75;
      o.rat.setAttribute('x1', a[0]); o.rat.setAttribute('y1', a[1]); o.rat.setAttribute('x2', b[0]); o.rat.setAttribute('y2', b[1]); o.rat.style.opacity = ro; o.rat.style.visibility = ro < .003 ? 'hidden' : 'visible';
      if (o.via) { [r.a, r.b].forEach((q, j) => { o.via[j].setAttribute('cx', q[0]); o.via[j].setAttribute('cy', q[1]); o.via[j].style.opacity = seg(kk, .9, 1, lin); }); }
      if (o.pow) { o.pow.setAttribute('d', r.d); o.halo.setAttribute('d', r.d); const v = kk >= .999 ? 'visible' : 'hidden'; o.pow.style.visibility = v; o.halo.style.visibility = v; }
    });
    const em = st.em || 0; ems.forEach(e => { const q = at(pos, e.id); e.c.setAttribute('cx', q[0]); e.c.setAttribute('cy', q[1]); e.c.style.opacity = em * .5 * (1 - sideB); });
    const pa = st.parts == null ? 1 : st.parts, labO = (st.labels == null ? 1 : st.labels) * (1 - sideB);
    parts.forEach((P, i) => {
      const q = at(pos, P.c.id), sel = st.sel === P.c.id, lift = sel ? (st.lift || 0) : 0;
      P.g.setAttribute('transform', `translate(${q[0].toFixed(3)} ${q[1].toFixed(3)}) scale(${(1 + .06 * lift).toFixed(4)})`);
      P.g.style.opacity = seg(pa, i * .04, i * .04 + .36) * lerp(1, .25, sideB);
      P.body.setAttribute('stroke', sel ? '#dda488' : (P.c.id === 'ANT' ? '#e6e6e6' : '#8a8a8d')); P.body.setAttribute('stroke-width', sel ? .55 : (P.c.id === 'ANT' ? .5 : .3));
      P.lab.style.opacity = labO; if (P.sub) P.sub.style.opacity = labO;
    });
    dots.forEach((d, j) => {
      const el = nets[LIVE[j]].tr; let o = 0;
      if (st.charge != null && pw > 0 && clamp(k(LIVE[j])) >= .999) {
        const f = frac(st.charge * .2 + j * .31), L = el.getTotalLength(), q = el.getPointAtLength(f * L);
        o = Math.min(1, f / .12, (1 - f) / .12) * pw * (1 - sideB) * (st.F == null ? 1 : st.F);
        d.halo.setAttribute('cx', q.x); d.halo.setAttribute('cy', q.y); d.dot.setAttribute('cx', q.x); d.dot.setAttribute('cy', q.y);
      }
      d.halo.style.opacity = o; d.dot.style.opacity = o;
    });
  }
  return { svg, update, figT };
}

/* ---------- shared UI pieces ---------- */
function topbar(L, bal) {
  const bar = B(L, 'bar', 0, 0, 1360, 52);
  T(bar, 'brand', 28, 15, 'AutoRouting');
  const o = { bar };
  if (bal != null) { T(bar, 'mut', 1090, 17, 'Projects').style.fontSize = '13px'; T(bar, 'mut', 1170, 17, 'Docs').style.fontSize = '13px'; o.chip = B(bar, 'chip mono', 1236, 13, 96, null, bal + ' cr'); o.chip.style.textAlign = 'center'; o.chip.style.color = 'var(--ink)'; }
  return o;
}
function kpi(L, x, y, w, label) { const n = B(L, 'kpi', x, y, w); const o = { n, l: h('div', 'lab', n, label), v: h('div', 'v num', n, ''), d: h('div', 'd num', n, '') }; return o; }
const delta = (v, base, dig) => { const x = v - base; return Math.abs(x) < (dig ? .05 : .5) ? '' : (x > 0 ? '+' : '−') + Math.abs(x).toFixed(dig); };

/* ---------- beats ---------- */
const BEATS = [];

/* 1 Landing */
BEATS.push({ name: 'Landing', len: 6, hold: .52, url: 'autorouting.app',
  cam: p => [lerp(1.22, 1, seg(p, .04, .42)), lerp(960, 680, seg(p, .04, .42)), 372],
  build(L) {
    const bar = B(L, 'bar', 0, 0, 1360, 52); T(bar, 'brand', 28, 15, 'AutoRouting');
    ['Product', 'Pricing', 'Docs'].forEach((t, i) => T(bar, 'mut', 1020 + i * 72, 17, t).style.fontSize = '13px');
    B(bar, 'btn pri', 1236, 6, 100, null, 'Start free');
    T(L, 'h1', 64, 196, 'Upload a schematic.'); T(L, 'h1', 64, 254, 'Get a routed board.');
    T(L, 'mut', 64, 334, 'AI autorouting for KiCad, Altium and EasyEDA.').style.fontSize = '17px';
    T(L, 'mut', 64, 360, 'See powered nets and EM hotspots before fab.').style.fontSize = '17px';
    B(L, 'btn pri', 64, 420, 196, null, 'Create free account'); const flip = B(L, 'btn', 272, 420, 160, null, 'Flip to side B');
    T(L, 'lab', 64, 640, 'Works with');
    let cx = 160; ['KiCad', 'Altium', 'EasyEDA', 'OrCAD', 'Eagle', 'IPC-2581'].forEach(t => { const c = B(L, 'chip', cx, 632, null, null, t); c.style.width = 'auto'; cx += t.length * 7.4 + 34; });
    const persp = h('div', 'abs', L); Object.assign(persp.style, { left: '660px', top: '128px', width: '640px', height: '480px', perspective: '1500px' });
    const tilt = h('div', 'abs', persp); Object.assign(tilt.style, { width: '640px', height: '468px', transformStyle: 'preserve-3d' });
    const b = Board(tilt, 0, 0, 640);
    const side = T(L, 'lab', 1210, 610, 'Side A · F.Cu'); side.style.color = 'var(--mute)';
    return p => {
      const fl = seg(p, .64, .84), sideB = seg(p, .735, .745, lin);
      tilt.style.transform = `rotateX(20deg) rotateY(${(-14 + 180 * fl + 28 * fl).toFixed(3)}deg)`;
      b.update({ frame: seg(p, 0, .14), parts: seg(p, .06, .3, lin), k: i => seg(p, .15 + RANK[i] * .011, .3 + RANK[i] * .011), power: seg(p, .4, .5), charge: p * 6, em: seg(p, .44, .56), sideB });
      press(flip, bump(p, .63, .025)); txt(flip, sideB > .5 ? 'Flip to side A' : 'Flip to side B'); txt(side, sideB > .5 ? 'Side B · B.Cu' : 'Side A · F.Cu'); op(side, seg(p, .3, .36, lin));
    };
  } });

/* 2 Account */
BEATS.push({ name: 'Account', len: 4.5, hold: .7, url: 'autorouting.app/signup',
  cam: p => [lerp(1.3, 1.16, seg(p, .7, 1)), 680, 362],
  build(L) {
    const tb = topbar(L); const chip = B(tb.bar, 'chip on mono', 1236, 13, 96, null, '500 cr'); chip.style.textAlign = 'center';
    const c = B(L, 'panel', 460, 108, 440, 508);
    T(c, 'h2', 36, 32, 'Create your account'); T(c, 'mut', 36, 72, 'Includes 500 free credits.').style.fontSize = '14px';
    T(c, 'lab', 36, 118, 'Username'); const f1 = B(c, 'field', 36, 140, 368, null, '');
    T(c, 'lab', 36, 206, 'Password'); const f2 = B(c, 'field mono', 36, 228, 368, null, '');
    T(c, 'lab', 36, 294, 'What do you design?'); B(c, 'field', 36, 316, 368, null, 'IoT and wireless boards');
    const go = B(c, 'btn pri', 36, 404, 368, 46, 'Create account'); go.style.lineHeight = '44px';
    return p => {
      txt(f1, typed('saiborg', seg(p, .1, .3, lin))); f1.style.borderColor = p > .08 && p < .32 ? '#dda488' : '#2e2e2f';
      txt(f2, typed('••••••••••••', seg(p, .36, .56, lin))); f2.style.borderColor = p > .34 && p < .58 ? '#dda488' : '#2e2e2f';
      press(go, bump(p, .7, .04)); op(chip, seg(p, .76, .86));
    };
  } });

/* 3 Upload */
BEATS.push({ name: 'Upload', len: 5.5, hold: .9, url: 'autorouting.app/projects/new',
  cam: p => { const k = seg(p, .42, .6), z = seg(p, .8, .95); return [lerp(lerp(1.2, 1.2, k), 1, z), lerp(lerp(400, 940, k), 680, z), lerp(350, 372, z)]; },
  build(L) {
    topbar(L, BAL);
    const dz = B(L, 'drop', 64, 96, 560, 300);
    const t1 = T(dz, 'h2', 0, 44, 'Drop your schematic'); t1.style.width = '560px'; t1.style.textAlign = 'center';
    const t2 = T(dz, 'mut', 0, 84, 'KiCad, Altium, EasyEDA, Eagle or IPC-2581'); t2.style.width = '560px'; t2.style.textAlign = 'center'; t2.style.fontSize = '14px';
    const fc = B(dz, 'fchip', 142, 140, 276, null, FILE);
    const pl = T(dz, 'lab', 40, 226, 'Parsing'); const m = B(dz, 'meter', 40, 250, 480); const mi = h('i', '', m);
    T(L, 'lab', 64, 424, 'Source tool'); B(L, 'field', 64, 446, 560, null, 'KiCad');
    const go = B(L, 'btn pri', 64, 526, 180, null, 'Estimate cost');
    const P = B(L, 'panel', 680, 96, 616, 560);
    T(P, 'lab', 24, 22, 'Parsed from ' + FILE);
    const cs = [['parts', COMPS.length], ['pads', PADS], ['nets', NETS.length]].map((c, i) => { const v = T(P, 'h1 num', 24 + i * 170, 50, '0'); T(P, 'mut mono', 24 + i * 170, 112, c[0]).style.fontSize = '12px'; return { v, n: c[1] }; });
    const hd = B(P, 'row', 24, 150, 568); hd.style.color = 'var(--mute)'; ['Ref', 'Value', 'Pads'].forEach((t, i) => { const sp = h('span', '', hd, t); if (i < 2) sp.style.left = [0, 120][i] + 'px'; else sp.style.right = '0'; });
    const rows = COMPS.slice(0, 10).map((c, i) => { const r = B(P, 'row', 24, 180 + i * 30, 568); h('span', '', r, c.id); const v = h('span', 'mut', r, c.t); v.style.left = '120px'; const n = h('span', 'num', r, String(c.pads)); n.style.right = '0'; return r; });
    const ft = T(P, '', 24, 504, `All ${COMPS.length} footprints matched. Board outline 50 × 32 mm found.`); ft.style.fontSize = '14px';
    return p => {
      const d = seg(p, .02, .22, easeOut); fc.style.transform = `translateY(${lerp(-230, 0, d).toFixed(2)}px)`; op(fc, seg(p, .02, .1, lin));
      dz.style.borderColor = p > .2 && p < .5 ? '#dda488' : '#2e2e2f';
      const par = seg(p, .26, .48, lin); mi.style.width = (par * 100).toFixed(2) + '%'; op(m, seg(p, .22, .26, lin)); op(pl, seg(p, .22, .26, lin)); txt(pl, par >= 1 ? 'Parsed' : 'Parsing');
      const cu = seg(p, .46, .68, easeOut); cs.forEach(c => { txt(c.v, String(Math.round(c.n * cu))); op(c.v, seg(p, .44, .48, lin)); });
      rows.forEach((r, i) => op(r, seg(p, .52 + i * .03, .58 + i * .03, lin))); op(hd, seg(p, .48, .52, lin));
      op(ft, seg(p, .84, .9, lin)); press(go, bump(p, .955, .03));
    };
  } });

/* 4 Estimate */
BEATS.push({ name: 'Estimate', len: 6.5, hold: .8, url: 'autorouting.app/projects/esp32-sensor-node/estimate',
  cam: p => [lerp(1, 1.05, seg(p, .3, .9)), 680, 372],
  build(L) {
    topbar(L, BAL);
    const A = B(L, 'panel', 64, 84, 600, 600);
    T(A, 'h3', 24, 22, 'Estimate for ' + FILE);
    T(A, 'lab', 24, 66, 'Copper layers'); ['2 layers', '4 layers', '6 layers'].forEach((t, i) => { const b = B(A, 'btn' + (i === 1 ? ' sel' : ''), 24 + i * 188, 88, 176, null, t); if (i === 1) Object.assign(b.style, { borderColor: '#dda488', background: '#2a2420', color: '#dda488' }); });
    T(A, 'lab', 24, 148, 'Route quality'); ['Fast', 'Balanced', 'Max'].forEach((t, i) => { const b = B(A, 'btn', 24 + i * 188, 170, 176, null, t); if (i === 1) Object.assign(b.style, { borderColor: '#dda488', background: '#2a2420', color: '#dda488' }); });
    const cb = B(A, 'abs', 24, 234, 18, 18); Object.assign(cb.style, { background: '#dda488', borderRadius: '4px' }); T(A, '', 54, 232, 'EM field simulation (+40%)').style.fontSize = '15px';
    const items = [[`${PADS} pads × 0.8`, EST.pads.toFixed(1)], [`${NETS.length} nets × 3`, String(EST.nets)], [`${COMPS.length} parts × 2`, String(EST.parts)], ['× 1.6 layers, × 1 quality', EST.sub + ' cr'], ['EM simulation', EST.emc + ' cr'], ['Total', EST.total + ' cr']];
    const rows = items.map((it, i) => { const r = B(A, 'row', 24, 286 + i * 36, 552, 36); r.style.lineHeight = '36px'; h('span', i === 5 ? '' : 'mut', r, it[0]); const v = h('span', 'num', r, it[1]); v.style.right = '0'; if (i === 5) r.style.color = '#fff'; return r; });
    const R = B(L, 'panel', 704, 84, 592, 600);
    T(R, 'lab', 24, 22, 'Your balance');
    const big = T(R, 'big', 24, 52, '0'); T(R, 'mut', 24, 140, `of ${BAL} cr`).style.fontSize = '20px';
    const m = B(R, 'meter', 24, 190, 544); const mi = h('i', '', m);
    const st = T(R, '', 24, 216, `You have enough credits. ${LEFT} cr left after this route.`); st.style.fontSize = '15px';
    const n1 = T(R, 'mut', 24, 262, 'Credits are held now and charged only if the route passes DRC.'); n1.style.fontSize = '13px';
    const n2 = T(R, 'mut', 24, 282, 'Re-routes after edits cost 8 cr each.'); n2.style.fontSize = '13px';
    const go = B(R, 'btn pri', 24, 340, 544, 48, `Generate route · ${EST.total} cr`); go.style.lineHeight = '46px';
    return p => {
      rows.forEach((r, i) => op(r, seg(p, .06 + i * .055, .12 + i * .055, lin)));
      const c = seg(p, .36, .62, easeOut); txt(big, String(Math.round(EST.total * c))); mi.style.width = (c * EST.total / BAL * 100).toFixed(2) + '%';
      op(st, seg(p, .62, .68, lin)); op(n1, seg(p, .66, .72, lin)); op(n2, seg(p, .66, .72, lin));
      go.classList.toggle('off', p < .66); press(go, bump(p, .93, .035));
    };
  } });

/* 5 Route */
const LOG = [`Loaded ${COMPS.length} footprints, ${NETS.length} nets, 4-layer stackup`, 'Placed keep-outs under antenna ANT', 'Routing power: VBUS, 3V3 at 0.5 mm', 'Routing USB_D+ / USB_D- as 90 Ω pair', 'Routing XTAL short, guarded by ground', 'Routing I²C, SWD, GPIO', 'Stitching vias to ground pour', 'Running DRC: 0 errors, 0 warnings', 'EM simulation: field map ready', `Done. ${EST.total} cr charged`];
const kRoute = (i, p, a, b) => { const step = (b - a) / (NETS.length + 2); return seg(p, a + RANK[i] * step, a + (RANK[i] + 3) * step); };
BEATS.push({ name: 'Route', len: 9, hold: .9, url: 'autorouting.app/projects/esp32-sensor-node/route',
  cam: p => { const k = seg(p, .08, .22) - seg(p, .66, .8); return [lerp(1, 1.42, k), lerp(680, 470, k) + 60 * Math.sin(p * 5) * k, lerp(372, 385, k)]; },
  build(L) {
    const tb = topbar(L, BAL);
    const b = Board(L, 40, 82, 840);
    const stt = T(L, 'h2', 920, 84, 'Routing…'); const m = B(L, 'meter', 920, 132, 400); const mi = h('i', '', m);
    const log = LOG.map((t, i) => { const n = T(L, 'mono', 920, 162 + i * 24, t); n.style.fontSize = '12px'; n.style.color = i === 9 ? 'var(--ink)' : 'var(--mute)'; return n; });
    const ks = [['Trace length', M0.len.toFixed(0) + ' mm'], ['Vias', String(M0.vias)], ['DRC errors', '0'], ['EM hotspot', M0.em + ' / 100']].map((q, i) => { const o = kpi(L, 920 + (i % 2) * 206, 428 + (i >> 1) * 86, 194, q[0]); o.v.textContent = q[1]; return o; });
    const go = B(L, 'btn pri', 920, 622, 194, null, 'Open in Studio'); const ex = B(L, 'btn', 1126, 622, 194, null, 'Export');
    return p => {
      const done = seg(p, .06, .72, lin);
      b.update({ k: i => kRoute(i, p, .08, .7), rat: i => 1 - kRoute(i, p, .08, .7), power: seg(p, .74, .8), charge: p * 9, em: seg(p, .76, .84) });
      mi.style.width = (done * 100).toFixed(2) + '%'; txt(stt, p >= .74 ? 'Routed' : 'Routing…');
      log.forEach((n, i) => op(n, seg(p, .05 + i * .074, .07 + i * .074, lin)));
      ks.forEach((o, i) => op(o.n, seg(p, .76 + i * .02, .82 + i * .02)));
      op(go, seg(p, .84, .88, lin)); op(ex, seg(p, .84, .88, lin)); press(go, bump(p, .96, .025));
      txt(tb.chip, (p >= .72 ? LEFT : BAL) + ' cr');
    };
  } });

/* 6 Studio */
const MOVES = [{ id: 'Y1', to: [66, 18], sel: .07, a: .12, b: .27, r0: .29, r1: .38 }, { id: 'U3', to: [74, 49], sel: .43, a: .48, b: .62, r0: .64, r1: .74 }];
const netsOf = id => NETS.map((n, i) => (n[0] === id || n[1] === id ? i : -1)).filter(i => i >= 0);
BEATS.push({ name: 'Studio', len: 13, hold: .8, url: 'autorouting.app/studio/esp32-sensor-node',
  cam: () => [1, 680, 372],
  build(L) {
    L.style.backgroundImage = 'none';
    const bar = B(L, 'bar', 0, 0, 1360, 52); bar.style.background = 'var(--panel)';
    B(bar, 'btn', 14, 6, 150, null, 'Back to project'); T(bar, '', 182, 16, 'esp32-sensor-node').style.cssText += 'font:600 15px var(--sans)';
    const ver = T(bar, 'mono mut', 340, 18, 'Studio · v1'); ver.style.fontSize = '12px';
    B(bar, 'btn', 748, 6, 70, null, 'Undo'); B(bar, 'btn off', 824, 6, 70, null, 'Redo'); B(bar, 'btn', 900, 6, 108, null, 'Rotate 90°');
    const cb = B(bar, 'abs', 1026, 17, 18, 18); Object.assign(cb.style, { background: '#dda488', borderRadius: '4px' }); T(bar, 'mono', 1052, 17, 'Auto re-route').style.fontSize = '13px';
    const save = B(bar, 'btn pri', 1250, 6, 96, null, 'Save v2');
    const left = B(L, 'abs', 0, 52, 180, 662); Object.assign(left.style, { background: 'var(--panel)', borderRight: '1px solid var(--line)' });
    T(left, 'lab', 16, 14, 'Parts');
    const pl = COMPS.map((c, i) => { const r = B(left, 'plist', 10, 36 + i * 29, 160); const a = h('span', '', r, c.id); a.style.left = '8px'; const v = h('span', 'mut', r, c.t); v.style.right = '8px'; return { r, v, id: c.id }; });
    T(left, 'lab', 16, 512, 'Layers'); ['F.Cu', 'B.Cu', 'Ratsnest'].forEach((t, i) => { const q = B(left, 'abs', 18, 538 + i * 26, 12, 12); Object.assign(q.style, { border: '1px solid #8e8e90', borderRadius: '3px', background: '#8e8e90' }); T(left, 'mono', 40, 535 + i * 26, t).style.fontSize = '12px'; });
    const b = Board(L, 206, 70, 790, 'FIG_03 · placement');
    const right = B(L, 'abs', 1020, 52, 340, 662); Object.assign(right.style, { background: 'var(--panel)', borderLeft: '1px solid var(--line)' });
    const nm = T(right, 'h2', 20, 18, 'Board'); const sub = T(right, 'mono mut', 20, 54, ''); sub.style.fontSize = '12px';
    const lx = T(right, 'lab', 20, 90, 'X mm'), ly = T(right, 'lab', 176, 90, 'Y mm'); const fx = B(right, 'field mono num', 20, 110, 144, null, ''), fy = B(right, 'field mono num', 176, 110, 144, null, '');
    const ln = T(right, 'lab', 20, 174, 'Connected nets');
    const nr = [0, 1, 2].map(i => { const r = B(right, 'row', 20, 196 + i * 30, 300); const a = h('span', '', r, ''), c = h('span', 'mut', r, ''), d = h('span', 'num', r, ''); c.style.left = '84px'; d.style.right = '0'; return { r, a, c, d }; });
    const la = T(right, 'lab', 20, 306, 'Against saved v1');
    const ks = ['Trace length', 'Crystal to MCU', 'EM hotspot', 'DRC errors'].map((t, i) => kpi(right, 20 + (i % 2) * 154, 328 + (i >> 1) * 84, 146, t));
    const c1 = B(right, 'chip on', 20, 506, null, null, 'All routed'); c1.style.width = 'auto'; const c2 = B(right, 'chip on', 126, 506, null, null, 'DRC clean'); c2.style.width = 'auto';
    const sb = B(L, 'abs', 0, 714, 1360, 30); Object.assign(sb.style, { background: 'var(--panel)', borderTop: '1px solid var(--line)' });
    T(sb, 'mono mut', 16, 7, 'Grid 0.5 mm').style.fontSize = '12px'; const rr = T(sb, 'mono mut', 130, 7, ''); rr.style.fontSize = '12px'; const bl = T(sb, 'mono mut', 330, 7, ''); bl.style.fontSize = '12px';
    const sv = TR(sb, 'mono', 16, 7, 'Saved as v2'); sv.style.fontSize = '12px'; sv.style.color = 'var(--cu)';
    return p => {
      const pos = {}, dirty = new Set(), kmap = {}; let sel = null, lift = 0, routes = 0;
      MOVES.forEach(mv => {
        const c = CMAP[mv.id], k = seg(p, mv.a, mv.b);
        pos[mv.id] = [Math.round(lerp(c.x, mv.to[0], k)), Math.round(lerp(c.y, mv.to[1], k))];
        if (p >= mv.sel) { sel = mv.id; lift = seg(p, mv.sel, mv.a) - seg(p, mv.b, mv.r0); }
        if (p > mv.a && p < mv.r1) netsOf(mv.id).forEach((i, j, arr) => { const kk = seg(p, mv.r0 + j * (mv.r1 - mv.r0) / (arr.length + 1), mv.r0 + (j + 2) * (mv.r1 - mv.r0) / (arr.length + 1)); kmap[i] = kk; if (kk < 1) dirty.add(i); });
        if (p >= mv.r1) routes++;
      });
      if (p > .8) lift = 0;
      /* smooth (unsnapped) positions for drawing, snapped ones for the readouts */
      const draw = {}; MOVES.forEach(mv => { const c = CMAP[mv.id], k = seg(p, mv.a, mv.b); draw[mv.id] = [lerp(c.x, mv.to[0], k), lerp(c.y, mv.to[1], k)]; });
      b.update({ pos: draw, k: i => (i in kmap ? kmap[i] : 1), rat: i => (i in kmap ? 1 - kmap[i] : 0), power: 1, charge: p * 13, sel, lift, em: 0 });
      pl.forEach(o => { const on = o.id === sel; o.r.classList.toggle('on', on); o.v.style.color = on ? '#dda488' : ''; });
      const saved = p >= .87, m = metrics(pos);
      if (sel) {
        const c = CMAP[sel]; txt(nm, sel); txt(sub, `${c.t} · ${c.fp}`); txt(fx, (pos[sel][0] * MM).toFixed(1)); txt(fy, (pos[sel][1] * MM).toFixed(1));
        const ns = netsOf(sel); nr.forEach((o, i) => { const ni = ns[i]; op(o.r, ni == null ? 0 : 1); if (ni == null) return; txt(o.a, NETS[ni][2]); txt(o.c, NETS[ni][0] === sel ? NETS[ni][1] : NETS[ni][0]);
          const un = dirty.has(ni); txt(o.d, un ? 'unrouted' : (m.r[ni].len * MM).toFixed(1) + ' mm'); o.d.style.color = un ? '#dda488' : ''; });
      } else { txt(nm, 'Board'); txt(sub, `50 × 32 mm · 4 layers · ${COMPS.length} parts`); nr.forEach(o => op(o.r, 0)); }
      [lx, ly, fx, fy, ln].forEach(n => op(n, sel ? 1 : 0));
      const act = MOVES.some(mv => p > mv.a && p < mv.b); fx.style.borderColor = fy.style.borderColor = act ? '#dda488' : '#2e2e2f';
      txt(la, saved ? 'Against saved v2' : 'Against saved v1');
      txt(ks[0].v, m.len.toFixed(0) + ' mm'); txt(ks[0].d, saved ? '' : delta(Math.round(m.len), Math.round(M0.len), 0));
      txt(ks[1].v, m.xd.toFixed(1) + ' mm'); txt(ks[1].d, saved ? '' : delta(m.xd, M0.xd, 1));
      txt(ks[2].v, String(m.em)); txt(ks[2].d, saved ? '' : delta(m.em, M0.em, 0));
      txt(ks[3].v, '0'); txt(ks[3].d, '');
      txt(c1, dirty.size ? `${dirty.size} unrouted` : 'All routed'); c2.style.left = (dirty.size ? 132 : 126) + 'px';
      txt(ver, saved ? 'Studio · v2' : (p > MOVES[0].a ? 'Studio · v1 draft' : 'Studio · v1'));
      txt(rr, `Re-routes ${routes} · ${routes * 8} cr`); txt(bl, `Balance ${LEFT - routes * 8} cr`);
      press(save, bump(p, .85, .02)); save.classList.toggle('off', p < MOVES[0].r1 || saved); op(sv, seg(p, .87, .9, lin));
    };
  } });

/* 7 Export */
const FMT = [['KiCad 8 board', '.kicad_pcb with nets and rules'], ['Altium Designer', '.PcbDoc via ASCII import'], ['EasyEDA Pro', '.json project'], ['Gerber + drill', 'RS-274X zip for fab'], ['ODB++', 'Single archive for fab'], ['IPC-2581', 'Open XML exchange']];
BEATS.push({ name: 'Export', len: 7, hold: .84, url: 'autorouting.app/projects/esp32-sensor-node/export',
  cam: () => [1, 680, 372],
  build(L) {
    topbar(L, LEFT - 16);
    T(L, 'lab', 64, 84, 'Format');
    FMT.forEach((f, i) => { const c = B(L, 'panel', 64 + (i % 2) * 232, 108 + (i >> 1) * 88, 220, 76); if (i === 0) { c.style.borderColor = '#dda488'; c.style.background = '#2a2420'; } T(c, '', 16, 14, f[0]).style.cssText += 'font:600 15px var(--sans)'; const d = T(c, 'mono mut', 16, 42, f[1]); d.style.fontSize = '11px'; });
    const persp = h('div', 'abs', L); Object.assign(persp.style, { left: '580px', top: '70px', width: '720px', height: '470px', perspective: '1800px' });
    const names = ['F.Cu', 'B.Cu', 'Edge.Cuts'];
    const layers = names.map((nmv, i) => { const w = h('div', 'abs', persp); Object.assign(w.style, { left: '90px', top: '50px', width: '540px', height: '395px', transformOrigin: '270px 197px' }); const b = Board(w, 0, 0, 540); return { w, b }; });
    const labs = names.map((nmv, i) => { const t = T(L, 'lab', 1236, 0, nmv); return t; });
    const fc = B(L, 'fchip', 765, 270, 350, null, OUT);
    const open = B(L, 'btn pri', 765, 340, 190, null, 'Open in KiCad'); const dl = B(L, 'btn', 967, 340, 148, null, 'Download');
    const lock = B(L, 'abs', 0, 0, 1360, 744); lock.style.background = '#000'; const lt = T(lock, 'lock', 0, 322, 'AutoRouting'); lt.style.width = '1360px'; lt.style.textAlign = 'center';
    return p => {
      const sep = seg(p, .1, .32) - seg(p, .52, .66), fold = seg(p, .62, .76);
      layers.forEach((o, i) => {
        const dy = (i - 1) * 118 * sep;
        o.w.style.transform = `translateY(${dy.toFixed(2)}px) rotateX(${(58 * sep).toFixed(2)}deg) rotateZ(${(-8 * sep).toFixed(2)}deg) scale(${lerp(1, .2, fold).toFixed(4)})`;
        op(o.w, 1 - seg(p, .68, .76, lin));
        const s0 = seg(sep, 0, .25, lin);
        if (i === 0) o.b.update({ B: 1 - s0, power: 1, charge: p * 7, hollow: s0 > .5, spec: 1 - s0, outline: s0 < .5 });
        if (i === 1) o.b.update({ F: 0, parts: 0, hollow: true, spec: 0, outline: false, labels: 0, sideB: 0 });
        if (i === 2) o.b.update({ F: 0, B: 0, parts: 0, spec: 1 });
        op(labs[i], seg(sep, .7, 1, lin)); labs[i].style.top = (262 + dy * .98) + 'px';
      });
      /* B.Cu layer only matters once the stack separates */
      op(layers[1].w, seg(sep, 0, .2, lin) * (1 - seg(p, .68, .76, lin))); op(layers[2].w, (sep > 0 ? 1 : 0) * (1 - seg(p, .68, .76, lin)));
      op(fc, seg(p, .7, .78)); fc.style.transform = `scale(${lerp(.9, 1, seg(p, .7, .8, easeOut)).toFixed(4)})`; fc.style.borderColor = p > .7 ? '#dda488' : '#2e2e2f';
      op(open, seg(p, .76, .8, lin)); op(dl, seg(p, .76, .8, lin)); press(open, bump(p, .87, .025));
      const lo = seg(p, .92, .97, lin); op(lock, lo); L.classList.toggle('locked', lo >= 1);
    };
  } });

/* ---------- stage: HUD + window ---------- */
const hudA = T(stage, 'hud', 120, 24, ''); const hudB = TR(stage, 'hud', 120, 24, 'esp32-sensor-node · 50 × 32 mm');
[[40, 20], [1549, 20], [40, 869], [1549, 869]].forEach(q => { const c = h('i', 'cross', stage); c.style.left = q[0] + 'px'; c.style.top = q[1] + 'px'; });
const win = h('div', '', stage); win.id = 'win';
const chrome = h('div', '', win); chrome.id = 'chrome'; [16, 34, 52].forEach(x => { h('i', '', chrome).style.left = x + 'px'; });
const url = h('div', '', chrome); url.id = 'url';
const view = h('div', '', win); view.id = 'view';
const SEGW = (1360 - 6 * 8) / BEATS.length;
let acc = 0;
BEATS.forEach((b, i) => {
  b.start = acc; acc += b.len;
  b.L = h('div', 'screen', view); b.render = b.build(b.L);
  const sg = h('div', 'seg', stage); Object.assign(sg.style, { left: (120 + i * (SEGW + 8)) + 'px', top: '860px', width: SEGW + 'px' }); b.fill = h('i', '', sg);
  b.label = T(stage, 'hud', 120 + i * (SEGW + 8), 870, b.name);
});
const TOTAL = acc;

function frame(t) {
  t = clamp(t, 0, TOTAL - 1e-4);
  let bi = BEATS.findIndex(b => t < b.start + b.len); if (bi < 0) bi = BEATS.length - 1;
  BEATS.forEach((b, i) => {
    const p = i === bi ? (t - b.start) / b.len : (i < bi ? 1 : 0);
    const fade = i === bi && i > 0 ? seg(p, 0, .5 / b.len, lin) : 1;   /* 0.5 s cross-fade in */
    const show = i === bi || (i === bi - 1 && fade < 1);
    b.L.style.visibility = show ? 'visible' : 'hidden'; b.L.style.opacity = i === bi ? fade : 1; b.L.style.zIndex = i === bi ? 2 : 1;
    if (show) {
      b.render(p);
      const c = b.cam(p), sc = c[0], tx = clamp(680 - c[1] * sc, 1360 - 1360 * sc, 0), ty = clamp(372 - c[2] * sc, 744 - 744 * sc, 0);
      b.L.style.transform = `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${sc.toFixed(4)})`;
    }
    b.fill.style.width = (clamp(p) * 100).toFixed(2) + '%'; b.label.style.color = i === bi ? '#ededed' : '';
  });
  txt(url, BEATS[bi].url); txt(hudA, `FIG_0${bi + 1} · 00${bi + 1} / 00${BEATS.length} · ${BEATS[bi].name}`);
}

/* ---------- time ---------- */
let now = 0, playing = false, last = 0;
window.seek = sec => { playing = false; now = sec; frame(now); return now; };
window.DEMO = { total: TOTAL, beats: BEATS.map(b => ({ name: b.name, start: b.start, len: b.len, hold: b.hold })) };
function fit() { const k = Math.min(innerWidth / 1600, innerHeight / 900); stage.style.transform = `scale(${k})`; }
addEventListener('resize', fit); fit();
function tick(ts) { if (playing) { now += Math.min(.1, (ts - last) / 1000); if (now >= TOTAL) now = 0; frame(now); } last = ts; requestAnimationFrame(tick); }
addEventListener('keydown', e => {
  if (e.key === ' ') { playing = !playing; e.preventDefault(); }
  const bi = BEATS.findIndex(b => now < b.start + b.len);
  if (e.key === 'ArrowRight') { const b = BEATS[Math.min(BEATS.length - 1, bi + 1)]; window.seek(b.start + b.len * b.hold); }
  if (e.key === 'ArrowLeft') { const b = BEATS[Math.max(0, bi - 1)]; window.seek(b.start + b.len * b.hold); }
});
stage.addEventListener('click', () => { playing = !playing; });
const still = /[?&]still/.test(location.search);
if (reduced || still) { const b = BEATS[0]; frame(b.start + b.len * b.hold); } else { playing = true; frame(0); }
document.fonts.ready.then(() => { frame(now); window.READY = true; });
requestAnimationFrame(tick);
})();
