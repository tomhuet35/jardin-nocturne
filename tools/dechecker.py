# Retire un damier clair peint à la place de la transparence : remplissage depuis les bords sur les pixels gris clair.
import sys, cv2, numpy as np
from PIL import Image
src, out, size = sys.argv[1], sys.argv[2], int(sys.argv[3])
im = np.array(Image.open(src).convert('RGB')); h, w = im.shape[:2]
hsv = cv2.cvtColor(im, cv2.COLOR_RGB2HSV)
cand = ((hsv[..., 1] < 22) & (hsv[..., 2] > 196)).astype(np.uint8)
n, lab = cv2.connectedComponents(cand, connectivity=4)
border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
bg = np.isin(lab, list(border)).astype(np.uint8)
bg = cv2.morphologyEx(bg, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
fg = (1 - bg).astype(np.uint8)
# garder le plus gros morceau (et ce qui le touche), retirer les miettes
n2, lab2, st, _ = cv2.connectedComponentsWithStats(fg, connectivity=8)
keep = np.zeros_like(fg)
for i in range(1, n2):
    if st[i, cv2.CC_STAT_AREA] > 0.002*h*w: keep[lab2 == i] = 1
fg = cv2.erode(keep, np.ones((3, 3), np.uint8), iterations=1)
alpha = cv2.GaussianBlur(fg.astype(np.float32), (0, 0), 1.0)
rgba = np.dstack([im, (alpha*255).clip(0, 255).astype(np.uint8)])
ys, xs = np.nonzero(fg); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
pad = int(0.03*max(w, h)); x0, y0 = max(0, x0 - pad), max(0, y0 - pad); x1, y1 = min(w, x1 + pad), min(h, y1 + pad)
rgba = rgba[y0:y1, x0:x1]
s = size/max(rgba.shape[:2]); rgba = cv2.resize(rgba, (round(rgba.shape[1]*s), round(rgba.shape[0]*s)), interpolation=cv2.INTER_AREA)
Image.fromarray(rgba).save(out, optimize=False)
print(out, rgba.shape)
