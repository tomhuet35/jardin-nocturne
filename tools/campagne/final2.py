import cv2, numpy as np
R = '/home/claude/repo/'
c = cv2.imread('brut2.png'); H, W = c.shape[:2]
wins = {1: 856, 2: 1826, 3: 3642}; seams = {1: 1495, 2: 2465, 3: 4281}
def poisson(dst, src, mask):
    n, lab, st, cen = cv2.connectedComponentsWithStats(mask)
    for i in range(1, n):
        x, y, w, h, a = st[i]; m = (lab == i).astype(np.uint8) * 255
        dst = cv2.seamlessClone(src, dst, m, (int(x + w // 2), int(y + h // 2)), cv2.NORMAL_CLONE)
    return dst
for n, x0 in wins.items():
    ai = cv2.resize(cv2.imread(f'{R}assets/img/raccord2-{n}.jpg'), (1278, 852), interpolation=cv2.INTER_AREA)
    src = c.copy(); src[:, x0:x0 + 1278] = ai
    m = np.zeros((H, W), np.uint8); s = seams[n]; half = 230 if n == 2 else 200
    m[4:H - 4, s - half:s + half] = 255
    if n == 3: cv2.circle(m, (4609, 151), 78, 255, -1)
    c = poisson(c, src, m)
    for ys in (slice(0, 6), slice(H - 6, H)): c[ys, s - half:s + half] = ai[ys, s - half - x0:s + half - x0]
# la lune en trop au-dessus de l'arche : on retire son halo par anneaux, puis on remplit son disque
cx, cy = 2027, 62; x0, x1, y0, y1 = 1760, 2300, 0, 330
box = c[y0:y1, x0:x1].astype(np.float32); yy, xx = np.mgrid[y0:y1, x0:x1]; d = np.hypot(xx - cx, yy - cy)
med = cv2.medianBlur(c[y0:y1, x0:x1], 11).astype(np.float32); V = med.max(axis=2)
base = np.percentile(V[(d > 170) & (d < 260) & (yy < 140)], 50)
skyish = (V < base + 22) & (yy < 145) & ~((xx > 2105) & (yy > 95)); far = skyish & (d > 175) & (d < 270)
A = np.stack([np.ones_like(xx), xx - cx, yy - cy, (xx - cx) ** 2, (yy - cy) ** 2, (xx - cx) * (yy - cy)], -1).astype(np.float32) / [1, 100, 100, 1e4, 1e4, 1e4]
sky = np.zeros_like(med)
for ch in range(3):
    coef, *_ = np.linalg.lstsq(A[far], med[..., ch][far], rcond=None); sky[..., ch] = A @ coef
Rz = med - sky; prof = np.zeros((200, 3), np.float32); cloudbox = (xx < 2020) & (yy > 84) & (yy < 136)
for b in range(200):
    sel = (d >= b) & (d < b + 1) & (d > 44) & ((V < base + 60) | (d < 60)) & (yy < 150) & ~((xx > 2105) & (yy > 95)) & ~cloudbox
    if sel.sum() > 8: prof[b] = np.median(Rz[sel], axis=0)
    elif b: prof[b] = prof[b - 1]
for ch in range(3): prof[:, ch] = np.convolve(np.pad(prof[:, ch], 6, mode='edge'), np.ones(13) / 13, 'valid')
prof = np.maximum(prof, 0) * np.clip((185 - np.arange(200)) / 40, 0, 1)[:, None]
halo = prof[np.clip(d.astype(int), 0, 199)]; halo[d >= 199] = 0
out = box - halo
rng = np.random.default_rng(5); disc = sky + rng.normal(0, 1.6, sky.shape)
for sx, sy in [(2003, 40), (2048, 72), (2020, 92), (2060, 38)]:
    g = np.zeros(d.shape, np.float32); cv2.circle(g, (sx - x0, sy - y0), 3, 1, -1); g = cv2.GaussianBlur(g, (0, 0), 1.1)
    disc += g[..., None] * np.array([110, 100, 90]); disc[sy - y0, sx - x0] = (240, 232, 220)
cloud = (V > base + 30) & (d > 54) & cloudbox
a = cv2.GaussianBlur((d < 66).astype(np.float32), (0, 0), 6)[..., None] * (1 - cv2.GaussianBlur(cloud.astype(np.float32), (0, 0), 2))[..., None]
c[y0:y1, x0:x1] = (out * (1 - a) + disc * a).clip(0, 255).astype(np.uint8)
cv2.imwrite('carte2.png', c)
cv2.imwrite(f'{R}assets/img/campagne-v2.jpg', c, [cv2.IMWRITE_JPEG_QUALITY, 88, cv2.IMWRITE_JPEG_PROGRESSIVE, 1])
import os; print('carte', c.shape, os.path.getsize(f'{R}assets/img/campagne-v2.jpg') // 1024, 'ko')
cv2.imwrite('/tmp/lune-v2.png', cv2.resize(c[0:220, 1880:2200], (960, 660), interpolation=cv2.INTER_LANCZOS4))
