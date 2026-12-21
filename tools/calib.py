import sys, json, math; sys.path.insert(0,'/home/claude/work')
import numpy as np, cv2
from levels import L
S=1536/720
def toimg(x,y): return x*S,(y+30)*S
def tolog(X,Y): return X/S, Y/S-30
def resample(P,step=6):
    out=[list(P[0])]
    for a,b in zip(P,P[1:]):
        n=max(1,int(math.dist(a,b)//step))
        for t in range(1,n+1): out.append([a[0]+(b[0]-a[0])*t/n,a[1]+(b[1]-a[1])*t/n])
    return out
def calib(k):
    v=L[k]; im=cv2.imread(f'/home/claude/repo/assets/img/map-{k}.jpg'); H,W=im.shape[:2]
    lab=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(np.float32)
    lines=v.get('routes') or [v['pts']]
    # couleur du chemin : échantillons le long du tracé prévu
    samp=[]
    for r in lines:
        for x,y in resample(r,10)[3:-3]:
            X,Y=toimg(x,y)
            if 2<X<W-2 and 2<Y<H-2: samp.append(lab[int(Y),int(X)])
    c=np.median(np.array(samp),0)
    dist=np.linalg.norm(lab-c,axis=2)
    mask=(dist<26).astype(np.uint8)
    mask=cv2.morphologyEx(mask,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)); mask=cv2.morphologyEx(mask,cv2.MORPH_OPEN,np.ones((9,9),np.uint8))
    dt=cv2.distanceTransform(mask,cv2.DIST_L2,5)
    half=v['pathW']*S/2
    def best(x,y,r=34):
        X,Y=toimg(x,y)
        if X<0 or X>=W: return None
        x0,x1=max(0,int(X-r)),min(W,int(X+r)); y0,y1=max(0,int(Y-r)),min(H,int(Y+r))
        win=dt[y0:y1,x0:x1]
        if win.size==0 or win.max()<half*.45: return None
        yy,xx=np.unravel_index(win.argmax(),win.shape); return tolog(x0+xx,y0+yy)
    out=[]
    for r in lines:
        if v['curvy']:
            Q=resample(r,6); A=[]
            for x,y in Q:
                b=best(x,y); A.append(list(b) if b else [x,y])
            A=np.array(A)
            for _ in range(4): A[1:-1]=(A[:-2]+2*A[1:-1]+A[2:])/4
            A=cv2.approxPolyDP(A.astype(np.float32).reshape(-1,1,2),1.0,False).reshape(-1,2)
            out.append([[round(float(a),1),round(float(b),1)] for a,b in A])
        else:
            # tracé en angles droits : on déplace chaque coin puis on réaligne les segments
            V=[list(p) for p in r]
            # décalage moyen de chaque segment, perpendiculairement
            for i,(a,b) in enumerate(zip(r,r[1:])):
                horiz=a[1]==b[1]; offs=[]
                for x,y in resample([a,b],8)[2:-2]:
                    q=best(x,y,28)
                    if q: offs.append(q[1]-y if horiz else q[0]-x)
                if len(offs)>=3:
                    o=float(np.median(offs))
                    if horiz: V[i][1]=a[1]+o; V[i+1][1]=a[1]+o
                    else: V[i][0]=a[0]+o; V[i+1][0]=a[0]+o
            out.append([[round(x,1),round(y,1)] for x,y in V])
    # mares : eau bleue
    ponds=[]
    if v.get('ponds'):
        hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
        water=((hsv[:,:,0]>95)&(hsv[:,:,0]<130)&(hsv[:,:,1]>90)&(hsv[:,:,2]>45)).astype(np.uint8)
        water=cv2.morphologyEx(water,cv2.MORPH_OPEN,np.ones((7,7),np.uint8))
        n,lab2,st,cen=cv2.connectedComponentsWithStats(water)
        for cx,cy,rx,ry in v['ponds']:
            X,Y=toimg(cx,cy); bestc=None
            for i in range(1,n):
                if st[i,4]<800: continue
                if abs(cen[i][0]-X)<rx*S and abs(cen[i][1]-Y)<ry*S and (bestc is None or st[i,4]>st[bestc,4]): bestc=i
            if bestc and (st[bestc,2] > rx*S*2*2.2 or st[bestc,3] > ry*S*2*2.2 or v['style']==4): bestc=None   # trop grand : ce n'est pas la mare
            if bestc:
                x,y,w,h,_=st[bestc]; ponds.append([round(tolog(x+w/2,y+h/2)[0]),round(tolog(x+w/2,y+h/2)[1]),round(w/S*.46),round(h/S*.46)])
            else: ponds.append([cx,cy,round(rx*.85),round(ry*.85)])
    # lumières : taches chaudes et très lumineuses
    hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
    warm=((hsv[:,:,2]>235)&(hsv[:,:,1]>60)&(hsv[:,:,0]<40)).astype(np.uint8)
    warm=cv2.dilate(warm,np.ones((9,9),np.uint8))
    n,_,st,cen=cv2.connectedComponentsWithStats(warm)
    lights=[]
    for i in range(1,n):
        if st[i,4]<120: continue
        x,y=tolog(*cen[i]);
        if -10<x<730 and -20<y<440 and not any(math.dist((x,y),l[:2])<30 for l in lights): lights.append([round(x),round(y),52 if st[i,4]<1500 else 70])
    lights=lights[:14]
    blocks=[[l[0],l[1],14] for l in lights]
    s0=out[0][0]; e=out[0][-1]
    if v['start']=='arbre': blocks.append([round(s0[0]-25),round(s0[1]-30),48])
    if v['end']=='maison': blocks.append([round(e[0]+30),round(e[1]-25),58])
    if v['end']=='porte': blocks.append([round(e[0]),round(e[1]-45),52])
    res=dict(art=f'map-{k}', inside=True, artPath=True, artHouse=True, pathW=v['pathW'], lights=lights, block=blocks)
    if len(out)>1: res['routes']=out; res['pts']=out[0]
    else: res['pts']=out[0]
    if ponds: res['artPonds']=ponds
    if k in ('1-2','2-1'): res['bridgeBox']=[30,26]
    # image de contrôle
    dbg=im.copy()
    for r,col in zip(out,[(0,255,255),(0,255,0)]): cv2.polylines(dbg,[np.array([toimg(x,y) for x,y in r],np.int32)],False,col,5)
    for x,y,rr in lights: cv2.circle(dbg,tuple(int(t) for t in toimg(x,y)),int(rr*S),(0,200,255),2)
    for cx,cy,rx,ry in ponds: cv2.ellipse(dbg,tuple(int(t) for t in toimg(cx,cy)),(int(rx*S),int(ry*S)),0,0,360,(255,255,0),3)
    for x,y,rr in blocks: cv2.circle(dbg,tuple(int(t) for t in toimg(x,y)),int(rr*S),(0,0,255),2)
    cv2.imwrite(f'/tmp/cal-{k}.jpg',cv2.resize(dbg,(768,512)))
    return res
if __name__=='__main__':
    allres={k:calib(k) for k in (sys.argv[1:] or L.keys())}
    json.dump(allres,open('/home/claude/work/levelmaps.json','w'))
    print('ok',list(allres))
