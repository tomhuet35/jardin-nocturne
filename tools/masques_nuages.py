# Royaume des Nuages : on ne plante que sur le dessus herbu des îles volantes (le reste = obstacle)
import cv2, numpy as np
R = '/home/claude/repo/assets/img/'
gw, gh = 288, 192
dbg = []
for n in (25, 26, 27):
    im = cv2.imread(f'{R}map-m2-{n}.jpg'); H, W = im.shape[:2]
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV).astype(int); h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    grass = ((h >= 33) & (h <= 90) & (s > 45) & (v > 30) & (v < 170)).astype(np.uint8)
    grass = cv2.morphologyEx(grass, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    grass = cv2.morphologyEx(grass, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
    k, lab, st, cen = cv2.connectedComponentsWithStats(grass)
    isl = np.zeros_like(grass)
    for i in range(1, k):
        x, y, w, hh, a = st[i]
        if a < 6000 or x <= 2 or y <= 2 or x + w >= W - 2 or y + hh >= H - 2: continue   # feuillage du coin, petits bouts
        comp = (lab == i).astype(np.uint8)
        cnts, _ = cv2.findContours(comp, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        cv2.drawContours(isl, cnts, -1, 1, -1)        # le dessus entier, sans trous
    isl = cv2.erode(isl, np.ones((9, 9), np.uint8))
    g = cv2.resize(isl.astype(np.float32), (gw, gh), interpolation=cv2.INTER_AREA) > .6
    out = np.zeros((gh, gw, 3), np.uint8); out[..., 1] = np.where(g, 0, 255)      # G = obstacle partout sauf sur les îles
    cv2.imwrite(f'{R}mask-nuages-{n}.png', out)
    big = cv2.resize(g.astype(np.uint8), (W, H), interpolation=cv2.INTER_NEAREST)
    d = im.copy(); d[big == 0] = (d[big == 0]*.45 + np.array((40, 40, 255))*.55).astype(np.uint8)
    dbg.append(cv2.resize(d, (576, 384))); print(n, 'îles', int(g.sum()), 'cases sur', gw*gh)
cv2.imwrite('/tmp/masques-nuages.jpg', np.hstack(dbg))
