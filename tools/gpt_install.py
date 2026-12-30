import json,re,cv2,subprocess
S=.46875; T=json.load(open('/home/claude/work/n1/tr.json'))
W=lambda x,y:[round(x*S,1),round(y*S-30,1)]
src={'0-0':'src.png','0-1':'src2.png','0-2':'src3.png'}
lamps={'0-0':[(228,365),(1365,265),(148,382),(158,430)],'0-1':[(1305,195)],'0-2':[(133,300)]}
leaves={'0-0':[[265,170,125,100],[1420,140,115,90]],'0-1':[[195,120,135,100],[1330,40,210,80]],'0-2':[[110,60,140,110],[1405,150,130,110]]}
d=open('js/data.js').read(); old=[]; new=[]
for i,k in enumerate(['0-0','0-1','0-2']):
    n=i+1; na=f'map-n{n}-gpt-v1-w'; nm=f'mask-n{n}-gpt-v1'
    cv2.imwrite(f'assets/img/{na}.webp',cv2.imread('/home/claude/work/n1/'+src[k]),[cv2.IMWRITE_WEBP_QUALITY,88])
    cv2.imwrite(f'assets/img/{nm}.png',cv2.imread(f'/home/claude/work/n1/mask-{k}.png'))
    p=[W(*q) for q in T[k]['img']]
    if k!='0-0': p=[[-30.0,p[0][1]]]+p
    p=p+[[752.0,p[-1][1]]]
    L=[l for l in d.split('\n') if l.startswith(f"  '{k}'")][0]
    oa=re.search(r"art:'(.*?)'",L).group(1); om=re.search(r"mask:'(.*?)'",L).group(1)
    old+=[f"assets/img/{oa}.webp",f"assets/img/{om}.png"]
    lights=[[*W(*q),72] for q in lamps[k]]+[[*p[j],55] for j in range(3,len(p)-2,max(3,len(p)//8))]
    pace=re.search(r'pace:([\d.]+)',L).group(1)
    ex="smoke:[18.8,66], inside:true" if k=='0-0' else "inside:false"
    J=lambda o: json.dumps(o,separators=(',',':'))
    NL=f"  '{k}': {{leaves:{J(leaves[k])}, pace:{pace}, art:'{na}', mask:'{nm}', {ex}, artPath:true, artHouse:true, pathW:{round(T[k]['w']*S*.92)}, pts:{J(p)}, lights:{J(lights)}, block:[]}},"
    d=d.replace(L,NL); new+=[f'assets/img/{na}.webp',f'assets/img/{nm}.png']
open('js/data.js','w').write(d)
subprocess.run(['git','rm','-q']+old,check=True)
json.dump({'new':new,'old':old},open('/tmp/pub5.json','w')); print(new,old)
