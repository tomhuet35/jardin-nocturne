import sys; sys.path.insert(0,'/home/claude/work')
from campagne import C
from PIL import Image, ImageDraw, ImageFilter
import math
S=1536/720; SS=2
def P(x,y): return (x*S*SS,(y+30)*S*SS)
for c in C:
    W,H=1536*SS,1024*SS
    im=Image.new('RGB',(W,H),(24,30,62)); d=ImageDraw.Draw(im)
    # ciel, montagnes lointaines dans la brume
    for y in range(int(P(0,70)[1])):
        t=y/P(0,70)[1]; d.line([(0,y),(W,y)],fill=(int(14+40*t),int(12+20*t),int(46+50*t)))
    pts=[(0,P(0,62)[1])]
    for i in range(0,13): x=i*W/12; pts.append((x,P(0,40+14*math.sin(i*1.7+len(c['key'])))[1]))
    pts+= [(W,P(0,62)[1]),(W,P(0,80)[1]),(0,P(0,80)[1])]
    d.polygon(pts,fill=(60,46,110))
    d.rectangle((0,P(0,72)[1],W,H),fill=(28,40,62))
    for cx,cy,rx,ry in c['ponds']:
        a=P(cx-rx,cy-ry); b=P(cx+rx,cy+ry); d.ellipse((a[0]-14,a[1]-14,b[0]+14,b[1]+14),fill=(110,105,130)); d.ellipse((*a,*b),fill=(30,70,170))
    w=44*S*SS
    for col,ww in (((90,60,140),w+16),((170,100,230),w)):
        for r in (c['routes'] or [c['pts']]):
            q=[P(x,y) for x,y in r]; d.line(q,fill=col,width=int(ww),joint='curve')
            for x,y in q: d.ellipse((x-ww/2,y-ww/2,x+ww/2,y+ww/2),fill=col)
    r=c['pts']
    def tree(x,y):
        d.rectangle((x-30,y-150,x+30,y+20),fill=(92,60,40)); d.ellipse((x-190,y-430,x+190,y-110),fill=(70,110,60)); d.ellipse((x-40,y-80,x+20,y-10),fill=(255,200,90))
    def house(x,y):
        d.rectangle((x-120,y-210,x+120,y+20),fill=(150,110,80)); d.polygon([(x-150,y-200),(x,y-330),(x+150,y-200)],fill=(170,60,110)); d.rectangle((x-30,y-110,x+40,y+20),fill=(255,190,80))
    s0=P(*r[0]); e=P(*r[-1])
    if c['start']=='maison': house(s0[0]-120,s0[1]+10)
    if c['start']=='arbre': tree(s0[0]-70,s0[1]+10)
    if c['end']=='arbre': tree(e[0]+40,e[1]+10)
    if c['end']=='arche':
        x,y=e; d.ellipse((x-170,y-330,x+170,y+10),outline=(190,185,220),width=60); d.ellipse((x-60,y-220,x+40,y-100),fill=(255,220,90))
    im=im.resize((1536,1024),Image.LANCZOS); im.save(f'/home/claude/repo/assets/guide-{c["art"]}.png')
print('ok',len(C))
