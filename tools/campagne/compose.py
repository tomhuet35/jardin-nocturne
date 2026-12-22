import cv2, numpy as np, json
# segments (maquette source, début, fin) et position globale : x_global = x_source + décalage
SEG = [('d', 0, 1495, 0), ('e', 510, 1480, 985), ('c', 30, 1846, 2435), ('b', 370, 1846, 3911)]
W = SEG[-1][2] + SEG[-1][3]; H = 852
img = {k: cv2.imread(f'propre-{k}.png').astype(np.float32) for k in 'decb'}
acc = np.zeros((H, W, 3), np.float32); wt = np.zeros((H, W), np.float32)
F = 30   # demi-largeur des fondus aux raccords
for i, (k, a, b, off) in enumerate(SEG):
    ga, gb = a + off, b + off
    lo = ga - F if i else ga; hi = gb + F if i < len(SEG) - 1 else gb
    lo = max(lo, off); hi = min(hi, 1846 + off)
    xs = np.arange(lo, hi)
    w = np.ones(len(xs), np.float32)
    if i: w = np.minimum(w, np.clip((xs - (ga - F)) / (2 * F), 0, 1))
    if i < len(SEG) - 1: w = np.minimum(w, np.clip(((gb + F) - xs) / (2 * F), 0, 1))
    acc[:, lo:hi] += img[k][:, lo - off:hi - off] * w[None, :, None]; wt[:, lo:hi] += w[None]
comp = (acc / np.maximum(wt, 1e-6)[..., None]).clip(0, 255).astype(np.uint8)
cv2.imwrite('brut.png', comp); print('carte', W, 'x', H)
B = json.load(open('bulles-ok.json'))
off = {k: o for k, a, b, o in SEG}
pts = [(x + off['d'], y) for x, y, t in B['d'][:9]] + [(x + off['e'], y) for x, y, t in B['e'][3:8]]
json.dump({'W': W, 'H': H, 'seams': [SEG[i][2] + SEG[i][3] for i in range(3)], 'pts': pts, 'off': off,
           'c': [(x + off['c'], y) for x, y, t in B['c']], 'b': [(x + off['b'], y) for x, y, t in B['b'][2:]]}, open('compose.json', 'w'))
v = cv2.resize(comp, (W // 3, H // 3))
for s in (1495, 2465, 4281): cv2.line(v, (s // 3, 0), (s // 3, H // 3), (0, 0, 255), 1)
cv2.imwrite('/tmp/brut-apercu.jpg', v, [cv2.IMWRITE_JPEG_QUALITY, 85])
