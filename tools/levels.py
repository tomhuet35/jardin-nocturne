# Parcours des 11 nouveaux niveaux (coordonnées du jeu : 720 x 420, l'illustration couvre y -30..450)
import math
def smooth(P, step=6):
    """Courbe douce (Catmull-Rom) passant par les points P."""
    out=[]
    for i in range(len(P)-1):
        p0=P[max(0,i-1)]; p1=P[i]; p2=P[i+1]; p3=P[min(len(P)-1,i+2)]
        n=max(2,int(math.dist(p1,p2)/step))
        for k in range(n):
            t=k/n; t2=t*t; t3=t2*t
            f=lambda a,b,c,d: .5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t2+(-a+3*b-3*c+d)*t3)
            out.append((f(p0[0],p1[0],p2[0],p3[0]), f(p0[1],p1[1],p2[1],p3[1])))
    out.append(P[-1]); return out
L={}
# Jardin 1 : Le Potager de Mamie — de l'arbre à la maison
L['0-1']=dict(style=0, curvy=True, start='arbre', end='maison', pathW=46,
  pts=[(123.6,102.5),(185.6,111.0),(270.3,105.4),(354.9,102.5),(400.1,127.9),(383.1,161.8),(298.5,173.1),(202.6,184.3),(185.6,218.2),(219.5,252.0),(298.5,257.7),(411.3,257.7),(507.3,277.4),(549.6,279.1)])
L['0-2']=dict(style=0, curvy=True, start='arbre', end='maison', pathW=46,
  pts=[(95,105),(160,110),(190,160),(170,240),(140,300),(180,345),(300,350),(360,310),(360,230),(400,180),(470,190),(500,250),(560,290),(620,270),(630,200),(602,140)])
# Jardin 2 : Le Verger des Lucioles — terre rose, sans eau
L['1-1']=dict(style=1, curvy=True, start='bord', end='maison', pathW=42,
  pts=[(-20,280),(90,280),(150,230),(160,150),(220,110),(300,120),(330,180),(320,280),(360,340),(450,345),(500,300),(500,200),(540,150),(600,160),(620,230),(600,300)])
L['1-2']=dict(style=1, curvy=True, start='bord', end='maison', pathW=42,
  pts=[(-20,140),(120,140),(170,190),(170,300),(220,350),(330,350),(380,300),(380,170),(430,110),(520,110),(560,160),(560,260),(590,310),(612,320)])
# Jardin 3 : Le Jardin d'Eau — pavés, mares pour le Lotus
L['2-1']=dict(style=2, curvy=True, start='bord', end='maison', pathW=40,
  pts=[(-20,170),(100,170),(150,120),(250,110),(300,160),(300,330),(350,370),(450,370),(500,320),(500,200),(540,150),(610,160),(620,240),(600,300)],
  ponds=[(195,255,52,45),(410,255,42,52)])
L['2-2']=dict(style=2, curvy=True, start='bord', end='maison', pathW=40,
  pts=[(-20,320),(80,320),(130,270),(130,150),(190,95),(300,95),(350,150),(350,240),(400,280),(470,270),(510,210),(540,140),(610,130),(630,200),(610,280),(560,322)],
  ponds=[(240,225,52,55),(460,365,68,28)])
# Jardin 4 : La Serre de Cristal — pavés sombres, sapins givrés, sortie à droite
L['3-1']=dict(style=3, curvy=True, start='bord', end='bord', pathW=44,
  pts=[(-20,120),(120,120),(180,160),(200,250),(250,320),(350,340),(430,300),(448,220),(424,150),(440,75),(500,44),(580,46),(626,92),(616,180),(612,262),(640,330),(760,340)],
  ponds=[(318,218,58,40)])
L['3-2']=dict(style=3, curvy=True, start='bord', end='bord', pathW=44,
  routes=[[(-20,220),(110,220),(140,170),(220,112),(340,96),(460,110),(540,160),(570,220),(620,250),(760,280)],
          [(-20,220),(110,220),(140,270),(220,330),(340,346),(460,332),(540,282),(570,220),(620,250),(760,280)]],
  ponds=[(340,220,108,58)])
# Jardin 5 : Le Jardin de la Lune — se termine à la porte de la Lune
L['4-0']=dict(style=4, curvy=True, start='bord', end='porte', pathW=42,
  pts=[(-20,300),(100,300),(160,250),(160,160),(220,110),(320,110),(370,160),(370,260),(420,310),(520,310),(570,260),(572,175)])
L['4-1']=dict(style=4, curvy=True, start='bord', end='porte', pathW=42,
  pts=[(-20,120),(120,120),(170,160),(180,250),(230,320),(330,340),(420,310),(460,240),(480,170),(540,120),(610,130),(630,215)],
  ponds=[(320,225,55,40)])
L['4-2']=dict(style=4, curvy=False, start='bord', end='porte', pathW=42,
  pts=[(-20,360),(120,360),(120,90),(260,90),(260,300),(400,300),(400,90),(540,90),(540,300),(620,300),(620,180)],
  ponds=[(192,221,30,70),(333,209,27,62)])
for k,v in L.items():
    if 'routes' in v: v['routes']=[smooth(r) if v['curvy'] else r for r in v['routes']]
    elif v['curvy']: v['pts']=smooth(v['pts'])
