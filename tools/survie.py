# Croquis de la grande carte de Survie (960 x 560 unités, image 1536 x 1024)
import json, math
from PIL import Image, ImageDraw
W, H = 960, 560
K = 1536/W; OY = (1024/K - H)/2          # l'image couvre y de -40 à 600
Im = lambda x, y: (x*K, (y + OY)*K)
def arc(cx, cy, r, a0, a1, n=24):
    return [(cx + r*math.cos(a0 + (a1-a0)*i/n), cy + r*math.sin(a0 + (a1-a0)*i/n)) for i in range(n+1)]
def run(x0, x1, y, amp=20, waves=1.5, ph=0, n=40):
    # vagues douces qui s'aplatissent aux deux bouts, pour se raccorder aux virages
    return [(x0 + (x1-x0)*i/n, y + amp*math.sin(math.pi*i/n)**2*math.sin(ph + 2*math.pi*waves*i/n)) for i in range(n+1)]
Y1, Y2, Y3, XR, XL = 92, 282, 472, 820, 150
R = (Y2 - Y1)/2
pts = [(-20, Y1)] + run(0, XR, Y1, waves=2)[1:]
pts[-1] = (XR, Y1)
pts += arc(XR, Y1 + R, R, -math.pi/2, math.pi/2)[1:]
pts += run(XR, XL, Y2, waves=1.5, ph=math.pi)[1:]; pts[-1] = (XL, Y2)
pts += arc(XL, Y2 + R, R, -math.pi/2, -3*math.pi/2)[1:]
pts += run(XL, 860, Y3, waves=1.5, n=36)[1:]
L = sum(math.dist(a, b) for a, b in zip(pts, pts[1:]))
ponds = [(330, 187, 62, 36), (640, 377, 62, 36)]
house = (900, Y3 - 22)
im = Image.new('RGB', (1536, 1024), (36, 69, 46)); d = ImageDraw.Draw(im)
for cx, cy, rx, ry in ponds:
    X, Y = Im(cx, cy); d.ellipse([X - rx*K - 10, Y - ry*K - 10, X + rx*K + 10, Y + ry*K + 10], fill=(110, 110, 130)); d.ellipse([X - rx*K, Y - ry*K, X + rx*K, Y + ry*K], fill=(40, 80, 190))
d.line([Im(*p) for p in pts], fill=(160, 110, 215), width=int(42*K), joint='curve')
for p in (pts[0], pts[-1]):
    X, Y = Im(*p); r = 21*K; d.ellipse([X - r, Y - r, X + r, Y + r], fill=(160, 110, 215))
X, Y = Im(*house); s = 34*K
d.rectangle([X - s, Y - s*.3, X + s, Y + s], fill=(150, 110, 80)); d.polygon([(X - s*1.2, Y - s*.3), (X, Y - s*1.2), (X + s*1.2, Y - s*.3)], fill=(200, 90, 120)); d.rectangle([X - s*.25, Y + s*.25, X + s*.25, Y + s], fill=(255, 200, 90))
im.save('/home/claude/repo/assets/guide-survie.png')
json.dump({'pts': [[round(x, 1), round(y, 1)] for x, y in pts], 'ponds': ponds, 'len': L}, open('/home/claude/work/survie-guide.json', 'w'))
print('longueur', round(L), 'points', len(pts))
