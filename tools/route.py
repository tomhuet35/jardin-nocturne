# Trajet le long du chemin peint : chemin de coût minimal qui reste au centre de la bande.
import sys, json, math; sys.path.insert(0,'/home/claude/work')
import numpy as np, cv2
from skimage.graph import route_through_array
from levels import L
import calib
S=1536/720
CLOSE={'2-1':25,'2-2':9,'1-2':31}
START={'2-1':(0,142)}
VIA={'2-2':[(585,108),(608,210)]}
END={'2-1':(622,262),'2-2':(585,318)}
def trace(k):
    v=L[k]; res=calib.calib(k)            # garde mares, lumières, zones
    im=cv2.imread(f'/home/claude/repo/assets/img/map-{k}.jpg'); H,W=im.shape[:2]
    lab=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(np.float32)
    r=v['pts']; samp=[]
    for x,y in calib.resample(r,10)[3:-3]:
        X,Y=calib.toimg(x,y)
        if 2<X<W-2 and 2<Y<H-2: samp.append(lab[int(Y),int(X)])
    c=np.median(np.array(samp),0)
    mask=(np.linalg.norm(lab-c,axis=2)<30).astype(np.uint8)
    if v['style'] in (2,3,4):   # pavés violets : repérés par leur teinte
        hsv0=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
        mask=((hsv0[:,:,0]>120)&(hsv0[:,:,0]<165)&(hsv0[:,:,1]>60)&(hsv0[:,:,2]>70)).astype(np.uint8)
    mask=cv2.morphologyEx(mask,cv2.MORPH_OPEN,np.ones((7,7),np.uint8))
    mask=cv2.morphologyEx(mask,cv2.MORPH_CLOSE,np.ones((CLOSE.get(k,41),)*2,np.uint8))   # referme les ponts et les torches
    hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
    water=((hsv[:,:,0]>95)&(hsv[:,:,0]<130)&(hsv[:,:,1]>90)&(hsv[:,:,2]>45)).astype(np.uint8)
    if v['style'] in (2,3): mask[cv2.dilate(water,np.ones((25,25),np.uint8))>0]=0   # jamais à travers une mare
    f=4; m=cv2.resize(mask,(W//f,H//f),interpolation=cv2.INTER_NEAREST)
    dt=cv2.distanceTransform(m,cv2.DIST_L2,5)
    cost=np.where(m>0, 1+30/(dt+1)**1.5, 1e4)
    def node(x,y):
        X,Y=calib.toimg(x,y); X=min(max(X,0),W-1); Y=min(max(Y,0),H-1)
        gx,gy=int(X/f),int(Y/f)
        ys,xs=np.nonzero(m); d=(xs-gx)**2+(ys-gy)**2; i=d.argmin(); return (ys[i],xs[i])
    a=node(*START.get(k,r[0])); b=node(*END.get(k,r[-1]))
    stops=[a]+[node(*p) for p in VIA.get(k,[])]+[b]; path=[]
    for p0,p1 in zip(stops,stops[1:]):
        seg,_=route_through_array(cost,p0,p1,fully_connected=True,geometric=True); path+=seg if not path else seg[1:]
    P=np.array([[x*f+f/2,y*f+f/2] for y,x in path],np.float32)
    for _ in range(14): P[1:-1]=(P[:-2]+2*P[1:-1]+P[2:])/4
    P=cv2.approxPolyDP(P.reshape(-1,1,2),2.0,False).reshape(-1,2)
    pts=[[round(float(X/S),1),round(float(Y/S-30),1)] for X,Y in P]
    # entrée par le bord : on prolonge jusqu'en dehors de l'image
    if v['start']=='bord' and pts[0][0]<40: pts.insert(0,[-20,pts[0][1]])
    if v['end']=='bord' and pts[-1][0]>680: pts.append([760,pts[-1][1]])
    res['pts']=pts
    dbg=im.copy(); cv2.polylines(dbg,[np.array([calib.toimg(x,y) for x,y in pts],np.int32)],False,(0,255,255),5)
    cv2.imwrite(f'/tmp/cal-{k}.jpg',cv2.resize(dbg,(768,512)))
    return res
if __name__=='__main__':
    out=json.load(open('/home/claude/work/levelmaps.json')) if len(sys.argv)>1 else {}
    for k in sys.argv[1:]: out[k]=trace(k)
    json.dump(out,open('/home/claude/work/levelmaps.json','w')); print('ok',sys.argv[1:])
