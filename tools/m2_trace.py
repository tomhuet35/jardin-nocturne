# Calage des chemins des 15 cartes du Monde 2 : on part du croquis et on suit la couleur du chemin peint
import json, sys, numpy as np, cv2
from skimage.graph import route_through_array
K = 1536/720; OY = 30
Lg = lambda X, Y: (X/K, Y/K - OY); Im = lambda x, y: (x*K, (y + OY)*K)
G = json.load(open('/home/claude/work/m2-guides.json')); out = {}
sheet = []
for lv in range(16, 31):
    im = cv2.imread(f'/home/claude/repo/assets/img/map-m2-{lv}.jpg'); H, W = im.shape[:2]
    lab = cv2.cvtColor(cv2.GaussianBlur(im, (0, 0), 2), cv2.COLOR_BGR2LAB).astype(np.float32)
    gp = np.array(G[str(lv)]['pts']); sk = np.zeros((H, W), np.uint8)
    cv2.polylines(sk, [np.array([Im(*p) for p in gp], np.int32)], False, 1, int(46*K*.5))
    samp = lab[sk > 0]; med = np.median(samp, 0)
    dist = np.linalg.norm(lab - med, axis=2); thr = np.percentile(np.linalg.norm(samp - med, axis=1), 70) + 6
    m = (dist < thr).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((21, 21), np.uint8))
    near = cv2.dilate(sk, np.ones((61, 61), np.uint8)); m = m & near
    n, labm, st, _ = cv2.connectedComponentsWithStats(m)
    keep = [i for i in range(1, n) if (sk[labm == i]).mean() > .2 and st[i, 4] > 3000]
    band = np.isin(labm, keep).astype(np.uint8)
    dt = cv2.distanceTransform(band, cv2.DIST_L2, 5)
    f = 2; cost = np.where(band[::f, ::f] > 0, 1 + 60/(dt[::f, ::f] + 1)**1.5, 400)   # hors bande : cher mais possible
    def node(p, r=40):
        X, Y = map(int, Im(*p)); y0, x0 = max(0, Y - r), max(0, X - r); win = dt[y0:Y + r, x0:X + r]
        if win.max() <= 0: return (min(H-1, max(0, Y))//f, min(W-1, max(0, X))//f)
        j = np.unravel_index(win.argmax(), win.shape); return ((y0 + j[0])//f, (x0 + j[1])//f)
    a = node(gp[0] if lv == 30 else (6, gp[0][1])); b = node((714, gp[-1][1]))
    path, _ = route_through_array(cost, a, b, fully_connected=True, geometric=True)
    A = np.array([[x*f + f/2, y*f + f/2] for y, x in path], np.float32)
    for _ in range(20): A[1:-1] = (A[:-2] + 2*A[1:-1] + A[2:])/4
    A = cv2.approxPolyDP(A.reshape(-1, 1, 2), 1.4, False).reshape(-1, 2)
    pts = [[round(float(Lg(X, Y)[0]), 1), round(float(Lg(X, Y)[1]), 1)] for X, Y in A]
    if lv != 30: pts.insert(0, [-30, pts[0][1]])
    pts.append([752, pts[-1][1]])
    err = [float(np.min(np.hypot(gp[:, 0] - x, gp[:, 1] - y))) for x, y in pts[1:-1]]
    hw = 2*np.percentile(dt[dt > 0], 95)/K if band.any() else 0
    out[lv] = {'pts': pts, 'err': round(max(err)), 'w': round(hw)}
    vis = im.copy(); vis[band > 0] = (vis[band > 0]*.6 + np.array((255, 0, 255))*.4).astype(np.uint8)
    for p, q in zip(pts, pts[1:]): cv2.line(vis, tuple(int(t) for t in Im(*p)), tuple(int(t) for t in Im(*q)), (0, 255, 255), 6)
    cv2.putText(vis, str(lv), (30, 90), cv2.FONT_HERSHEY_SIMPLEX, 3, (255, 255, 255), 6)
    sheet.append(cv2.resize(vis, (384, 256)))
    print(lv, 'écart max au croquis', out[lv]['err'], 'largeur', out[lv]['w'])
json.dump(out, open('/home/claude/work/m2-traces.json', 'w'))
rows = [np.hstack(sheet[i:i+5]) for i in range(0, 15, 5)]
cv2.imwrite('/tmp/m2-traces.jpg', np.vstack(rows))
