# Masques de placement des 15 cartes du Monde 2 : grille 180 x 120 (1 case = 4 unités), R = eau, G = obstacle
import json, numpy as np, cv2
K = 1536/720; OY = 30; Im = lambda x, y: (int(x*K), int((y + OY)*K))
T = json.load(open('/home/claude/work/m2-traces.json')); sheet = []
for lv in range(16, 31):
    im = cv2.imread(f'/home/claude/repo/assets/img/map-m2-{lv}.jpg'); H, W = im.shape[:2]
    pm = np.zeros((H, W), np.uint8); cv2.polylines(pm, [np.array([Im(*p) for p in T[str(lv)]['pts']], np.int32)], False, 1, int(50*K))
    hsv = cv2.cvtColor(cv2.GaussianBlur(im, (0, 0), 2), cv2.COLOR_BGR2HSV).astype(int); h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    water = np.zeros((H, W), np.uint8)
    if 22 <= lv <= 24:   # mares du marais : eau bleu-vert plus claire que le sol
        hb = cv2.cvtColor(cv2.GaussianBlur(im, (0, 0), 3), cv2.COLOR_BGR2HSV).astype(int)
        water = ((hb[..., 0] >= 75) & (hb[..., 0] <= 110) & (hb[..., 2] > 72) & (hb[..., 1] > 150)).astype(np.uint8)
        water[:200] = 0; water[cv2.dilate(pm, np.ones((9, 9), np.uint8)) > 0] = 0
        water = cv2.morphologyEx(water, cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8)); water = cv2.morphologyEx(water, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8))
        n, lab, st, _ = cv2.connectedComponentsWithStats(water); keep = np.zeros_like(water)
        for i in range(1, n):
            if st[i, 4] < 4000: continue
            cnts, _ = cv2.findContours((lab == i).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE); cv2.drawContours(keep, cnts, -1, 1, -1)
        water = keep; water[pm > 0] = 0
    small = cv2.resize(im, (W//4, H//4), interpolation=cv2.INTER_AREA)
    bg = cv2.resize(cv2.medianBlur(small, 41), (W, H), interpolation=cv2.INTER_LINEAR)
    L1 = cv2.cvtColor(cv2.GaussianBlur(im, (0, 0), 2), cv2.COLOR_BGR2LAB).astype(np.float32); L2 = cv2.cvtColor(bg, cv2.COLOR_BGR2LAB).astype(np.float32)
    dd = L1 - L2; d = np.sqrt((.5*dd[..., 0])**2 + dd[..., 1]**2 + dd[..., 2]**2)
    obst = (d > (26 if 25 <= lv <= 27 else 22)).astype(np.uint8)
    obst[cv2.dilate(pm, np.ones((41, 41), np.uint8)) > 0] = 0
    obst[cv2.dilate(water, np.ones((9, 9), np.uint8)) > 0] = 0
    obst = cv2.morphologyEx(obst, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8)); obst = cv2.morphologyEx(obst, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
    cnts, _ = cv2.findContours(obst, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE); full = np.zeros_like(obst)
    for c in cnts:
        a = cv2.contourArea(c)
        if a < (700 if lv >= 28 else 1400): continue
        one = np.zeros_like(obst); cv2.drawContours(one, [c], -1, 1, -1)
        if a < 4000 and np.mean((h[one > 0] >= 15) & (h[one > 0] <= 40) & (v[one > 0] > 140)) > .3: continue   # lucioles
        full[one > 0] = 1
    obst = cv2.dilate(full, np.ones((9, 9), np.uint8))
    if 25 <= lv <= 27: obst[:] = 0          # nuages : on peut planter partout (les îles surtout)
    if lv <= 18:                            # forêt : tout le grand arbre (tronc + feuillage)
        tr = ((h >= 5) & (h <= 20) & (s > 80) & (v > 45) & (v < 150)).astype(np.uint8); tr[pm > 0] = 0
        tr = cv2.morphologyEx(tr, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
        n, lab, st, cen = cv2.connectedComponentsWithStats(tr)
        for i in range(1, n):
            if st[i, 4] > 2500: cv2.ellipse(obst, (int(cen[i][0]), int(cen[i][1]) - 60), (150, 150), 0, 0, 360, 1, -1)
    if lv == 18: cv2.ellipse(obst, (1090, 760), (150, 175), 0, 0, 360, 1, -1)   # le grand arbre en bas à droite
    if 19 <= lv <= 21:                      # hiver : la mare gelée
        ice = ((h >= 100) & (h <= 109) & (s > 128) & (v > 200)).astype(np.uint8); ice[:200] = 0
        ice = cv2.morphologyEx(ice, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8))
        n, lab, st, _ = cv2.connectedComponentsWithStats(ice)
        for i in range(1, n):
            if st[i, 4] > 3000: obst[cv2.dilate((lab == i).astype(np.uint8), np.ones((21, 21), np.uint8)) > 0] = 1
    obst[:150] = 1
    obst[pm > 0] = 0; obst[water > 0] = 0
    gw, gh = 180, 120
    wat = cv2.resize(water.astype(np.float32), (gw, gh), interpolation=cv2.INTER_AREA) > .5
    ob = cv2.resize(obst.astype(np.float32), (gw, gh), interpolation=cv2.INTER_AREA) > .35
    out = np.zeros((gh, gw, 3), np.uint8); out[..., 2] = wat*255; out[..., 1] = ob*255
    cv2.imwrite(f'/home/claude/repo/assets/img/mask-map-m2-{lv}.png', out)
    dbg = im.copy(); o = cv2.resize(out, (W, H), interpolation=cv2.INTER_NEAREST)
    dbg[o[..., 2] > 0] = (dbg[o[..., 2] > 0]*.4 + np.array((255, 200, 0))*.6).astype(np.uint8)
    dbg[o[..., 1] > 0] = (dbg[o[..., 1] > 0]*.45 + np.array((40, 40, 255))*.55).astype(np.uint8)
    cv2.putText(dbg, str(lv), (30, 90), cv2.FONT_HERSHEY_SIMPLEX, 3, (255, 255, 255), 6)
    sheet.append(cv2.resize(dbg, (384, 256)))
cv2.imwrite('/tmp/m2-masks.jpg', np.vstack([np.hstack(sheet[i:i+5]) for i in range(0, 15, 5)]))
