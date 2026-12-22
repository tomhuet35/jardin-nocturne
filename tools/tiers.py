# Ombres de couleurs : chaque rang de force a sa couleur (violette, bleue, verte, dorée, rouge, noire)
import numpy as np, cv2, sys
from PIL import Image
NAMES = ['brume', 'furtive', 'nuee', 'voilee', 'colosse']
# rang : (teinte cible en degrés, saturation, luminosité) ; None = noire
TIERS = {2: (212, 1.05, 1.08), 3: (128, 1.0, 1.06), 4: (44, 1.0, 1.25), 5: (356, 1.08, 1.12), 6: None}
def recolor(rgba, tier):
    a = rgba[..., 3:4]; rgb = rgba[..., :3]
    hsv = cv2.cvtColor(np.ascontiguousarray(rgb), cv2.COLOR_RGB2HSV_FULL).astype(np.float32)
    h, s, v = hsv[..., 0]*360/256, hsv[..., 1]/255, hsv[..., 2]/255
    col = (s > .16) & (rgba[..., 3] > 40)
    # teinte dominante du dessin (moyenne circulaire pondérée)
    w = (s*v*col)[..., None]; ang = np.deg2rad(h)
    dom = np.rad2deg(np.arctan2((np.sin(ang)*w[..., 0]).sum(), (np.cos(ang)*w[..., 0]).sum())) % 360
    d = ((h - dom + 180) % 360) - 180
    if TIERS[tier] is None:
        s2 = np.where(col, s*.12, s); v2 = np.where(col, v*.42 + .03, v)
        h2 = np.where(col, 280, h)
    else:
        t, ks, kv = TIERS[tier]
        h2 = np.where(col, (t + d*.45) % 360, h)
        s2 = np.where(col, np.clip(s*ks, 0, 1), s); v2 = np.where(col, np.clip(v*kv + (.06 if tier == 4 else 0), 0, 1), v)
    out = cv2.cvtColor(np.dstack([h2*256/360, s2*255, v2*255]).clip(0, 255).astype(np.uint8), cv2.COLOR_HSV2RGB_FULL)
    return np.dstack([out, rgba[..., 3]]), dom
if __name__ == '__main__':
    sheet = Image.new('RGBA', (6*140, len(NAMES)*140), (70, 100, 70, 255))
    for r, n in enumerate(NAMES):
        im = np.array(Image.open(f'/home/claude/repo/assets/img/ombre-{n}.png').convert('RGBA'))
        sheet.alpha_composite(Image.fromarray(im).resize((128, 128)), (6, r*140 + 6))
        for t in range(2, 7):
            out, dom = recolor(im, t)
            Image.fromarray(out).quantize(colors=255, method=Image.Quantize.FASTOCTREE).save(f'/home/claude/repo/assets/img/ombre-{n}-{t}.png', optimize=False)
            sheet.alpha_composite(Image.fromarray(out).resize((128, 128)), ((t-1)*140 + 6, r*140 + 6))
        print(n, 'teinte dominante', round(float(dom)))
    sheet.convert('RGB').save('/tmp/tiers.png')
