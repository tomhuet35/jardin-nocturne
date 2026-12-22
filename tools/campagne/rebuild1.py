import cv2, numpy as np
R = '/home/claude/repo/'
def merged(k):
    T1 = cv2.resize(cv2.imread(f'{R}assets/img/mq-propre-{k}1.jpg'), (1278, 852), interpolation=cv2.INTER_AREA).astype(np.float32)
    T2 = cv2.resize(cv2.imread(f'{R}assets/img/mq-propre-{k}2.jpg'), (1278, 852), interpolation=cv2.INTER_AREA).astype(np.float32)
    A = T1[:, 568:1278]; B = T2[:, 0:710]                      # zone commune (710 px)
    cost = cv2.GaussianBlur(np.abs(A - B).sum(axis=2), (5, 5), 0)
    lo, hi = 90, 620                                           # la couture reste loin des bords des deux images
    big = 1e9; H, Wd = cost.shape
    acc = np.full((H, Wd), big, np.float32); acc[0, lo:hi] = cost[0, lo:hi]; back = np.zeros((H, Wd), np.int32)
    for y in range(1, H):
        prev = acc[y - 1]
        cand = np.stack([np.roll(prev, 1), prev, np.roll(prev, -1)]); cand[0, 0] = big; cand[2, -1] = big
        j = np.argmin(cand, axis=0); acc[y] = cand[j, np.arange(Wd)] + cost[y]; back[y] = np.arange(Wd) + (j - 1)
        acc[y, :lo] = big; acc[y, hi:] = big
    seam = np.zeros(H, np.int32); seam[-1] = int(np.argmin(acc[-1]))
    for y in range(H - 1, 0, -1): seam[y - 1] = back[y, seam[y]]
    xs = np.arange(Wd)[None, :]; w = np.clip((xs - seam[:, None]) / 10 + .5, 0, 1)   # fondu de 10 px le long de la couture
    w = cv2.GaussianBlur(w.astype(np.float32), (1, 9), 0)
    out = np.zeros((852, 1846, 3), np.float32)
    out[:, :568] = T1[:, :568]; out[:, 1278:] = T2[:, 710:]
    out[:, 568:1278] = A * (1 - w[..., None]) + B * w[..., None]
    print(k, 'couture x', 568 + seam.min(), '-', 568 + seam.max(), 'écart moyen le long', round(float(cost[np.arange(H), seam].mean()), 1))
    return out.clip(0, 255).astype(np.uint8), seam + 568
for k in 'decb':
    img, seam = merged(k)
    if k == 'c':   # le nettoyage avait effacé le bonhomme de neige : on le reprend sur la maquette
        M = cv2.imread(f'{R}assets/mq-m2/maquette-c.png')
        m = np.zeros(img.shape[:2], np.float32); cv2.ellipse(m, (762, 402), (52, 64), 0, 0, 360, 1, -1)
        m = cv2.GaussianBlur(m, (0, 0), 7)[..., None]
        img = (img * (1 - m) + M * m).astype(np.uint8)
    cv2.imwrite(f'ia-{k}.png', img); np.save(f'couture-{k}.npy', seam)
