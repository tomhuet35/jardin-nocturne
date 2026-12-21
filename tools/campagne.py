# Campagne refondue : 15 niveaux enchaînés (maison → arbre → chemin continu … → arche de la Lune)
import math, sys
sys.path.insert(0,'/home/claude/work')
from levels import smooth
C=[]  # (clé, nom image, départ, arrivée, points, mares, routes)
def lv(key, start, end, pts, ponds=(), routes=None, env=''):
    C.append(dict(key=key, art='map-c%02d'%(len(C)+1), start=start, end=end, pts=pts, ponds=list(ponds), routes=routes, env=env))
# ——— Jardin 1 : Le Potager de Mamie ———
lv('0-0','maison','arbre',[(115,305),(190,320),(250,290),(270,220),(320,165),(400,150),(450,190),(450,260),(480,310),(540,305),(545,262)],
   env="Grandma's vegetable garden at night: the cozy stone cottage with pink roof, warm glowing windows and a lantern where the path starts (its door opens onto the path), small vegetable patches with pumpkins and cabbages, a low wooden fence, a scarecrow-free garden, a few lantern posts, and the big old tree with a warm glowing hollow where the path ends (the path ends at the foot of the tree)")
lv('0-1','arbre','bord',[(98,262),(170,272),(222,320),(300,342),(372,302),(390,222),(430,160),(510,150),(560,200),(580,280),(640,318),(740,320)],
   env="still Grandma's vegetable garden: the same big old tree with a warm glowing hollow where the path starts on the left, rows of vegetables, pumpkins, a little wooden garden shed, a wheelbarrow, watering cans, glowing mushrooms, a few small crystals")
lv('0-2','bord','bord',[(-20,320),(90,320),(150,270),(170,190),(230,130),(320,130),(362,190),(362,280),(410,340),(500,350),(562,300),(600,240),(740,236)],
   env="the edge of Grandma's garden: trimmed hedges, an old stone well, beehives, wildflowers, lanterns on posts; towards the right edge the first fruit trees appear, announcing the orchard")
# ——— Jardin 2 : Le Verger des Lucioles (pas d'eau) ———
lv('1-0','bord','bord',[(-20,236),(80,236),(140,182),(220,152),(290,190),(302,270),(340,330),(430,346),(490,300),(500,220),(550,172),(620,200),(650,280),(740,300)],
   env="the Firefly Orchard: round apple trees with red apples and little hanging lanterns, baskets of apples, swarms of tiny glowing fireflies, no water at all")
lv('1-1','bord','bord',[(-20,254),(70,254),(130,300),(220,320),(270,280),(260,200),(290,140),(370,115),(440,150),(450,230),(480,300),(550,330),(620,300),(650,250),(740,240)],
   env="the Firefly Orchard: cherry trees with pink blossoms and fallen petals, firefly lanterns on wooden poles, a small wooden cart full of fruit, glowing fireflies, no water at all")
lv('1-2','bord','bord',[(-20,242),(100,242),(160,192),(240,172),(300,222),(320,310),(400,350),(480,320),(500,240),(522,172),(590,152),(630,200),(642,270),(740,290)],
   env="the old orchard on a gentle hill: a giant ancient fruit tree glowing with fireflies, a few smaller trees, flowers; towards the right edge reeds and the first glints of water appear, announcing the water garden; no pond")
# ——— Jardin 3 : Le Jardin d'Eau ———
lv('2-0','bord','bord',[(-20,228),(80,228),(140,270),(160,340),(240,370),(320,345),(350,280),(330,200),(360,130),(440,115),(500,160),(510,240),(560,300),(630,280),(660,220),(740,213)],
   ponds=[(250,268,44,36),(430,218,34,40),(600,385,55,22)],
   env="the Water Garden: round ponds with stone borders, pink lotus flowers and lily pads, reeds and cattails, a small waterfall far away in the distant mountains")
lv('2-1','bord','bord',[(-20,220),(90,220),(150,260),(160,330),(240,360),(330,340),(360,270),(340,190),(370,120),(450,110),(500,160),(510,250),(560,310),(640,320),(740,320)],
   ponds=[(252,262,42,38),(432,232,34,38),(598,196,40,26)],
   env="the Water Garden: several ponds with lotus flowers, lily pads and stepping stones in the water, reeds, soft mist above the water")
lv('2-2','bord','bord',[(-20,320),(100,320),(170,280),(190,200),(250,140),(340,150),(380,220),(420,300),(500,330),(570,300),(592,240),(640,208),(740,210)],
   ponds=[(95,232,44,26),(292,252,44,34),(520,395,60,20)],
   env="a misty water garden with ponds, lotus and reeds; towards the right edge frost appears on the grass and the first blue ice crystals, announcing the crystal garden")
# ——— Jardin 4 : La Serre de Cristal ———
lv('3-0','bord','bord',[(-20,209),(90,209),(150,250),(170,320),(240,355),(320,340),(350,280),(330,200),(350,130),(420,105),(490,130),(510,200),(500,280),(540,340),(620,345),(670,292),(700,240),(740,225)],
   ponds=[(248,255,38,32)],
   env="the Crystal Greenhouse: frosty blue pine trees, big glowing blue and violet crystal clusters, a large glass greenhouse glowing in the distance near the mountains, small braziers with warm fire, a frozen-edged pond with lotus")
lv('3-1','bord','bord',None, ponds=[(318,280,92,48)],
   routes=[[(-20,290),(100,290),(140,290),(172,250),(230,192),(320,172),(410,182),(470,232),(500,290),(560,290),(620,262),(670,240),(740,240)],
           [(-20,290),(100,290),(140,290),(172,330),(230,370),(320,386),(410,376),(470,340),(500,290),(560,290),(620,262),(670,240),(740,240)]],
   env="a crystal valley: the path splits in two around a frozen lake with glowing ice crystals and lotus, then joins again; frosty pines, giant crystals")
lv('3-2','bord','bord',[(-20,207),(90,207),(150,250),(170,320),(240,355),(320,335),(345,270),(330,190),(360,125),(440,110),(500,150),(505,230),(530,300),(600,330),(660,315),(740,301)],
   ponds=[(250,265,40,34)],
   env="the entrance of a crystal cave in the distant mountains, giant glowing crystals, patches of snow; towards the right edge violet blossoms and floating petals appear, announcing the moon garden")
# ——— Jardin 5 : Le Jardin de la Lune ———
lv('4-0','bord','bord',[(-20,300),(90,300),(160,330),(250,320),(290,260),(280,190),(310,130),(390,110),(460,140),(480,210),(470,290),(510,345),(600,350),(660,310),(740,280)],
   ponds=[(150,215,48,30),(588,252,40,30)],
   env="the Moon Garden: a big tree with pink-purple blossoms and hanging lanterns, glowing violet crystals, lotus ponds, little golden stars hanging from threads, soft pink flowers")
lv('4-1','bord','bord',[(-20,262),(80,262),(140,230),(160,160),(220,110),(300,120),(330,190),(330,280),(370,340),(450,350),(510,310),(530,240),(580,200),(640,230),(660,290),(740,320)],
   ponds=[(244,222,42,40),(425,268,34,32)],
   env="the Moon Garden under a sky full of stars: glowing crystals, floating little lanterns, lotus ponds, blossoms; towards the right edge a golden moonlight glow in the distance")
lv('4-2','bord','arche',[(-20,247),(70,247),(120,290),(125,355),(195,385),(275,365),(300,300),(275,230),(285,160),(350,115),(420,130),(440,200),(420,270),(445,335),(510,352),(570,330),(575,290),(540,265)],
   ponds=[(190,305,36,30),(355,205,36,32)],
   env="the final destination of the whole adventure, the most beautiful map: a majestic circular stone arch, carved and decorated with glowing crystals and climbing blossoms, with a large glowing golden crescent moon floating in its center, a few stone steps and a small round platform where the path ends, magical light rays and sparkles around it; around: blossom trees, crystals, lotus ponds, floating lanterns")
for c in C:
    if c['routes']: c['routes']=[smooth(r) for r in c['routes']]; c['pts']=c['routes'][0]
    else: c['pts']=smooth(c['pts'])
