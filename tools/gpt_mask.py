import cv2,numpy as np,json
T=json.load(open('tr.json'))
def build(k,src,sky):
    im=cv2.imread(src); H,W=im.shape[:2]; t=T[k]
    pm=np.zeros((H,W),np.uint8); cv2.polylines(pm,[np.array(t['img'],np.int32)],False,1,int(t['w']*1.1))
    hsv=cv2.cvtColor(cv2.GaussianBlur(im,(0,0),3),cv2.COLOR_BGR2HSV).astype(int); h,s,v=hsv[...,0],hsv[...,1],hsv[...,2]
    water=((h>=104)&(h<=124)&(s>165)&(v>70)).astype(np.uint8); water[:sky]=0; water[pm>0]=0
    water=cv2.morphologyEx(water,cv2.MORPH_CLOSE,np.ones((19,19),np.uint8)); water=cv2.morphologyEx(water,cv2.MORPH_OPEN,np.ones((9,9),np.uint8))
    n,lab,st,_=cv2.connectedComponentsWithStats(water); keep=np.zeros_like(water)
    for i in range(1,n):
        if st[i,4]>3000:
            c,_=cv2.findContours((lab==i).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE); cv2.drawContours(keep,c,-1,1,-1)
    water=keep; water[pm>0]=0
    small=cv2.resize(im,(W//4,H//4),interpolation=cv2.INTER_AREA); bg=cv2.resize(cv2.medianBlur(small,41),(W,H))
    L1=cv2.cvtColor(cv2.GaussianBlur(im,(0,0),2),cv2.COLOR_BGR2LAB).astype(np.float32); L2=cv2.cvtColor(bg,cv2.COLOR_BGR2LAB).astype(np.float32)
    dd=L1-L2; d=np.sqrt((.5*dd[...,0])**2+dd[...,1]**2+dd[...,2]**2)
    ob=(d>18).astype(np.uint8); ob[cv2.dilate(pm,np.ones((31,31),np.uint8))>0]=0; ob[cv2.dilate(water,np.ones((9,9),np.uint8))>0]=0
    ob=cv2.morphologyEx(ob,cv2.MORPH_OPEN,np.ones((7,7),np.uint8)); ob=cv2.morphologyEx(ob,cv2.MORPH_CLOSE,np.ones((21,21),np.uint8))
    c,_=cv2.findContours(ob,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE); full=np.zeros_like(ob)
    for cc in c:
        if cv2.contourArea(cc)>900: cv2.drawContours(full,[cc],-1,1,-1)
    ob=cv2.dilate(full,np.ones((11,11),np.uint8)); ob[:sky]=1; ob[pm>0]=0; ob[water>0]=0
    gw,gh=180,120
    wat=cv2.resize(water.astype(np.float32),(gw,gh),interpolation=cv2.INTER_AREA)>.5
    obs=cv2.resize(ob.astype(np.float32),(gw,gh),interpolation=cv2.INTER_AREA)>.35
    out=np.zeros((gh,gw,3),np.uint8); out[...,2]=wat*255; out[...,1]=obs*255
    dbg=im.copy(); o=cv2.resize(out,(W,H),interpolation=cv2.INTER_NEAREST)
    dbg[o[...,2]>0]=(dbg[o[...,2]>0]*.4+np.array((255,200,0))*.6).astype(np.uint8)
    dbg[o[...,1]>0]=(dbg[o[...,1]>0]*.45+np.array((40,40,255))*.55).astype(np.uint8)
    return out,dbg
if __name__=='__main__':
    r=[]
    for k,src,sky in [('0-0','src.png',232),('0-1','src2.png',212)]:
        out,dbg=build(k,src,sky); cv2.imwrite(f'mask-{k}.png',out); r.append(cv2.resize(dbg,(768,512)))
    cv2.imwrite('/tmp/mk.jpg',np.vstack(r))
