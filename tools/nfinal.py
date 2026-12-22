import sys, json; sys.path.insert(0,'/home/claude/work')
import ntrace
from ntrace import trace, WORLD
out={}; joins=[]
PONDS={  # mares placées à la main là où la détection se trompe
 '2-2':'drop:3', '3-2':[[350,224,95,26],[358,385,26,50]],
 '3-0':[[255,215,90,40],[250,360,38,80]], '3-1':[[250,180,62,30],[363,388,20,40]], '4-0':[[105,289,42,19],[593,383,80,30]], '4-1':[[384,193,46,22],[103,296,50,22],[585,393,88,30]], '4-2':[[105,296,45,20],[595,393,80,30]]}
BLOCK={'0-0':[[62,105,52],[655,45,45]], '0-1':[[655,45,45]], '3-0':[[374,70,62]], '3-1':[[401,28,32]], '4-2':[[592,185,60]]}
for n in range(1,16):
    g,l=(n-1)//3,(n-1)%3; k=f'{g}-{l}'
    r,(ein,eout)=trace(n,WORLD[n],'maison' if n==1 else 'bord','arche' if n==15 else 'bord',extra_block=BLOCK.get(k,[]))
    if n==12:
        r2,_=trace(n,WORLD[n],via=[(350,152)],cut=[(240,255,460,330)]); r3,_=trace(n,WORLD[n],via=[(340,297)],fill=[(318,282,362,312)],cut=[(240,90,460,215)])
        r['routes']=[r2['pts'],r3['pts']]; r['pts']=r2['pts']
    p=PONDS.get(k)
    if isinstance(p,list): r['artPonds']=p
    elif isinstance(p,str) and p.startswith('drop:'):
        i=int(p[5:]); r['artPonds']=[q for j,q in enumerate(r.get('artPonds',[])) if j!=i]
    if not r.get('artPonds'): r.pop('artPonds',None)
    out[k]=r; joins.append((n,ein,eout))
json.dump(out,open('/home/claude/work/nmaps.json','w'))
for (n,a,b),(m,c,d) in zip(joins,joins[1:]): print(f'{n:2d}→{m:2d}: sortie {b:5.1f}%  entrée {c:5.1f}%  écart {abs(b-c):4.1f}')
print({k:len(v.get('artPonds',[])) for k,v in out.items()})
