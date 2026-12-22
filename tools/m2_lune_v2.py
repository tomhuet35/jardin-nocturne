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
ART = {9: 'map-m2-9-v3', 4: 'map-m2-4-v3', 5: 'map-m2-5-v3', 6: 'map-m2-6-v3', 7: 'map-m2-7-v3', 8: 'map-m2-8-v3', 10: 'map-m2-10-v3', 11: 'map-m2-11-v3', 12: 'map-m2-12-v3', 13: 'map-m2-13-v3', 14: 'map-m2-14-v3', 15: 'map-m2-15-v3'}
OBST = {1: 40, 2: 40, 3: 40}
GW = {4: 14, 7: 26, 8: 26, 10: 26, 11: 26, 12: 22, 13: 26, 14: 24, 15: 24}   # guide suivi de près (le pont casse la couleur du chemin)   # prairies très claires : seuls les vrais objets bloquent   # carte corrigée
WATER = {3: [], 15: [('e', 150, 333, 60, 25), ('e', 615, 418, 103, 37)], 14: [('e', 400, 218, 62, 26), ('e', 112, 342, 66, 28), ('e', 585, 423, 108, 38)], 13: [('e', 103, 341, 54, 28), ('e', 572, 410, 112, 42)], 12: [('e', 328, 228, 140, 48), ('l', [(325, 330), (325, 420), (322, 512)], 48)], 11: [('l', [(458, 0), (462, 50), (468, 100), (478, 150), (482, 200), (476, 250), (460, 290)], 30), ('e', 452, 370, 115, 62)], 10: [('e', 240, 295, 122, 42), ('l', [(240, 320), (225, 370), (230, 420), (235, 470), (232, 512)], 44)], 8: [('l', [(330, 88), (330, 130), (350, 165), (368, 200), (365, 235), (355, 270), (332, 300), (335, 340), (360, 380), (365, 430), (360, 512)], 28), ('e', 183, 160, 56, 26), ('e', 528, 138, 58, 25), ('e', 518, 368, 56, 25)], 7: [('l', [(322, 95), (340, 130), (358, 170), (372, 210), (380, 245), (385, 280), (358, 312), (345, 360), (378, 400), (385, 450), (375, 512)], 28), ('e', 468, 152, 60, 28), ('e', 220, 328, 62, 31)], 6: [('l', [(450, 62), (465, 120), (480, 170), (490, 215), (488, 270), (462, 305), (425, 335), (410, 370), (420, 415), (440, 460), (445, 512)], 30)], 5: [('l', [(343, 85), (342, 160), (343, 215), (345, 290), (345, 360), (345, 410)], 24)], 4: [('l', [(362, 92), (352, 150), (340, 205), (350, 280), (350, 340), (360, 405)], 26)],
         1: [('l', [(463, 195), (440, 235), (410, 280), (398, 330)], 24), ('e', 372, 400, 92, 42)],
         2: [('l', [(493, 185), (470, 225), (445, 262), (418, 305), (402, 350)], 24), ('e', 392, 418, 92, 46)],
         9: [('e', 220, 208, 50, 28), ('e', 533, 131, 42, 23), ('l', [(368, 92), (385, 148), (405, 183), (435, 232), (435, 277), (397, 316), (410, 355), (433, 390), (396, 435), (376, 512)], 28)],
         12: [('e', 357, 245, 112, 38), ('l', [(367, 330), (367, 420), (369, 512)], 44)]}
GUIDES = {15: [(0, 295), (80, 288), (160, 264), (225, 246), (268, 218), (305, 175), (365, 155), (440, 152), (482, 175), (480, 225), (442, 262), (425, 300), (455, 330), (510, 326), (560, 302), (592, 272), (605, 252)],
          14: [(0, 258), (80, 258), (160, 256), (240, 250), (285, 225), (320, 185), (365, 158), (430, 145), (480, 150), (510, 180), (512, 225), (490, 262), (455, 292), (448, 320), (478, 335), (530, 322), (600, 302), (680, 295), (768, 295)],
          13: [(0, 250), (60, 250), (120, 262), (175, 258), (220, 225), (255, 190), (300, 172), (345, 172), (380, 192), (410, 230), (445, 258), (500, 262), (580, 252), (660, 250), (768, 250)],
          12: [[(0, 238), (80, 238), (130, 222), (170, 180), (220, 148), (300, 137), (380, 140), (440, 165), (490, 208), (540, 238), (620, 240), (700, 238), (768, 238)],
               [(0, 238), (80, 238), (130, 252), (170, 288), (230, 312), (325, 315), (400, 310), (455, 285), (500, 252), (540, 240), (620, 240), (700, 238), (768, 238)]],
          11: [(0, 268), (100, 268), (200, 266), (255, 255), (295, 222), (330, 197), (380, 188), (440, 190), (485, 198), (530, 205), (600, 206), (680, 205), (768, 205)],
          10: [(0, 172), (60, 160), (120, 150), (180, 155), (235, 175), (280, 195), (330, 205), (390, 205), (430, 215), (455, 245), (470, 290), (500, 325), (560, 340), (640, 335), (700, 330), (768, 333)],
          8: [(0, 322), (40, 318), (65, 295), (88, 268), (120, 255), (165, 265), (215, 264), (258, 242), (300, 228), (365, 225), (430, 230), (475, 250), (520, 272), (565, 270), (600, 248), (625, 222), (665, 212), (768, 213)],
          7: [(0, 262), (70, 258), (110, 240), (130, 195), (150, 140), (185, 118), (230, 118), (262, 140), (278, 185), (295, 230), (325, 247), (378, 247), (435, 252), (500, 262), (570, 272), (605, 297), (635, 325), (680, 335), (768, 333)],
          6: [(0, 245), (60, 248), (105, 272), (140, 320), (180, 358), (215, 355), (232, 320), (225, 270), (205, 215), (200, 165), (222, 118), (275, 90), (345, 88), (400, 110), (425, 160), (438, 215), (470, 245), (520, 250), (580, 255), (650, 255), (720, 248), (768, 242)],
          5: [(0, 265), (70, 258), (105, 230), (125, 190), (155, 162), (200, 155), (248, 172), (275, 205), (300, 235), (345, 242), (395, 245), (450, 260), (520, 270), (600, 275), (680, 270), (768, 265)],
          4: [(0, 257), (60, 257), (95, 250), (118, 225), (140, 190), (165, 177), (210, 175), (245, 188), (265, 215), (293, 237), (347, 238), (393, 240), (401, 212), (406, 180), (425, 162), (462, 162), (490, 185), (515, 222), (560, 240), (610, 248), (640, 280), (680, 305), (768, 307)],
          3: [(0, 240), (70, 240), (140, 238), (195, 222), (225, 190), (265, 175), (310, 180), (340, 215), (352, 265), (378, 302), (412, 300), (432, 262), (442, 210), (472, 180), (522, 180), (552, 212), (592, 245), (660, 245), (768, 240)],
          1: [(132, 232), (165, 252), (220, 285), (300, 292), (352, 270), (398, 225), (445, 188), (495, 168), (565, 190), (645, 225), (720, 240), (768, 240)],
          2: [(0, 213), (90, 215), (115, 232), (150, 278), (220, 310), (300, 303), (345, 268), (345, 208), (322, 168), (322, 138), (352, 123), (400, 128), (430, 158), (428, 205), (425, 250), (462, 258), (505, 240), (600, 223), (700, 218), (768, 214)],
          9: [(0, 232), (60, 215), (110, 160), (160, 130), (240, 125), (300, 140), (340, 180), (385, 220), (440, 228), (500, 232), (560, 232), (640, 218), (700, 208), (768, 205)],}
for lv in map(int, sys.argv[1:]):
    art = ART.get(lv, f'map-m2-{lv}-v2'); im = cv2.imread(f'{R}{art}.jpg'); H, W = im.shape[:2]
    hsv = cv2.cvtColor(cv2.GaussianBlur(im, (0, 0), 1.5), cv2.COLOR_BGR2HSV).astype(int); h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    # chemin de pavés violets (les cristaux ont la même couleur : le guide garde le trajet sur le chemin)
    band = ((h >= 128) & (h <= 160) & (s > 90) & (v > 110)).astype(np.uint8); band[:180] = 0
    band = cv2.morphologyEx(band, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    band = cv2.morphologyEx(band, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
    white = band.astype(np.float32)
    dt = cv2.distanceTransform(band, cv2.DIST_L2, 5)
    f = 2; cost = np.where(band[::f, ::f] > 0, 1 + 80/(dt[::f, ::f] + 1)**1.6, 60)
    cost0 = cost; GL = GUIDES[lv] if isinstance(GUIDES[lv][0][0], (list, tuple)) else [GUIDES[lv]]
    ROUTES = []; pmw = np.zeros((H, W), np.uint8); Aall = []
    for guide in GL:   # un trajet par guide (niveau 12 : par le haut ou par le bas de la mare)
        cost = cost0
        gm = np.full((H, W), 255, np.uint8); gp = np.array([(x*2, y*2) for x, y in guide], np.int32)
        cv2.polylines(gm, [gp], False, 0, 3); gd = cv2.distanceTransform(gm, cv2.DIST_L2, 5)
        cost = cost*(1 + (gd[::f, ::f]/GW.get(lv, 60))**2)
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
        inside = bool(gp[0][0] > 40)   # le chemin commence dans la carte (la porte de la maison au niveau 1)
        if not inside: pts.insert(0, [-30, pts[0][1]])
        if gp[-1][0] >= W - 40: pts.append([752, pts[-1][1]])
        wid = 2*np.percentile([dt[int(Y), int(X)] for X, Y in A if 0 <= X < W and 0 <= Y < H], 60)/K
        ROUTES.append(pts); Aall.append(A)
        cv2.polylines(pmw, [np.array([Im(*p) for p in pts], np.int32)], False, 1, int((wid + 28)*K))
    pts = ROUTES[0]; A = np.vstack(Aall)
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
    if lv in WATER:   # eau tracée à la main (coordonnées de l'image réduite 768 x 512)
        water = np.zeros((H, W), np.uint8); npond = len(WATER[lv])
        for w in WATER[lv]:
            if w[0] == 'e': cv2.ellipse(water, (w[1]*2, w[2]*2), (w[3]*2, w[4]*2), 0, 0, 360, 1, -1)
            else: cv2.polylines(water, [np.array([(x*2, y*2) for x, y in w[1]], np.int32)], False, 1, w[2]*2)
        water[pmw > 0] = 0; rimm = cv2.dilate(water, np.ones((41, 41), np.uint8))
    rimm[water > 0] = 0
    small = cv2.resize(im, (W//4, H//4), interpolation=cv2.INTER_AREA)
    bg = cv2.resize(cv2.medianBlur(small, 41), (W, H), interpolation=cv2.INTER_LINEAR)
    L1 = cv2.cvtColor(cv2.GaussianBlur(im, (0, 0), 2), cv2.COLOR_BGR2LAB).astype(np.float32); L2 = cv2.cvtColor(bg, cv2.COLOR_BGR2LAB).astype(np.float32)
    q = L1 - L2; dl = np.sqrt((.5*q[..., 0])**2 + q[..., 1]**2 + q[..., 2]**2)
    obst = (dl > OBST.get(lv, 24)).astype(np.uint8); obst[pmw > 0] = 0; obst[water > 0] = 0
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
    if lv in OBST: leaf[:] = 0   # prairie claire : l'herbe n'est pas un feuillage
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
    obst[water > 0] = 0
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
    out[str(lv)] = {'inside': inside, 'art': art, 'routes': ROUTES if len(ROUTES) > 1 else None, 'lights': lights, 'pts': pts, 'off': off, 'w': round(float(wid), 1), 'ponds': ponds}
    vis = im.copy(); o = cv2.resize(m, (W, H), interpolation=cv2.INTER_NEAREST)
    vis[o[..., 2] > 0] = (vis[o[..., 2] > 0]*.4 + np.array((255, 200, 0))*.6).astype(np.uint8)
    vis[o[..., 1] > 0] = (vis[o[..., 1] > 0]*.45 + np.array((40, 40, 255))*.55).astype(np.uint8)
    for rr in ROUTES:
        for p, q in zip(rr, rr[1:]): cv2.line(vis, Im(*p), Im(*q), (0, 255, 255), 6)
    cv2.putText(vis, str(lv), (30, 90), cv2.FONT_HERSHEY_SIMPLEX, 3, (255, 255, 255), 6)
    sheet.append(cv2.resize(vis, (768, 512)))
    print(lv, 'hors chemin', off, 'largeur', out[str(lv)]['w'], 'mares', npond, ponds, 'entrée', pts[0], 'sortie', pts[-1], 'points', len(pts))
json.dump(out, open(J, 'w'))
cv2.imwrite('/tmp/lune-v2-trace.jpg', np.hstack(sheet))
