# Carte de placement de la grande carte de Survie : eau (Lotus) et décors ; grille 240 x 160 (1 case = 4 unités)
import numpy as np, cv2
R = '/home/claude/repo/'
im = cv2.imread(R + 'assets/img/map-survie.jpg'); H, W = im.shape[:2]
hsv0 = cv2.cvtColor(im, cv2.COLOR_BGR2HSV); h0, s0, v0 = [hsv0[..., i].astype(int) for i in range(3)]
pm = ((h0 >= 120) & (h0 <= 165) & (s0 > 70) & (v0 > 80)).astype(np.uint8)
pm = cv2.morphologyEx(pm, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)); pm = cv2.morphologyEx(pm, cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(pm); pm = (lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
hsv = cv2.cvtColor(cv2.GaussianBlur(im, (0, 0), 3), cv2.COLOR_BGR2HSV).astype(int); h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
water = ((h >= 94) & (h <= 126) & (s > 150) & (v > 60)).astype(np.uint8); water[:110] = 0
water[cv2.dilate(pm, np.ones((9, 9), np.uint8)) > 0] = 0
water = cv2.morphologyEx(water, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8)); water = cv2.morphologyEx(water, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8))
n, lab, st, cen = cv2.connectedComponentsWithStats(water); keep = np.zeros_like(water)
for i in range(1, n):
    if st[i, 4] < 5000: continue
    cnts, _ = cv2.findContours((lab == i).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE); cv2.drawContours(keep, cnts, -1, 1, -1)
    print('mare', [round(float(c)) for c in cen[i]], st[i, 4])
water = keep; water[pm > 0] = 0
small = cv2.resize(im, (W//4, H//4), interpolation=cv2.INTER_AREA)
bg = cv2.resize(cv2.medianBlur(small, 41), (W, H), interpolation=cv2.INTER_LINEAR)
L1 = cv2.cvtColor(cv2.GaussianBlur(im, (0, 0), 2), cv2.COLOR_BGR2LAB).astype(np.float32); L2 = cv2.cvtColor(bg, cv2.COLOR_BGR2LAB).astype(np.float32)
dd = L1 - L2; d = np.sqrt((.5*dd[..., 0])**2 + dd[..., 1]**2 + dd[..., 2]**2)
obst = (d > 20).astype(np.uint8)
obst[cv2.dilate(pm, np.ones((41, 41), np.uint8)) > 0] = 0
obst[cv2.dilate(water, np.ones((9, 9), np.uint8)) > 0] = 0
obst = cv2.morphologyEx(obst, cv2.MORPH_OPEN, np.ones((11, 11), np.uint8)); obst = cv2.morphologyEx(obst, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
cnts, _ = cv2.findContours(obst, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE); full = np.zeros_like(obst)
for c in cnts:
    if cv2.contourArea(c) >= 900: cv2.drawContours(full, [c], -1, 1, -1)
obst = cv2.dilate(full, np.ones((9, 9), np.uint8)); obst[pm > 0] = 0; obst[water > 0] = 0
obst[:100] = 1                                    # ciel en haut de l'image
gw, gh = 240, 160
wat = cv2.resize(water.astype(np.float32), (gw, gh), interpolation=cv2.INTER_AREA) > .5
ob = cv2.resize(obst.astype(np.float32), (gw, gh), interpolation=cv2.INTER_AREA) > .35
out = np.zeros((gh, gw, 3), np.uint8); out[..., 2] = wat*255; out[..., 1] = ob*255
cv2.imwrite(R + 'assets/img/mask-map-survie.png', out)
dbg = im.copy(); o = cv2.resize(out, (W, H), interpolation=cv2.INTER_NEAREST)
dbg[o[..., 2] > 0] = (dbg[o[..., 2] > 0]*.4 + np.array((255, 200, 0))*.6).astype(np.uint8)
dbg[o[..., 1] > 0] = (dbg[o[..., 1] > 0]*.45 + np.array((40, 40, 255))*.55).astype(np.uint8)
cv2.imwrite('/tmp/mask-survie.jpg', cv2.resize(dbg, (1024, 683)))
