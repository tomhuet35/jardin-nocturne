# Carte de Survie d'après la maquette : chemin, eau et obstacles (carte 900 x 600 unités)
import json, numpy as np, cv2
from skimage.graph import route_through_array
R = '/home/claude/repo/'
im = cv2.imread('/home/claude/work/mq-clean.png'); IH, IW = im.shape[:2]
cv2.imwrite(R + 'assets/img/map-survie-v2.jpg', im, [cv2.IMWRITE_JPEG_QUALITY, 92])
W, H = 900, 600
sc = max(W/IW, H/IH); OX, OY = (W - IW*sc)/2, (H - IH*sc)/2
Lg = lambda X, Y: (X*sc + OX, Y*sc + OY); Im = lambda x, y: ((x - OX)/sc, (y - OY)/sc)
hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV); h, s, v = [hsv[..., i].astype(int) for i in range(3)]
pm = ((h >= 125) & (h <= 160) & (s > 80) & (v > 90)).astype(np.uint8)
pm = cv2.morphologyEx(pm, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)); pm = cv2.morphologyEx(pm, cv2.MORPH_CLOSE, np.ones((19, 19), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(pm); pm = (lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
dt = cv2.distanceTransform(pm, cv2.DIST_L2, 5)
print('largeur du chemin : %.0f px = %.1f unités' % (2*np.percentile(dt[dt > 0], 99), 2*np.percentile(dt[dt > 0], 99)*sc))
def node(X, Y, r=30):
    y0, x0 = max(0, Y - r), max(0, X - r); win = dt[y0:Y + r, x0:X + r]; j = np.unravel_index(win.argmax(), win.shape); return (y0 + j[0], x0 + j[1])
f = 2; cost = np.where(pm[::f, ::f] > 0, 1 + 60/(dt[::f, ::f] + 1)**1.5, 1e5)
a = node(935, 292); b = node(905, 735)
path, _ = route_through_array(cost, (a[0]//f, a[1]//f), (b[0]//f, b[1]//f), fully_connected=True, geometric=True)
A = np.array([[x*f + f/2, y*f + f/2] for y, x in path], np.float32)
for _ in range(20): A[1:-1] = (A[:-2] + 2*A[1:-1] + A[2:])/4
A = cv2.approxPolyDP(A.reshape(-1, 1, 2), 1.2, False).reshape(-1, 2)
pts = [[round(float(Lg(X, Y)[0]), 1), round(float(Lg(X, Y)[1]), 1)] for X, Y in A]
L = sum(np.hypot(q[0] - p[0], q[1] - p[1]) for p, q in zip(pts, pts[1:]))
print('points', len(pts), 'longueur', round(L), 'début', pts[0], 'fin', pts[-1], 'image px début', a[::-1], 'fin', b[::-1])
json.dump({'pts': pts, 'sc': sc, 'oy': OY}, open('/home/claude/work/survie2.json', 'w'))
vis = im.copy()
for p, q in zip(pts, pts[1:]): cv2.line(vis, tuple(int(t) for t in Im(*p)), tuple(int(t) for t in Im(*q)), (0, 255, 255), 3)
cv2.rectangle(vis, tuple(int(t) for t in Im(0, 0)), tuple(int(t) for t in Im(W, H)), (255, 255, 0), 2)
cv2.imwrite('/tmp/s2-trace.jpg', cv2.resize(vis, (810, 627)))
