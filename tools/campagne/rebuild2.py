import cv2, numpy as np, json
R = '/home/claude/repo/'
SEG = [('d', 0, 1495, 0), ('e', 510, 1480, 985), ('c', 30, 1846, 2435), ('b', 370, 1846, 3911)]
W = SEG[-1][2] + SEG[-1][3]; H = 852
img = {k: cv2.imread(f'ia-{k}.png').astype(np.float32) for k in 'decb'}
acc = np.zeros((H, W, 3), np.float32); wt = np.zeros((H, W), np.float32); F = 30
for i, (k, a, b, off) in enumerate(SEG):
    ga, gb = a + off, b + off
    lo = max(ga - F if i else ga, off); hi = min(gb + F if i < len(SEG) - 1 else gb, 1846 + off)
    xs = np.arange(lo, hi); w = np.ones(len(xs), np.float32)
    if i: w = np.minimum(w, np.clip((xs - (ga - F)) / (2 * F), 0, 1))
    if i < len(SEG) - 1: w = np.minimum(w, np.clip(((gb + F) - xs) / (2 * F), 0, 1))
    acc[:, lo:hi] += img[k][:, lo - off:hi - off] * w[None, :, None]; wt[:, lo:hi] += w[None]
comp = (acc / np.maximum(wt, 1e-6)[..., None]).clip(0, 255).astype(np.uint8)
cv2.imwrite('brut2.png', comp); print('carte', W, 'x', H)
wins = {1: 856, 2: 1826, 3: 3642}
for n, x0 in wins.items():
    w = comp[:, x0:x0 + 1278].copy()
    if n == 2:
        P = np.array([(2370, 286), (2400, 318), (2438, 360), (2486, 410), (2540, 452), (2610, 482)], np.int32) - [x0, 0]
        cv2.polylines(w, [P], False, (70, 100, 130), 40, cv2.LINE_AA); cv2.polylines(w, [P], False, (150, 190, 222), 32, cv2.LINE_AA)
    cv2.imwrite(f'{R}assets/mq-m2/raccord2-{n}.png', w)
