const Q = new URLSearchParams(location.search);
const cv = document.getElementById('c'), g = cv.getContext('2d');
await Promise.all([document.fonts.load('400 40px Newsreader'), document.fonts.load('600 40px Newsreader'), document.fonts.load('700 40px Newsreader')]);
const film = await import('./film.js');
window.DUR = film.DUR; window.SHOTS = film.SHOT_LIST; window.EV = film.events(); window.TEXTS = film.texts;
window.render = t => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; film.render(g, t, Q); };
window.READY = true;
