# Niveaux 28 à 30 d'après les maquettes : tracé du chemin (liseré rose) et masque de placement
import json, sys, numpy as np, cv2
from skimage.graph import route_through_array
K = 1536/720; OY = 30
Lg = lambda X, Y: (X/K, Y/K - OY); Im = lambda x, y: (int(x*K), int((y + OY)*K))
R = '/home/claude/repo/assets/img/'; out = {}; sheet = []
GUIDES = {28: [(0, 262), (60, 262), (110, 258), (150, 238), (178, 205), (192, 165), (205, 130), (230, 110), (270, 103), (320, 106), (352, 122), (368, 155), (376, 200), (392, 238), (420, 260), (460, 266), (495, 252), (515, 222), (538, 195), (565, 183), (576, 182)]}
ART = {28: 'map-m2-28-v3', 29: 'map-m2-29-v3', 30: 'map-m2-30-v3'}   # cartes refaites d'après les maquettes
def band_of(im, top):
    hsv = cv2.cvtColor(cv2.GaussianBlur(im, (0, 0), 1.5), cv2.COLOR_BGR2HSV).astype(int); h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    b = ((h >= 140) & (h <= 170) & (s > 110) & (v > 140)).astype(np.uint8); b[:top] = 0
    b = cv2.morphologyEx(b, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(b)
    b = np.isin(lab, [i for i in range(1, n) if st[i, 4] > 1500]).astype(np.uint8)
    b = cv2.dilate(b, np.ones((9, 9), np.uint8))
    b = cv2.morphologyEx(b, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (101, 101)))
    n, lab, st, _ = cv2.connectedComponentsWithStats(b)
    return (lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
for lv in map(int, sys.argv[1:] or (28, 29, 30)):
    art = ART.get(lv, f'map-m2-{lv}-v2'); im = cv2.imread(f'{R}{art}.jpg'); H, W = im.shape[:2]
    band = band_of(im, 120 if lv == 30 else 200); dt = cv2.distanceTransform(band, cv2.DIST_L2, 5)
    f = 2; cost = np.where(band[::f, ::f] > 0, 1 + 80/(dt[::f, ::f] + 1)**1.6, 2000)
    def edge_node(right):
        x0, x1 = (W - 90, W) if right else (0, 90); win = dt[160:, x0:x1]
        j = np.unravel_index(win.argmax(), win.shape); return ((160 + j[0])//f, (x0 + j[1])//f)
    if lv == 30:   # sortie de la porte du château : le haut du chemin
        ys, xs = np.nonzero(dt > dt.max()*.5); k = ys.argmin(); a = (ys[k]//f, xs[k]//f)
    else: a = edge_node(False)
    b = edge_node(True)
    if lv in GUIDES:   # guide grossier (coordonnées de l'image réduite 576 x 384) : le trajet reste au milieu du chemin dans les virages
        k = W/576; gm = np.full((H, W), 255, np.uint8); gp = np.array([(x*k, y*k) for x, y in GUIDES[lv]], np.int32)
        cv2.polylines(gm, [gp], False, 0, 3); gd = cv2.distanceTransform(gm, cv2.DIST_L2, 5); cost = cost*(1 + (gd[::f, ::f]/22)**2)
    path, _ = route_through_array(cost, a, b, fully_connected=True, geometric=True)
    A = np.array([[x*f + f/2, y*f + f/2] for y, x in path], np.float32)
    for _ in range(24): A[1:-1] = (A[:-2] + 2*A[1:-1] + A[2:])/4
    A = cv2.approxPolyDP(A.reshape(-1, 1, 2), 1.4, False).reshape(-1, 2)
    pts = [[round(float(Lg(X, Y)[0]), 1), round(float(Lg(X, Y)[1]), 1)] for X, Y in A]
    if lv != 30: pts.insert(0, [-30, pts[0][1]])
    pts.append([752, pts[-1][1]])
    wid = 2*np.median([dt[int(Y), int(X)] for X, Y in A if 0 <= X < W and 0 <= Y < H])/K
    # masque : tout ce qui se détache du sol (cristaux, lanternes, rochers, buissons, arbres, château) = obstacle
    pm = np.zeros((H, W), np.uint8); cv2.polylines(pm, [np.array([Im(*p) for p in pts], np.int32)], False, 1, int(50*K))
    small = cv2.resize(im, (W//4, H//4), interpolation=cv2.INTER_AREA)
    bg = cv2.resize(cv2.medianBlur(small, 41), (W, H), interpolation=cv2.INTER_LINEAR)
    L1 = cv2.cvtColor(cv2.GaussianBlur(im, (0, 0), 2), cv2.COLOR_BGR2LAB).astype(np.float32); L2 = cv2.cvtColor(bg, cv2.COLOR_BGR2LAB).astype(np.float32)
    dd = L1 - L2; d = np.sqrt((.5*dd[..., 0])**2 + dd[..., 1]**2 + dd[..., 2]**2)
    obst = (d > (40 if art.endswith('-v3') else 28 if lv == 28 else 23)).astype(np.uint8)
    if art.endswith('-v3'):   # la lueur rose déborde du chemin : rien ne bloque juste à côté
        pmg = np.zeros((H, W), np.uint8); cv2.polylines(pmg, [np.array([Im(*p) for p in pts], np.int32)], False, 1, int(105*K)); obst[pmg > 0] = 0
    obst[cv2.dilate(pm, np.ones((41, 41), np.uint8)) > 0] = 0
    obst = cv2.morphologyEx(obst, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8)); obst = cv2.morphologyEx(obst, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
    cnts, _ = cv2.findContours(obst, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE); full = np.zeros_like(obst)
    for c in cnts:
        if cv2.contourArea(c) >= 900: cv2.drawContours(full, [c], -1, 1, -1)
    obst = cv2.dilate(full, np.ones((9, 9), np.uint8)); obst[:150] = 1
    # cages-lanternes et cristaux : le cœur rose lumineux hors du chemin, avec tout l'objet autour
    hsv = cv2.cvtColor(cv2.GaussianBlur(im, (0, 0), 1.5), cv2.COLOR_BGR2HSV).astype(int); h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    pmw = np.zeros((H, W), np.uint8); cv2.polylines(pmw, [np.array([Im(*p) for p in pts], np.int32)], False, 1, int((wid + 18)*K))
    glow = ((h >= 135) & (h <= 175) & (s > 90) & (v > 150)).astype(np.uint8); glow[pmw > 0] = 0
    if art.endswith('-v3'): glow[cv2.dilate(pmw, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (151, 151))) > 0] = 0   # la lueur des bords du chemin n'est pas un cristal
    glow = cv2.morphologyEx(glow, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    n, lab, st, cen = cv2.connectedComponentsWithStats(glow)
    for i in range(1, n):
        if st[i, 4] > 120 and cen[i][1] > 160: cv2.ellipse(obst, (int(cen[i][0]), int(cen[i][1]) + 10), (80, 70), 0, 0, 360, 1, -1)
    lan = ((h >= 8) & (h <= 30) & (s > 120) & (v > 200)).astype(np.uint8); lan[pmw > 0] = 0
    n, lab, st, cen = cv2.connectedComponentsWithStats(cv2.morphologyEx(lan, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)))
    for i in range(1, n):   # lanternes sur poteau : la lanterne et le poteau
        if st[i, 4] > 60 and cen[i][1] > 160: cv2.ellipse(obst, (int(cen[i][0]) - 15, int(cen[i][1]) + 10), (60, 105), 0, 0, 360, 1, -1)
    # le château en haut au centre
    cas = ((h >= 135) & (h <= 175) & (s > 80) & (v > 110)).astype(np.uint8); cas[260:] = 0; cas[:, :450] = 0; cas[:, 1100:] = 0
    ys, xs = np.nonzero(cas)
    if len(xs): obst[:max(ys) + 20, max(0, xs.min() - 60):xs.max() + 60] = 1
    obst[pmw > 0] = 0
    gw, gh = 180, 120
    ob = cv2.resize(obst.astype(np.float32), (gw, gh), interpolation=cv2.INTER_AREA) > .35
    m = np.zeros((gh, gw, 3), np.uint8); m[..., 1] = ob*255; cv2.imwrite(f'{R}mask-{art}.png', m)
    off = sum(1 for y, x in path if band[y*f, x*f] == 0)
    out[lv] = {'art': art, 'pts': pts, 'off': off, 'w': round(float(wid), 1)}
    vis = im.copy(); o = cv2.resize(m, (W, H), interpolation=cv2.INTER_NEAREST)
    vis[o[..., 1] > 0] = (vis[o[..., 1] > 0]*.45 + np.array((40, 40, 255))*.55).astype(np.uint8)
    for p, q in zip(pts, pts[1:]): cv2.line(vis, Im(*p), Im(*q), (0, 255, 255), 6)
    cv2.putText(vis, str(lv), (30, 90), cv2.FONT_HERSHEY_SIMPLEX, 3, (255, 255, 255), 6)
    sheet.append(cv2.resize(vis, (576, 384)))
    print(lv, 'hors chemin', off, 'largeur', out[lv]['w'], 'entrée', pts[0], 'sortie', pts[-1], 'points', len(pts))
json.dump(out, open('/home/claude/work/palais-v2.json', 'w'))
cv2.imwrite('/tmp/palais-v2-trace.jpg', np.hstack(sheet))
