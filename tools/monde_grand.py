# Grande carte du monde : monde.jpg (Monde 1) + 5 morceaux du Monde 2, et position des niveaux 16 à 30
import numpy as np, cv2, json
R = '/home/claude/repo/assets/img/'
base = cv2.imread(R + 'monde.jpg').astype(np.float32)
W = 3072 + 5*768; H = 1024
out = np.zeros((H, W, 3), np.float32); out[:, :3072] = base
for k in range(4, 9):
    pc = cv2.imread(R + f'monde-{k}.jpg').astype(np.float32)
    ox = 2304 + (k - 4)*768
    prev = out[:, ox:ox + 768]; new = pc[:, :768]
    diff = np.abs(cv2.GaussianBlur(prev, (0, 0), 3) - cv2.GaussianBlur(new, (0, 0), 3)).mean(axis=(0, 2))
    cols = np.convolve(diff, np.ones(120)/120, mode='same'); c = int(np.argmin(cols[150:618])) + 150
    a = np.clip((np.arange(768) - (c - 80))/160, 0, 1)[None, :, None]   # fondu sur 160 px là où les deux images se ressemblent le plus
    out[:, ox:ox + 768] = prev*(1 - a) + new*a
    out[:, ox + 768:ox + 1536] = pc[:, 768:]
    print(f'morceau {k} : raccord à x = {ox + c}, écart moyen {cols[c]:.1f}')
out = np.clip(out, 0, 255).astype(np.uint8)
cv2.imwrite(R + 'monde-grand.jpg', out, [cv2.IMWRITE_JPEG_QUALITY, 84])
# chemin de points dorés après l'arche de la Lune
hsv = cv2.cvtColor(out, cv2.COLOR_BGR2HSV)
dots = ((hsv[..., 0] >= 15) & (hsv[..., 0] <= 35) & (hsv[..., 1] > 70) & (hsv[..., 2] > 200)).astype(np.uint8)
dots[:, :2950] = 0; dots[:120] = 0
n, lab, st, cen = cv2.connectedComponentsWithStats(dots)
P = [tuple(cen[i]) for i in range(1, n) if 25 < st[i, 4] < 1200]
P = np.array(P)
# on ne garde que la longue chaîne de points du chemin (les ampoules des sapins sont à l'écart)
from scipy.sparse.csgraph import connected_components
from scipy.spatial.distance import cdist
D = cdist(P, P); ncomp, comp = connected_components(D < 95, directed=False)
big = np.bincount(comp).argmax(); P = P[comp == big]
# points du chemin rangés de gauche à droite (le chemin avance toujours vers la droite)
C = P[np.argsort(P[:, 0])]; L = np.r_[0, np.cumsum(np.hypot(*np.diff(C, axis=0).T))]
print('points du chemin :', len(C), '| de x =', int(C[0][0]), 'à', int(C[-1][0]))
nodes = []
for k in range(5):
    a, b = 3072 + k*768, 3072 + (k + 1)*768
    idx = [i for i in range(len(C)) if a <= C[i][0] < b] if k < 4 else [i for i in range(len(C)) if C[i][0] >= a]
    l0, l1 = L[idx[0]], L[idx[-1]]
    fr = (.2, .5, .82) if k < 4 else (.15, .5, 1.0)
    for f in fr:
        i = idx[0] + int(np.argmin(np.abs(L[idx[0]:idx[-1] + 1] - (l0 + f*(l1 - l0)))))
        nodes.append([round(float(C[i][0])/W*100, 2), round(float(C[i][1])/H*100, 2)])
json.dump({'W': W, 'nodes': nodes}, open('/home/claude/work/monde-grand.json', 'w'))
print(nodes)
vis = out.copy()
for x, y in nodes: cv2.circle(vis, (int(x/100*W), int(y/100*H)), 22, (0, 255, 0), 5)
cv2.imwrite('/tmp/monde-grand.jpg', cv2.resize(vis[:, 2600:], (2156, 512)))
