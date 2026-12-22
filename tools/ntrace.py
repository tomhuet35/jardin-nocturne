# Calage automatique des 15 cartes du parcours continu
import sys, json, math
import numpy as np, cv2
from skimage.graph import route_through_array, MCP_Geometric
S=1536/720
Lg=lambda X,Y:(X/S,Y/S-30); Im=lambda x,y:(x*S,(y+30)*S)
def path_mask(im, world):
    hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV); h,s,v=[hsv[...,i].astype(int) for i in range(3)]
    if world==1:   # terre rose
        m=(((h>=165)|(h<=8))&(s>55)&(s<190)&(v>90))
    else:          # violet
        m=((h>=122)&(h<=162)&(s>60)&(v>95))
    m=m.astype(np.uint8)
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((7,7),np.uint8)); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((21,21),np.uint8))
    m[:110]=0
    n,lab,st,_=cv2.connectedComponentsWithStats(m)
    keep=np.zeros_like(m)
    for i in range(1,n):
        if st[i,4]>25000: keep[lab==i]=1
    return keep
def water_mask(im, pm):
    hsv=cv2.cvtColor(cv2.GaussianBlur(im,(0,0),5),cv2.COLOR_BGR2HSV); h,sa,v=[hsv[...,i].astype(int) for i in range(3)]
    w=((h>=98)&(h<=124)&(sa>110)&(v>55)).astype(np.uint8)
    w[cv2.dilate(pm,np.ones((15,15),np.uint8))>0]=0
    w=cv2.morphologyEx(w,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8)); w=cv2.morphologyEx(w,cv2.MORPH_OPEN,np.ones((11,11),np.uint8)); w[:240]=0
    return w
def trace(n, world, start_kind='bord', end_kind='bord', extra_block=(), via=(), fill=(), cut=()):
    im=cv2.imread(f'/home/claude/repo/assets/img/map-n{n:02d}.jpg'); H,W=im.shape[:2]
    pm=path_mask(im,world); wm=water_mask(im,pm)
    for x0,y0,x1,y1 in cut:
        X0,Y0=Im(x0,y0); X1,Y1=Im(x1,y1); pm[int(Y0):int(Y1),int(X0):int(X1)]=0
    for x0,y0,x1,y1 in fill:
        X0,Y0=Im(x0,y0); X1,Y1=Im(x1,y1); pm[int(Y0):int(Y1),int(X0):int(X1)]=1
    f=4; m=cv2.resize(pm,(W//f,H//f),interpolation=cv2.INTER_NEAREST); dt=cv2.distanceTransform(m,cv2.DIST_L2,5)
    cost=np.where(m>0,1+30/(dt+1)**1.5,1e5)
    ys,xs=np.nonzero(m)
    # départ : bord gauche (centre de la bande) ou point le plus à gauche (porte de la maison)
    if start_kind=='bord':
        col=np.nonzero(m[:,1])[0]
        a=(int(np.median(col)),1) if len(col) else (ys[xs.argmin()],xs.min())
    else:
        i=xs.argmin(); a=(ys[i],xs[i])
    mcp=MCP_Geometric(cost); dist,_=mcp.find_costs([a])
    if end_kind=='bord':
        col=np.nonzero(m[:,-2])[0]
        b=(int(np.median(col)),m.shape[1]-2) if len(col) else None
    else: b=None
    if b is None:
        d=np.where(m>0,dist,-1); b=np.unravel_index(d.argmax(),d.shape)
    def node(p):
        X,Y=Im(*p); gx,gy=X/f,Y/f; i=((xs-gx)**2+(ys-gy)**2).argmin(); return (ys[i],xs[i])
    stops=[a]+[node(p) for p in via]+[b]; path=[]
    for p0,p1 in zip(stops,stops[1:]):
        seg,_=route_through_array(cost,p0,p1,fully_connected=True,geometric=True); path+=seg if not path else seg[1:]
    A=np.array([[x*f+f/2,y*f+f/2] for y,x in path],np.float32)
    for _ in range(14): A[1:-1]=(A[:-2]+2*A[1:-1]+A[2:])/4
    A=cv2.approxPolyDP(A.reshape(-1,1,2),2.0,False).reshape(-1,2)
    pts=[[round(float(Lg(X,Y)[0]),1),round(float(Lg(X,Y)[1]),1)] for X,Y in A]
    if start_kind=='bord': pts.insert(0,[-20,pts[0][1]])
    if end_kind=='bord': pts.append([760,pts[-1][1]])
    # mares
    nn,lab,st,cen=cv2.connectedComponentsWithStats(wm); ponds=[]
    for i in range(1,nn):
        x,y,w,h,ar=st[i]
        if ar<5000 or w>700 or h>420: continue
        cx,cy=Lg(x+w/2,y+h/2); ponds.append([round(cx),round(cy),round(w/S*.44),round(h/S*.42)])
    # lumières chaudes
    hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
    warm=((hsv[...,2]>235)&(hsv[...,1]>60)&(hsv[...,0]<40)).astype(np.uint8); warm=cv2.dilate(warm,np.ones((9,9),np.uint8))
    n2,_,st2,cen2=cv2.connectedComponentsWithStats(warm); lights=[]
    for i in range(1,n2):
        if st2[i,4]<120: continue
        x,y=Lg(*cen2[i])
        if -10<x<730 and 20<y<440 and not any(math.dist((x,y),l[:2])<30 for l in lights): lights.append([round(x),round(y),55 if st2[i,4]<1500 else 72])
    lights=lights[:16]
    block=[[l[0],l[1],14] for l in lights]+[list(b) for b in extra_block]
    res=dict(art=f'map-n{n:02d}',inside=True,artPath=True,artHouse=True,pathW=46,pts=pts,lights=lights,block=block)
    if ponds: res['artPonds']=ponds
    dbg=im.copy()
    cv2.polylines(dbg,[np.array([Im(x,y) for x,y in pts],np.int32)],False,(0,255,255),6)
    for cx,cy,rx,ry in ponds: cv2.ellipse(dbg,tuple(int(t) for t in Im(cx,cy)),(int(rx*S),int(ry*S)),0,0,360,(255,255,0),4)
    for x,y,r in block: cv2.circle(dbg,tuple(int(t) for t in Im(x,y)),int(r*S),(0,0,255),3)
    cv2.putText(dbg,f'N{n}',(40,90),0,2.5,(255,255,255),6)
    cv2.imwrite(f'/tmp/nt-{n:02d}.jpg',cv2.resize(dbg,(768,512)))
    # hauteur d'entrée / de sortie (en % de l'image) pour vérifier les raccords
    return res, (A[0][1]/H*100, A[-1][1]/H*100)
WORLD={**{i:0 for i in (1,2,3)},**{i:1 for i in (4,5,6)},**{i:2 for i in (7,8,9)},**{i:3 for i in (10,11,12)},**{i:4 for i in (13,14,15)}}
if __name__=='__main__':
    out=json.load(open('/home/claude/work/nmaps.json')) if len(sys.argv)>1 and sys.argv[1]=='+' else {}
    ns=[int(a) for a in sys.argv[1:] if a!='+'] or list(range(1,16))
    for n in ns:
        g,l=(n-1)//3,(n-1)%3
        r,(ein,eout)=trace(n,WORLD[n],'maison' if n==1 else 'bord','arche' if n==15 else 'bord')
        out[f'{g}-{l}']=r; print(f'niveau {n:2d}: entrée {ein:5.1f}%  sortie {eout:5.1f}%  points {len(r["pts"])}  mares {len(r.get("artPonds",[]))}')
    json.dump(out,open('/home/claude/work/nmaps.json','w'))
