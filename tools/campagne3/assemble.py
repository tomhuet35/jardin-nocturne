# Nouvelle campagne (4 maquettes) : moitiés nettoyées -> maquettes propres -> grande carte
import cv2, numpy as np, json, sys
R = '/home/claude/repo/'; Wk = '/home/claude/work/mq3/'
WID = {'a': 1514, 'b': 1846, 'c': 1846, 'd': 1846}
# position de chaque maquette dans la carte (x du bord gauche) et coupures entre maquettes
OFF = {'a': 0, 'b': 1222, 'c': 2797, 'd': 3557}
CUT = {'ab': 1350, 'bc': 3040, 'cd': 3697}
H = 852; W = OFF['d'] + WID['d']
def seam_blend(A, B, lo, hi):
    """couture de coût minimal entre deux images de même taille dans la bande [lo, hi), avec un fondu de 12 px"""
    cost = cv2.GaussianBlur(np.abs(A[:, lo:hi] - B[:, lo:hi]).sum(axis=2), (5, 5), 0); h, w = cost.shape; big = 1e9
    acc = cost.copy(); back = np.zeros((h, w), np.int32)
    for y in range(1, h):
        prev = acc[y - 1]; cand = np.stack([np.r_[big, prev[:-1]], prev, np.r_[prev[1:], big]])
        j = np.argmin(cand, axis=0); acc[y] = cand[j, np.arange(w)] + cost[y]; back[y] = np.arange(w) + (j - 1)
    s = np.zeros(h, np.int32); s[-1] = int(np.argmin(acc[-1]))
    for y in range(h - 1, 0, -1): s[y - 1] = back[y, s[y]]
    xs = np.arange(A.shape[1])[None, :]; wgt = np.clip((xs - (s[:, None] + lo)) / 12 + .5, 0, 1)
    wgt = cv2.GaussianBlur(wgt.astype(np.float32), (1, 9), 0)[..., None]
    return A * (1 - wgt) + B * wgt, s + lo
def propre(k):
    """les deux moitiés nettoyées d'une maquette, recollées"""
    T1 = cv2.resize(cv2.imread(f'{R}assets/img/mq3-propre-{k}1.jpg'), (1278, 852), interpolation=cv2.INTER_AREA).astype(np.float32)
    T2 = cv2.resize(cv2.imread(f'{R}assets/img/mq3-propre-{k}2.jpg'), (1278, 852), interpolation=cv2.INTER_AREA).astype(np.float32)
    w = WID[k]; o = w - 1278; A = np.zeros((852, w, 3), np.float32); B = A.copy()
    A[:, :1278] = T1; B[:, o:] = T2
    ov0, ov1 = o, 1278; m = (ov1 - ov0); out, s = seam_blend(A, B, ov0 + m//6, ov1 - m//6)
    out[:, :ov0] = T1[:, :ov0]; out[:, ov1:] = T2[:, ov1 - o:]
    print(k, 'couture des moitiés x', s.min(), '-', s.max())
    return out
if __name__ == '__main__':
    P = {k: propre(k) for k in 'abcd'}
    for k in 'abcd': cv2.imwrite(f'{Wk}propre-{k}.png', P[k].clip(0, 255).astype(np.uint8))
    canv = {k: np.zeros((H, W, 3), np.float32) for k in 'abcd'}
    for k in 'abcd': canv[k][:, OFF[k]:OFF[k] + WID[k]] = P[k]
    out = canv['a'].copy(); seams = {}
    for (k1, k2), c in zip(('ab', 'bc', 'cd'), (CUT['ab'], CUT['bc'], CUT['cd'])):
        lo, hi = max(OFF[k2] + 20, c - 60), min(OFF[k1] + WID[k1] - 20, c + 60)
        blended, s = seam_blend(out, canv[k2], lo, hi)
        out[:, lo:] = blended[:, lo:]; out[:, hi:] = canv[k2][:, hi:]; seams[k1 + k2] = [int(s.min()), int(s.max())]
    cv2.imwrite(f'{Wk}brut.png', out.clip(0, 255).astype(np.uint8)); json.dump(seams, open(f'{Wk}coutures.json', 'w'))
    print('carte', W, 'x', H, 'coutures', seams)
