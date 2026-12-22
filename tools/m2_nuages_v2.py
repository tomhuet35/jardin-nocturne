# Niveaux 25 à 27 d'après les maquettes : tracé de la route de nuage et masque (on ne plante que sur les îles)
import json, sys, numpy as np, cv2
from skimage.graph import route_through_array
K = 1536/720; OY = 30
Lg = lambda X, Y: (X/K, Y/K - OY); Im = lambda x, y: (int(x*K), int((y + OY)*K))
R = '/home/claude/repo/assets/img/'; out = {}; sheet = []
ART = {25: 'map-m2-25-v3', 26: 'map-m2-26-v3', 27: 'map-m2-27-v3'}   # cartes refaites d'après les maquettes
for lv in map(int, sys.argv[1:] or (25, 26, 27)):
    art = ART.get(lv, f'map-m2-{lv}-v2'); im = cv2.imread(f'{R}{art}.jpg'); H, W = im.shape[:2]
    hsv = cv2.cvtColor(cv2.GaussianBlur(im, (0, 0), 1.5), cv2.COLOR_BGR2HSV).astype(int); h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    # les deux liserés dorés bordent la route : l'intérieur de la route est la zone mince entre eux
    rim = ((h >= 8) & (h <= 32) & (s > 60) & (v > 190)).astype(np.uint8); rim[:150] = 0
    n, lab, st, _ = cv2.connectedComponentsWithStats(rim)
    rim = np.isin(lab, [i for i in range(1, n) if st[i, 4] > 1500]).astype(np.uint8)
    rim = cv2.dilate(rim, np.ones((7, 7), np.uint8))
    # le centre de la route est à mi-chemin entre ses deux liserés (et sur le blanc de la route)
    hw = 38; d = cv2.distanceTransform(1 - rim, cv2.DIST_L2, 5)
    white = ((v > 185) & (s < 150)).astype(np.float32)
    f = 2; dd = d[::f, ::f]; ww = white[::f, ::f]
    cost = np.where((dd > 8) & (dd < 2*hw), 1 + 60*((dd - hw)/hw)**2, 3000)*(1 + 12*(1 - ww))
    def edge_node(right):
        x = W - 6 if right else 5; ys = np.nonzero(rim[160:, x])[0] + 160
        gr = np.split(ys, np.where(np.diff(ys) > 4)[0] + 1) if len(ys) else []
        c = [(int(g1[0]) + int(g0[-1]))//2 for g0, g1 in zip(gr, gr[1:]) if 50 < g1[0] - g0[-1] < 110]
        y = c[0] if c else int(gr[-1][0]) - hw
        return (y//f, x//f)
    a, bb = edge_node(False), edge_node(True)
    band = ((d > 6) & (d < 2*hw)).astype(np.uint8); dt = np.minimum(d, 2*hw - d).clip(0)
    path, _ = route_through_array(cost, a, bb, fully_connected=True, geometric=True)
    A = np.array([[x*f + f/2, y*f + f/2] for y, x in path], np.float32)
    for _ in range(24): A[1:-1] = (A[:-2] + 2*A[1:-1] + A[2:])/4
    A = cv2.approxPolyDP(A.reshape(-1, 1, 2), 1.4, False).reshape(-1, 2)
    pts = [[round(float(Lg(X, Y)[0]), 1), round(float(Lg(X, Y)[1]), 1)] for X, Y in A]
    pts.insert(0, [-30, pts[0][1]]); pts.append([752, pts[-1][1]])
    wid = 2*np.median([dt[int(Y), int(X)] for X, Y in A if 0 <= X < W and 0 <= Y < H])/K
    # îles : le dessus herbu
    grass = ((h >= 33) & (h <= 90) & (s > 45) & (v > 30) & (v < 170)).astype(np.uint8)
    grass = cv2.morphologyEx(grass, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)); grass = cv2.morphologyEx(grass, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
    k, lab, st, cen = cv2.connectedComponentsWithStats(grass); isl = np.zeros_like(grass); nis = 0
    for i in range(1, k):
        x, y, w, hh, ar = st[i]
        if ar < 6000 or y <= 2 or y + hh >= H - 2: continue
        cs, _ = cv2.findContours((lab == i).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE); cv2.drawContours(isl, cs, -1, 1, -1); nis += 1
    isl = cv2.erode(isl, np.ones((9, 9), np.uint8))
    gw, gh = 288, 192
    g = cv2.resize(isl.astype(np.float32), (gw, gh), interpolation=cv2.INTER_AREA) > .6
    m = np.zeros((gh, gw, 3), np.uint8); m[..., 1] = np.where(g, 0, 255); cv2.imwrite(f'{R}mask-{art}.png', m)
    off = sum(1 for y, x in path if white[y*f, x*f] == 0)
    out[lv] = {'art': art, 'pts': pts, 'off': off, 'w': round(float(wid), 1), 'iles': [[int(c[0]), int(c[1])] for c in cen[1:]]}
    vis = im.copy(); o = cv2.resize(m, (W, H), interpolation=cv2.INTER_NEAREST)
    vis[o[..., 1] > 0] = (vis[o[..., 1] > 0]*.55 + np.array((40, 40, 255))*.45).astype(np.uint8)
    for p, q in zip(pts, pts[1:]): cv2.line(vis, Im(*p), Im(*q), (0, 255, 255), 6)
    cv2.putText(vis, str(lv), (30, 90), cv2.FONT_HERSHEY_SIMPLEX, 3, (255, 255, 255), 6)
    sheet.append(cv2.resize(vis, (576, 384)))
    print(lv, 'hors route', off, 'largeur', out[lv]['w'], 'îles', nis, 'entrée', pts[0], 'sortie', pts[-1], 'points', len(pts))
json.dump(out, open('/home/claude/work/nuages-v2.json', 'w'))
cv2.imwrite('/tmp/nuages-v2-trace.jpg', np.hstack(sheet))
