import cv2, numpy as np, json, sys
R = '/home/claude/repo/'
def fill(k):
    M = cv2.imread(f'{R}assets/mq-m2/maquette-{k}.png')
    T1 = cv2.resize(cv2.imread(f'{R}assets/img/mq-propre-{k}1.jpg'), (1278, 852), interpolation=cv2.INTER_AREA)
    T2 = cv2.resize(cv2.imread(f'{R}assets/img/mq-propre-{k}2.jpg'), (1278, 852), interpolation=cv2.INTER_AREA)
    F = np.zeros_like(M, np.float32); Wt = np.zeros(M.shape[:2], np.float32)
    w1 = np.clip((1023 - np.arange(1278)) / 200, 0, 1); w2 = np.clip((np.arange(568, 1846) - 823) / 200, 0, 1)
    F[:, :1278] += T1 * w1[None, :, None]; Wt[:, :1278] += w1[None]
    F[:, 568:] += T2 * w2[None, :, None]; Wt[:, 568:] += w2[None]
    return M, (F / Wt[..., None]).astype(np.uint8)
def bubbles(M):
    hsv = cv2.cvtColor(M, cv2.COLOR_BGR2HSV).astype(int); h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    out = []
    for kind, m in (('vert', (h >= 30) & (h <= 50) & (s > 150) & (v > 170)), ('verrou', (h >= 125) & (h <= 155) & (s > 110) & (v > 100))):
        m = m.astype(np.uint8); m[:105] = 0; m[695:] = 0
        m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
        n, lab, st, cen = cv2.connectedComponentsWithStats(m)
        for i in range(1, n):
            x, y, w, hh, a = st[i]
            if 1500 < a < 6000 and 55 < w < 130 and 35 < hh < 100 and 0.9 < w / hh < 2.2: out.append([kind, int(cen[i][0]), int(cen[i][1]), int(w), int(hh)])
    return sorted(out, key=lambda b: b[1])
if __name__ == '__main__':
    res = {}
    for k in 'bcde':
        M, F = fill(k)
        cv2.imwrite(f'/home/claude/work/mq/fill-{k}.png', F)
        res[k] = bubbles(M); print(k, len(res[k]), [(b[0][0], b[1], b[2], b[3], b[4]) for b in res[k]])
    json.dump(res, open('/home/claude/work/mq/bulles.json', 'w'))
