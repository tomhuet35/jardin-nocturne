# Jardin de la Lune (niveaux 13 à 15) d'après les maquettes : chemin de pavés violets, mares à Lotus, cristaux
import json, sys, numpy as np, cv2
from skimage.graph import route_through_array
K = 1536/720; OY = 30
Lg = lambda X, Y: (X/K, Y/K - OY); Im = lambda x, y: (int(x*K), int((y + OY)*K))
R = '/home/claude/repo/assets/img/'; J = '/home/claude/work/lune-v2.json'
try: out = json.load(open(J))
except Exception: out = {}
sheet = []
# guides grossiers (coordonnées de l'image réduite 768 x 512), quand les murets ne suffisent pas à trouver le bon couloir
GUIDES = {13: [(0, 246), (100, 252), (200, 290), (270, 262), (310, 192), (370, 160), (430, 175), (470, 232), (530, 285), (620, 266), (700, 248), (768, 247)],
          14: [(0, 248), (120, 248), (220, 244), (300, 192), (400, 150), (495, 160), (530, 212), (500, 270), (492, 318), (540, 345), (640, 322), (768, 298)],
          15: [(0, 290), (100, 258), (200, 236), (260, 196), (320, 160), (400, 150), (470, 165), (482, 210), (450, 252), (440, 292), (475, 320), (540, 312), (590, 287), (632, 266)]}
for lv in map(int, sys.argv[1:]):
    art = f'map-m2-{lv}-v2'; im = cv2.imread(f'{R}{art}.jpg'); H, W = im.shape[:2]
    hsv = cv2.cvtColor(cv2.GaussianBlur(im, (0, 0), 1.5), cv2.COLOR_BGR2HSV).astype(int); h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    # chemin de pavés violets (les cristaux ont la même couleur : le guide garde le trajet sur le chemin)
    band = ((h >= 128) & (h <= 160) & (s > 90) & (v > 110)).astype(np.uint8); band[:180] = 0
    band = cv2.morphologyEx(band, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    band = cv2.morphologyEx(band, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
    white = band.astype(np.float32)
    dt = cv2.distanceTransform(band, cv2.DIST_L2, 5)
    f = 2; cost = np.where(band[::f, ::f] > 0, 1 + 80/(dt[::f, ::f] + 1)**1.6, 2000)
    gm = np.full((H, W), 255, np.uint8); gp = np.array([(x*2, y*2) for x, y in GUIDES[lv]], np.int32)
    cv2.polylines(gm, [gp], False, 0, 3); gd = cv2.distanceTransform(gm, cv2.DIST_L2, 5)
    cost = cost*(1 + (gd[::f, ::f]/60)**2)
    def near(px, py):   # le point le plus au centre du chemin près du bord, autour du guide
        if 40 < px < W - 40:   # fin du chemin dans l'image (l'arche de la Lune)
            win = dt[py - 40:py + 40, px - 40:px + 40]; j = np.unravel_index(win.argmax(), win.shape); return ((py - 40 + j[0])//f, (px - 40 + j[1])//f)
        x0, x1 = (0, 40) if px < W/2 else (W - 40, W); lo, hi = max(220, py - 80), min(H, py + 80)
        win = dt[lo:hi, x0:x1]; j = np.unravel_index(win.argmax(), win.shape); return ((lo + j[0])//f, (x0 + j[1])//f)
    a, bb = near(*gp[0]), near(*gp[-1])
    hw = 40
    path, _ = route_through_array(cost, a, bb, fully_connected=True, geometric=True)
    A = np.array([[x*f + f/2, y*f + f/2] for y, x in path], np.float32)
    for _ in range(24): A[1:-1] = (A[:-2] + 2*A[1:-1] + A[2:])/4
    A = cv2.approxPolyDP(A.reshape(-1, 1, 2), 1.4, False).reshape(-1, 2)
    pts = [[round(float(Lg(X, Y)[0]), 1), round(float(Lg(X, Y)[1]), 1)] for X, Y in A]
    pts.insert(0, [-30, pts[0][1]])
    if gp[-1][0] >= W - 40: pts.append([752, pts[-1][1]])
    wid = 2*np.percentile([dt[int(Y), int(X)] for X, Y in A if 0 <= X < W and 0 <= Y < H], 60)/K
    pmw = np.zeros((H, W), np.uint8); cv2.polylines(pmw, [np.array([Im(*p) for p in pts], np.int32)], False, 1, int((wid + 28)*K))
    # mares : eau bleue (avec nénuphars et lotus dedans), le muret de pierres autour = obstacle
    wat = ((h >= 98) & (h <= 125) & (s > 120) & (cv2.GaussianBlur(v.astype(np.float32), (0, 0), 4) > 88)).astype(np.uint8); wat[:150] = 0; wat[pmw > 0] = 0
    cr = ((v > 200) & (h >= 120) & (h <= 148) & (s > 150)).astype(np.uint8); cr[pmw > 0] = 0   # cristaux : leur lueur bleue n'est pas de l'eau
    n, lab, st, _ = cv2.connectedComponentsWithStats(cr)
    cr = np.isin(lab, [i for i in range(1, n) if st[i, 4] > 800]).astype(np.uint8)
    wat[cv2.dilate(cr, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (170, 150))) > 0] = 0
    wat = cv2.morphologyEx(wat, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(wat); water = np.zeros_like(wat); rimm = np.zeros_like(wat); npond = 0
    for i in range(1, n):
        if st[i, 4] < 7500 or st[i, 3] < 60 or st[i, 2] > 4*st[i, 3]: continue   # pas les bandes de ciel
        hull = cv2.convexHull(cv2.findNonZero((lab == i).astype(np.uint8)))
        one = np.zeros_like(wat); cv2.drawContours(one, [hull], -1, 1, -1)
        water |= cv2.erode(one, np.ones((15, 15), np.uint8)); rimm |= cv2.dilate(one, np.ones((41, 41), np.uint8)); npond += 1
    rimm[water > 0] = 0
    small = cv2.resize(im, (W//4, H//4), interpolation=cv2.INTER_AREA)
    bg = cv2.resize(cv2.medianBlur(small, 41), (W, H), interpolation=cv2.INTER_LINEAR)
    L1 = cv2.cvtColor(cv2.GaussianBlur(im, (0, 0), 2), cv2.COLOR_BGR2LAB).astype(np.float32); L2 = cv2.cvtColor(bg, cv2.COLOR_BGR2LAB).astype(np.float32)
    q = L1 - L2; dl = np.sqrt((.5*q[..., 0])**2 + q[..., 1]**2 + q[..., 2]**2)
    obst = (dl > 24).astype(np.uint8); obst[pmw > 0] = 0; obst[water > 0] = 0
    obst = cv2.morphologyEx(obst, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8)); obst = cv2.morphologyEx(obst, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
    cnts, _ = cv2.findContours(obst, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE); full = np.zeros_like(obst)
    for c in cnts:
        if cv2.contourArea(c) < 1200: continue
        one = np.zeros_like(obst); cv2.drawContours(one, [c], -1, 1, -1)
        if cv2.contourArea(c) < 4000 and np.mean((h[one > 0] >= 15) & (h[one > 0] <= 40) & (v[one > 0] > 140)) > .3: continue   # lucioles
        full[one > 0] = 1
    obst = cv2.dilate(full, np.ones((9, 9), np.uint8)); obst[rimm > 0] = 1
    # feuillages des arbres (vert clair, bien plus lumineux que l'herbe) : tout le houppier
    leaf = ((h >= 28) & (h <= 75) & (s > 90) & (v > 120)).astype(np.uint8); leaf[pmw > 0] = 0
    leaf = cv2.morphologyEx(leaf, cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(leaf)
    for i in range(1, n):
        if st[i, 4] > 9000:
            cs, _ = cv2.findContours((lab == i).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE); cv2.drawContours(obst, [cv2.convexHull(np.vstack(cs))], -1, 1, -1)
    obst[:150] = 1; obst[pmw > 0] = 0
    lan = ((h >= 10) & (h <= 30) & (s > 120) & (v > 220)).astype(np.uint8); lan[:150] = 0
    n, lab, st, cen = cv2.connectedComponentsWithStats(cv2.morphologyEx(lan, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)))
    for i in range(1, n):   # lanternes (pas les lucioles, trop petites)
        if st[i, 4] > 350: cv2.ellipse(obst, (int(cen[i][0]) - 20, int(cen[i][1]) + 20), (70, 120), 0, 0, 360, 1, -1)
    gw, gh = 180, 120
    wq = cv2.resize(water.astype(np.float32), (gw, gh), interpolation=cv2.INTER_AREA) > .5
    ob = cv2.resize(obst.astype(np.float32), (gw, gh), interpolation=cv2.INTER_AREA) > .35
    m = np.zeros((gh, gw, 3), np.uint8); m[..., 2] = wq*255; m[..., 1] = ob*255; cv2.imwrite(f'{R}mask-{art}.png', m)
    off = sum(1 for y, x in path if white[y*f, x*f] == 0)
    ponds = []
    n, lab, st, cen = cv2.connectedComponentsWithStats(water)
    for i in range(1, n): ponds.append([round(float(Lg(*cen[i])[0]), 1), round(float(Lg(*cen[i])[1]), 1), round(float(np.sqrt(st[i, 4]/np.pi)/K), 1)])
    gl = ((v > 235) & (((h >= 10) & (h <= 35)) | ((h >= 115) & (h <= 160)))).astype(np.uint8); gl[:150] = 0; gl[pmw > 0] = 0
    n, lab, st, cen = cv2.connectedComponentsWithStats(cv2.morphologyEx(gl, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))); lights = []
    for i in range(1, n):
        if st[i, 4] > 150:
            x, y = Lg(*cen[i]); lights.append([round(float(x)), round(float(y)), 72 if st[i, 4] > 900 else 55])
    out[str(lv)] = {'lights': lights, 'pts': pts, 'off': off, 'w': round(float(wid), 1), 'ponds': ponds}
    vis = im.copy(); o = cv2.resize(m, (W, H), interpolation=cv2.INTER_NEAREST)
    vis[o[..., 2] > 0] = (vis[o[..., 2] > 0]*.4 + np.array((255, 200, 0))*.6).astype(np.uint8)
    vis[o[..., 1] > 0] = (vis[o[..., 1] > 0]*.45 + np.array((40, 40, 255))*.55).astype(np.uint8)
    for p, q in zip(pts, pts[1:]): cv2.line(vis, Im(*p), Im(*q), (0, 255, 255), 6)
    cv2.putText(vis, str(lv), (30, 90), cv2.FONT_HERSHEY_SIMPLEX, 3, (255, 255, 255), 6)
    sheet.append(cv2.resize(vis, (768, 512)))
    print(lv, 'hors chemin', off, 'largeur', out[str(lv)]['w'], 'mares', npond, ponds, 'entrée', pts[0], 'sortie', pts[-1], 'points', len(pts))
json.dump(out, open(J, 'w'))
cv2.imwrite('/tmp/lune-v2-trace.jpg', np.hstack(sheet))
