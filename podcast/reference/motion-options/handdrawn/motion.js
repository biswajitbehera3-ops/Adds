// Hand-drawn EP01 boards, animated: every mark draws itself at the pace of a pen.
// window.show(i) picks board i (1-4); window.setT(t) poses it at time t seconds (deterministic, frame-exact).
const INK = '#1E1E22', Y = 'rgba(226,188,63,.85)', YS = 'rgba(226,188,63,1)', G2 = 'rgba(80,80,92,.32)';
const ink = {stroke: INK, strokeWidth: 3.2, roughness: 1.6, bowing: 1.2, seed: 7};
const DUR = {b1: 7.5, b2: 8.8, b3: 7.6, b4: 8.6};
const ITEMS = {b1: [], b2: [], b3: [], b4: []};
const ease = (p) => 1 - Math.pow(1 - p, 3);
const clamp = (x) => Math.max(0, Math.min(1, x));

// A(): add a rough.js drawing to board b, drawn between t and t+d
function A(b, node, t, d = 0.6) {
  document.getElementById('s' + b.slice(1)).appendChild(node);
  const paths = [...node.querySelectorAll('path')].map((p) => {
    const filled = p.getAttribute('fill') && p.getAttribute('fill') !== 'none' && (p.getAttribute('stroke') === 'none' || !p.getAttribute('stroke'));
    const len = filled ? 0 : p.getTotalLength();
    if (!filled) { p.style.strokeDasharray = len + ' ' + len; }
    return {p, len, filled};
  });
  ITEMS[b].push({kind: 'svg', paths, t, d});
}

function build() {
  const rc = (n) => rough.svg(document.getElementById('s' + n));
  // ---- 1 HOOK: 543 -> 816
  {const r = rc(1); let t = 0.5;
    A('b1', r.line(105, 150, 560, 140, {stroke: Y, strokeWidth: 22, roughness: 2, seed: 3}), 0.6, 0.5);
    for (let k = 0; k < 5; k++) { const rad = 120 + k * 28, n = 14 + k * 4; for (let i = 0; i <= n; i++) { const a = Math.PI * (i / n);
      A('b1', r.circle(470 - Math.cos(a) * rad, 560 - Math.sin(a) * rad, 13, {fill: G2, fillStyle: 'solid', stroke: 'none', seed: i + k * 40}), 0.9 + (i / n) * 0.7 + k * 0.08, 0.15); } }
    A('b1', r.path('M 760 470 C 860 420, 930 420, 1010 470', {stroke: INK, strokeWidth: 9, roughness: 1.4, seed: 5}), 2.4, 0.6);
    A('b1', r.path('M 985 440 L 1018 474 L 978 500', {stroke: INK, strokeWidth: 9, roughness: 1.2, seed: 6}), 2.95, 0.25);
    for (let k = 0; k < 7; k++) { const rad = 190 + k * 34, n = 20 + k * 5; for (let i = 0; i <= n; i++) { const a = Math.PI * (i / n);
      A('b1', r.circle(1240 - Math.cos(a) * rad, 575 - Math.sin(a) * rad, 15, {fill: Y, fillStyle: 'solid', stroke: 'none', seed: 300 + i + k * 50}), 3.0 + (i / n) * 1.0 + k * 0.07, 0.15); } }
    A('b1', r.ellipse(1240, 430, 560, 260, {stroke: '#C7961A', strokeWidth: 6, roughness: 2.2, seed: 9}), 4.3, 0.7);
    A('b1', r.path('M 1480 790 C 1510 790, 1530 785, 1555 775', {stroke: INK, strokeWidth: 3, roughness: 1.5, seed: 11}), 5.5, 0.2);
  }
  // ---- 2 THEN vs NOW
  {const r = rc(2);
    A('b2', r.line(960, 120, 960, 860, {stroke: INK, strokeWidth: 3, roughness: 2.5, seed: 2}), 0.3, 0.8);
    const people = (x0, y0, cols, rows, fill, t0, span) => { const N = cols * rows; let j = 0;
      for (let rr = 0; rr < rows; rr++) for (let c = 0; c < cols; c++) { const x = x0 + c * 46, y = y0 + rr * 70, tt = t0 + (j++ / N) * span;
        A('b2', r.circle(x, y, 22, {...ink, strokeWidth: 2.4, fill, fillStyle: 'hachure', hachureGap: 5, seed: j}), tt, 0.25);
        A('b2', r.path(`M ${x - 17} ${y + 42} Q ${x} ${y + 8} ${x + 17} ${y + 42} Z`, {...ink, strokeWidth: 2.4, fill, fillStyle: 'hachure', hachureGap: 5, seed: j + 500}), tt + 0.08, 0.25); } };
    people(200, 260, 12, 4, G2, 0.6, 1.2);
    people(1050, 240, 17, 5, 'rgba(226,188,63,.9)', 3.4, 1.6);
    A('b2', r.line(1140, 800, 1590, 795, {stroke: Y, strokeWidth: 26, roughness: 2, seed: 4}), 6.4, 0.4);
    A('b2', r.ellipse(1300, 772, 150, 88, {stroke: '#D23B32', strokeWidth: 5, roughness: 2.4, seed: 8}), 6.0, 0.5);
  }
  // ---- 3 EVERY STATE +50%
  {const r = rc(3); const d = [['Uttar Pradesh', 80, 120], ['Maharashtra', 48, 72], ['West Bengal', 42, 63], ['Bihar', 40, 60], ['Tamil Nadu', 39, 59], ['Karnataka', 28, 42]];
    const x0 = 560, k = 8.6; let html = '';
    A('b3', r.line(105, 145, 980, 135, {stroke: Y, strokeWidth: 20, roughness: 2, seed: 3}), 0.7, 0.5);
    A('b3', r.line(x0, 240, x0, 1010, {stroke: INK, strokeWidth: 4, roughness: 1.5, seed: 4}), 1.3, 0.5);
    d.forEach(([n, a, b], i) => { const y = 260 + i * 125, tg = 1.6 + i * 0.3, ty = 3.6 + i * 0.35;
      A('b3', r.rectangle(x0, y, a * k, 72, {...ink, fill: G2, fillStyle: 'hachure', hachureAngle: -41, hachureGap: 7, seed: 20 + i}), tg, 0.5);
      A('b3', r.rectangle(x0 + a * k, y, (b - a) * k, 72, {...ink, fill: YS, fillStyle: 'solid', roughness: 1.8, seed: 40 + i}), ty, 0.45);
      html += `<div class="t" data-t="${tg - 0.1}" data-d="0.5" style="left:120px;top:${y + 6}px;font-size:46px">${n}</div>`
        + `<div class="n" data-t="${tg + 0.3}" data-d="0.3" style="left:${x0 + a * k + 24}px;top:${y + 10}px;font-size:46px" data-hide="${ty}">${a}</div>`
        + `<div class="n" data-t="${ty + 0.3}" data-d="0.45" style="left:${x0 + b * k + 24}px;top:${y + 10}px;font-size:46px">${a} → <b style="font-family:K;color:#1E1E22">${b}</b></div>`; });
    document.getElementById('lab3').innerHTML = html;
  }
  // ---- 4 CLAIM CHECK
  {const r = rc(4);
    A('b4', r.line(105, 150, 700, 140, {stroke: Y, strokeWidth: 20, roughness: 2, seed: 3}), 0.7, 0.5);
    A('b4', r.rectangle(420, 190, 520, 840, {...ink, strokeWidth: 5, seed: 5}), 0.6, 0.8);
    A('b4', r.rectangle(445, 235, 470, 40, {stroke: 'none', fill: 'rgba(37,170,100,.45)', fillStyle: 'solid', seed: 6}), 1.3, 0.3);
    A('b4', r.rectangle(455, 240, 440, 250, {...ink, fill: 'rgba(37,170,100,.18)', fillStyle: 'solid', seed: 7}), 1.35, 0.4);
    A('b4', r.path('M 950 370 C 1000 360, 1040 350, 1090 330', {stroke: INK, strokeWidth: 4, seed: 8}), 4.0, 0.3);
    A('b4', r.line(1110, 610, 1810, 600, {stroke: Y, strokeWidth: 22, roughness: 2, seed: 9}), 6.9, 0.4);
  }
  // HTML elements
  for (const b of Object.keys(ITEMS)) document.querySelectorAll('#' + b + ' [data-t]').forEach((el) => {
    const cls = el.className; ITEMS[b].push({kind: cls === 'st' ? 'pop' : cls === 'stamp' ? 'stamp' : cls === 'tape' ? 'fade' : 'write',
      el, t: +el.dataset.t, d: +el.dataset.d, hide: el.dataset.hide ? +el.dataset.hide : null, base: el.style.transform || ''}); });
}

let cur = 'b1';
window.show = (i) => { document.querySelectorAll('.b').forEach((e) => (e.style.display = 'none')); cur = 'b' + i; document.getElementById(cur).style.display = 'block'; window.setT(0); return DUR[cur]; };
window.setT = (t) => {
  for (const it of ITEMS[cur]) {
    const p = clamp((t - it.t) / it.d), e = ease(p);
    if (it.kind === 'svg') for (const q of it.paths) {
      if (q.filled) q.p.style.opacity = e; else { q.p.style.strokeDashoffset = q.len * (1 - p); q.p.style.opacity = p > 0 ? 1 : 0; } }
    else if (it.kind === 'write') { it.el.style.clipPath = `inset(-20% ${100 - p * 100}% -20% -2%)`; it.el.style.opacity = p > 0 ? 1 : 0;
      if (it.hide !== null) it.el.style.opacity = t >= it.hide ? 0 : it.el.style.opacity; }
    else if (it.kind === 'pop') { const s = p <= 0 ? 0 : 1 + 0.12 * Math.sin(Math.min(p, 1) * Math.PI) ; it.el.style.opacity = p > 0 ? 1 : 0;
      it.el.style.transform = `${it.base} scale(${p >= 1 ? 1 : 0.6 + 0.4 * e + 0.12 * Math.sin(p * Math.PI)})`; }
    else if (it.kind === 'stamp') { it.el.style.opacity = p > 0 ? 0.88 * Math.min(1, p * 3) : 0; it.el.style.transform = `${it.base} scale(${2.2 - 1.2 * ease(p)})`; }
    else { it.el.style.opacity = e; }
  }
  // camera: slow push-in across the board
  const D = DUR[cur], z = 1.0 + 0.04 * clamp(t / D);
  document.getElementById(cur).style.transform = `scale(${z})`;
};
document.fonts.ready.then(() => { build(); window.show(1); window.READY = true; });
