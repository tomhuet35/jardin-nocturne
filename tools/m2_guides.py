# Croquis des 15 niveaux du Monde 2 (carte 720 x 420 unités, image 1536 x 1024 qui couvre y de -30 à 450)
import json, math, numpy as np
from PIL import Image, ImageDraw
K = 1536/720; OY = 30
Im = lambda x, y: (x*K, (y + OY)*K)
def smooth(P, n=14):
    P = [P[0]] + P + [P[-1]]; out = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = map(np.array, P[i-1:i+3])
        for t in np.linspace(0, 1, n, endpoint=False):
            out.append(.5*((2*p1) + (-p0 + p2)*t + (2*p0 - 5*p1 + 4*p2 - p3)*t*t + (-p0 + 3*p1 - 3*p2 + p3)*t**3))
    out.append(np.array(P[-2])); return [tuple(map(float, q)) for q in out]
# tracés : entrée à gauche, sortie à droite ; la sortie d'un niveau est à la hauteur de l'entrée du suivant
L = {
 16: [(-30,300),(110,300),(170,180),(260,140),(330,220),(380,330),(470,360),(550,270),(600,200),(670,240),(750,300)],
 17: [(-30,300),(90,230),(200,170),(300,190),(330,290),(300,370),(420,390),(520,340),(560,240),(630,220),(750,330)],
 18: [(-30,330),(80,340),(140,250),(130,160),(210,120),(270,180),(270,290),(320,370),(400,370),(440,280),(430,170),(500,130),(570,170),(590,280),(660,330),(750,330)],
 19: [(-30,330),(120,370),(250,330),(290,220),(240,150),(340,120),(450,160),(470,260),(560,340),(670,330),(750,280)],
 20: [(-30,280),(80,280),(150,190),(250,150),(360,170),(380,270),(290,330),(330,390),(470,380),(560,300),(620,250),(750,260)],
 21: [(-30,260),(100,250),(170,330),(280,370),(380,320),(390,220),(330,150),(420,110),(520,140),(560,240),(620,330),(750,350)],
 22: [(-30,350),(90,320),(140,220),(240,160),(330,200),(330,300),(420,370),(520,330),(540,240),(600,205),(665,255),(750,300)],
 23: [(-30,300),(120,300),(200,370),(320,370),(370,280),(300,190),(330,120),(460,120),(500,220),(560,320),(660,330),(750,270)],
 24: [(-30,270),(70,200),(170,140),(260,180),(230,280),(290,360),(400,350),(430,250),(400,160),(500,120),(580,170),(590,280),(660,350),(750,340)],
 25: [(-30,340),(110,360),(220,300),(240,190),(330,130),(430,170),(440,280),(520,360),(620,320),(660,250),(750,240)],
 26: [(-30,240),(90,220),(190,280),(220,370),(330,380),(380,290),(350,190),(440,130),(540,160),(560,270),(640,330),(750,320)],
 27: [(-30,320),(100,330),(160,240),(150,150),(250,120),(330,180),(310,290),(390,370),(500,360),(520,250),(480,160),(570,120),(640,180),(650,290),(750,330)],
 28: [(-30,330),(120,350),(230,300),(250,190),(350,140),(450,190),(450,300),(540,360),(640,320),(670,240),(750,250)],
 29: [(-30,250),(100,230),(180,300),(200,380),(330,380),(360,280),(320,180),(410,130),(510,160),(540,260),(620,340),(750,330)],
 30: [(360,95),(360,150),(280,200),(170,220),(110,300),(170,370),(300,380),(400,320),(460,230),(560,200),(620,270),(640,340),(750,340)],
}
REG = {16:0,17:0,18:0,19:1,20:1,21:1,22:2,23:2,24:2,25:3,26:3,27:3,28:4,29:4,30:4}
GROUND = [(28,70,40),(225,235,250),(24,80,78),(70,60,140),(46,30,78)]
PATH = (160,110,215)
def mind(pts):
    A = np.array(pts); best = 1e9
    for i in range(len(A)):
        d = np.hypot(*(A - A[i]).T); far = np.abs(np.arange(len(A)) - i) > 30
        if far.any(): best = min(best, d[far].min())
    return best
out = {}
for lv, P in L.items():
    pts = smooth(P); r = REG[lv]
    m = mind(pts); assert m > 92, (lv, m)
    assert not any(x < 210 and y < 110 for x, y in pts[3:]) and not any(x > 645 and y < 200 for x, y in pts), lv
    im = Image.new('RGB', (1536, 1024), GROUND[r]); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, 1536, 110], fill=(14, 18, 52))
    A = np.array(pts)
    def free(x, y, k=95): return np.hypot(*(A - (x, y)).T).min() > k and 40 < x < 680 and 70 < y < 400 and not (x < 230 and y < 130) and not (x > 630 and y < 220)
    rng = np.random.default_rng(lv)
    spots = [(x, y) for x in range(60, 680, 20) for y in range(80, 400, 20) if free(x, y)]
    rng.shuffle(spots); feats = []
    def pick(k=110):
        for s in spots:
            if all(math.dist(s, f) > k for f in feats): feats.append(s); return s
    if r == 0:   # forêt : 2 grands arbres + une arche de racines sur le chemin
        for _ in range(2):
            s = pick()
            if s: X, Y = Im(*s); d.ellipse([X-95, Y-85, X+95, Y+60], fill=(40,95,55)); d.rectangle([X-22, Y, X+22, Y+90], fill=(100,65,40))
    if r == 1:   # hiver : une mare gelée + 3 sapins
        s = pick(130)
        if s: X, Y = Im(*s); d.ellipse([X-110, Y-60, X+110, Y+60], fill=(170,215,240), outline=(110,130,160), width=10)
        for _ in range(3):
            s = pick()
            if s: X, Y = Im(*s); d.polygon([(X, Y-80), (X-50, Y+40), (X+50, Y+40)], fill=(30,110,60))
    if r == 2:   # marais : 3 mares
        for _ in range(3):
            s = pick(130)
            if s: X, Y = Im(*s); d.ellipse([X-100, Y-55, X+100, Y+55], fill=(40,100,150), outline=(90,90,110), width=10)
    if r == 3:   # nuages : îles d'herbe
        for _ in range(4):
            s = pick(120)
            if s: X, Y = Im(*s); d.ellipse([X-130, Y-80, X+130, Y+80], fill=(50,120,60))
    if r == 4:   # palais : cristaux noirs ; château au niveau 30
        for _ in range(3):
            s = pick()
            if s: X, Y = Im(*s); d.polygon([(X, Y-60), (X-30, Y+30), (X+30, Y+30)], fill=(20,10,40))
        if lv == 30:
            X, Y = Im(360, 40); d.rectangle([X-150, Y-40, X+150, Y+110], fill=(25,12,45)); d.rectangle([X-40, Y+40, X+40, Y+110], fill=(230,60,180))
    d.line([Im(*p) for p in pts], fill=PATH, width=int(46*K), joint='curve')
    for p in (pts[0], pts[-1]):
        X, Y = Im(*p); rr = 23*K; d.ellipse([X-rr, Y-rr, X+rr, Y+rr], fill=PATH)
    im.save(f'/home/claude/repo/assets/guides-m2/guide-{lv}.png')
    out[lv] = {'pts': [[round(x,1), round(y,1)] for x, y in pts], 'feats': feats, 'min': round(m)}
json.dump(out, open('/home/claude/work/m2-guides.json', 'w'))
print({k: v['min'] for k, v in out.items()})
