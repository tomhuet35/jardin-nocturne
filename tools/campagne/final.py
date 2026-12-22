import cv2, numpy as np, json
c = cv2.imread('brut.png'); wins = json.load(open('fenetres.json')); R = '/home/claude/repo/'
H, W = c.shape[:2]
def poisson(dst, src, mask):
    n, lab, st, cen = cv2.connectedComponentsWithStats(mask)
    for i in range(1, n):
        x, y, w, h, a = st[i]; m = (lab == i).astype(np.uint8) * 255
        dst = cv2.seamlessClone(src, dst, m, (int(x + w // 2), int(y + h // 2)), cv2.NORMAL_CLONE)
    return dst
seams = {'1': 1495, '2': 2465, '3': 4281}
for n, x0 in wins.items():
    ai = cv2.resize(cv2.imread(f'{R}assets/img/raccord-{n}.jpg'), (1278, 852), interpolation=cv2.INTER_AREA)
    src = c.copy(); src[:, x0:x0 + 1278] = ai
    m = np.zeros((H, W), np.uint8); s = seams[n]; half = 230 if n == '2' else 200
    m[4:H - 4, s - half:s + half] = 255
    if n == '3': cv2.circle(m, (4609, 151), 78, 255, -1)          # la lune du château
    c = poisson(c, src, m)
    # bords haut et bas de la bande : fondu simple
    for ys in (slice(0, 6), slice(H - 6, H)):
        c[ys, s - half:s + half] = ai[ys, s - half - x0:s + half - x0]
# lune en trop au-dessus de l'arche : ciel dégradé + quelques étoiles
cx, cy, r = 2027, 62, 74
xs = np.arange(cx - r - 6, cx + r + 7); fill = c.copy().astype(np.float32)
for y in range(0, cy + r + 4):
    dy = y - cy
    if abs(dy) > r: continue
    hw = int(np.sqrt(max(r * r - dy * dy, 0))) + 4
    xl, xr = cx - hw - 3, cx + hw + 3
    L = c[y, max(xl - 6, 0):xl].astype(np.float32).mean(0); Rr = c[y, xr:xr + 6].astype(np.float32).mean(0)
    for x in range(xl, xr + 1):
        t = (x - xl) / max(1, xr - xl); fill[y, x] = L * (1 - t) + Rr * t
rng = np.random.default_rng(7)
fill[:cy + r + 4, cx - r - 6:cx + r + 7] += rng.normal(0, 2.2, (cy + r + 4, 2 * r + 13, 1))
for _ in range(7):
    a = rng.uniform(0, 6.28); d = rng.uniform(8, r - 8); sx, sy = int(cx + d * np.cos(a)), int(cy + d * np.sin(a) * .8)
    if sy < 2: continue
    rr = rng.choice([1, 1, 2]); g = np.zeros((H, W), np.float32); cv2.circle(g, (sx, sy), int(rr * 3), 1, -1); g = cv2.GaussianBlur(g, (0, 0), rr * 1.6)
    fill += (g[..., None] * np.array([235, 225, 210]) * .9)
    cv2.circle(fill, (sx, sy), int(rr), (255, 250, 240), -1, cv2.LINE_AA)
fill = fill.clip(0, 255).astype(np.uint8)
mm = np.zeros((H, W), np.uint8); cv2.circle(mm, (cx, cy), r, 255, -1); mm[:3] = 0
al = cv2.GaussianBlur(mm.astype(np.float32) / 255, (0, 0), 6)[..., None]
c = (c * (1 - al) + fill * al).astype(np.uint8)
cv2.imwrite('carte.png', c)
cv2.imwrite(f'{R}assets/img/campagne.jpg', c, [cv2.IMWRITE_JPEG_QUALITY, 88, cv2.IMWRITE_JPEG_PROGRESSIVE, 1])
import os; print('carte', c.shape, os.path.getsize(f'{R}assets/img/campagne.jpg') // 1024, 'ko')
for i, (a, b) in enumerate([(0, 1920), (1900, 3820), (3800, 5757)]):
    cv2.imwrite(f'/tmp/fin-{i}.jpg', cv2.resize(c[:, a:b], ((b - a) * 2 // 3, 568)), [cv2.IMWRITE_JPEG_QUALITY, 82])
cv2.imwrite('/tmp/fin-zoom.jpg', np.hstack([c[0:200, 1880:2200], c[200:400, 2250:2570]]))
