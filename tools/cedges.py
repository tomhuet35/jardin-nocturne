import sys; sys.path.insert(0,'/home/claude/work')
import numpy as np, cv2
from campagne import C
S=1536/720
def band(col):
    runs=[]; start=None
    for y,v in enumerate(col):
        if v and start is None: start=y
        if not v and start is not None: runs.append((start,y)); start=None
    if start is not None: runs.append((start,len(col)))
    runs=[r for r in runs if r[1]-r[0]>60 and (r[0]+r[1])/2/S-30>80]
    return [round(((a+b)/2)/S-30) for a,b in runs]
def edges(art):
    im=cv2.imread(f'/home/claude/repo/assets/img/{art}.jpg'); hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
    m=((hsv[:,:,0]>120)&(hsv[:,:,0]<165)&(hsv[:,:,1]>55)&(hsv[:,:,2]>80)).astype(np.uint8)
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8))
    return band(m[:,8]), band(m[:,-9])
prev=None
for i,c in enumerate(C):
    L,R=edges(c['art'])
    ent = L if c['start']=='bord' else '-'; ex = R if c['end']=='bord' else '-'
    gap = (min(ent, key=lambda e: min(abs(e-p) for p in prev))-min(prev, key=lambda p: min(abs(e-p) for e in ent))) if (isinstance(ent,list) and ent and isinstance(prev,list) and prev) else ''
    print(f"niveau {i+1:2d}  entrée {ent}  sortie {ex}  écart {gap}")
    prev=ex
