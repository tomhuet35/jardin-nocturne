# Masque de placement de la carte de Survie (maquette) : grille 225 x 174 (1 case = 4 unités)
import numpy as np, cv2
R = '/home/claude/repo/'
im = cv2.imread(R + 'assets/img/map-survie-v2.jpg'); H, W = im.shape[:2]
hsv0 = cv2.cvtColor(im, cv2.COLOR_BGR2HSV); h0, s0, v0 = [hsv0[..., i].astype(int) for i in range(3)]
pm = ((h0 >= 125) & (h0 <= 160) & (s0 > 80) & (v0 > 90)).astype(np.uint8)
pm = cv2.morphologyEx(pm, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)); pm = cv2.morphologyEx(pm, cv2.MORPH_CLOSE, np.ones((19, 19), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(pm); pm = (lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
hsv = cv2.cvtColor(cv2.GaussianBlur(im, (0, 0), 2), cv2.COLOR_BGR2HSV).astype(int); h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
water = ((h >= 95) & (h <= 128) & (s > 120) & (v > 45)).astype(np.uint8); water[:300] = 0
water[cv2.dilate(pm, np.ones((7, 7), np.uint8)) > 0] = 0
water = cv2.morphologyEx(water, cv2.MORPH_CLOSE, np.ones((21, 21), np.uint8)); water = cv2.morphologyEx(water, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
n, lab, st, cen = cv2.connectedComponentsWithStats(water); keep = np.zeros_like(water)
for i in range(1, n):
    if i != 1 + np.argmax(st[1:, 4]): continue          # une seule mare sur cette carte
    cnts, _ = cv2.findContours((lab == i).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE); cv2.drawContours(keep, cnts, -1, 1, -1)
    print('mare', [round(float(c)) for c in cen[i]], st[i, 4])
water = keep; water[pm > 0] = 0
small = cv2.resize(im, (W//4, H//4), interpolation=cv2.INTER_AREA)
bg = cv2.resize(cv2.medianBlur(small, 31), (W, H), interpolation=cv2.INTER_LINEAR)
L1 = cv2.cvtColor(cv2.GaussianBlur(im, (0, 0), 2), cv2.COLOR_BGR2LAB).astype(np.float32); L2 = cv2.cvtColor(bg, cv2.COLOR_BGR2LAB).astype(np.float32)
dd = L1 - L2; d = np.sqrt((.5*dd[..., 0])**2 + dd[..., 1]**2 + dd[..., 2]**2)
obst = (d > 24).astype(np.uint8)
obst[cv2.dilate(pm, np.ones((45, 45), np.uint8)) > 0] = 0
obst[cv2.dilate(water, np.ones((7, 7), np.uint8)) > 0] = 0
obst = cv2.morphologyEx(obst, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8)); obst = cv2.morphologyEx(obst, cv2.MORPH_CLOSE, np.ones((13, 13), np.uint8))
cnts, _ = cv2.findContours(obst, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE); full = np.zeros_like(obst)
for c in cnts:
    a = cv2.contourArea(c)
    if a < 1200: continue
    one = np.zeros_like(obst); cv2.drawContours(one, [c], -1, 1, -1)
    hh, vv = h0[one > 0], v0[one > 0]
    if a < 4000 and np.mean((hh >= 15) & (hh <= 40) & (vv > 120)) > .25: continue   # luciole : pas un obstacle
    full[one > 0] = 1
obst = cv2.dilate(full, np.ones((7, 7), np.uint8))
# l'arbre (tronc et feuillage), la maison et le ciel : bloqués en entier
cv2.ellipse(obst, (930, 150), (230, 160), 0, 0, 360, 1, -1)
cv2.rectangle(obst, (915, 560), (1185, 815), 1, -1)
obst[:150] = 1
obst[pm > 0] = 0; obst[water > 0] = 0
gw, gh = 225, 174
wat = cv2.resize(water.astype(np.float32), (gw, gh), interpolation=cv2.INTER_AREA) > .5
ob = cv2.resize(obst.astype(np.float32), (gw, gh), interpolation=cv2.INTER_AREA) > .35
out = np.zeros((gh, gw, 3), np.uint8); out[..., 2] = wat*255; out[..., 1] = ob*255
cv2.imwrite(R + 'assets/img/mask-map-survie-v2.png', out)
dbg = im.copy(); o = cv2.resize(out, (W, H), interpolation=cv2.INTER_NEAREST)
dbg[o[..., 2] > 0] = (dbg[o[..., 2] > 0]*.4 + np.array((255, 200, 0))*.6).astype(np.uint8)
dbg[o[..., 1] > 0] = (dbg[o[..., 1] > 0]*.45 + np.array((40, 40, 255))*.55).astype(np.uint8)
cv2.imwrite('/tmp/s2-mask.jpg', cv2.resize(dbg, (810, 627)))
