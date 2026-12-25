# build.py : calcule tous les sons de Lumi TD et les range dans assets/audio/, puis met leur table dans js/audio.js
#   python3 tools/sons/build.py [version]      (version des noms de fichiers, v1 par défaut : la changer à chaque nouvelle série,
#                                               pour que l'appli installée ne garde pas les anciens sons en mémoire)
import os, sys, json, re, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE)); sys.path.insert(0, HERE)
V = sys.argv[1] if len(sys.argv) > 1 else 'v1'
OUT = os.path.join(ROOT, 'assets', 'audio'); os.makedirs(OUT, exist_ok=True)
import sfx, music
from synth import SR
sp = os.path.join(OUT, f'sons-{V}.mp3'); tmpj = '/tmp/sons.json'
sfx.build(sp, tmpj); os.remove(sp.replace('.mp3', '.wav'))
table = json.load(open(tmpj))
mus = {}
for name, fn in music.SONGS.items():
    music._cache.clear(); y = fn()
    L = (y.shape[1] - round(music.X * SR)) / SR
    music.write(name, y, OUT); f = f'musique-{name}.mp3'
    os.replace(os.path.join(OUT, f), os.path.join(OUT, f'musique-{name}-{V}.mp3')); os.remove(os.path.join(OUT, f.replace('.mp3', '.wav')))
    mus[name] = [f'musique-{name}-{V}.mp3', round(L, 6)]; print(name, round(L, 4), 's')
js = os.path.join(ROOT, 'js', 'audio.js'); s = open(js).read()
s = re.sub(r"/\*FICHIER\*/.*?/\*FIN\*/", f"/*FICHIER*/'sons-{V}.mp3'/*FIN*/", s, flags=re.S)
s = re.sub(r"/\*SONS\*/.*?/\*FIN\*/", '/*SONS*/' + json.dumps(table, separators=(',', ':')) + '/*FIN*/', s, flags=re.S)
s = re.sub(r"/\*MUSIQUES\*/.*?/\*FIN\*/", '/*MUSIQUES*/' + json.dumps(mus, separators=(',', ':')) + '/*FIN*/', s, flags=re.S)
open(js, 'w').write(s); print('table mise dans js/audio.js')
