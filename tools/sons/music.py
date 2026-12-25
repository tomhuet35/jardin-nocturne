# music.py : les 5 musiques de Lumi TD, en boucle sans coupure (chaque fichier = une boucle + 2 s de recouvrement)
import numpy as np, subprocess, sys, os, json
sys.path.insert(0, os.path.dirname(__file__))
from synth import *

X = 2.0   # recouvrement ajouté en fin de fichier, pour enchaîner la boucle en fondu
r = np.random.default_rng(5)
_cache = {}
def cached(fn, f, d, *a):
    k = (fn.__name__, round(f, 3), round(d, 3), a)
    if k not in _cache: _cache[k] = fn(f, d, *a)
    return _cache[k]

CH = {  # accords : notes (sans octave), basse
    'C': ['C', 'E', 'G'], 'Cm': ['C', 'Eb', 'G'], 'D': ['D', 'F#', 'A'], 'Dm': ['D', 'F', 'A'], 'E': ['E', 'G#', 'B'], 'Em': ['E', 'G', 'B'],
    'F': ['F', 'A', 'C'], 'G': ['G', 'B', 'D'], 'Gm': ['G', 'Bb', 'D'], 'A': ['A', 'C#', 'E'], 'Am': ['A', 'C', 'E'], 'Bb': ['Bb', 'D', 'F'],
    'Bm': ['B', 'D', 'F#'], 'F#': ['F#', 'A#', 'C#'], 'F#m': ['F#', 'A', 'C#'], 'C#m': ['C#', 'E', 'G#'], 'C7': ['C', 'E', 'G', 'Bb'], 'G7': ['G', 'B', 'D', 'F'], 'E7': ['E', 'G#', 'B', 'D'],
}
def tone(name, octv): return hz(f'{name}{octv}')
def chord_f(ch, octv=3): return [tone(n, octv + (1 if i and NOTE[n[0]] < NOTE[CH[ch][0][0]] else 0)) for i, n in enumerate(CH[ch])]

class Song:
    def __init__(self, bpm, beats_per_bar, bars):
        self.b = 60 / bpm; self.bpb = beats_per_bar; self.bars = bars
        self.L = bars * beats_per_bar * self.b; self.ev = []
    def at(self, bar, beat=0): return (bar * self.bpb + beat) * self.b
    def note(self, inst, f, bar, beat, dur, vel=1.0, pan=0.0, hum=True, *a):
        self.ev.append((self.at(bar, beat) + (r.normal(0, .006) if hum else 0), inst, f, dur * self.b, vel * (r.uniform(.88, 1.0) if hum else 1), pan, a))
    def raw(self, t, sound, vel=1.0, pan=0.0): self.ev.append((t, None, sound, 0, vel, pan, ()))
    def melody(self, inst, start_bar, line, vel=1.0, pan=0.0, octave_shift=0, gate=1.0):
        """line : liste de (note ou None, durée en temps)"""
        pos = 0.0
        for n, d in line:
            if n is not None:
                f = hz(n) * 2 ** octave_shift
                self.note(inst, f, start_bar, pos, d * gate, vel, pan)
            pos += d
    def render(self, rt=2.2, mix=.25, lpf=5500):
        total = 2 * self.L + X + 1
        m = Mix(total + rt)
        for k in range(3):
            off = k * self.L
            for t, inst, f, d, vel, pan, a in self.ev:
                tt_ = t + off
                if tt_ > total: continue
                y = f if inst is None else cached(inst, f, max(d, .05), *a)
                m.add(y, tt_, vel, pan)
        y = reverb(m.y, rt, mix, lpf)
        s0 = int(round(self.L * SR)); s1 = s0 + int(round((self.L + X) * SR))
        return y[:, s0:s1]

def ring(f, d): return musicbox(f, max(d, 1.4))
def harp(f, d): return pluck(f, max(d, 1.2), .45, .997)
def pizz(f, d): return pluck(f, .5, .7, .99)
def mari(f, d): return marimba(f, max(d, .6))
def cel(f, d): return celesta(f, max(d, 1.2))
def glk(f, d): return glock(f, max(d, 1.0))
def flu(f, d): return flute(f, d)
def bas(f, d): return bass(f, d)
def brs(f, d): return brass(f, d, .7)
def padc(f, d): return f   # placeholder (accords rendus à part)

def chords(song, prog, octv=3, vel=.35, kind='pad', cut=1600):
    for i, ch in enumerate(prog):
        fs = chord_f(ch, octv); d = song.bpb * song.b + .4
        y = pad(fs, d, .5, .6, cut) if kind == 'pad' else strings(fs, d, .35, .5, cut + 600)
        song.raw(song.at(i), y, vel, 0)

# ================= 1. Accueil : berceuse du jardin (fa majeur, 3/4) =================
def song_menu():
    s = Song(84, 3, 32)
    prog = ['F', 'C', 'Dm', 'Bb', 'F', 'Gm', 'C', 'C7', 'F', 'Am', 'Bb', 'F', 'Gm', 'C', 'F', 'C7'] * 2
    mel = [('C5', 2), ('A4', 1), ('G4', 2), ('C5', 1), ('A4', 2), ('F4', 1), ('D5', 2), ('C5', 1),
           ('A4', 1), ('C5', 1), ('F5', 1), ('D5', 2), ('Bb4', 1), ('E5', 1), ('D5', 1), ('C5', 1), ('G4', 3),
           ('C5', 2), ('A4', 1), ('E5', 2), ('C5', 1), ('D5', 1), ('C5', 1), ('Bb4', 1), ('A4', 2), ('F4', 1),
           ('G4', 1), ('Bb4', 1), ('D5', 1), ('C5', 1), ('D5', 1), ('E5', 1), ('F5', 3), (None, 1), ('G4', 1), ('Bb4', 1)]
    harm = [('A4', 2), ('F4', 1), ('E4', 2), ('G4', 1), ('F4', 2), ('D4', 1), ('Bb4', 2), ('A4', 1),
            ('F4', 1), ('A4', 1), ('C5', 1), ('Bb4', 2), ('G4', 1), ('C5', 1), ('Bb4', 1), ('A4', 1), ('E4', 3),
            ('A4', 2), ('F4', 1), ('C5', 2), ('A4', 1), ('Bb4', 1), ('A4', 1), ('G4', 1), ('F4', 2), ('C4', 1),
            ('D4', 1), ('G4', 1), ('Bb4', 1), ('A4', 1), ('Bb4', 1), ('C5', 1), ('A4', 3), (None, 1), ('E4', 1), ('G4', 1)]
    s.melody(ring, 0, mel, .55, .1)
    s.melody(ring, 16, mel, .5, .1)
    s.melody(cel, 16, harm, .22, -.25)
    for i, ch in enumerate(prog):
        ns = CH[ch]; root = ns[0]
        arp = [tone(root, 3), tone(ns[2], 3) if NOTE[ns[2][0]] > NOTE[root[0]] else tone(ns[2], 4), tone(root, 4), tone(ns[1], 4) if NOTE[ns[1][0]] > NOTE[root[0]] else tone(ns[1], 5), tone(root, 4), tone(ns[2], 4) if NOTE[ns[2][0]] > NOTE[root[0]] else tone(ns[2], 5)]
        for j, f in enumerate(arp): s.note(harp, f, i, j * .5, 1.5, .3 if j else .38, (-.3 + j * .12))
        s.note(bas, tone(root, 2), i, 0, 2.6, .35)
        if i % 4 == 0: s.note(glk, tone(root, 6), i, 0, 2, .08, .4)
    chords(s, prog, 3, .28, 'pad', 1400)
    return s.render(2.6, .3)

# ================= 2. Jardins (monde 1) : le jardin des lucioles (do majeur, 4/4) =================
def song_jardin():
    s = Song(104, 4, 32)
    A = ['C', 'G', 'Am', 'F', 'C', 'F', 'G', 'G']; A2 = ['C', 'G', 'Am', 'F', 'C', 'F', 'G', 'C']
    B = ['F', 'G', 'Em', 'Am', 'Dm', 'G', 'C', 'C']; B2 = ['F', 'G', 'E', 'Am', 'F', 'G', 'C', 'G7']
    prog = A + A2 + B + B2
    mA = [('E5', 1), ('G5', 1), ('C6', 1.5), ('B5', .5), ('A5', 1), ('G5', 1), ('D5', 2), ('E5', 1), ('C5', .5), ('D5', .5), ('E5', 1), ('A5', 1),
          ('G5', 1), ('F5', 1), ('C5', 2), ('E5', .5), ('F5', .5), ('G5', 1), ('E5', 1), ('C5', 1), ('A5', 1), ('G5', .5), ('F5', .5), ('A5', 2),
          ('G5', 1), ('F5', 1), ('E5', 1), ('D5', 1), ('D5', 2), (None, 2)]
    mA2 = mA[:-6] + [('B5', 1), ('A5', 1), ('G5', 1), ('D5', 1), ('C6', 3), (None, 1)]
    mB = [('A5', 2), ('G5', 1), ('F5', 1), ('G5', 2), ('D5', 2), ('E5', 1), ('G5', 1), ('B5', 2), ('A5', 2), ('E5', 2),
          ('F5', 1), ('E5', 1), ('D5', 1), ('F5', 1), ('G5', 2), ('D5', 2), ('E5', 1), ('D5', 1), ('C5', 2), ('G4', 2), (None, 2)]
    mB2 = [('A5', 1), ('C6', 1), ('A5', 1), ('F5', 1), ('G5', 1), ('B5', 1), ('D6', 2), ('B5', 2), ('G#5', 2), ('A5', 2), ('E5', 1), ('C5', 1),
           ('F5', 1), ('A5', 1), ('C6', 1), ('A5', 1), ('G5', 2), ('F5', 1), ('D5', 1), ('C5', 2), ('E5', 1), ('G5', 1), ('F5', 1), ('D5', 1), ('B4', 1), ('G4', 1)]
    s.melody(flu, 0, mA, .42, .05, gate=.92); s.melody(flu, 8, mA2, .42, .05, gate=.92)
    s.melody(cel, 16, mB, .36, -.1); s.melody(flu, 16, mB, .2, .2, gate=.9)
    s.melody(flu, 24, mB2, .42, .05, gate=.92); s.melody(glk, 24, mB2, .1, .3, 1)
    for i, ch in enumerate(prog):
        ns = CH[ch]; root = ns[0]; fs = chord_f(ch, 4); lo = tone(root, 4)
        pat = [lo, fs[2], lo * 2, fs[2], fs[1] * 2, fs[2], lo * 2, fs[2]]
        light = 16 <= i < 24
        for j, f in enumerate(pat): s.note(mari, f, i, j * .5, .5, (.2 if j % 2 else .27) * (.7 if light else 1), -.35 + .1 * (j % 4))
        s.note(pizz, tone(root, 2), i, 0, 1, .55); s.note(pizz, fs[2] / 2, i, 2, 1, .45)
        if not light: s.note(pizz, tone(root, 3), i, 3.5, .5, .3)
        for j in range(8): s.raw(s.at(i, j * .5), shaker(.07, .5 if j % 2 else .3), .5 if not light else .3, .3)
        if not light:
            s.raw(s.at(i, 0), kick(.3, 95, 48, .9), .55); s.raw(s.at(i, 2), kick(.3, 95, 48, .9), .45)
            for b in (1, 3): s.raw(s.at(i, b), woodblock(1400, .07), .12, -.4)
        if i % 4 == 3: s.note(cel, tone(root, 6), i, 3, 1, .1, .5)
    chords(s, prog, 3, .2, 'pad', 1500)
    return s.render(1.8, .22)

# ================= 3. Monde 2 : la nuit des étoiles (si mineur / ré majeur, 4/4) =================
def song_etoiles():
    s = Song(96, 4, 32)
    p1 = ['Bm', 'G', 'D', 'A', 'Bm', 'G', 'Em', 'F#']; p2 = ['G', 'A', 'F#m', 'Bm', 'Em', 'A', 'D', 'D']
    prog = p1 + p2 + p1 + p2
    m1 = [('F#5', 1.5), ('E5', .5), ('D5', 1), ('B4', 1), ('D5', 2), ('E5', 1), ('F#5', 1), ('A5', 2), ('F#5', 1), ('D5', 1), ('E5', 3), ('C#5', 1),
          ('D5', 1), ('F#5', 1), ('B5', 1.5), ('A5', .5), ('G5', 2), ('F#5', 1), ('E5', 1), ('E5', 1), ('G5', 1), ('B5', 1), ('A5', 1), ('C#6', 2), ('A#5', 2)]
    m2 = [('B5', 2), ('D6', 1), ('B5', 1), ('A5', 2), ('C#6', 1), ('A5', 1), ('F#5', 2), ('A5', 1), ('C#6', 1), ('B5', 3), ('F#5', 1),
          ('G5', 1.5), ('F#5', .5), ('E5', 1), ('G5', 1), ('A5', 1), ('B5', 1), ('C#6', 1), ('E6', 1), ('D6', 3), ('A5', 1), ('F#5', 2), (None, 2)]
    s.melody(cel, 0, m1, .42, .1); s.melody(cel, 8, m2, .42, .1)
    s.melody(cel, 16, m1, .4, .1); s.melody(glk, 16, m1, .1, -.3, 1); s.melody(cel, 24, m2, .4, .1); s.melody(glk, 24, m2, .1, -.3, 1)
    for i, ch in enumerate(prog):
        ns = CH[ch]; root = ns[0]; fs = chord_f(ch, 3)
        seq16 = [fs[0], fs[1], fs[2], fs[0] * 2, fs[1] * 2, fs[2] * 2, fs[0] * 4, fs[2] * 2]
        for j in range(16): s.note(harp, seq16[j % 8], i, j * .25, 1, .16 + (.06 if j % 4 == 0 else 0), -.5 + (j % 8) * .12)
        s.note(bas, tone(root, 2), i, 0, 3.5, .4)
        s.raw(s.at(i, 0), kick(.35, 90, 45, .8), .32)
        for b in (1, 3): s.raw(s.at(i, b), brush(.22, .5), .28, .25)
        if i % 4 == 0: s.raw(s.at(i, 0), triangle_inst(1.4), .12, .5)
    chords(s, prog, 3, .3, 'str', 2000)
    return s.render(2.4, .3)

# ================= 4. Boss (ré mineur, 4/4, plus rapide) =================
def song_boss():
    s = Song(126, 4, 16)
    prog = ['Dm', 'Dm', 'Bb', 'A', 'Dm', 'Dm', 'Gm', 'A', 'Bb', 'C', 'Dm', 'Dm', 'Bb', 'Gm', 'A', 'A']
    m1 = [('D4', 1), ('F4', .5), ('A4', .5), ('D5', 2), ('C5', 1), ('A4', 1), ('F4', 2), ('Bb4', 1), ('D5', 1), ('F5', 2), ('E5', 3), (None, 1),
          ('D5', 1), ('F5', .5), ('A5', .5), ('D6', 2), ('C6', 1), ('A5', 1), ('F5', 2), ('G5', 1), ('Bb5', 1), ('D6', 2), ('C#6', 2), ('A5', 2)]
    m2 = [('F5', 2), ('D5', 2), ('E5', 2), ('G5', 2), ('A5', 3), ('F5', 1), ('D5', 4), ('D5', 2), ('F5', 2), ('G5', 2), ('Bb5', 2), ('A5', 4), ('E5', 2), ('C#5', 2)]
    s.melody(brs, 0, m1, .38, .1, gate=.9); s.melody(glk, 0, m1, .1, -.3, 1)
    s.melody(cel, 8, m2, .4, .15); s.melody(brs, 8, m2, .25, -.1, -1, .95)
    for i, ch in enumerate(prog):
        ns = CH[ch]; root = ns[0]; fs = chord_f(ch, 3)
        pat = [fs[0], fs[0] * 2, fs[2], fs[0] * 2, fs[1] * 2, fs[2], fs[0] * 2, fs[2]]
        for j, f in enumerate(pat): s.note(pizz, f, i, j * .5, .5, .3 if j % 2 else .4, -.3 + .08 * j)
        s.note(bas, tone(root, 2), i, 0, 1.8, .45); s.note(bas, tone(root, 2), i, 2, 1.8, .4)
        s.raw(s.at(i, 0), kick(.35, 100, 45, 1), .55); s.raw(s.at(i, 2), kick(.35, 100, 45, 1), .45)
        for j in range(8): s.raw(s.at(i, j * .5), shaker(.06, .45), .4 if j % 2 else .25, .3)
        if i % 4 == 3:
            for k, b in enumerate([2, 2.5, 3, 3.25, 3.5, 3.75]): s.raw(s.at(i, b), tom(200 - k * 18, .35), .4, -.3 + k * .12)
        if i % 4 == 0: s.raw(s.at(i, 0), timpani(tone(root, 2), 1.5), .5)
    chords(s, prog, 3, .3, 'str', 1800)
    return s.render(1.6, .22)

# ================= 5. Histoire (la majeur, lent) =================
def song_histoire():
    s = Song(72, 4, 16)
    prog = ['A', 'E', 'F#m', 'D', 'A', 'D', 'E', 'E', 'F#m', 'C#m', 'D', 'A', 'Bm', 'E', 'A', 'E']
    mel = [('E5', 2), ('C#5', 2), ('B4', 2), ('E5', 2), ('C#5', 3), ('A4', 1), ('F#5', 2), ('E5', 2), ('E5', 1), ('C#5', 1), ('A4', 2), ('D5', 2), ('F#5', 2),
           ('G#5', 2), ('E5', 2), (None, 4), ('A5', 2), ('F#5', 2), ('G#5', 2), ('E5', 2), ('F#5', 2), ('A5', 2), ('E5', 4), ('D5', 2), ('F#5', 2), ('E5', 2), ('G#5', 2), ('A5', 4), (None, 4)]
    s.melody(cel, 0, mel, .38, .1)
    for i, ch in enumerate(prog):
        ns = CH[ch]; root = ns[0]; fs = chord_f(ch, 3)
        seq8 = [fs[0], fs[1], fs[2], fs[0] * 2, fs[1] * 2, fs[2], fs[1], fs[2] / 2 * 2]
        for j, f in enumerate(seq8): s.note(harp, f, i, j * .5, 2, .2 + (.06 if j == 0 else 0), -.4 + j * .1)
        s.note(bas, tone(root, 2), i, 0, 3.8, .3)
        if i == 7: s.melody(glk, 7, [('B5', 1), ('G#5', 1), ('E5', 1), ('B4', 1)], .12, .4)
    chords(s, prog, 3, .34, 'str', 1700)
    return s.render(2.8, .34)

SONGS = {'menu': song_menu, 'jardin': song_jardin, 'etoiles': song_etoiles, 'boss': song_boss, 'histoire': song_histoire}
def write(name, y, outdir, br='96k'):
    y = master(y, .86, 1.3)
    pcm = (np.clip(y.T, -1, 1) * 32767).astype('<i2').tobytes()
    out = os.path.join(outdir, f'musique-{name}.mp3')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'libmp3lame', '-b:a', br, out], input=pcm, check=True)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', out.replace('.mp3', '.wav')], input=pcm, check=True)
    return y.shape[1] / SR - X

if __name__ == '__main__':
    outdir = sys.argv[1]; names = sys.argv[2:] or list(SONGS)
    info = {}
    for n in names:
        _cache.clear(); y = SONGS[n](); info[n] = round(write(n, y, outdir), 4); print(n, info[n], 's')
    json.dump(info, open(os.path.join(outdir, 'musiques.json'), 'w'))
