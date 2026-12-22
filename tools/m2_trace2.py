# Calage v2 : détection du chemin propre à chaque région, puis tracé du centre de bout en bout
import json, numpy as np, cv2
from skimage.graph import route_through_array
K = 1536/720; OY = 30
Lg = lambda X, Y: (X/K, Y/K - OY); Im = lambda x, y: (x*K, (y + OY)*K)
G = json.load(open('/home/claude/work/m2-guides.json')); out = {}; sheet = []
def band_of(lv, im):
    hsv = cv2.cvtColor(cv2.GaussianBlur(im, (0, 0), 1.5), cv2.COLOR_BGR2HSV).astype(int); h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    if lv <= 18:                        # terre : brun-orangé
        b = (h >= 4) & (h <= 22) & (s > 70) & (v > 70)
        b = cv2.morphologyEx(b.astype(np.uint8), cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
        b = cv2.morphologyEx(b, cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8)); edge = False
    elif 22 <= lv <= 24:                # planches : brun-orangé, avec des espaces entre les planches
        b = ((h <= 14) | (h >= 158)) & (s > 20) & (v > 55)
        b = cv2.morphologyEx(b.astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
        b = cv2.morphologyEx(b, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (45, 45))); edge = False
    elif 19 <= lv <= 21:                # hiver : intérieur moins saturé que la neige, bordures plus sombres
        inner = (h >= 104) & (h <= 126) & (s < 92) & (v > 215)
        rim = (h >= 100) & (h <= 125) & (s > 140) & (v < 205) & (v > 90)
        b = (inner | rim).astype(np.uint8); b[:250] = 0
        b = cv2.morphologyEx(b, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
        b = cv2.morphologyEx(b, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 31))); edge = False
    elif 25 <= lv <= 27:                # route de nuage : blanc peu saturé
        b = (s < 45) & (v > 190)
        b = cv2.morphologyEx(b.astype(np.uint8), cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
        b = cv2.morphologyEx(b, cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8)); edge = False
    else:                               # palais : liseré rose
        b = ((h >= 140) & (h <= 170) & (s > 110) & (v > 140)).astype(np.uint8); edge = True
    b[:150] = 0
    if edge:
        b[:250] = 0
        b = cv2.morphologyEx(b, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
        n, lab, st, _ = cv2.connectedComponentsWithStats(b)
        b = np.isin(lab, [i for i in range(1, n) if st[i, 4] > 1500]).astype(np.uint8)
        b = cv2.dilate(b, np.ones((9, 9), np.uint8))
        b = cv2.morphologyEx(b, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (101, 101)))
    n, lab, st, _ = cv2.connectedComponentsWithStats(b)
    if n > 1: b = (lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
    return b
for lv in range(16, 31):
    im = cv2.imread(f'/home/claude/repo/assets/img/map-m2-{lv}.jpg'); H, W = im.shape[:2]
    band = band_of(lv, im); dt = cv2.distanceTransform(band, cv2.DIST_L2, 5)
    f = 2; cost = np.where(band[::f, ::f] > 0, 1 + 80/(dt[::f, ::f] + 1)**1.6, 2000)
    gp = G[str(lv)]['pts']
    def edge_node(x, ygu):
        # le point le plus au centre du chemin près du bord, autour de la hauteur du croquis
        Y = int(Im(0, ygu)[1]); lo, hi = max(160, Y - 240), min(H - 1, Y + 240)
        x0, x1 = (0, 90) if x < W/2 else (W - 90, W)
        win = dt[lo:hi, x0:x1]; j = np.unravel_index(win.argmax(), win.shape); return ((lo + j[0])//f, (x0 + j[1])//f)
    if lv == 30:
        X, Y = map(int, Im(*gp[0])); win = dt[Y-60:Y+120, X-80:X+80]; j = np.unravel_index(win.argmax(), win.shape); a = ((Y-60+j[0])//f, (X-80+j[1])//f)
    else: a = edge_node(6, gp[0][1])
    b = edge_node(W - 7, gp[-1][1])
    path, _ = route_through_array(cost, a, b, fully_connected=True, geometric=True)
    A = np.array([[x*f + f/2, y*f + f/2] for y, x in path], np.float32)
    for _ in range(24): A[1:-1] = (A[:-2] + 2*A[1:-1] + A[2:])/4
    A = cv2.approxPolyDP(A.reshape(-1, 1, 2), 1.4, False).reshape(-1, 2)
    pts = [[round(float(Lg(X, Y)[0]), 1), round(float(Lg(X, Y)[1]), 1)] for X, Y in A]
    if lv != 30: pts.insert(0, [-30, pts[0][1]])
    pts.append([752, pts[-1][1]])
    off = sum(1 for y, x in path if band[y*f, x*f] == 0)
    out[lv] = {'pts': pts, 'off': off}
    vis = im.copy()
    for p, q in zip(pts, pts[1:]): cv2.line(vis, tuple(int(t) for t in Im(*p)), tuple(int(t) for t in Im(*q)), (0, 255, 255), 7)
    cv2.putText(vis, str(lv), (30, 90), cv2.FONT_HERSHEY_SIMPLEX, 3, (255, 255, 255), 6)
    sheet.append(cv2.resize(vis, (384, 256)))
    print(lv, 'pas hors chemin :', off, '| entrée', pts[0], 'sortie', pts[-1])
json.dump(out, open('/home/claude/work/m2-traces.json', 'w'))
cv2.imwrite('/tmp/m2-traces2.jpg', np.vstack([np.hstack(sheet[i:i+5]) for i in range(0, 15, 5)]))
