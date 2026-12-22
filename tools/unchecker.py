# Retire un faux fond en damier (gris et blanc) peint autour d'un dessin, et le rend vraiment transparent
import sys, numpy as np, cv2
from PIL import Image
for path in sys.argv[1:]:
    im = np.array(Image.open(path).convert('RGBA')); rgb = im[..., :3]
    hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV); s, v = hsv[..., 1].astype(int), hsv[..., 2].astype(int)
    corners = np.array([v[2, 2], v[2, -3], v[-3, 2], v[-3, -3]])
    if np.median(corners) < 60: bgish = ((s < 70) & (v < 50)).astype(np.uint8)    # fond noir
    else: bgish = ((s < 38) & (v > 165)).astype(np.uint8)                          # damier gris et blanc
    n, lab = cv2.connectedComponents(bgish, connectivity=4)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(edge))
    bg = cv2.dilate(bg.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0          # enlève le liseré clair
    a = np.where(bg, 0, 255).astype(np.uint8)
    a = cv2.GaussianBlur(a, (3, 3), 0)
    im[..., 3] = np.minimum(im[..., 3], a)
    Image.fromarray(im).save(path)
    print(path.split('/')[-1], 'fond retiré :', round(float(bg.mean()*100)), '%')
