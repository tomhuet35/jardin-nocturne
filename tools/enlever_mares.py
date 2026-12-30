import json,re,cv2,numpy as np,sys
rng=np.random.default_rng(1)
P=json.load(open('/tmp/ponds.json'))
LM=json.load(open('/tmp/lm.json'))
TARGET={'2-0':[3],'2-1':[2,3,5],'2-2':[2,4,5],'4-0':[1],'4-1':[1,2],'4-2':[1,2],'7-0':[1,2,3],'7-1':[1,2,3],'7-2':[1,2]}
def band(v,shape):
    W=v.get('W') or 720; H=v.get('H') or 420; ah,aw=shape; sc=max(W/aw,H/ah); ox=(W-aw*sc)/2; oy=(H-ah*sc)/2
    m=np.zeros(shape,np.uint8); P2=np.array([[(x-ox)/sc,(y-oy)/sc] for x,y in v['pts']],np.int32)
    cv2.polylines(m,[P2],False,255,int((v.get('pathW') or 34)/sc*1.35)); return m>0
def run(key, show=False):
    rows=[p for p in P if p[0]==key]; art,mask=rows[0][1],rows[0][2]
    ext='.webp' if art.endswith('-w') else '.jpg'
    a=cv2.imread(f'assets/img/{art}{ext}'); m=cv2.imread(f'assets/img/{mask}.png',-1); H,W=a.shape[:2]
    wm=cv2.resize((m[...,2]>127).astype(np.uint8),(W,H),interpolation=cv2.INTER_NEAREST)
    n,l,st,cen=cv2.connectedComponentsWithStats(wm)
    v=LM[key]; path=band(v,(H,W))
    hsv=cv2.cvtColor(a,cv2.COLOR_BGR2HSV); hh,ss,vv=[hsv[...,i].astype(int) for i in range(3)]
    grass=(hh>=30)&(hh<=95)&(ss>70)&(vv>35)
    sel=np.isin(l,TARGET[key]).astype(np.uint8)
    bright=((vv>205)&(ss>110)&~((hh>=30)&(hh<=95))).astype(np.uint8)
    nearpond=cv2.dilate(sel,np.ones((91,91),np.uint8))>0   # cristaux et lumières : on n'y touche pas
    nbr,lbr,sbr,_=cv2.connectedComponentsWithStats(bright); big=np.zeros_like(bright)
    for j in range(1,nbr):
        if sbr[j,4]>400 and not nearpond[lbr==j].mean()>.5: big[lbr==j]=1
    protect=cv2.dilate(big,np.ones((45,45),np.uint8))>0
    n2,l2=cv2.connectedComponents(cv2.dilate(sel,np.ones((61,61),np.uint8)))
    REG=np.zeros((H,W),np.uint8)
    for g in range(1,n2):
        comp=((l2==g)&(sel>0)).astype(np.uint8)
        if comp.sum()==0: continue
        near=cv2.dilate(comp,np.ones((161,161),np.uint8))>0
        ring=(near&~grass&~path&~protect).astype(np.uint8)|comp
        # garder la partie reliée à la mare
        nn,ll=cv2.connectedComponents(cv2.morphologyEx(ring,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8)))
        ids=set(np.unique(ll[comp>0]))-{0}
        ring=np.isin(ll,list(ids)).astype(np.uint8)
        pts=cv2.findNonZero(ring); hull=cv2.convexHull(pts)
        r=np.zeros((H,W),np.uint8); cv2.fillConvexPoly(r,hull,1)
        x,y,w,h=cv2.boundingRect(hull)
        if key.startswith('7-'):   # roseaux qui dépassent au-dessus de la mare : feuilles claires et épis bruns
            box=np.zeros((H,W),bool); box[max(0,y-int(h*.9)):y+h//2, max(0,x-int(w*.2)):x+int(w*1.2)]=True
            leaf=(box&(hh>=20)&(hh<=60)&(ss>70)&(vv>95)&~path).astype(np.uint8)
            brown=(box&(hh<22)&(ss>80)&(vv>60)&~path).astype(np.uint8)
            nb,lb,sb,_=cv2.connectedComponentsWithStats(brown)
            near_leaf=cv2.dilate(leaf,np.ones((41,25),np.uint8))>0
            keep=np.zeros_like(brown)
            for j in range(1,nb):
                if sb[j,4]<W*H*.0015 and sb[j,3]>sb[j,2]*.8 and near_leaf[lb==j].any(): keep[lb==j]=1
            reed=cv2.dilate(leaf|keep,np.ones((9,9),np.uint8))
            nn,ll=cv2.connectedComponents(reed|r); ids=set(np.unique(ll[r>0]))-{0}; r=np.isin(ll,list(ids)).astype(np.uint8)
        r=cv2.dilate(r,np.ones((31,31),np.uint8))
        REG|=r
    REG=(REG>0)&~cv2.dilate(path.astype(np.uint8),np.ones((9,9),np.uint8)).astype(bool)&~protect
    # basse fréquence : la couleur du sol autour
    # couleur de fond : moyenne de l'herbe autour seulement (pas le chemin ni les pierres)
    gw=(grass&~REG&~path).astype(np.float32)
    s=4; A=cv2.resize(a.astype(np.float32)*gw[...,None],(W//s,H//s),interpolation=cv2.INTER_AREA); Wt=cv2.resize(gw,(W//s,H//s),interpolation=cv2.INTER_AREA)
    lowS=None
    for sg in (14, 40, 110):
        Ab=cv2.GaussianBlur(A,(0,0),sg); Wb=cv2.GaussianBlur(Wt,(0,0),sg)[...,None]; est=Ab/np.maximum(Wb,1e-4)
        lowS=est if lowS is None else np.where(Wb>.08, lowS, est) if False else (lowS if lowS is not None else est)
        if sg==14: ok14=Wb>.08; L14=est
        elif sg==40: ok40=Wb>.05; L40=est
        else: L110=est
    lowS=np.where(ok14,L14,np.where(ok40,L40,L110))
    low=cv2.resize(lowS,(W,H),interpolation=cv2.INTER_CUBIC)
    # texture d'herbe prise autour
    pz=96; cand=[]
    dist=cv2.distanceTransform((~REG).astype(np.uint8),cv2.DIST_L2,5)
    gi=cv2.integral(grass.astype(np.uint8)); bad=cv2.integral((REG|path).astype(np.uint8))
    for _ in range(4000):
        x=int(rng.integers(0,W-pz)); y=int(rng.integers(int(H*.15),H-pz))
        g=gi[y+pz,x+pz]-gi[y,x+pz]-gi[y+pz,x]+gi[y,x]; b=bad[y+pz,x+pz]-bad[y,x+pz]-bad[y+pz,x]+bad[y,x]
        if g>pz*pz*.93 and b==0 and dist[y+pz//2,x+pz//2]<450: cand.append((x,y))
        if len(cand)>60: break
    ys,xs=np.where(REG); X0,X1,Y0,Y1=xs.min(),xs.max(),ys.min(),ys.max()
    tex=np.zeros((Y1-Y0+pz,X1-X0+pz,3),np.float32); wt=np.zeros(tex.shape[:2]+(1,),np.float32)
    ov=32; win=np.ones((pz,pz),np.float32); rr=np.minimum(np.arange(pz),np.arange(pz)[::-1]); f=np.clip(rr/ov,0,1); win=(f[:,None]*f[None,:])[...,None]+1e-4
    for ty in range(0,tex.shape[0]-pz+1,pz-ov):
        for tx in range(0,tex.shape[1]-pz+1,pz-ov):
            cx,cy=cand[int(rng.integers(len(cand)))]; p=a[cy:cy+pz,cx:cx+pz].astype(np.float32)
            if rng.random()<.5: p=p[:,::-1]
            tex[ty:ty+pz,tx:tx+pz]+=p*win; wt[ty:ty+pz,tx:tx+pz]+=win
    tex=tex/np.maximum(wt,1e-4); tex=tex[:Y1-Y0+1,:X1-X0+1]
    hp=tex-cv2.GaussianBlur(tex,(0,0),10)
    out=a.astype(np.float32).copy()
    fill=low[Y0:Y1+1,X0:X1+1]+hp*1.15
    M=cv2.GaussianBlur(REG.astype(np.float32),(0,0),5)[Y0:Y1+1,X0:X1+1,None]
    out[Y0:Y1+1,X0:X1+1]=fill*M+out[Y0:Y1+1,X0:X1+1]*(1-M)
    out=np.clip(out,0,255).astype(np.uint8)
    # masque : plus d'eau ni d'obstacle sur l'ancienne mare
    mh,mw=m.shape[:2]; R=cv2.resize(REG.astype(np.uint8),(mw,mh),interpolation=cv2.INTER_AREA)>0
    m2=m.copy(); m2[...,2][R]=0; m2[...,1][R]=0
    return a,out,m2,art,mask,REG
if __name__=='__main__':
    tiles=[]
    for k in sys.argv[1:]:
        a,o,m2,art,mask,REG=run(k)
        cv2.imwrite(f'/tmp/mare-{k}.jpg',o,[cv2.IMWRITE_JPEG_QUALITY,93]); cv2.imwrite(f'/tmp/mare-{k}-mask.png',m2)
        tiles.append(np.hstack([cv2.resize(a,(700,467)),cv2.resize(o,(700,467))]))
    cv2.imwrite('/tmp/mares.jpg',np.vstack(tiles))
