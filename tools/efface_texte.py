# Efface un texte peint dans une image de décor (pour le réécrire en direct dans le jeu).
# Chaque pixel de lettre prend la couleur moyenne du fond voisin sur la même ligne (le fond varie surtout de haut en bas :
# bannières dégradées, panneaux sombres), puis un léger flou fond les raccords.
# usage : python3 efface_texte.py entree.jpg sortie.jpg '[["dark"|"light", x0, y0, x1, y1], ...]'
import sys, json, cv2, numpy as np

src, out, zones = sys.argv[1], sys.argv[2], json.loads(sys.argv[3])
img = cv2.imread(src); res = img.astype(np.float32)
hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
for mode, x0, y0, x1, y1 in zones:
    v = hsv[y0:y1, x0:x1, 2].astype(np.int32)
    if mode == 'dark':     # lettres sombres sur une bannière claire (avec leur liseré clair)
        sat = hsv[y0:y1, x0:x1, 1].astype(np.int32)
        m = ((v < 190) | ((sat < 140) & (v > 150))).astype(np.uint8)
        m = cv2.dilate(m, np.ones((5, 5), np.uint8), iterations=2)
    else:                  # lettres claires sur un fond sombre
        bg = np.median(v)
        m = (v > bg + 32).astype(np.uint8)
        m = cv2.dilate(m, np.ones((3, 3), np.uint8), iterations=2)
    zone = res[y0:y1, x0:x1]
    keep = (m == 0)
    W = 70   # demi-largeur de la fenêtre de voisinage, en pixels
    for r in range(zone.shape[0]):
        k = keep[r].astype(np.float32)
        if k.sum() < 3: continue
        ck = np.concatenate([[0], np.cumsum(k)])
        fill = np.zeros((zone.shape[1], 3), np.float32)
        idx = np.arange(zone.shape[1]); a = np.clip(idx - W, 0, zone.shape[1]); b = np.clip(idx + W + 1, 0, zone.shape[1])
        n = ck[b] - ck[a]
        for c in range(3):
            cs = np.concatenate([[0], np.cumsum(zone[r, :, c]*k)])
            fill[:, c] = (cs[b] - cs[a]) / np.maximum(n, 1)
        far = n < 1
        if far.any():   # aucun pixel de fond dans la fenêtre : moyenne de toute la ligne
            fill[far] = (zone[r][keep[r]]).mean(0)
        zone[r][~keep[r]] = fill[~keep[r]]
    # fondu doux sur la zone retouchée uniquement
    soft = cv2.GaussianBlur(zone, (0, 0), 1.6)
    mm = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1.2)[..., None]
    res[y0:y1, x0:x1] = soft*mm + zone*(1 - mm)
cv2.imwrite(out, np.clip(res, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 88])
print(out)
