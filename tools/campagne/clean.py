import cv2, numpy as np, json
R = '/home/claude/repo/'; Wd = '/home/claude/work/mq/'
B = {  # bulles retenues (cx, cy, type) — maquettes 1846 x 852
 'd': [(153,523,'v'),(260,464,'v'),(383,497,'v'),(523,492,'v'),(632,382,'v'),(758,317,'v'),(1098,316,'v'),(1174,432,'v'),(1283,497,'v'),(1632,435,'v'),(1734,347,'v')],
 'e': [(65,316,'v'),(136,423,'v'),(275,478,'v'),(613,467,'v'),(773,390,'v'),(908,350,'v'),(1095,368,'v'),(1242,288,'v'),(1693,422,'v')],
 'c': [(218,449,'v'),(343,529,'l'),(519,513,'l'),(640,422,'l'),(874,514,'l'),(1156,491,'l'),(1500,403,'l'),(1694,460,'l')],
 'b': [(132,522,'l'),(315,436,'l'),(508,504,'l'),(826,436,'l'),(1012,337,'l'),(1096,205,'l'),(1309,304,'l'),(1478,326,'l')],
}
EXTRA = {'e': [(1590,318,1712,425)], 'c': [(128,330,240,440)]}   # la luciole dessinée
json.dump(B, open(Wd + 'bulles-ok.json', 'w'))
def fillholes(m):
    f = m.copy(); h, w = m.shape; mm = np.zeros((h + 2, w + 2), np.uint8); cv2.floodFill(f, mm, (0, 0), 255); return m | cv2.bitwise_not(f)
for k in 'dceb':
    M = cv2.imread(f'{R}assets/mq-m2/maquette-{k}.png'); F = cv2.imread(f'{Wd}fill-{k}.png')
    d = cv2.GaussianBlur(np.abs(M.astype(np.int16) - F.astype(np.int16)).max(axis=2).astype(np.uint8), (5, 5), 0)
    hot = (d > 26).astype(np.uint8) * 255
    mask = np.zeros(M.shape[:2], np.uint8)
    zones = [(100, 4, 600, 112), (1395, 4, 1765, 112), (140, 676, 1710, 840)]
    for x, y, cx, cy, t in [(b[0], b[1], b[0], b[1], b[2]) for b in B[k]]:
        zones.append((x - 72, y - 56, x + 72, y + (84 if t == 'v' and k in 'de' else 64)))
    for z in EXTRA.get(k, []): zones.append(z)
    for x0, y0, x1, y1 in zones:
        x0, y0 = max(2, x0), max(2, y0); x1, y1 = min(1843, x1), min(849, y1)
        z = hot[y0:y1, x0:x1].copy()
        z = cv2.morphologyEx(z, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (21, 21)))
        z = fillholes(z)
        mask[y0:y1, x0:x1] |= z
    for x, y, t in B[k]:   # cœur sûr de chaque bulle
        cv2.ellipse(mask, (x, y + 10), (52, 44), 0, 0, 360, 255, -1)
    mask = cv2.dilate(mask, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15)))
    mask[:3] = 0; mask[-3:] = 0; mask[:, :3] = 0; mask[:, -3:] = 0
    n, lab, st, cen = cv2.connectedComponentsWithStats(mask)
    out = M.copy()
    for i in range(1, n):
        x, y, w, h, a = st[i]
        if a < 400: continue
        m = (lab == i).astype(np.uint8) * 255
        out = cv2.seamlessClone(F, out, m, (int(x + w // 2), int(y + h // 2)), cv2.NORMAL_CLONE)
    cv2.imwrite(f'{Wd}propre-{k}.png', out); cv2.imwrite(f'{Wd}mask-{k}.png', mask)
    vis = M.copy(); vis[mask > 0] = (vis[mask > 0] * .4 + np.array([255, 0, 255]) * .6).astype(np.uint8)
    cv2.imwrite(f'{Wd}vis-{k}.jpg', np.vstack([cv2.resize(vis, (923, 426)), cv2.resize(out, (923, 426))]))
    print(k, 'composants', n - 1)
