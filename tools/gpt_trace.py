import cv2,numpy as np,json,sys
from skimage.graph import route_through_array
S=.46875  # image px -> monde
def seg(im):
    hsv=cv2.cvtColor(cv2.GaussianBlur(im,(0,0),3),cv2.COLOR_BGR2HSV).astype(int); h,s,v=hsv[...,0],hsv[...,1],hsv[...,2]
    m=(((h<=18)|(h>=168))&(s>35)&(v>60)).astype(np.uint8)
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8)); return cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((21,21),np.uint8))
def trace(src,a,b,extra=None):
    im=cv2.imread(src); m=seg(im)
    if extra is not None: m|=extra
    dt=cv2.distanceTransform(m,cv2.DIST_L2,5)
    cost=np.where(m>0,1/(dt+1)**1.5,3.0)
    path,_=route_through_array(cost,(a[1],a[0]),(b[1],b[0]),fully_connected=True,geometric=True)
    p=np.array([(c,r) for r,c in path],np.float32)
    k=np.ones(41)/41; ps=np.stack([np.convolve(np.pad(p[:,i],20,mode='edge'),k,'valid') for i in (0,1)],1)
    ap=cv2.approxPolyDP(ps.astype(np.float32).reshape(-1,1,2),2.0,False).reshape(-1,2)
    w=np.median(dt[m>0][dt[m>0]>np.percentile(dt[m>0],90)])*2
    return im,m,ps,ap,w
