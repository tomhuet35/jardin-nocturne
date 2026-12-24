# Nouvelle carte d'un niveau à partir d'une capture du jeu : alignée sur l'ancienne carte, les zones cachées ou couvertes
# par l'interface sont reprises de l'ancienne carte, recolorée dans la palette de la nouvelle.
import cv2, numpy as np, sys, json
src, old, out = sys.argv[1], sys.argv[2], sys.argv[3]
cfg = json.loads(sys.argv[4])   # {"right": largeur utile, "hud": [[x0,y0,x1,y1],...], "ell": [[cx,cy,rx,ry,ang],...], "artell": [...] }
new = cv2.imread(src); art = cv2.imread(old); H, W = art.shape[:2]
right = cfg.get('right', new.shape[1])
g1 = cv2.cvtColor(new[:, :right], cv2.COLOR_BGR2GRAY); g2 = cv2.cvtColor(art, cv2.COLOR_BGR2GRAY)
sift = cv2.SIFT_create(6000); k1, d1 = sift.detectAndCompute(g1, None); k2, d2 = sift.detectAndCompute(g2, None)
m = cv2.BFMatcher().knnMatch(d1, d2, k=2); good = [a for a, b in m if a.distance < .72*b.distance]
p1 = np.float32([k1[a.queryIdx].pt for a in good]); p2 = np.float32([k2[a.trainIdx].pt for a in good])
A, inl = cv2.estimateAffinePartial2D(p1, p2, method=cv2.RANSAC, ransacReprojThreshold=3)
if cfg.get('A'): A = np.float32(cfg['A']); inl = np.ones((len(p1), 1), np.uint8)
np.save(out + '.A.npy', A)
print('points', len(good), 'retenus', int(inl.sum()), 'échelle', round(float(np.hypot(A[0, 0], A[0, 1])), 4))
warp = cv2.warpAffine(new, A, (W, H), flags=cv2.INTER_LANCZOS4)
srcm = np.zeros(new.shape[:2], np.uint8); srcm[:, :right - 2] = 255
hud = np.zeros(new.shape[:2], np.uint8)
for x0, y0, x1, y1 in cfg.get('hud', []): cv2.rectangle(hud, (x0, y0), (x1, y1), 255, -1)
for cx, cy, rx, ry, ang in cfg.get('ell', []): cv2.ellipse(hud, (cx, cy), (rx, ry), ang, 0, 360, 255, -1)
valid = cv2.erode(cv2.warpAffine(srcm, A, (W, H), flags=cv2.INTER_NEAREST), np.ones((7, 7), np.uint8))
hudw = cv2.warpAffine(hud, A, (W, H), flags=cv2.INTER_NEAREST)
for cx, cy, rx, ry, ang in cfg.get('artell', []): cv2.ellipse(hudw, (cx, cy), (rx, ry), ang, 0, 360, 255, -1)
good = (valid > 0) & (hudw == 0)
la, ln = cv2.cvtColor(art, cv2.COLOR_BGR2LAB), cv2.cvtColor(warp, cv2.COLOR_BGR2LAB)
ov = cv2.erode(good.astype(np.uint8), np.ones((15, 15), np.uint8)) > 0
out_l = la.copy()
for c in range(3):
    a = la[..., c][ov]; b = ln[..., c][ov]
    ha = np.bincount(a, minlength=256).cumsum()/a.size; hb = np.bincount(b, minlength=256).cumsum()/b.size
    out_l[..., c] = cv2.LUT(la[..., c], np.searchsorted(hb, ha).clip(0, 255).astype(np.uint8))
if cfg.get('lut'):
    # Correspondance couleur par couleur (ancienne -> nouvelle) apprise là où les deux cartes se recouvrent :
    # chaque teinte (feuillage, chemin, herbe…) prend sa propre correction ; sinon repli sur l'égalisation globale.
    from scipy import ndimage
    N = 16; q = (la.astype(np.int32)*N) >> 8; idx = (q[..., 0]*N + q[..., 1])*N + q[..., 2]
    io = idx[ov]; cnt = np.bincount(io, minlength=N**3).reshape(N, N, N).astype(np.float32)
    dlt = []
    for c in range(3):
        s = np.bincount(io, (ln[..., c][ov].astype(np.float32) - la[..., c][ov]), minlength=N**3).reshape(N, N, N)
        dlt.append(ndimage.gaussian_filter(s, 0.8) / (ndimage.gaussian_filter(cnt, 0.8) + 1e-6))
    wc = ndimage.gaussian_filter(cnt, 0.8); wc = wc/(wc + 30)
    coords = (la.astype(np.float32)*N/256 - 0.5).transpose(2, 0, 1)
    wpx = ndimage.map_coordinates(wc, coords, order=1, mode='nearest')
    lab = la.astype(np.float32)
    for c in range(3):
        dp = ndimage.map_coordinates(dlt[c], coords, order=1, mode='nearest')
        lab[..., c] = la[..., c] + wpx*dp + (1 - wpx)*(out_l[..., c].astype(np.float32) - la[..., c])
    out_l = np.clip(lab, 0, 255).astype(np.uint8)
artm = cv2.cvtColor(out_l, cv2.COLOR_LAB2BGR)
if cfg.get('local'):
    # correction lente et locale : autour de chaque zone reprise de l'ancienne carte, ses couleurs rejoignent la nouvelle
    okm = ov.astype(np.float32); sg = cfg.get('local_sigma', 40)
    dd = (warp.astype(np.float32) - artm.astype(np.float32))*okm[..., None]
    num = cv2.GaussianBlur(dd, (0, 0), sg); den = cv2.GaussianBlur(okm, (0, 0), sg)[..., None]
    corr = num/np.maximum(den, 1e-3)*np.clip(den/.08, 0, 1)
    artm = np.clip(artm.astype(np.float32) + corr, 0, 255).astype(np.uint8)
ek, bk = cfg.get('erode', 25), cfg.get('blur', 14)
w = cv2.GaussianBlur(cv2.erode(good.astype(np.uint8), np.ones((ek, ek), np.uint8)).astype(np.float32), (0, 0), bk)[..., None]
res = (warp*w + artm*(1 - w)).astype(np.uint8)
cv2.imwrite(out, res, [cv2.IMWRITE_JPEG_QUALITY, 92])
print('couverture de la capture', round(100*float((valid > 0).mean()), 1), '%')
