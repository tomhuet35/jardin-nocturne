# sfx.py : tous les bruitages de Lumi TD, réunis dans un seul fichier (avec la table des positions)
import numpy as np, json, subprocess, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from synth import *

def A(*xs):
    n = max(x.shape[-1] for x in xs); out = np.zeros(n)
    for x in xs: out[:x.shape[-1]] += x
    return out
def st(x, p=0.0): return pan2(x, p) if x.ndim == 1 else x
def room(x, rt=.9, mix=.18): return reverb(st(x), rt, mix)
def phone(x, amt=.6, fc=220):
    """ajoute des harmoniques aux basses pour qu'on les entende sur un haut-parleur de téléphone"""
    lo = lp(x, fc, 2); h = hp(np.tanh(lo * 6) * .35, fc * .8, 2)
    return x + amt * h
def seq(items, d):
    """items : (temps, son mono ou stéréo, gain, pan)"""
    m = Mix(d)
    for it in items:
        t, s = it[0], it[1]; g = it[2] if len(it) > 2 else 1; p = it[3] if len(it) > 3 else 0
        m.add(s, t, g, p)
    return m.y
def sparkle(d=.5, n=6, lo='C6', hi='C8', g=.25, seed=1):
    r = np.random.default_rng(seed); items = []
    for i in range(n):
        f = hz(lo) * (hz(hi) / hz(lo)) ** r.random()
        items.append((r.random() * d * .7, glock(f, .35), g * (.6 + .4 * r.random()), r.uniform(-.6, .6)))
    return seq(items, d + .4)
def whoosh(d, f0, f1, q=1.2, amp=1.0, color='pink'):
    n = n_(d); x = noise(d, color); fc = glide(f0, f1, d)
    return amp * svf(x, fc, q, 'bp') * np.sin(np.linspace(0, np.pi, n)) ** 1.5
def boop(f0, f1, d, wave='sine', a=.004, r=None):
    f = glide(f0, f1, d); x = sine(f, d) if wave == 'sine' else tri(f, d)
    return x * env_ar(n_(d), a, r or d * .35)

S = {}
def sfx(name, vol=1.0):
    def deco(fn): S[name] = (fn, vol); return fn
    return deco

# ---------------- interface ----------------
@sfx('tap', .55)
def _(): return room(A(woodblock(1350, .08) * .8, boop(900, 1300, .05) * .25), .5, .1)
@sfx('back', .5)
def _(): return room(A(woodblock(820, .1) * .8, boop(700, 480, .07) * .25), .5, .1)
@sfx('open', .55)
def _(): return room(seq([(0, celesta(hz('G5'), .6), .6), (.07, celesta(hz('C6'), .8), .7), (0, whoosh(.25, 600, 2400, 1, .5), 1)], 1.0), 1.0, .25)
@sfx('error', .5)
def _(): return room(seq([(0, boop(392, 370, .13, 'tri'), .7), (.13, boop(311, 280, .2, 'tri'), .7)], .45), .6, .12)
@sfx('pick', .5)
def _(): return room(seq([(0, pluck(hz('A5'), .35, .7), .5), (0, whoosh(.12, 2000, 4000, 1.5, .35), 1)], .45), .6, .15)
@sfx('toggle', .5)
def _(): return room(seq([(0, woodblock(1100, .06), .7), (.05, woodblock(1500, .06), .6)], .2), .4, .1)

# ---------------- jeu : planter, améliorer, vendre ----------------
@sfx('plant', .75)
def _():
    thud = A(kick(.18, 170, 70, .9), lp(noise(.12, 'brown'), 400) * env_ar(n_(.12), .002, .04) * 1.5)
    soil = bp(noise(.09, 'pink'), 500, 2200) * env_ar(n_(.09), .002, .025)
    return room(seq([(0, phone(thud), .8), (0, soil, .45), (.06, glock(hz('C6'), .5), .35, -.2), (.12, glock(hz('E6'), .5), .35, 0), (.18, glock(hz('G6'), .7), .4, .2),
                     (.05, sparkle(.4, 5, 'C7', 'C8', .15, 3), 1)], 1.0), 1.0, .2)
@sfx('move', .5)
def _(): return room(seq([(0, boop(500, 900, .08), .5), (0, whoosh(.18, 900, 2500, 1, .4), 1)], .35), .5, .12)
@sfx('upgrade', .75)
def _():
    notes = ['C5', 'E5', 'G5', 'C6', 'E6']
    return room(seq([(i * .06, glock(hz(n), .6), .45, -.4 + i * .2) for i, n in enumerate(notes)] + [(.1, whoosh(.5, 800, 5000, .9, .45), 1), (.25, sparkle(.5, 8, 'C7', 'C8', .2, 4), 1)], 1.2), 1.2, .25)
@sfx('upgradeMax', .85)
def _():
    notes = ['C5', 'E5', 'G5', 'C6', 'E6', 'G6', 'C7']
    ch = A(*[bell(hz(n), 1.8) for n in ['C5', 'G5', 'E6']]) * .25
    return room(seq([(i * .055, glock(hz(n), .7), .4, -.6 + i * .2) for i, n in enumerate(notes)] + [(.38, ch, 1), (.1, whoosh(.7, 600, 6000, .8, .5), 1), (.35, sparkle(.9, 14, 'C7', 'C8', .2, 5), 1)], 2.2), 1.6, .3)
@sfx('sell', .6)
def _():
    return room(seq([(0, glock(hz('G6'), .4), .4), (.07, glock(hz('E6'), .4), .4), (.14, glock(hz('C6'), .5), .45), (0, whoosh(.35, 3000, 700, 1, .45), 1)], .8), .9, .2)
@sfx('buy', .7)
def _():
    return room(seq([(0, glock(hz('E6'), .4), .45), (.07, glock(hz('A6'), .6), .5), (.0, sparkle(.35, 6, 'E7', 'C8', .18, 6), 1)], .9), 1.0, .2)

# ---------------- vagues ----------------
@sfx('waveStart', .8)
def _():
    h = A(brass(hz('G4'), .28, .6) * .6, brass(hz('D5'), .28, .6) * .25)
    h2 = A(brass(hz('C5'), .7, .8) * .6, brass(hz('G5'), .7, .8) * .25, brass(hz('E5'), .7, .8) * .2)
    roll = sum(tom(140 + 10 * i, .3) * (.3 + .1 * i) for i in range(1))
    return room(seq([(0, h, .9, -.1), (.3, h2, .9, .1), (0, roll, .5), (.3, kick(.4, 100, 45), .5), (.3, sparkle(.6, 6, 'G6', 'G7', .12, 7), 1)], 1.4), 1.4, .25)
@sfx('waveDone', .75)
def _():
    m = [('C5', 0), ('E5', .1), ('G5', .2), ('C6', .3), ('G5', .45), ('C6', .55)]
    return room(seq([(t, marimba(hz(n), .7), .5, -.3 + i * .12) for i, (n, t) in enumerate(m)] + [(.55, bell(hz('C6'), 1.5), .25), (.55, sparkle(.6, 8, 'C7', 'C8', .15, 8), 1)], 1.8), 1.3, .25)
@sfx('dew', .55)
def _(): return room(seq([(0, boop(700, 1700, .09), .6), (.08, glock(hz('A6'), .5), .3), (.12, glock(hz('E7'), .4), .2)], .7), .9, .25)
@sfx('heal', .6)
def _(): return room(seq([(0, celesta(hz('E5'), 1.0), .5), (.08, celesta(hz('A5'), 1.0), .5), (.16, celesta(hz('C#6'), 1.2), .5), (0, pad([hz('A4'), hz('E5')], 1.0, .1, .5, 2500), .5)], 1.4), 1.3, .3)
@sfx('leak', .7)
def _():
    o = A(kick(.3, 140, 55, .9), lp(noise(.2, 'brown'), 300) * env_ar(n_(.2), .002, .06))
    return room(seq([(0, phone(o, .8), .8), (.04, boop(330, 300, .22, 'tri'), .45), (.24, boop(262, 235, .32, 'tri'), .45)], .7), .8, .15)

# ---------------- attaques des plantes ----------------
@sfx('luciole', .32)
def _(): return room(A(boop(1800, 2700, .07) * .6, glock(hz('E7'), .18) * .25), .5, .12)
@sfx('lanterne', .45)
def _():
    sw = sine(glide(220, 330, .35), .35) * env_ar(n_(.35), .06, .12)
    return room(seq([(0, sw, .5), (.02, celesta(hz('E6'), .5), .25, -.3), (.05, celesta(hz('B6'), .5), .2, .3), (0, whoosh(.35, 500, 1800, .8, .3), 1)], .7), .9, .25)
@sfx('lotus', .4)
def _(): return room(A(boop(280, 950, .09) * .8, boop(600, 1400, .05) * .2), .4, .12)
@sfx('bubble', .4)
def _():
    sp = bp(noise(.15), 1200, 5000) * env_ar(n_(.15), .001, .03)
    drops = seq([(.02, boop(1500, 2600, .04), .3), (.06, boop(1900, 3100, .035), .25)], .2)
    return room(seq([(0, sp, .5), (0, drops, 1)], .25), .5, .15)
@sfx('gland', .5)
def _(): return room(seq([(0, woodblock(380, .2), .8), (.0, kick(.2, 120, 60, .5), .6), (.02, bp(noise(.18, 'pink'), 800, 4000) * env_ar(n_(.18), .01, .05), .35)], .35), .6, .15)
@sfx('sniper', .45)
def _():
    whip = sine(glide(1600, 300, .1), .1) * env_ar(n_(.1), .001, .04)
    return room(seq([(0, whip, .6), (0, hp(noise(.06), 2500) * env_ar(n_(.06), .001, .015), .35)], .2), .4, .1)
@sfx('seedHit', .4)
def _(): return room(A(woodblock(950, .08) * .7, kick(.08, 220, 120, .3)), .4, .1)
@sfx('nuage', .45)
def _(): return room(seq([(0, whoosh(.55, 300, 1400, .9, 1.0), 1), (.08, whoosh(.45, 600, 2200, 1.4, .5), 1, .3)], .7), .9, .2)
@sfx('prisme', .4)
def _():
    z = sine(glide(1900, 3100, .22), .22) * env_ar(n_(.22), .002, .08)
    return room(seq([(0, z, .4), (0, bell(hz('E7'), .4), .2), (.01, bell(hz('B7'), .3), .12, .3)], .5), .7, .25)
@sfx('etoile', .45)
def _(): return room(seq([(0, glock(hz('G6'), .25), .35, -.2), (.035, glock(hz('C7'), .25), .35), (.07, glock(hz('E7'), .3), .35, .2), (0, whoosh(.18, 1500, 5000, 1, .25), 1)], .45), .7, .2)
@sfx('starHit', .5)
def _(): return room(seq([(0, boop(1200, 600, .06), .35), (0, sparkle(.25, 6, 'C7', 'C8', .25, 9), 1), (0, bp(noise(.1), 3000, 9000) * env_ar(n_(.1), .001, .03), .25)], .6), .7, .25)
@sfx('thorn', .5)
def _(): return room(seq([(0, hp(noise(.03), 3000) * env_ar(n_(.03), .001, .008), .5), (0, pluck(hz('E6'), .12, .9, .98), .35)], .15), .3, .08)
@sfx('frost', .5)
def _():
    r = np.random.default_rng(11)
    cr = seq([(r.random() * .3, hp(noise(.01), 4000) * env_ar(n_(.01), .0005, .002), .3 * r.random() + .1, r.uniform(-.7, .7)) for _ in range(28)], .5)
    return room(seq([(0, cr, 1), (.02, bell(hz('E7'), .7), .15, -.3), (.05, bell(hz('B7'), .6), .12, .3), (0, whoosh(.4, 4000, 9000, 1, .3), 1)], .9), 1.1, .3)
@sfx('hit', .26)
def _(): return room(A(bp(noise(.03), 2000, 6000) * env_ar(n_(.03), .001, .008), boop(900, 700, .03) * .3), .3, .06)

# ---------------- ombres ----------------
@sfx('pop', .5)
def _():
    pf = svf(noise(.2, 'pink'), glide(1600, 300, .2), 1.5, 'bp') * env_ar(n_(.2), .003, .06)
    return room(seq([(0, boop(520, 220, .12), .55), (0, pf, .8), (.03, glock(hz('A6'), .25), .12)], .4), .6, .15)
@sfx('popBig', .65)
def _():
    pf = svf(noise(.4, 'pink'), glide(1200, 150, .4), 1.2, 'bp') * env_ar(n_(.4), .004, .12)
    return room(seq([(0, phone(kick(.35, 120, 45, .8)), .7), (0, boop(400, 150, .25), .5), (0, pf, 1.0), (.05, sparkle(.4, 6, 'E6', 'E7', .15, 10), 1)], .8), .9, .2)
@sfx('bark', .6)
def _():
    r = np.random.default_rng(12)
    cr = seq([(r.random() * .12, woodblock(250 + r.random() * 500, .08), .4 * r.random() + .2, r.uniform(-.5, .5)) for _ in range(7)], .35)
    return room(seq([(0, cr, 1), (0, lp(noise(.25, 'brown'), 900) * env_ar(n_(.25), .001, .07), .7)], .45), .6, .15)
@sfx('split', .5)
def _(): return room(seq([(0, boop(600, 300, .1), .5, -.3), (.09, boop(700, 350, .1), .5, .3)], .3), .5, .15)
@sfx('gel', .55)
def _():
    up = whoosh(.35, 800, 4000, 1.2, .6)
    return room(seq([(0, up, 1), (.3, S['frost'][0](), .9)], 1.2), .6, .1)
@sfx('dim', .5)
def _():
    dn = whoosh(.9, 1500, 200, .8, .8)
    dr = phone(pad([hz('C3'), hz('G3')], .9, .3, .4, 900) * .6)
    return room(seq([(0, dn, 1), (0, dr, 1)], 1.3), 1.4, .3)
@sfx('bossAppear', .9)
def _():
    dr = phone(pad([hz('D2'), hz('A2'), hz('D3'), hz('A3')], 2.6, .9, 1.0, 1300, .008, 4) * 1.4, .8)
    th = phone(lp(noise(2.2, 'brown'), 200) * env_ar(n_(2.2), .02, .7) * 2.0, .8)
    crack = bp(noise(.35), 300, 4000) * env_ar(n_(.35), .001, .07)
    hit = phone(A(timpani(hz('D2'), 1.8) * .9, timpani(hz('A1'), 1.8) * .5), .9)
    stab = A(*[brass(hz(n), 1.4, .5) for n in ['D3', 'A3', 'D4', 'F4']]) * .35
    return room(seq([(0, dr, .7), (.1, crack, .6), (.1, th, .8), (.9, hit, .8), (.9, stab, .9), (1.5, bell(hz('D4'), 2.0), .3), (1.5, bell(hz('A4'), 2.0), .15)], 3.2), 2.2, .3)
@sfx('bossDie', .9)
def _():
    up = whoosh(1.0, 300, 6000, .8, .8)
    ch = sum(bell(hz(n), 2.2) for n in ['C5', 'E5', 'G5', 'C6']) * .2
    return room(seq([(0, S['popBig'][0](), 1), (.15, up, 1), (.7, ch, 1), (.7, sparkle(1.2, 20, 'C6', 'C8', .2, 13), 1), (.7, phone(kick(.5, 90, 40, .9)), .5)], 3.0), 2.0, .3)

# ---------------- fins de partie et récompenses ----------------
@sfx('win', .95)
def _():
    mel = [('C5', 0, .2), ('E5', .18, .2), ('G5', .36, .2), ('C6', .54, .5), ('G5', .95, .18), ('C6', 1.12, 1.4)]
    items = [(t, glock(hz(n), 1.0), .4) for n, t, d in mel] + [(t, marimba(hz(n) / 2, .8), .35) for n, t, d in mel]
    items += [(1.12, bell(hz('C6'), 2.2), .3), (1.12, pad([hz('C4'), hz('E4'), hz('G4'), hz('C5')], 2.0, .05, 1.2, 2500), .6)]
    items += [(1.1, sparkle(1.2, 16, 'C7', 'C8', .18, 14), 1), (0, kick(.3, 100, 50), .4), (.54, kick(.3, 100, 50), .4), (1.12, kick(.5, 90, 40), .5), (1.12, triangle_inst(1.5), .6)]
    return room(seq(items, 3.4), 1.6, .3)
@sfx('lose', .8)
def _():
    mel = [('G4', 0), ('E4', .32), ('D4', .64), ('C4', .96)]
    items = [(t, musicbox(hz(n), 1.4), .5) for n, t in mel]
    items += [(.96, pad([hz('A3'), hz('C4'), hz('E4')], 1.8, .3, 1.0, 1400), .5), (.96, celesta(hz('C5'), 1.6), .2)]
    return room(seq(items, 3.0), 1.8, .3)
@sfx('star', .75)
def _(): return room(seq([(0, glock(hz('C6'), 1.0), .5), (0, bell(hz('C7'), .8), .15), (.02, sparkle(.3, 5, 'C7', 'C8', .15, 15), 1)], 1.1), 1.0, .25)
@sfx('reward', .6)
def _(): return room(seq([(0, glock(hz('B5'), .4), .45), (.08, glock(hz('E6'), .7), .5), (.06, sparkle(.4, 6, 'E7', 'C8', .15, 16), 1)], .9), 1.0, .25)
@sfx('gift', .8)
def _():
    gl = [(i * .045, celesta(hz(n), .7), .35, -.6 + i * .15) for i, n in enumerate(['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6', 'G6'])]
    ch = sum(bell(hz(n), 2.0) for n in ['C5', 'E5', 'G5', 'C6']) * .2
    return room(seq([(0, whoosh(.4, 400, 3000, 1, .5), 1)] + gl + [(.45, ch, 1), (.45, sparkle(1.0, 14, 'C7', 'C8', .18, 17), 1)], 2.4), 1.6, .3)
@sfx('mission', .7)
def _(): return room(seq([(0, bell(hz('G5'), 1.0), .35), (.12, bell(hz('C6'), 1.3), .4), (.12, sparkle(.4, 6, 'C7', 'C8', .15, 18), 1)], 1.5), 1.2, .25)
@sfx('trophy', .85)
def _():
    h = lambda n, d: A(brass(hz(n), d, .8) * .5, glock(hz(n), d) * .3)
    return room(seq([(0, h('C5', .18), 1), (.16, h('G5', .18), 1), (.32, h('C6', .9), 1), (.32, bell(hz('E6'), 1.5), .25), (.32, sparkle(.8, 12, 'C7', 'C8', .18, 19), 1), (.32, kick(.4, 90, 45), .4)], 1.8), 1.4, .3)

# ---------------- histoire ----------------
@sfx('blip', .18)
def _(): return A(sine(620, .035), .3 * sine(1240, .035)) * env_ar(n_(.035), .003, .012)
@sfx('rise', .7)
def _():
    arp = [(i * .1, celesta(hz(n), .8), .3, -.5 + i * .12) for i, n in enumerate(['C5', 'E5', 'G5', 'B5', 'D6', 'E6', 'G6', 'B6', 'D7'])]
    return room(seq([(0, whoosh(1.4, 250, 4500, .9, .7), 1)] + arp + [(.6, sparkle(1.0, 14, 'C7', 'C8', .15, 20), 1)], 2.4), 1.8, .35)
@sfx('thunder', .85)
def _():
    cr = bp(noise(.25), 400, 5000) * env_ar(n_(.25), .001, .04)
    rum = phone(lp(noise(2.4, 'brown'), 220) * env_ar(n_(2.4), .05, .8) * 2.2, .9)
    return room(seq([(0, cr, .7), (.05, rum, 1.0), (.25, lp(noise(1.2, 'brown'), 120) * env_ar(n_(1.2), .1, .3) * 1.5, .6, .3)], 3.0), 2.5, .3)
@sfx('flash', .75)
def _():
    sw = whoosh(.5, 2000, 8000, .8, .6)
    ch = sum(bell(hz(n), 1.4) for n in ['E6', 'G#6', 'B6']) * .2
    return room(seq([(0, sw, 1), (.15, ch, 1), (.1, sparkle(.6, 16, 'C7', 'C8', .2, 21), 1)], 1.8), 1.6, .35)
@sfx('smoke', .65)
def _(): return room(seq([(0, whoosh(1.6, 1800, 250, .7, 1.0, 'brown'), 1), (.2, whoosh(1.2, 900, 200, 1, .5), 1, -.3)], 2.0), 1.8, .3)
@sfx('joy', .85)
def _():
    ch = pad([hz('D4'), hz('F#4'), hz('A4'), hz('D5')], 2.8, .3, 1.4, 2600) * 1.2
    mel = [(i * .14, celesta(hz(n), 1.4), .35) for i, n in enumerate(['A5', 'D6', 'F#6', 'A6'])]
    return room(seq([(0, ch, .8)] + mel + [(.4, bell(hz('D6'), 2.4), .25), (.3, sparkle(1.6, 18, 'D7', 'D8', .15, 22), 1)], 3.4), 2.0, .35)

@sfx('grillon', .3)
def _():
    items = []
    for k in range(3):
        n = n_(.045); t = np.arange(n) / SR
        pulse = np.sin(2 * np.pi * 4300 * t) * (np.sin(np.pi * np.arange(n) / n) ** 2) * (1 + .5 * np.sin(2 * np.pi * 180 * t))
        items.append((k * .075, pulse, .7))
    return room(seq(items + [(.42, it[1], .45) for it in items[:2]], .7), .8, .2)

# ---------------- assemblage ----------------
def build(out_mp3, out_json):
    gap = .12; parts = []; table = {}
    marker = np.zeros(n_(.3)); i0 = n_(.2); m = n_(.02); marker[i0:i0 + m] = .9 * np.sin(2 * np.pi * 2000 * np.arange(m) / SR)
    pos = len(marker) / SR + gap; parts.append(np.stack([marker, marker])); parts.append(np.zeros((2, n_(gap))))
    for name, (fn, vol) in S.items():
        y = st(fn()); y = y - y.mean(axis=1, keepdims=True)
        # coupe le silence de fin, fondu court
        e = np.max(np.abs(y), axis=0); k = len(e) - 1
        while k > 0 and e[k] < 1e-3: k -= 1
        y = y[:, :k + n_(.02)]; nr = min(y.shape[1], n_(.02)); y[:, -nr:] *= np.linspace(1, 0, nr)
        y = y / (np.max(np.abs(y)) + 1e-9) * .89 * vol
        d = y.shape[1] / SR; table[name] = [round(pos, 4), round(d, 4)]
        parts.append(y); parts.append(np.zeros((2, n_(gap)))); pos += d + gap
    full = np.concatenate(parts, axis=1)
    pcm = (np.clip(full.T, -1, 1) * 32767).astype('<i2').tobytes()
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '112k', out_mp3], input=pcm, check=True)
    wav = out_mp3.replace('.mp3', '.wav'); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', wav], input=pcm, check=True)
    json.dump({'marker': .2, 'sounds': table}, open(out_json, 'w'), indent=0)
    print(len(table), 'sons,', round(pos, 1), 's')

if __name__ == '__main__':
    build(sys.argv[1], sys.argv[2])
