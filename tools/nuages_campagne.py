import numpy as np, cv2
rng=np.random.default_rng(3)
camp=cv2.imread('/home/claude/repo/assets/img/campagne-da3-v1.jpg').astype(np.float32)
srcs=[camp[655:852,3960:4690], camp[640:852,5070:5361], camp[700:852,4300:4800]]
w,h=1800,852
def quilt(W,H,ph=150,pw=220,ov=60):
    out=np.zeros((H,W,3),np.float32); wt=np.zeros((H,W,1),np.float32)
    y=-ov
    while y<H:
        x=-ov-int(rng.uniform(0,pw))
        while x<W:
            s=srcs[rng.integers(len(srcs))]; sh,sw=s.shape[:2]
            py=rng.integers(0,max(1,sh-ph)); px=rng.integers(0,max(1,sw-pw))
            p=s[py:py+ph,px:px+pw]
            if rng.random()<.5: p=p[:,::-1]
            ph2,pw2=p.shape[:2]
            m=np.ones((ph2,pw2,1),np.float32)
            ry=np.minimum(np.arange(ph2),np.arange(ph2)[::-1]); rx=np.minimum(np.arange(pw2),np.arange(pw2)[::-1])
            m=(np.clip(ry/ov,0,1)[:,None]*np.clip(rx/ov,0,1)[None,:])[...,None]+1e-4
            y0,x0=max(0,y),max(0,x); y1,x1=min(H,y+ph2),min(W,x+pw2)
            if y1>y0 and x1>x0:
                out[y0:y1,x0:x1]+=p[y0-y:y1-y,x0-x:x1-x]*m[y0-y:y1-y,x0-x:x1-x]; wt[y0:y1,x0:x1]+=m[y0-y:y1-y,x0-x:x1-x]
            x+=pw-ov
        y+=ph-ov
    return out/np.maximum(wt,1e-4)
yy,xx=np.mgrid[0:h,0:w].astype(np.float32)
col=np.zeros((h,w,3),np.float32); A=np.zeros((h,w),np.float32); ROWS=[]
rows=[]; y=-150
while y<h+260: rows.append(y); y+=rng.uniform(170,230)
for yb in rows:
    m=np.zeros((h,w),np.float32)
    x0=rng.uniform(170,250)+45*np.sin(yb/110+1); x=x0+100
    cv2.ellipse(m,(int(x0),int(yb+60)),(125,175),0,0,360,1,-1,cv2.LINE_AA)
    while x<w+200:
        r=rng.uniform(110,220); cy=yb-r*.35+rng.uniform(-30,30)
        cv2.ellipse(m,(int(x),int(cy)),(int(r),int(r*.8)),0,0,360,1,-1,cv2.LINE_AA)
        for k in range(rng.integers(2,5)):   # petites bosses sur le dessus : vrai cumulus
            a=rng.uniform(-2.5,-.6); rr=r*rng.uniform(.3,.5)
            cv2.circle(m,(int(x+np.cos(a)*r*.75),int(cy+np.sin(a)*r*.62)),int(rr),1,-1,cv2.LINE_AA)
        cv2.ellipse(m,(int(x+r*.6),int(yb+r*.1)),(int(r*1.4),int(r*.5)),0,0,360,1,-1,cv2.LINE_AA)
        x+=r*rng.uniform(1.0,1.5)
    t0=int(max(0,yb)); m[t0:]=np.where(xx[t0:]>x0,1,m[t0:])
    m=cv2.GaussianBlur(m,(0,0),2.2)
    tex=quilt(w,h)
    mb=cv2.GaussianBlur(m,(0,0),18); ms=cv2.warpAffine(mb,np.float32([[1,0,16],[0,1,24]]),(w,h),borderMode=cv2.BORDER_REPLICATE)
    lit=np.clip((mb-ms)*3.0,0,1)   # bord éclairé
    shade=np.clip((yy-yb)/220,0,1)   # le bas de chaque rangée plonge dans l'ombre de la suivante
    k=(1+lit*.35-shade*.42)[...,None]
    g=tex.mean(-1,keepdims=True); tex=tex*.75+g*.25+np.array([8,0,10]); c=np.clip(tex*k+lit[...,None]*np.array([22,16,18]),0,255)
    a=m[...,None]
    # ombre douce que la rangée projette sur celle de derrière (au lieu d'un trait)
    sh=cv2.GaussianBlur(m,(0,0),14); sh=cv2.warpAffine(sh,np.float32([[1,0,0],[0,1,-14]]),(w,h),borderMode=cv2.BORDER_REPLICATE)
    col=col*(1-np.clip(sh-m,0,1)[...,None]*.35)
    col=c*a+col*(1-a); A=np.maximum(A,m); ROWS.append((c,m))
# bord gauche : il s'effiloche doucement, sans trait
A=cv2.GaussianBlur(A,(0,0),1.2)
mist=np.clip(cv2.GaussianBlur(A,(0,0),40)*1.2,0,1)*.65*np.clip((xx-8)/110,0,1)**1.5   # une brume qui déborde doucement sur le sol, à la place d'un trait
mcol=np.array([150,105,112],np.float32)
col=col*A[...,None]+mcol*(1-A[...,None])
A=np.maximum(A,mist)
for i in range(110):
    x,y=int(rng.uniform(260,w-5)),int(rng.uniform(5,h-5))
    if A[y,x]>.95: cv2.circle(col,(x,y),int(rng.choice([1,1,2])),(255,246,236),-1,cv2.LINE_AA)
out=np.dstack([np.clip(col,0,255),np.clip(A,0,1)*255]).astype(np.uint8)
cv2.imwrite('/home/claude/repo/assets/img/campagne-nuages-v2.webp',out,[cv2.IMWRITE_WEBP_QUALITY,88])
bg=cv2.resize(camp[:,2005:5361],(w,h)); al=A[...,None]
v=(out[...,:3]*al+bg*(1-al)).astype(np.uint8)
cv2.imwrite('/tmp/nuages.jpg',cv2.resize(v,(1200,568)))

# calques qui bougent : une rangée sur deux, chacune avec sa propre transparence
for k,sel in enumerate([ROWS[0::2],ROWS[1::2]]):
    lc=np.zeros((h,w,3),np.float32); la=np.zeros((h,w),np.float32)
    for c,m in sel:
        a=m[...,None]; lc=c*a+lc*(1-a); la=np.maximum(la,m)
    la=cv2.GaussianBlur(la,(0,0),1.2)*np.clip((xx-200)/120,0,1)
    o=np.dstack([np.clip(lc,0,255),la*255]).astype(np.uint8)
    o=cv2.resize(o,(w*3//4,h*3//4),interpolation=cv2.INTER_AREA)
    cv2.imwrite(f'/home/claude/repo/assets/img/campagne-nuages-c{k+1}.webp',o,[cv2.IMWRITE_WEBP_QUALITY,82])
# volutes : de longues bouffées douces qui traversent lentement
tex=quilt(700,260)
for k in range(2):
    m=np.zeros((260,700),np.float32)
    for i in range(7):
        cv2.ellipse(m,(int(rng.uniform(150,550)),int(rng.uniform(110,160))),(int(rng.uniform(90,170)),int(rng.uniform(40,70))),0,0,360,1,-1,cv2.LINE_AA)
    m=cv2.GaussianBlur(m,(0,0),18)*.75
    t=tex*.8+np.array([40,30,34])
    o=np.dstack([np.clip(t,0,255),np.clip(m,0,1)*255]).astype(np.uint8)
    cv2.imwrite(f'/home/claude/repo/assets/img/campagne-volute-{k+1}.webp',o,[cv2.IMWRITE_WEBP_QUALITY,80])
    tex=tex[:,::-1]
# (les bords des volutes sont ensuite fondus pour ne laisser aucun rectangle)
