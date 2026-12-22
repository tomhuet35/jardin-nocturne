# Carte de placement de chaque carte : eau (Lotus) et décors (rien ne s'y plante)
import sys, json, re
import numpy as np, cv2
sys.path.insert(0,'/home/claude/work')
from ntrace import path_mask
S=1536/720; CELL=4                    # 1 case = 4 unités du jeu ; grille 180 x 120 (y de -30 à 450)
R='/home/claude/repo/'
data=open(R+'js/data.js').read()
lm=data[data.index('const LEVEL_MAPS'):]
def ponds_of(art):
    m=re.search(r'"art":"%s"[^\n]*'%art, lm)
    if m:
        p=re.search(r'"artPonds":(\[\[.*?\]\])', m.group(0)); return json.loads(p.group(1)) if p else []
    return []
WORLD={**{f'map-n{i:02d}':w for i,w in [(1,0),(2,0),(3,0),(4,1),(5,1),(6,1),(7,2),(8,2),(9,2),(10,3),(11,3),(12,3),(13,4),(14,4),(15,4)]},'map-1':0,'map-2':1,'map-3':2,'map-4':3}
HORIZON={0:205,1:185,2:185,3:0,4:120}
POLY={
 'map-n10':[[(410,500),(480,470),(560,462),(650,470),(740,490),(790,530),(820,580),(810,630),(770,660),(700,690),(640,720),(600,760),(570,800),(580,860),(600,940),(610,1024),(390,1024),(400,940),(430,860),(440,800),(400,760),(350,740),(310,700),(280,640),(280,580),(310,540),(360,510)]],
 'map-n12':[[(480,500),(560,470),(640,440),(760,440),(860,460),(920,490),(940,560),(900,610),(820,640),(760,660),(700,660),(640,650),(560,620),(500,590),(470,550)],
            [(690,740),(820,740),(830,800),(850,900),(870,1024),(600,1024),(620,900),(640,800),(650,760)]],
 'map-n11':[[(962,0),(1058,0),(1072,100),(1078,250),(1095,380),(1102,520),(1112,650),(998,650),(990,520),(998,380),(984,250),(970,100)],
            [(900,720),(960,690),(1060,690),(1180,700),(1240,760),(1262,830),(1232,900),(1150,935),(1000,935),(930,900),(895,830)]],
 'map-4':[[(400,460),(470,420),(560,410),(700,420),(820,420),(900,470),(920,540),(900,600),(860,650),(800,680),(720,700),(620,700),(500,690),(420,650),(390,580),(385,510)]],
}
def build(art):
    im=cv2.imread(R+f'assets/img/{art}.jpg'); H,W=im.shape[:2]; w=WORLD[art]
    pm=path_mask(im,1 if w==1 else 0)
    hsv=cv2.cvtColor(cv2.GaussianBlur(im,(0,0),3),cv2.COLOR_BGR2HSV).astype(int); h,s,v=hsv[...,0],hsv[...,1],hsv[...,2]
    if art in POLY:     # eau sombre : zone délimitée à la main, affinée par la couleur
        reg=np.zeros((H,W),np.uint8)
        for poly in POLY[art]: cv2.fillPoly(reg,[np.array(poly,np.int32)],1)
        water=(reg>0)&(h>=98)&(h<=126)&(s>170) if art!='map-n11' else (reg>0)&~((h>=126)&(h<=165))
    elif w==3: water=np.zeros((H,W),bool)
    elif w==4:          # mares du jardin de la Lune : zones relevées à la main, affinées par la couleur
        reg=np.zeros((H,W),np.uint8)
        for cx,cy,rx,ry in ponds_of(art): cv2.ellipse(reg,(int(cx*S),int((cy+30)*S)),(int(rx*S*1.25),int(ry*S*1.35)),0,0,360,1,-1)
        water=(reg>0)&(h>=94)&(h<=132)&(s>150)&(v>78)
    else: water=((h>=94)&(h<=126)&(s>170)&(v>70))
    sat_=s; water=water.astype(np.uint8); water[:HORIZON[w]]=0
    water[cv2.dilate(pm,np.ones((9,9),np.uint8))>0]=0
    water=cv2.morphologyEx(water,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8)); water=cv2.morphologyEx(water,cv2.MORPH_OPEN,np.ones((9,9),np.uint8))
    n,lab,st,cen=cv2.connectedComponentsWithStats(water); keep=np.zeros_like(water)
    for i in range(1,n):
        if st[i,4]<(5000 if w<=2 else 1800): continue
        if w<=2 and np.mean(sat_[lab==i])<205: continue      # rochers bleutés, coins sombres
        if art=='map-n09' and cen[i][0]>1340: continue          # givre et cristaux, pas de l'eau
        cnts,_=cv2.findContours((lab==i).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
        cv2.drawContours(keep,cnts,-1,1,-1)                    # nénuphars et lotus compris
    water=keep
    if w==4:            # lotus et nénuphars au bord des mares : de l'eau aussi
        inner=np.zeros((H,W),np.uint8)
        for cx,cy,rx,ry in ponds_of(art): cv2.ellipse(inner,(int(cx*S),int((cy+30)*S)),(int(rx*S*.9),int(ry*S*.9)),0,0,360,1,-1)
        water=np.maximum(water,inner)
    water[pm>0]=0
    # décors : ce qui se détache du sol qui l'entoure (le sol peut s'assombrir vers les bords)
    small=cv2.resize(im,(W//4,H//4),interpolation=cv2.INTER_AREA)
    bg=cv2.resize(cv2.medianBlur(small,41),(W,H),interpolation=cv2.INTER_LINEAR)
    L1=cv2.cvtColor(cv2.GaussianBlur(im,(0,0),2),cv2.COLOR_BGR2LAB).astype(np.float32); L2=cv2.cvtColor(bg,cv2.COLOR_BGR2LAB).astype(np.float32)
    dd=L1-L2; d=np.sqrt((.5*dd[...,0])**2+dd[...,1]**2+dd[...,2]**2)
    obst=(d>20).astype(np.uint8)
    obst[cv2.dilate(pm,np.ones((41,41),np.uint8))>0]=0
    obst[cv2.dilate(water,np.ones((9,9),np.uint8))>0]=0
    obst=cv2.morphologyEx(obst,cv2.MORPH_OPEN,np.ones((11,11),np.uint8))
    obst=cv2.morphologyEx(obst,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8))
    # remplir l'intérieur des objets
    ff=obst.copy(); m2=np.zeros((H+2,W+2),np.uint8); cv2.floodFill(ff,m2,(W//2,H-2),1) if False else None
    cnts,_=cv2.findContours(obst,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
    full=np.zeros_like(obst)
    for c in cnts:
        if cv2.contourArea(c)>=900: cv2.drawContours(full,[c],-1,1,-1)
    obst=cv2.dilate(full,np.ones((9,9),np.uint8))
    obst[pm>0]=0; obst[water>0]=0
    obst[:max(64,HORIZON[w])]=1
    gw,gh=720//CELL,480//CELL
    wat=cv2.resize(water.astype(np.float32),(gw,gh),interpolation=cv2.INTER_AREA)>.5
    ob=cv2.resize(obst.astype(np.float32),(gw,gh),interpolation=cv2.INTER_AREA)>.35
    out=np.zeros((gh,gw,3),np.uint8); out[...,2]=wat*255; out[...,1]=ob*255
    cv2.imwrite(R+f'assets/img/mask-{art}.png',out)
    dbg=im.copy(); o=cv2.resize(out,(W,H),interpolation=cv2.INTER_NEAREST)
    dbg[o[...,2]>0]=(dbg[o[...,2]>0]*.4+np.array((255,200,0))*.6).astype(np.uint8)
    dbg[o[...,1]>0]=(dbg[o[...,1]>0]*.45+np.array((40,40,255))*.55).astype(np.uint8)
    cv2.putText(dbg,art,(30,110),0,2.4,(255,255,255),6)
    cv2.imwrite(f'/tmp/mask-{art}.jpg',cv2.resize(dbg,(512,341)))
arts=sys.argv[1:] or list(WORLD)
for a in arts: build(a)
print('ok',len(arts))
