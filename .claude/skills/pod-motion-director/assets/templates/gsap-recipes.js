/* pod-motion-director · GSAP recipes for the 13 animation principles.
 * Paste the functions you need into a HyperFrames scene AFTER gsap.min.js and after `tl` (the paused root timeline)
 * exists. Every function schedules onto `tl` at absolute time `t` (seconds) so the scene stays seekable.
 * Numbers follow references/02-animation-principles.md. Deterministic only: no Math.random — use rng() below.
 */

// Seeded random (deterministic renders). rng() -> [0,1)
function makeRng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const rng = makeRng(7);

// 2 · ANTICIPATION — a small move opposite to the main move, 0.12–0.18 s, just before `t`.
function windUp(tl, sel, t, { dx = 0, dy = 12, rot = -1, scale = 0.98, dur = 0.15 } = {}) {
  tl.to(sel, { x: `+=${dx}`, y: `+=${dy}`, rotation: `+=${rot}`, scale, duration: dur, ease: 'power2.out' }, t - dur);
}

// 3 + 6 + 5 · EASE + ARC + FOLLOW-THROUGH — fly in on a curve, overshoot the rotation, settle.
// from: {x,y,rot} offsets relative to the final position (final = x:0,y:0).
function arcIn(tl, sel, t, { fromX = 700, fromY = 120, lift = -90, rot = 3, dur = 0.55 } = {}) {
  tl.set(sel, { opacity: 1, x: fromX, y: fromY, rotation: rot + 10 }, t);
  tl.to(sel, { x: 0, duration: dur, ease: 'power3.out' }, t);                       // x: fast then slow
  tl.to(sel, { keyframes: [{ y: lift, duration: dur * 0.45, ease: 'power2.out' },   // y: up…
                           { y: 0, duration: dur * 0.55, ease: 'power2.in' }] }, t); // …then down = an arc
  tl.to(sel, { rotation: -rot * 0.8, duration: dur, ease: 'power3.out' }, t);        // overshoot past 0
  tl.to(sel, { rotation: 0, duration: 0.35, ease: 'back.out(2.2)' }, t + dur);       // settle
}

// 3 · EXIT — faster than the entrance, accelerating out.
function exitOut(tl, sel, t, { x = -500, y = 0, dur = 0.25 } = {}) {
  tl.to(sel, { x: `+=${x}`, y: `+=${y}`, opacity: 0, duration: dur, ease: 'power3.in' }, t);
}

// 4 + 9 + 11 · STAMP — rise (anticipation), stretch while falling, squash on impact, elastic settle,
// ink spatter + paper bounce (secondary action). `paper` = element under the stamp (optional).
function stamp(tl, sel, t, { rot = -8, paper = null, spatter = null } = {}) {
  tl.set(sel, { opacity: 0, scale: 1.6, rotation: rot, yPercent: -50, xPercent: -50, y: -60 }, 0);
  tl.to(sel, { opacity: 1, y: -100, duration: 0.14, ease: 'power2.out' }, t - 0.32);                  // rise
  tl.to(sel, { y: 0, scaleY: 1.18, scaleX: 0.9, duration: 0.18, ease: 'power4.in' }, t - 0.18);       // stretch-fall
  tl.to(sel, { scaleY: 0.82, scaleX: 1.14, duration: 0.06, ease: 'none' }, t);                        // squash
  tl.to(sel, { scaleY: 1, scaleX: 1, scale: 1, duration: 0.5, ease: 'elastic.out(1,0.45)' }, t + 0.06); // settle
  if (paper) tl.fromTo(paper, { y: 0 }, { keyframes: [{ y: 4, duration: 0.05 }, { y: 0, duration: 0.25, ease: 'back.out(3)' }], immediateRender: false }, t);
  if (spatter) tl.fromTo(spatter, { opacity: 0, scale: 0.6 }, { opacity: 0.85, scale: 1, duration: 0.12, ease: 'power2.out', immediateRender: false }, t);
}

// 10 + 4 · COUNTER — slow in / slow out, then a 1.12× pop on landing. Element shows integers.
function counter(tl, sel, t, from, to, { dur = 1.2, fmt = (n) => Math.round(n).toLocaleString('en-IN') } = {}) {
  const el = document.querySelector(sel); const o = { v: from };
  tl.set(el, { textContent: fmt(from) }, 0);
  tl.to(o, { v: to, duration: dur, ease: 'power2.inOut', onUpdate: () => { el.textContent = fmt(o.v); } }, t);
  tl.fromTo(el, { scale: 1 }, { keyframes: [{ scale: 1.12, duration: 0.1, ease: 'power2.out' }, { scale: 1, duration: 0.3, ease: 'back.out(2)' }], immediateRender: false }, t + dur);
}

// 8 · STRAIGHT AHEAD — highlighter wipe over a clipping line (element = absolutely placed yellow bar, width 0).
function highlight(tl, sel, t, width, { dur = 0.6 } = {}) {
  tl.fromTo(sel, { width: 0 }, { width, duration: dur, ease: 'power2.inOut', immediateRender: false }, t);
}

// 8 · STRAIGHT AHEAD — draw an SVG path/line/circle like a pen (underline, circle around a word).
function drawOn(tl, sel, t, { dur = 0.6 } = {}) {
  document.querySelectorAll(sel).forEach((p) => {
    const L = p.getTotalLength ? p.getTotalLength() : 1000;
    p.style.strokeDasharray = L;
    tl.fromTo(p, { strokeDashoffset: L }, { strokeDashoffset: 0, duration: dur, ease: 'power1.inOut', immediateRender: false }, t);
  });
}

// 1 + 10 · DOT FIELD FILL — dots take a colour in story order. `dots` = NodeList/array of elements.
function fillDots(tl, dots, t, color, { each = 0.006, reverse = false } = {}) {
  const arr = Array.from(dots); if (reverse) arr.reverse();
  tl.to(arr, { backgroundColor: color, scale: 1, duration: 0.18, ease: 'power2.out', stagger: each }, t);
}

// 7 · STAGING — dim everything except the hero (use a paper-coloured veil element #dim above the board,
// below the hero; or pass the non-hero selectors).
function stageOn(tl, veil, t, { amount = 0.32, dur = 0.25 } = {}) { tl.to(veil, { opacity: amount, duration: dur, ease: 'power2.out' }, t); }
function stageOff(tl, veil, t, { dur = 0.3 } = {}) { tl.to(veil, { opacity: 0, duration: dur, ease: 'power2.inOut' }, t); }

// 1 + 3 · CAMERA — slow drift for the whole board, plus a punch-in on the hero.
function cameraDrift(tl, cam, t, dur, { from = 1, to = 1.04 } = {}) {
  tl.fromTo(cam, { scale: from }, { scale: to, duration: dur, ease: 'none', immediateRender: false }, t);
}
function punchIn(tl, cam, t, { scale = 1.18, x = 0, y = 0, dur = 0.6 } = {}) {
  tl.to(cam, { scale, x, y, duration: dur, ease: 'power2.inOut' }, t);
}

// 11 · EXAGGERATION — the one big hit per chapter: decaying 6-step shake + yellow flash.
function chapterHit(tl, cam, t, { amp = 14, flash = null } = {}) {
  const steps = [1, -0.8, 0.6, -0.4, 0.25, 0];
  steps.forEach((k, i) => tl.to(cam, { x: amp * k, y: -amp * k * 0.6, duration: 0.04, ease: 'none' }, t + i * 0.04));
  if (flash) tl.fromTo(flash, { opacity: 0.2 }, { opacity: 0, duration: 0.35, ease: 'power2.out', immediateRender: false }, t);
}

// TRANSITION — light-leak flash, ≤ 6 frames (Dhruv signature; once per chapter max). `leak` = full-frame
// div with a yellow→red radial gradient, mix-blend-mode: screen.
function lightLeak(tl, leak, t, { frames = 6, fps = 30 } = {}) {
  const d = frames / fps;
  tl.fromTo(leak, { opacity: 0, xPercent: -20 }, { opacity: 1, xPercent: 0, duration: d * 0.4, ease: 'power2.out', immediateRender: false }, t);
  tl.to(leak, { opacity: 0, xPercent: 20, duration: d * 0.6, ease: 'power2.in' }, t + d * 0.4);
}

// WHO — name tag pops on (scaleX from the left edge, then the second line).
function nameTag(tl, tag, sub, t) {
  tl.fromTo(tag, { scaleX: 0, transformOrigin: '0% 50%', opacity: 1 }, { scaleX: 1, duration: 0.3, ease: 'expo.out', immediateRender: false }, t);
  if (sub) tl.fromTo(sub, { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.25, ease: 'power3.out', immediateRender: false }, t + 0.15);
}

// TITLE — word-by-word type-on (wrap each word in <span>; pass the span selector, e.g. '#title span').
// Hold = 0.5 s + 0.3 s per word after. (No template-literal selectors: the HyperFrames bundler rejects them.)
function typeWords(tl, spansSel, t, { each = 0.09 } = {}) {
  const words = document.querySelectorAll(spansSel);
  tl.fromTo(words, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.25, ease: 'power3.out', stagger: each, immediateRender: false }, t);
  return t + words.length * each + 0.5 + 0.3 * words.length; // suggested earliest exit time
}

// 12 · SOLID FORM — one shadow recipe; lifted objects get a bigger shadow (call with lift 0..1).
function shadowFor(lift = 0) {
  const k = 1 + lift; return `${16 * k}px ${20 * k}px ${30 * k}px rgba(17,20,24,${0.28 - 0.06 * lift})`;
}
