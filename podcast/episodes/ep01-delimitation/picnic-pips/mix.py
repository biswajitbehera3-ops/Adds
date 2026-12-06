#!/usr/bin/env python3
"""Same Kids, New Lines — foley only (music is added in the episode mix). Reads out/events.json, writes the mix wav.
usage: python mix.py events.json out.wav"""
import json, sys, os
import numpy as np
LIB = os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar'))
sys.path.insert(0, os.path.join(LIB, 'core', 'audio'))
import sfx
from sfx import SR, add, t_, env_exp, noise, bp, lp, hp, norm

ev = json.load(open(sys.argv[1])); ev = ev.get('ev', ev) if isinstance(ev, dict) else ev; DUR = 46.0
buf = np.zeros((int(DUR * SR) + SR, 2), np.float32)
rng = np.random.default_rng(3)

def pen(d):
    """a felt-tip pen drawing a line on paper: band-limited scratch with a slow wobble"""
    n = bp(noise(d), 1800, 6000) * (0.55 + 0.45 * np.sin(2 * np.pi * 7 * t_(d) + 1.3) ** 2)
    e = np.minimum(1, t_(d) / .04) * np.minimum(1, (d - t_(d)) / .08)
    return norm(n * e) * .5

def chime(f0, v=1.0, d=1.4):
    tt = t_(d); x = sum(a * np.sin(2 * np.pi * f0 * m * tt) * env_exp(d, tau) for m, a, tau in [(1, 1, .5), (2, .35, .3), (3, .15, .18)])
    return norm(x) * v

room = lp(noise(DUR), 400) * .006
buf[:len(room), 0] += room; buf[:len(room), 1] += room
for e in ev:
    t, ty, g, pan = e['t'], e['type'], e.get('g', .6), e.get('pan', 0)
    if ty == 'pop':    add(buf, sfx.pop(.5) * (1.06 if e.get('team') == 'Z' else .94), t, g * .55, pan)
    elif ty == 'step': add(buf, lp(sfx.step(.5), 2600), t, g * .35, pan)
    elif ty == 'pen':  add(buf, pen(e['d']), t, g * .5, 0)
    elif ty == 'verdict':
        f = 784 if e['win'] == 'Z' else 587
        if e.get('slow'): add(buf, lp(sfx.whoosh(1.2, .6), 1500), t - .9, .35, .3)
        add(buf, chime(f, .8), t, g * .55, pan)
    elif ty == 'tally':  add(buf, sfx.thump(.7, 90), t, .5, 0); add(buf, chime(1046, .6), t + .05, .4, 0)
    elif ty == 'wipe':   add(buf, sfx.whoosh(e['d'], .7), t, .45, 0)
    elif ty == 'note':   add(buf, sfx.click(1.2, .5), t, .35, 0)
    elif ty == 'end':    [add(buf, chime(f, .5, 2.2), DUR - 2.0 + i * .06, .35, (i - 1) * .3) for i, f in enumerate([523, 659, 784])]
out = sfx.limit(buf, .9)
import wave
w = wave.open(sys.argv[2], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.clip(out, -1, 1) * 32767).astype('<i2').tobytes()); w.close()
print('mix:', sys.argv[2])
