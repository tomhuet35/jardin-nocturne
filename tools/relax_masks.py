# Masques de placement : les obstacles collent aux vrais objets dessinés (arbres, rochers, cristaux,
# lanternes, eau). La marge autour d'eux, qui débordait sur l'herbe, la neige ou la terre nues, est retirée.
# On ne fait qu'enlever des obstacles, jamais en ajouter. Masque d'origine -> masque « -r ».
import cv2, numpy as np, json
L = json.load(open('/tmp/levels.json'))
SKIP = {25, 26, 27}   # îles volantes : seules les îles sont plantables
TH = {}   # seuil par niveau si besoin
out = {}
for n, d in L.items():
    n = int(n)
    if n in SKIP: continue
    src = d['mask']
    im = cv2.imread(f'assets/img/{d["art"]}.jpg'); H, W = im.shape[:2]
    mk = cv2.imread(f'assets/img/{src}.png'); gh, gw = mk.shape[:2]
    obst = mk[..., 1] > 127; water = mk[..., 2] > 127
    K = W/720; band = np.zeros((H, W), np.uint8); ring = np.zeros((H, W), np.uint8); band2 = np.zeros((H, W), np.uint8)
    for pts in d['routes']:
        P = np.array([[x*K, (y + 30)*K] for x, y in pts], np.int32)
        cv2.polylines(band, [P], False, 1, int((d['pathW'] + 28)*K)); cv2.polylines(ring, [P], False, 1, int((d['pathW'] + 64)*K))
        cv2.polylines(band2, [P], False, 1, int((d['pathW'] + 48)*K))
    ring[band > 0] = 0
    # fond local estimé sans le chemin (sinon sa couleur déteint sur l'herbe voisine)
    small = cv2.resize(im, (W//4, H//4), interpolation=cv2.INTER_AREA)
    bs = cv2.resize(cv2.dilate(band, np.ones((15, 15), np.uint8)), (W//4, H//4), interpolation=cv2.INTER_NEAREST)
    small = cv2.inpaint(small, bs, 7, cv2.INPAINT_TELEA)
    bg = cv2.resize(cv2.medianBlur(small, 41), (W, H), interpolation=cv2.INTER_LINEAR)
    L1 = cv2.cvtColor(cv2.GaussianBlur(im, (0, 0), 2), cv2.COLOR_BGR2LAB).astype(np.float32); L2 = cv2.cvtColor(bg, cv2.COLOR_BGR2LAB).astype(np.float32)
    q = L1 - L2; dl = np.sqrt((.5*q[..., 0])**2 + q[..., 1]**2 + q[..., 2]**2)
    obj = (dl > TH.get(n, 34)).astype(np.uint8)
    # le chemin et sa bordure ne sont pas des obstacles : la règle « pas sur le chemin » du jeu s'en charge
    # juste à côté du chemin, son ombre portée assombrit l'herbe : là, seul un objet d'une autre couleur compte
    chroma = np.sqrt(q[..., 1]**2 + q[..., 2]**2)
    objR = cv2.morphologyEx((chroma > 24).astype(np.uint8), cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
    obj = np.where(ring > 0, objR, obj).astype(np.uint8)
    obj[band > 0] = 0
    obj = cv2.morphologyEx(obj, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
    n_, lab, st, _ = cv2.connectedComponentsWithStats(obj)
    obj = np.isin(lab, [i for i in range(1, n_) if st[i, 4] >= 250]).astype(np.uint8)   # pas les touffes d'herbe ni les lucioles
    frac = cv2.resize(obj.astype(np.float32), (gw, gh), interpolation=cv2.INTER_AREA)
    near = cv2.dilate((frac > .06).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0   # l'objet + une case autour
    # près du chemin (sa bordure et son ombre débordent un peu) : seule une case vraiment couverte par un objet reste interdite
    b2 = cv2.resize(band2.astype(np.float32), (gw, gh), interpolation=cv2.INTER_AREA) > .5
    near = np.where(b2, frac > .3, near)
    keep = obst & near
    bandc = cv2.resize(band.astype(np.float32), (gw, gh), interpolation=cv2.INTER_AREA) > .5
    keep &= ~bandc
    keep |= obst & (cv2.dilate(water.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0)   # berges
    top = int(150/H*gh) + 1; keep[:top] = obst[:top]   # le ciel reste interdit
    new = mk.copy(); new[..., 1] = np.where(keep, 255, 0).astype(np.uint8)
    name = src + '-r'; cv2.imwrite(f'assets/img/{name}.png', new)
    out[n] = {'key': d['key'], 'mask': name}
    print(n, src, 'obstacles', int(obst.sum()), '->', int(keep.sum()))
json.dump(out, open('/tmp/relax.json', 'w'))
