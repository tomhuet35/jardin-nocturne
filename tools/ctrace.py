import sys, json, math; sys.path.insert(0,'/home/claude/work')
import numpy as np, cv2
from skimage.graph import route_through_array
from campagne import C
S=1536/720
T=lambda x,y:(x*S,(y+30)*S); Lg=lambda X,Y:(X/S,Y/S-30)
VIA={'3-1':[[(320,172)],[(320,386)]]}
OUT='/home/claude/work/campagne.json'
def trace(c, fix={}):
    im=cv2.imread(f'/home/claude/repo/assets/img/{c["art"]}.jpg'); H,W=im.shape[:2]
    hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
    path=((hsv[:,:,0]>120)&(hsv[:,:,0]<165)&(hsv[:,:,1]>55)&(hsv[:,:,2]>80)).astype(np.uint8)
    path=cv2.morphologyEx(path,cv2.MORPH_OPEN,np.ones((7,7),np.uint8)); path=cv2.morphologyEx(path,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8))
    water=((hsv[:,:,0]>95)&(hsv[:,:,0]<125)&(hsv[:,:,1]>110)&(hsv[:,:,2]>60)).astype(np.uint8)
    water=cv2.morphologyEx(water,cv2.MORPH_OPEN,np.ones((7,7),np.uint8))
    path[cv2.dilate(water,np.ones((21,21),np.uint8))>0]=0
    f=4; m=cv2.resize(path,(W//f,H//f),interpolation=cv2.INTER_NEAREST); dt=cv2.distanceTransform(m,cv2.DIST_L2,5)
    cost=np.where(m>0,1+30/(dt+1)**1.5,1e4)
    ys,xs=np.nonzero(m)
    def node(p):
        X,Y=T(*p); X=min(max(X,0),W-1); Y=min(max(Y,0),H-1); gx,gy=X/f,Y/f
        i=((xs-gx)**2+(ys-gy)**2).argmin(); return (ys[i],xs[i])
    lines=c['routes'] or [c['pts']]; out=[]
    for ri,r in enumerate(lines):
        a=fix.get('start',r[0]); b=fix.get('end',r[-1])
        stops=[node(a)]+[node(p) for p in (VIA.get(c['key'],[[]]*len(lines))[ri])]+[node(b)]
        P=[]
        for p0,p1 in zip(stops,stops[1:]):
            seg,_=route_through_array(cost,p0,p1,fully_connected=True,geometric=True); P+=seg if not P else seg[1:]
        A=np.array([[x*f+f/2,y*f+f/2] for y,x in P],np.float32)
        for _ in range(14): A[1:-1]=(A[:-2]+2*A[1:-1]+A[2:])/4
        A=cv2.approxPolyDP(A.reshape(-1,1,2),2.0,False).reshape(-1,2)
        pts=[[round(float(Lg(X,Y)[0]),1),round(float(Lg(X,Y)[1]),1)] for X,Y in A]
        if c['start']=='bord': pts.insert(0,[-20,pts[0][1]])
        if c['end']=='bord': pts.append([760,pts[-1][1]])
        out.append(pts)
    # mares
    n,lab,st,cen=cv2.connectedComponentsWithStats(water); ponds=[]
    for cx,cy,rx,ry in c['ponds']:
        X,Y=T(cx,cy); best=None
        for i in range(1,n):
            if st[i,4]<600: continue
            if abs(cen[i][0]-X)<rx*S*1.3 and abs(cen[i][1]-Y)<ry*S*1.3 and st[i,2]<rx*S*4 and st[i,3]<ry*S*4 and (best is None or st[i,4]>st[best,4]): best=i
        if best:
            x,y,w,h,_=st[best]; lx,ly=Lg(x+w/2,y+h/2); ponds.append([round(lx),round(ly),round(w/S*.45),round(h/S*.45)])
        else: ponds.append([cx,cy,round(rx*.85),round(ry*.85)])
    # lumières chaudes
    warm=((hsv[:,:,2]>235)&(hsv[:,:,1]>60)&(hsv[:,:,0]<40)).astype(np.uint8); warm=cv2.dilate(warm,np.ones((9,9),np.uint8))
    n2,_,st2,cen2=cv2.connectedComponentsWithStats(warm); lights=[]
    for i in range(1,n2):
        if st2[i,4]<120: continue
        x,y=Lg(*cen2[i])
        if -10<x<730 and 40<y<440 and not any(math.dist((x,y),l[:2])<30 for l in lights): lights.append([round(x),round(y),52 if st2[i,4]<1500 else 70])
    lights=lights[:16]; blocks=[[l[0],l[1],14] for l in lights]
    s0=out[0][0] if c['start']!='bord' else None; e=out[0][-1]
    if c['start']=='maison': blocks.append([round(s0[0]-45),round(s0[1]-20),58])
    if c['start']=='arbre': blocks.append([round(s0[0]-40),round(s0[1]-25),50])
    if c['end']=='arbre': blocks.append([round(e[0]+25),round(e[1]-25),50])
    if c['end']=='arche': blocks.append([round(e[0]),round(e[1]-60),62])
    res=dict(art=c['art'],inside=True,artPath=True,artHouse=True,pathW=44,pts=out[0],lights=lights,block=blocks)
    if len(out)>1: res['routes']=out
    if ponds: res['artPonds']=ponds
    dbg=im.copy()
    for r,col in zip(out,[(0,255,255),(0,255,0)]): cv2.polylines(dbg,[np.array([T(x,y) for x,y in r],np.int32)],False,col,5)
    for cx,cy,rx,ry in ponds: cv2.ellipse(dbg,tuple(int(t) for t in T(cx,cy)),(int(rx*S),int(ry*S)),0,0,360,(255,255,0),3)
    for x,y,rr in blocks: cv2.circle(dbg,tuple(int(t) for t in T(x,y)),int(rr*S),(0,0,255),2)
    cv2.imwrite(f'/tmp/ct-{c["key"]}.jpg',cv2.resize(dbg,(768,512)))
    return res
if __name__=='__main__':
    try: data=json.load(open(OUT))
    except Exception: data={}
    FIX=json.load(open('/home/claude/work/cfix.json')) if __import__('os').path.exists('/home/claude/work/cfix.json') else {}
    keys=sys.argv[1:] or [c['key'] for c in C]
    for c in C:
        if c['key'] in keys: data[c['key']]=trace(c, {k:tuple(v) for k,v in FIX.get(c['key'],{}).items()})
    json.dump(data,open(OUT,'w')); print('ok',keys)
