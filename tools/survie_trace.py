# Calage du chemin de la grande carte de Survie sur l'image générée
import json, numpy as np, cv2
from skimage.graph import route_through_array
K = 1.6; OY = 40
Lg = lambda X, Y: (X/K, Y/K - OY); Im = lambda x, y: (x*K, (y + OY)*K)
im = cv2.imread('/home/claude/repo/assets/img/map-survie.jpg'); Hh, Ww = im.shape[:2]
hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV); h, s, v = [hsv[..., i].astype(int) for i in range(3)]
m = ((h >= 120) & (h <= 165) & (s > 70) & (v > 80)).astype(np.uint8)
m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(m); big = 1 + np.argmax(st[1:, 4]); m = (lab == big).astype(np.uint8)
cv2.imwrite('/tmp/survie-mask.png', m*255)
f = 4; ms = cv2.resize(m, (Ww//f, Hh//f), interpolation=cv2.INTER_NEAREST); dt = cv2.distanceTransform(ms, cv2.DIST_L2, 5)
cost = np.where(ms > 0, 1 + 40/(dt + 1)**1.5, 1e5)
print('largeur du chemin (unités) ~', round(float(dt.max())*2*f/K, 1))
G = json.load(open('/home/claude/work/survie-guide.json'))
ys, xs = np.nonzero(ms)
def node(p, r=14):
    # le point le plus au centre du chemin, près du point demandé
    X, Y = Im(*p); gx, gy = int(X/f), int(Y/f)
    y0, x0 = max(0, gy - r), max(0, gx - r); win = dt[y0:gy + r, x0:gx + r]
    j = np.unravel_index(win.argmax(), win.shape); return (y0 + j[0], x0 + j[1])
col = np.nonzero(ms[:, 1])[0]
stops = [(int(np.median(col)), 1), node(G['pts'][-1])]
path = []
for a, b in zip(stops, stops[1:]):
    seg, _ = route_through_array(cost, a, b, fully_connected=True, geometric=True); path += seg if not path else seg[1:]
A = np.array([[x*f + f/2, y*f + f/2] for y, x in path], np.float32)
for _ in range(16): A[1:-1] = (A[:-2] + 2*A[1:-1] + A[2:])/4
A = cv2.approxPolyDP(A.reshape(-1, 1, 2), 1.6, False).reshape(-1, 2)
pts = [[round(float(Lg(X, Y)[0]), 1), round(float(Lg(X, Y)[1]), 1)] for X, Y in A]
pts[0][0] = min(pts[0][0], 0.0); pts.insert(0, [-24, pts[0][1]])
L = sum(np.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(pts, pts[1:]))
print('points', len(pts), 'longueur', round(L), 'départ', pts[:2], 'fin', pts[-2:])
# écart au croquis
gd = np.array(G['pts']); err = [np.min(np.hypot(gd[:, 0] - x, gd[:, 1] - y)) for x, y in pts]
print('écart max au croquis', round(max(err), 1), 'moyen', round(float(np.mean(err)), 1))
json.dump(pts, open('/home/claude/work/survie-pts.json', 'w'))
vis = im.copy()
for a, b in zip(pts, pts[1:]): cv2.line(vis, tuple(int(t) for t in Im(*a)), tuple(int(t) for t in Im(*b)), (0, 255, 255), 3)
cv2.imwrite('/tmp/survie-trace.jpg', cv2.resize(vis, (1024, 683)))
