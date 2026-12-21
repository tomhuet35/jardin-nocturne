import sys; sys.path.insert(0,'/home/claude/work')
from levels import L
from PIL import Image, ImageDraw, ImageFilter
S=1536/720; SS=2
STY={0:dict(bg=(28,64,40),path=(142,96,196),edge=(90,60,130)),
     1:dict(bg=(30,66,40),path=(170,110,110),edge=(90,140,60)),
     2:dict(bg=(26,58,38),path=(160,96,214),edge=(110,90,130)),
     3:dict(bg=(18,36,30),path=(124,80,168),edge=(70,60,90)),
     4:dict(bg=(30,28,70),path=(146,100,214),edge=(90,80,140))}
def P(x,y): return ((x)*S*SS, (y+30)*S*SS)
for k,v in L.items():
    st=STY[v['style']]; W,H=1536*SS,1024*SS
    im=Image.new('RGB',(W,H),st['bg']); d=ImageDraw.Draw(im)
    for cx,cy,rx,ry in v.get('ponds',[]):
        a=P(cx-rx,cy-ry); b=P(cx+rx,cy+ry); d.ellipse((a[0]-14,a[1]-14,b[0]+14,b[1]+14),fill=(110,105,130)); d.ellipse((*a,*b),fill=(30,70,170))
    lines=v.get('routes') or [v['pts']]
    w=v['pathW']*S*SS
    for col,ww in ((st['edge'],w+16),(st['path'],w)):
        for r in lines:
            pts=[P(x,y) for x,y in r]
            d.line(pts,fill=col,width=int(ww),joint='curve')
            for x,y in pts: d.ellipse((x-ww/2,y-ww/2,x+ww/2,y+ww/2),fill=col)
    # repères de départ et d'arrivée
    r=lines[0]
    if v['start']=='arbre':
        x,y=P(*r[0]); d.ellipse((x-150,y-260,x+90,y+60),fill=(92,60,40)); d.ellipse((x-50,y-50,x+50,y+50),fill=(255,200,90))
    e=P(*r[-1])
    if v['end']=='maison':
        x,y=e; d.rectangle((x-40,y-200,x+200,y+20),fill=(150,110,80)); d.polygon([(x-70,y-190),(x+80,y-320),(x+230,y-190)],fill=(170,60,110)); d.rectangle((x-30,y-110,x+40,y+20),fill=(255,190,80))
    if v['end']=='porte':
        x,y=e; d.rectangle((x-130,y-300,x-80,y+20),fill=(150,150,180)); d.rectangle((x+80,y-300,x+130,y+20),fill=(150,150,180)); d.arc((x-130,y-400,x+130,y-140),180,360,fill=(150,150,180),width=50)
        d.ellipse((x-50,y-250,x+50,y-150),fill=(255,230,120))
    im=im.resize((1536,1024),Image.LANCZOS); im.save(f'/home/claude/repo/assets/guide-{k}.png')
print('ok', len(L))
