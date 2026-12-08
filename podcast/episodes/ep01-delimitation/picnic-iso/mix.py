#!/usr/bin/env python3
"""Same Kids, New Lines (isometric) — light foley + soft vibraphone notes (music bed comes from the episode mix).
usage: python mix.py events.json out.wav"""
import json, sys, os, wave
import numpy as np
LIB = os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar'))
sys.path.insert(0, os.path.join(LIB, 'core', 'audio'))
import sfx
from sfx import SR, add, t_, env_exp, noise, bp, lp, norm
d = json.load(open(sys.argv[1])); ev = d.get('ev', d) if isinstance(d, dict) else d; DUR = 47.0
buf = np.zeros((int(DUR * SR) + SR, 2), np.float32)
def tone(f, d=1.2, tau=.45, parts=((1, 1), (4, .12), (2.76, .2))):   # vibraphone-ish
    tt = t_(d); return norm(sum(a * np.sin(2 * np.pi * f * m * tt) * env_exp(d, tau / (1 + (m > 1))) for m, a in parts))
def chalk(d):
    n = bp(noise(d), 2200, 7000) * (.5 + .5 * np.sin(2 * np.pi * 9 * t_(d)) ** 2)
    e = np.minimum(1, t_(d) / .05) * np.minimum(1, (d - t_(d)) / .1); return norm(n * e) * .5
PENT = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5]
bed = lp(noise(DUR), 300) * .004; buf[:len(bed), 0] += bed; buf[:len(bed), 1] += bed   # playground air
ci = 0
for e in ev:
    t, ty = e['t'], e['type']
    if ty == 'char': ci += 1; f = PENT[ci % len(PENT)]; add(buf, tone(f, .9, .3), t, .14 if not e.get('accent') else .22, 0); (e.get('accent') and add(buf, tone(f * 2, .7, .2), t, .1, 0))
    elif ty == 'step': add(buf, lp(sfx.step(.4), 2400), t, .12, 0)
    elif ty == 'pop': add(buf, sfx.pop(.5), t, .22, 0)
    elif ty == 'chalk': add(buf, chalk(e['d']), t, .35, 0)
    elif ty == 'verdict': f = 659.25 if e['win'] == 'Z' else 493.88; add(buf, tone(f, 1.6, .6), t, .3, 0); add(buf, tone(f * 1.5, 1.6, .6), t + .04, .18, 0)
    elif ty == 'tally': [add(buf, tone(f, 2.0, .8), t + i * .05, .22, 0) for i, f in enumerate([392.0, 493.88, 587.33])]
    elif ty == 'rub': add(buf, lp(sfx.whoosh(e['d'], .5), 1800), t, .3, 0)
    elif ty == 'mark': add(buf, tone(880, 1.0, .35), t, .2, 0)
    elif ty == 'whoosh': add(buf, sfx.whoosh(1.6, .5), t, .3, 0)
    elif ty == 'end': [add(buf, tone(f, 3.0, 1.2), t + i * .07, .2, (i - 1) * .3) for i, f in enumerate([261.63, 329.63, 392.0, 523.25])]
out = sfx.limit(buf, .9)
w = wave.open(sys.argv[2], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out, -1, 1) * 32767).astype('<i2').tobytes()); w.close()
print('mix:', sys.argv[2])
