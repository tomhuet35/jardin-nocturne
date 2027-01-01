'use strict';
/* Moteur du jeu : carte, logique, dessin, interface, écrans. */
{
const $ = id => document.getElementById(id);
const cv = $('cv'), ctx = cv.getContext('2d');
const dark = document.createElement('canvas'), dctx = dark.getContext('2d');
let scale = 1, dpr = 1, OX = 0, OY = 0, CW = 1, CH = 1, tScale = 1, tOX = 0, tOY = 0;

/* ================= Sauvegarde ================= */
const SAVE_KEY = 'jardin-nocturne-v1';
let save = {camp:{}, best:{}, seen:{}, stats:{}, trophies:{}, opts:{}, graines:0, up:{}, gift:{n:0, last:''}, mis:null, defi:{}};
try {
  const s = JSON.parse(localStorage.getItem(SAVE_KEY));
  if (s && typeof s === 'object') save = {camp:s.camp || {}, best:s.best || {}, seen:s.seen || {}, stats:s.stats || {}, trophies:s.trophies || {}, opts:s.opts || {}, graines:+s.graines || 0, up:s.up || {}, gift:s.gift || {n:0, last:''}, mis:s.mis || null, defi:s.defi || {}, vil:Array.isArray(s.vil) ? s.vil : null, vilP:Array.isArray(s.vilP) ? s.vilP : null, vilVu:Array.isArray(s.vilVu) ? s.vilVu : [], resume:s.resume && s.resume.cfg ? s.resume : undefined, deco:s.deco && typeof s.deco === 'object' ? s.deco : undefined};
} catch (e) {}
SND.setOpts({sfx:save.opts.sfx !== false, music:save.opts.music !== false});   // réglages Bruitages / Musique
function persist(){ checkTrophies(); try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} }
// sons : position gauche/droite d'après la place sur la carte, et musique du niveau en cours
const sPan = x => (x/(W || 720) - .5)*1.2;
const levelMusic = () => S && S.cfg && S.cfg.mode === 'campaign' && S.cfg.g >= 5 ? 'etoiles' : 'jardin';
const stat = (k, n = 1) => { if (S && S.sandbox) return; save.stats[k] = (save.stats[k] || 0) + n; };
addEventListener('visibilitychange', () => {
  if (!document.hidden) return;
  if (typeof S !== 'undefined' && S && !S.over && !S.sandbox && screen.hidden){
    if (S.state === 'build') snapshot();
    S.paused = true; showPause();   // on revient sur une partie en pause
  }
  persist();
});
const maxBest = () => Math.max(0, ...Object.values(save.best));
const TROPHIES = [
  {id:'jardin1', name:'Premier jardin', desc:'Gagne ton premier niveau de campagne', ok:() => Object.keys(save.camp).length > 0},
  {id:'etoiles', name:'Jardinier étoilé', desc:'Obtiens 3 étoiles sur les 3 niveaux d’un jardin', ok:() => GARDENS.some((_, g) => [0, 1, 2].every(l => (save.camp[`${g}-${l}`] || 0) === 3))},
  {id:'eclats', name:'Gardien de la Lune', desc:'Retrouve les 5 éclats de lune', ok:() => (save.camp['4-2'] || 0) > 0},
  {id:'ombres100', name:'Chasseur d’ombres', desc:'Dissipe 100 ombres', ok:() => (save.stats.kills || 0) >= 100},
  {id:'ombres1000', name:'Lumière éternelle', desc:'Dissipe 1 000 ombres', ok:() => (save.stats.kills || 0) >= 1000},
  {id:'max', name:'Pleine puissance', desc:'Amène une plante au niveau 4', ok:() => (save.stats.max || 0) > 0},
  {id:'colline', name:'Vue d’en haut', desc:'Plante sur une colline', ok:() => (save.stats.hills || 0) > 0},
  {id:'eclipse', name:'Plus fort que l’Éclipse', desc:'Vaincs une Grande Éclipse', ok:() => (save.stats.bosses || 0) > 0},
  {id:'roi', name:'Plus fort que le Cauchemar', desc:'Vaincs le Roi Cauchemar au Palais de la Nuit', ok:() => (save.camp['9-2'] || 0) > 0},
  {id:'survie25', name:'Tenace', desc:'Tiens 25 vagues en Survie', ok:() => maxBest() >= 25},
  {id:'survie100', name:'Légende du jardin', desc:'Tiens 100 vagues en Survie', ok:() => maxBest() >= 100},
];
// ——— revenir chaque jour : date du jour, cadeau, missions, défi ———
let DAY_OFF = 0;   // pour les tests : décale la date d'autant de jours
const today = () => { const d = new Date(Date.now() + DAY_OFF*864e5); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const dayHash = (k, salt = 0) => { let h = 2166136261 ^ salt; for (const c of k) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const addGraines = n => { save.graines = (save.graines || 0) + n; };
const giftReady = () => save.gift.last !== today();
function takeGift(){
  if (!giftReady()) return 0;
  const g = GIFTS[(save.gift.n || 0) % 7];
  save.gift.n = (save.gift.n || 0) + 1; save.gift.last = today(); addGraines(g); persist();
  return g;
}
function missions(){
  const d = today();
  if (!save.mis || save.mis.day !== d){
    const r = rng(dayHash(d, 7)), pool = MISSIONS.slice(), ids = [], evs = new Set();
    // pas de mission pour un lieu pas encore réparé (Défi 20 étoiles, Serre 10, Survie 50)
    const st = Object.values(save.camp).reduce((a, b) => a + (+b || 0), 0), all = unlockAll();
    const need = {defi:20, upgrade:10, survWave:50, surv:50};
    while (ids.length < 3 && pool.length){ const m = pool.splice(Math.floor(r()*pool.length), 1)[0]; if (evs.has(m.ev) || (m.ev === 'win' && evs.has('win3'))) continue;
      if (!all && st < (need[m.ev] || (/^surv/.test(m.ev) ? 50 : 0))) continue; evs.add(m.ev); ids.push(m.id); }
    save.mis = {day:d, ids, prog:{}, got:{}};
  }
  return save.mis.ids.map(id => { const m = MISSIONS.find(x => x.id === id); return {...m, p:Math.min(m.n, save.mis.prog[id] || 0), got:!!save.mis.got[id]}; });
}
const misReady = () => missions().some(m => m.p >= m.n && !m.got);
function misEv(ev, n = 1){
  if (S && S.sandbox) return;
  for (const m of missions()) if (m.ev === ev && !m.got && m.p < m.n){
    save.mis.prog[m.id] = m.max ? Math.max(save.mis.prog[m.id] || 0, n) : (save.mis.prog[m.id] || 0) + n;
    if (save.mis.prog[m.id] >= m.n){ toast('Mission réussie : ' + m.txt + ' !', 3); SND.play('mission', {delay:.2}); }
  }
}
function takeMission(id){
  const m = missions().find(x => x.id === id); if (!m || m.got || m.p < m.n) return;
  save.mis.got[id] = 1; addGraines(m.r); persist(); toast(`+${m.r} graines d’étoile`, 1.8);
}
// défi : un niveau parmi ceux déjà gagnés (et le suivant), une règle, choisis par la date
function defiToday(){
  const d = today(), open = [];
  for (let i = 0; i < GARDENS.length*3; i++){ const g = Math.floor(i/3), l = i % 3; if (save.camp[`${g}-${l}`]) open.push([g, l]); else { open.push([g, l]); break; } }
  const [g, l] = open[dayHash(d, 3) % open.length], rule = DEFIS[dayHash(d, 11) % DEFIS.length];
  return {g, l, rule, won:save.defi.won === d};
}

// ——— améliorations permanentes (Graines d'étoile) ———
const upLv = (t, k) => (save.up[t] && save.up[t][k]) || 0;
const plantCost = t => { const c = PLANTS[t].cost, k = upLv(t, 'prix'); return k ? Math.round(c*(1 - .08*k)/5)*5 : c; };
const rateMul = t => (1 - .075*upLv(t, 'vite'))*(S && S.bRate || 1)*(S && S.bType && S.bType[t] || 1);
const upVite = t => UPG_VITE[t] || UPG_VITE.def;
function checkTrophies(){
  for (const t of TROPHIES) if (!save.trophies[t.id] && t.ok()){
    save.trophies[t.id] = Date.now();
    save.graines = (save.graines || 0) + 10;
    setTimeout(() => { toast('Trophée gagné : ' + t.name + ' ! +10 graines d’étoile', 3.5); SND.play('trophy'); }, 300);
  }
}
const starsOf = (g, l) => save.camp[`${g}-${l}`] || 0;
// option des Réglages pour tout vérifier : tous les niveaux ouverts (activée tant qu'on ne la coupe pas)
const unlockAll = () => save.opts.unlockAll !== false;
const levelReached = (g, l) => (g === 0 && l === 0) || (l > 0 ? starsOf(g, l-1) > 0 : starsOf(g-1, 2) > 0);
const levelOpen = (g, l) => unlockAll() || levelReached(g, l);
const plantOpen = t => { const i = PLANT_UNLOCK[t] || 0; return levelOpen(Math.floor(i/3), i % 3); };
const gardenOpen = g => levelOpen(g, 0);

/* ================= Carte ================= */
let MAP = null;
function distSeg(px, py, s){
  const dx = s.x2-s.x1, dy = s.y2-s.y1;
  let t = ((px-s.x1)*dx + (py-s.y1)*dy)/(s.l*s.l); t = Math.max(0, Math.min(1, t));
  return Math.hypot(px-(s.x1+dx*t), py-(s.y1+dy*t));
}
// carte de placement : 1 case = 4 unités, l'illustration couvre y de -30 à 450
let PMASK = null;
function placeMask(){
  const art = MAP && MAP.G.art; if (!art) return null;
  const mk = MAP.G.mask || 'mask-' + art;   // une carte peut avoir un masque à elle (ex. îles volantes des nuages)
  if (PMASK && PMASK.art === mk) return PMASK;
  const im = IMG[mk]; if (!im) return null;
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
  const x = c.getContext('2d'); x.drawImage(im, 0, 0);
  PMASK = {art:mk, w:im.width, h:im.height, d:x.getImageData(0, 0, im.width, im.height).data};
  return PMASK;
}
function maskAt(x, y){
  const m = placeMask(); if (!m) return null;
  // la grille couvre toute l'illustration, posée comme dans drawGround
  const art = IMG[MAP.G.art], sc = Math.max(W/art.width, H/art.height), aw = art.width*sc, ah = art.height*sc;
  const gx = Math.floor((x - (W - aw)/2)/(aw/m.w)), gy = Math.floor((y - (H - ah)/2)/(ah/m.h));
  if (gx < 0 || gy < 0 || gx >= m.w || gy >= m.h) return {water:false, obst:true};
  const i = (gy*m.w + gx)*4; return {water:m.d[i] > 127, obst:m.d[i+1] > 127};
}
// trajet d'une nouvelle ombre : à tour de rôle, ou au hasard selon les poids de la carte (Survie : 2 chances sur 3 par le haut, 1 sur 3 par le bas)
function pickRoute(){
  const w = MAP.G.routeW;
  if (!w) return (S.routeN = (S.routeN || 0) + 1) % MAP.nRoutes;
  let r = Math.random()*w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < w.length; i++){ r -= w[i]; if (r < 0) return i; }
  return 0;
}
const around = (x, y, r) => [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].map(([dx, dy]) => maskAt(x + dx, y + dy));
const inPond = (x, y, m) => MAP.ponds.some(([cx,cy,rx,ry]) => ((x-cx)/(rx+m))**2 + ((y-cy)/(ry+m))**2 < 1);
function buildMap(g, l = 0, G0 = null){
  patGrass = null; patPath = null;
  // chaque niveau peut avoir sa propre carte (LEVEL_MAPS), sinon celle du jardin ; la Survie a sa grande carte
  const LM = !G0 && typeof LEVEL_MAPS !== 'undefined' && LEVEL_MAPS[`${g}-${l}`];
  const G = G0 || (LM ? {...GARDENS[g], routes:undefined, artPonds:undefined, bridgeBox:undefined, ...LM} : GARDENS[g]), seg = []; let len = 0;
  W = G.W || 720; H = G.H || 420;
  for (let i = 0; i < G.pts.length-1; i++){
    const [x1,y1] = G.pts[i], [x2,y2] = G.pts[i+1], l = Math.hypot(x2-x1, y2-y1);
    seg.push({x1,y1,x2,y2,l,start:len,h:y1 === y2}); len += l;
  }
  const last = G.pts[G.pts.length-1];
  MAP = {g, G, seg, len, house:{x:last[0], y:last[1]}, ponds:[], deco:[], bridges:[], decor:[], motes:[]};
  // plusieurs trajets possibles (ex. carte 4 : par le haut ou par le bas de la mare)
  MAP.routes = (G.routes || [G.pts]).map(pts => {
    const sg = []; let l = 0;
    for (let i = 0; i < pts.length-1; i++){ const [x1,y1] = pts[i], [x2,y2] = pts[i+1], d = Math.hypot(x2-x1, y2-y1); sg.push({x1,y1,x2,y2,l:d,start:l,h:y1 === y2}); l += d; }
    return {seg:sg, len:l};
  });
  if (G.routes){ MAP.seg = MAP.routes.flatMap(r => r.seg); MAP.routes[0].seg = seg; }
  // chemin plus court qu'avant : les ombres avancent moins vite, pour garder le même temps de traversée
  MAP.pace = G.pace || (G.art ? Math.max(.7, Math.min(1, Math.min(...MAP.routes.map(r => r.len))/1000)) : 1);
  // trajet des ombres Volantes : tout droit dans le ciel (ne compte pas comme chemin pour planter)
  MAP.nRoutes = MAP.routes.length;
  { const ap = G.air || [G.pts[0], G.pts[G.pts.length - 1]], sg = []; let l = 0;
    for (let i = 0; i < ap.length - 1; i++){ const [x1,y1] = ap[i], [x2,y2] = ap[i+1], d = Math.hypot(x2-x1, y2-y1); sg.push({x1,y1,x2,y2,l:d,start:l,h:y1 === y2}); l += d; }
    MAP.airI = MAP.routes.length; MAP.routes.push({seg:sg, len:l, air:true}); }
  // ponts posés en travers du chemin : les ombres passent dessous, on peut planter dessus
  MAP.over = (G.over || []).map(([t, kind]) => {
    const r = MAP.routes[0].len, [x, y] = posAt(t*r), [x2, y2] = posAt(t*r + 8), [x0, y0] = posAt(t*r - 8);
    const len = (G.pathW || 44)*2.3;
    return {x, y, a:Math.atan2(y2 - y0, x2 - x0), kind, len, w:len*.42};
  });
  // ponts : là où le chemin se croise, le passage le plus tardif passe par-dessus
  for (let i = 0; i < seg.length; i++) for (let j = i + 2; j < seg.length; j++){
    const a = seg[i], b = seg[j];
    if (a.h === b.h || !(a.x1 === a.x2 || a.h) || !(b.x1 === b.x2 || b.h)) continue;
    const Hs = a.h ? a : b, Vs = a.h ? b : a, x = Vs.x1, y = Hs.y1;
    if (x > Math.min(Hs.x1, Hs.x2) && x < Math.max(Hs.x1, Hs.x2) && y > Math.min(Vs.y1, Vs.y2) && y < Math.max(Vs.y1, Vs.y2))
      MAP.bridges.push({x, y, lower:i, upper:j, h:b.h});
  }
  if (G.artPonds) MAP.ponds = G.artPonds.map(p => p.slice());
  if (!G.art) autoDecor(G, seg, MAP.house, rng(g*977 + 5));
  const r = rng(g*31 + 7);
  for (let i = 0; i < 24; i++) MAP.motes.push({x:r()*W, y:r()*H, p:r()*6.28, vx:(r()-.5)*5, vy:(r()-.5)*4});
}
// place le décor selon la place libre : gros arbres dans les angles, buissons au bord, collines là où elles couvrent le plus de chemin
function autoDecor(G, seg, house, r){
  const pd = (x, y) => Math.min(...seg.map(q => distSeg(x, y, q)));
  const cand = [];
  for (let y = 12; y <= H - 12; y += 10) for (let x = 12; x <= W - 12; x += 10) cand.push({x, y, d:pd(x, y)});
  const samples = [];
  for (let d = 0; d < MAP.len; d += 20){ const [x, y] = posAt(d); if (x > 0) samples.push([x, y]); }
  const clear = (x, y, rad) => MAP.deco.every(o => Math.hypot(o.x - x, o.y - y) > rad + o.s*.6 + 10)
    && MAP.ponds.every(([cx, cy, rx, ry]) => Math.hypot((x - cx)/(rx + rad), (y - cy)/(ry + rad)) > 1)
    && Math.hypot(x - house.x, y - house.y) > rad + 48;
  const edge = c => Math.min(c.x, W - c.x, c.y, H - c.y);
  const corner = c => Math.min(...[[0,0],[W,0],[0,H],[W,H]].map(([a, b]) => Math.hypot(c.x - a, c.y - b)));
  const uiZone = c => (c.x < 230 && c.y < 130) || (c.x > 600 && c.y < 280);
  const place = (k, s, n, score, need = s*.4 + 26) => {
    for (let i = 0; i < n; i++){
      let best = null, bs = -1e9;
      for (const c of cand){
        if (c.d < need || !clear(c.x, c.y, s*.42)) continue;
        const sc = score(c) + r()*6;
        if (sc > bs){ bs = sc; best = c; }
      }
      if (best) MAP.deco.push({k, x:best.x, y:best.y, s});
    }
  };
  // mares au bord du chemin, pour que le Lotus y serve
  for (let i = 0; i < (G.ponds || 0) + 1; i++){
    const rx = 56, ry = 32;
    let best = null, bs = -1e9;
    for (const c of cand){
      if (c.x - rx < 10 || c.x + rx > W - 10 || c.y - ry < 10 || c.y + ry > H - 10 || uiZone(c)) continue;
      if (!clear(c.x, c.y, rx*.9)) continue;
      let ok = true;
      for (let k = 0; k < 16 && ok; k++){ const a = k/16*6.283; if (pd(c.x + Math.cos(a)*(rx + 6), c.y + Math.sin(a)*(ry + 6)) < 28) ok = false; }
      if (!ok) continue;
      const sc = -c.d + samples.filter(([x, y]) => Math.hypot(x - c.x, y - c.y) < 110).length*3 + r()*10;
      if (sc > bs){ bs = sc; best = c; }
    }
    if (best) MAP.ponds.push([best.x, best.y, rx, ry]);
  }
  // peu d'éléments, bien espacés
  const sp = 1.5;
  const placeS = (k, s, n, score, need) => place(k, s*sp, n, score, need ?? s*.4 + 26);
  placeS('colline', 56, 1, c => uiZone(c) ? -1e6 : samples.filter(([x, y]) => Math.hypot(x - c.x, y - c.y) < 120).length*10 - c.d, 84*.45 + 26);
  for (const d of MAP.deco) d.s = 84;
  place(G.tree, 104, 2, c => -Math.abs(corner(c) - 60) + c.d*.1);
  place(G.tree, 80, 1, c => (uiZone(c) ? -200 : 0) + Math.min(c.d, 140) + r()*40);
  place('buisson', 50, 2, c => -Math.abs(edge(c) - 34) + r()*60);
  place('lampe', 56, 2, c => -Math.abs(c.d - 50) + r()*40);
  place('rocher', 40, 1, () => r()*100);
}
function posAt(d, r = 0){
  const sg = MAP.routes ? MAP.routes[r].seg : MAP.seg;
  for (let i = 0; i < sg.length; i++){ const s = sg[i]; if (d <= s.start + s.l){ const t = (d-s.start)/s.l; return [s.x1+(s.x2-s.x1)*t, s.y1+(s.y2-s.y1)*t, i]; } }
  const s = sg[sg.length-1]; return [s.x2, s.y2, sg.length - 1];
}
const dist = (a, b) => Math.hypot(a.x-b.x, a.y-b.y);
// lecture des couleurs de l'illustration du niveau (posée comme dans drawGround), pour trouver le milieu du chemin peint
function artSampler(){
  if (MAP.artS !== undefined) return MAP.artS;
  MAP.artS = null;
  const art = MAP.G.art && IMG[MAP.G.art]; if (!art || !MAP.G.artPath) return null;
  const k = 2, cw = Math.ceil(W*k), ch = Math.ceil(H*k), cv2 = document.createElement('canvas'); cv2.width = cw; cv2.height = ch;
  const x = cv2.getContext('2d', {willReadFrequently:true}), sc = Math.max(W/art.width, H/art.height), aw = art.width*sc, ah = art.height*sc;
  x.drawImage(art, (W - aw)/2*k, (H - ah)/2*k, aw*k, ah*k);
  let d; try { d = x.getImageData(0, 0, cw, ch).data; } catch (e) { return null; }
  MAP.artS = (px, py) => {   // couleur moyenne sur un petit carré (lisse les pavés)
    const X = Math.round(px*k), Y = Math.round(py*k); let r = 0, gg = 0, b = 0, n = 0;
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++){
      const u = X + i, v = Y + j; if (u < 0 || v < 0 || u >= cw || v >= ch) continue;
      const o = (v*cw + u)*4; r += d[o]; gg += d[o + 1]; b += d[o + 2]; n++;
    }
    return n ? [r/n, gg/n, b/n] : null;
  };
  return MAP.artS;
}
// recentre un point au milieu du chemin peint, en travers de la direction a
function centerOnPath(x, y, a){
  const S_ = artSampler(); if (!S_) return [x, y];
  const nx = -Math.sin(a), ny = Math.cos(a), R = (MAP.G.pathW || 44)*1.3;
  const ref = S_(x, y); if (!ref) return [x, y];
  const far = c => !c || Math.hypot(c[0] - ref[0], c[1] - ref[1], c[2] - ref[2]) > 62;
  const edge = s => { let bad = 0; for (let t = 1; t <= R; t++){ if (far(S_(x + nx*t*s, y + ny*t*s))){ if (++bad >= 3) return t - 3; } else bad = 0; } return R; };
  const e1 = edge(1), e2 = edge(-1), w = e1 + e2;
  if (w < (MAP.G.pathW || 44)*.45 || w > (MAP.G.pathW || 44)*2.2) return [x, y];   // mesure pas fiable : on ne bouge pas
  const off = (e1 - e2)/2; return [x + nx*off, y + ny*off];
}
// petites flèches jaunes : par où arrivent les ombres (au premier endroit visible de chaque chemin)
function entryArrows(V){
  const key = `${V.x|0}|${V.y|0}|${V.w|0}|${V.h|0}`;
  if (MAP.arrowKey === key) return MAP.arrows;
  const m = 30, out = [], inside = (x, y) => x > V.x + m && x < V.x + V.w - m && y > V.y + m && y < V.y + V.h - m;
  for (let r = 0; r < MAP.nRoutes; r++){
    const L = MAP.routes[r].len; let d = 0;
    while (d < L*.5 && !inside(...posAt(d, r))) d += 4;
    d += 6;
    const [x, y] = posAt(d, r), [x2, y2] = posAt(d + 40, r), [x0, y0] = posAt(Math.max(0, d - 14), r);
    const ang = Math.atan2(y2 - y0, x2 - x0), [cx, cy] = centerOnPath(x, y, ang);
    if (!out.some(o => Math.hypot(o.x - cx, o.y - cy) < 44)) out.push({x:cx, y:cy, a:ang});
  }
  MAP.arrowKey = key; MAP.arrows = out; return out;
}
function drawArrows(c, t){
  // la flèche dorée de la maquette, tournée dans le sens du chemin, qui avance doucement
  // elle n'est là qu'avant la première vague (ou avant les premières ombres du Bac à sable)
  if (S.wave > 0 || S.enemies.length) S.arrowOff = true;
  if (S.arrowOff) return;
  const im = IMG['fleche-entree'], h = (MAP.G.pathW || 44)*.52;
  for (const o of entryArrows(view(c))){
    // le triangle est presque équilatéral : penché, il semble pointer ailleurs ; on le tourne donc par quarts de tour
    // sens général : à plat (vers la droite ou la gauche) sauf si le chemin monte ou descend franchement
    const k = Math.sin(t*3), q = Math.abs(Math.sin(o.a)) > .92 ? (Math.sin(o.a) > 0 ? Math.PI/2 : -Math.PI/2) : (Math.cos(o.a) >= 0 ? 0 : Math.PI);
    c.save(); c.translate(o.x + Math.cos(q)*k*2, o.y + Math.sin(q)*k*2); c.rotate(q);
    if (im){
      const w = h*im.width/im.height;
      c.shadowColor = 'rgba(255,170,30,.55)'; c.shadowBlur = 7; c.drawImage(im, -w/2, -h/2, w, h);
    } else {
      c.beginPath(); c.moveTo(-9, -11); c.lineTo(11, 0); c.lineTo(-9, 11); c.closePath();
      c.lineJoin = 'round'; c.lineWidth = 3; c.strokeStyle = '#f39a00'; c.fillStyle = '#ffd23a'; c.fill(); c.stroke();
    }
    c.restore();
  }
}

/* ================= Images générées ================= */
const IMG = {};
const DECO_IMG = {tunnel:'deco-tunnel', colline:'deco-colline', arbre:'deco-arbre', pommier:'deco-pommier', sapin:'deco-sapin-givre',
  arbreLune:'deco-arbre-lune', buisson:'deco-buisson', rocher:'deco-rocher', flaque:'deco-flaque', mare:'deco-mare', lampe:'deco-lampe', champi:'deco-champignon', pontBois:'pont-bois', pontPierre:'pont-pierre'};
const BLOCKERS = ['arbre', 'pommier', 'sapin', 'arbreLune', 'buisson', 'rocher', 'flaque', 'lampe', 'champi'];
let patGrass = null, patPath = null;
const mkPat = (im, sc, c = ctx) => { const p = c.createPattern(im, 'repeat'); p.setTransform(new DOMMatrix().scale(sc)); return p; };
// ——— chargement des images, avec écran de chargement ———
const IMGP = {};
function onImg(n, im){
  IMG[n] = im;
  if (n === 'rosee' || n === 'da-ico-rosee' || n === 'hud-rosee-v2') dropImgs();
  if (ICONS.includes(n) || UIIMG.includes(n)){ staticIcons(); if (UIIMG.includes(n)) document.body.classList.add('ui-' + n); }
  if (MAP && n === MAP.G.art) layout(true);
  if ((n.startsWith('icone') || /^(sol|chemin)-/.test(n)) && !screen.hidden && curScreen) curScreen();
  drawShopIcons(); drawHandle();
}
const imgExt = n => /^map-.*-w$/.test(n) ? '.webp' : /^(sol|chemin|map)-/.test(n) ? '.jpg' : '.png';
function loadOne(n){
  if (!n) return Promise.resolve(false);
  return IMGP[n] ||= new Promise(res => {
    const im = new Image();
    im.onload = () => { onImg(n, im); (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => res(true)); };
    im.onerror = () => res(false);
    im.src = 'assets/img/' + n + imgExt(n);
  });
}
const loader = $('loader');
function setLoader(k, txt){ if (!loader) return; if (txt) $('ldtxt').textContent = txt; k = Math.max(0, Math.min(1, k)); $('ldfill').style.width = Math.round(k*100) + '%';
  // une lanterne de plus s'allume à chaque cinquième du chargement, et Lumi vole jusqu'à la suivante
  const L = document.querySelectorAll('#ldrow .ldl'), n = Math.min(5, Math.floor(k*5 + 1e-6));
  L.forEach((l, i) => l.classList.toggle('lit', i < n));
  const t = L[Math.min(4, n)], lu = $('ldlumi'); if (t && lu) lu.style.left = (t.offsetLeft + t.offsetWidth/2) + 'px'; }
function showLoader(txt){ if (!loader) return; setLoader(0, txt); loader.classList.remove('hide'); loader.hidden = false; }
function hideLoader(){ if (!loader) return; loader.classList.add('hide'); setTimeout(() => { if (loader.classList.contains('hide')) loader.hidden = true; }, 450); }
// attend une liste d'images en faisant avancer la barre
// mémoire : une carte décodée pèse ~16 Mo ; on lâche celles des autres niveaux avant d'en charger une
function freeMaps(keep){
  for (const n of Object.keys(IMG)) if (/^(map|mask)-/.test(n) && !keep.includes(n)){ delete IMG[n]; delete IMGP[n]; }
  WATERANIM = null; WATERFX = null; PMASK = null;
}
// on met en cache (sans la décoder) la carte du prochain niveau de la campagne
function prefetchNextMap(){
  try {
    if (typeof LEVEL_MAPS === 'undefined') return;
    for (let i = 0; i < GARDENS.length*3; i++){ const g = Math.floor(i/3), l = i % 3;
      if (!save.camp[`${g}-${l}`]){ const M = LEVEL_MAPS[`${g}-${l}`]; if (M && M.art) fetch('assets/img/' + M.art + imgExt(M.art)).catch(() => {}); return; } }
  } catch (e) {}
}
function needImages(names, from = 0, to = 1){
  names = [...new Set(names.filter(Boolean))]; let done = 0;
  if (!names.length){ setLoader(to); return Promise.resolve(); }
  return Promise.all(names.map(n => loadOne(n).then(() => { done++; setLoader(from + (to - from)*done/names.length); })));
}
function loadImages(){
  const names = [...Object.values(IMGS).flatMap(o => Object.values(o).flat()), ...Object.values(SHADOWS).map(d => d.img).filter(Boolean), 'ombre-ecorce-da3-nue', 'bois-cadenas-v2', 'maison-v2', 'fleche-entree', 'lumi', 'herbe', 'chemin', ...UIIMG, ...Object.values(DECO_IMG),
    ...[1, 2, 3, 4, 5].flatMap(i => ['sol-' + i, 'chemin-' + i]), ...ICONS];
  const t0 = performance.now(), fonts = document.fonts ? document.fonts.ready.catch(() => {}) : Promise.resolve();
  const one = src => new Promise(res => { const im = new Image(); im.onload = im.onerror = () => res(); im.src = src; });
  const home = Promise.all(['assets/img/accueil-da-fond-v3.jpg', 'assets/img/ico2-graine.png', 'assets/img/ico2-etoile.png', ...['luciole', 'lanterne', 'ronce', 'ombre1', 'ombre2', 'ombre3'].map(n => `assets/img/da-acc8-${n}.png`)].map(one));
  Promise.race([Promise.all([needImages(names, 0, .95), fonts, home]), new Promise(r => setTimeout(r, 20000))]).then(() => {
    setLoader(1, 'C’est prêt !');
    setTimeout(hideLoader, Math.max(250, 900 - (performance.now() - t0)));
    // les grandes cartes ne sont plus toutes gardées en mémoire : chacune se charge au début de son niveau
    // (on prépare seulement en avance la carte du prochain niveau à jouer, sans la décoder)
    prefetchNextMap();
  });
}

function dropImgs(){
  if (!IMG.rosee && !IMG['da-ico-rosee'] && !IMG['hud-rosee-v2']) return;
  const rs = IMG['hud-rosee-v2'] ? 'hud-rosee-v2' : IMG['da-ico-rosee'] ? 'da-ico-rosee' : 'rosee';
  for (const i of document.querySelectorAll('.drop')) Object.assign(i.style, {background:`url(assets/img/${rs}.png) center/contain no-repeat`, transform:'none', borderRadius:'0', width:'18px', height:'18px'});
}

const UIIMG = ['btn-play', 'btn-vitesse', 'btn-pause', 'btn-auto', 'pill-large', 'pill', 'banniere', 'banniere-titre'];
const ICONS = ['icone-stats', 'hud-lune-v1', 'hud-rosee-v2', 'ico2-graine', 'ico2-coeur', 'ico2-etoile', 'ico2-etoile-grande', 'ico2-etoile-grise', 'da-ico-lune', 'da-ico-rosee', 'da-cadenas', 'icone-graine', 'icone-ameliorer', 'icone-cadeau', 'icone-missions', 'icone-defi', 'icone-infini', 'icone-mis-ombres', 'icone-mis-etoile-v2', 'icone-mis-3etoiles', 'icone-mis-dodo', 'icone-mis-petit', 'icone-mis-planter', 'icone-up-prix', 'icone-up-vite', 'icone-up-ralentit', 'icone-up-brille', 'icone-up-recolte', 'icone-up-souffle', 'cadenas-or', 'icone-carte', 'icone-infini', 'icone-reglages', 'icone-stats', 'icone-trophee', 'rosee', 'icone-coeur', 'icone-lune', 'icone-etoile', 'icone-eclat', 'icone-cadenas', 'icone-play', 'icone-pause', 'icone-vitesse', 'icone-auto', 'icone-retour', 'icone-fleur-v2', 'icone-luciole', 'icone-lotus', 'icone-feuille', 'icone-croissant'];
// une icône générée si elle existe, sinon le texte de secours
const ic = (n, alt, cls = 'ico') => IMG[n] ? `<img class="${cls}" src="assets/img/${n}.png" alt="">` : alt;
function staticIcons(){
  const sw = (pill, n, d) => { if (IMG[d]) n = d; const i = $(pill).querySelector('i, img.hico'); if (IMG[n] && i && !i.src?.endsWith('/' + n + '.png')) i.outerHTML = ic(n, '', 'hico'); };
  sw('hLives', 'icone-coeur', 'ico2-coeur'); sw('hWave', 'icone-lune', 'hud-lune-v1'); sw('hGold', 'rosee', 'hud-rosee-v2');
  if (IMG['btn-pause']) $('pauseBtn').innerHTML = ''; else if (IMG['icone-pause']) $('pauseBtn').innerHTML = ic('icone-pause', 'II', 'bico');
  cache.waveBtn = null;
}
let curScreen = null;

/* ================= État de partie ================= */
let S = null;
const lv0 = p => { const D = PLANTS[p.type]; return p.level < 2 ? D.base[p.level] : D[p.branch][p.level-2]; };
// niveau d'une plante, avec les bonus d'un Piment voisin (force et portée en plus)
const lv = p => {
  const L = lv0(p), b = p.pb;
  if (!b || (!b.dmg && !b.rng)) return L;
  const k = `${p.level}${p.branch}${b.dmg}${b.rng}`;
  if (p._lk !== k){ p._lk = k; p._lb = Object.assign({}, L, {range:L.range*(1 + b.rng)}, L.dmg ? {dmg:L.dmg + b.dmg} : {}); }
  return p._lb;
};
// bonus donnés par les Piments : chaque plante prend le meilleur Piment qui la touche
function pimentBuffs(){
  const pims = S.plants.filter(q => q.type === 'gland' && !(q.frozen > 0));
  for (const p of S.plants){
    if (p.type === 'gland' || !pims.length){ p.pb = null; continue; }
    let spd = 0, dmg = 0, rng = 0;
    for (const q of pims){
      const L = lv0(q); if (dist(p, q) > L.range*rangeMul()*(q.hill ? HILL : 1)) continue;
      spd = Math.max(spd, (L.spd || 0) + .03*upLv('gland', 'vite')); dmg = Math.max(dmg, L.pdmg || 0); rng = Math.max(rng, L.prng || 0);
    }
    p.pb = spd || dmg || rng ? {spd, dmg, rng} : null;
  }
}
const rangeMul = () => (S && S.dim > 0 ? .65 : 1)*(S && S.fog ? .78 : 1)*(S && S.bRange || 1);
const HILL = 1.2;
const onHill = (x, y) => MAP.deco.some(d => d.k === 'colline' && Math.hypot(d.x - x, d.y - y) < d.s*.42);
const prog = e => e.d / (MAP.routes ? MAP.routes[e.route || 0].len : MAP.len);
const underBridge = e => !e.route && MAP.bridges.some(b => e.si === b.lower && Math.abs(e.x - b.x) < 30 && Math.abs(e.y - b.y) < 30);
const onBridge = e => !e.route && MAP.bridges.some(b => e.si === b.upper && Math.abs(e.x - b.x) < 46 && Math.abs(e.y - b.y) < 46);
const inTunnel0 = e => MAP.deco.some(d => d.k === 'tunnel' && Math.abs(e.x - d.x) < d.s*.42 && Math.abs(e.y - d.y) < 24);
const R = p => lv(p).range * rangeMul() * (p.hill ? HILL : 1);
const glowR = p => (p.type === 'lanterne' ? lv(p).range*(p.hill ? HILL : 1) : PLANTS[p.type].glow*(1 + p.level*.12)) * rangeMul();
const hexA = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n>>16},${n>>8&255},${n&255},${a})`; };
function nextOpts(p){
  if (p.level >= S.maxLevel) return [];
  const D = PLANTS[p.type];
  if (p.level === 0) return [{L:D.base[1]}];
  if (p.level === 1) return [{L:D.a[0], br:'a'}, {L:D.b[0], br:'b'}];
  if (p.level === 2) return [{L:D[p.branch][1]}];
  return [];
}

const LOAD_TIPS = ['Le jardin se prépare…', 'Les lucioles s’allument…', 'Les ombres approchent…', 'On arrose les fleurs…'];
function startGame(cfg){
  const l = cfg.mode === 'campaign' ? cfg.l : 0, LM = typeof LEVEL_MAPS !== 'undefined' && LEVEL_MAPS[`${cfg.g}-${l}`];
  const G = cfg.mode === 'survival' ? survG(cfg.map) : LM ? {...GARDENS[cfg.g], ...LM} : GARDENS[cfg.g];
  const names = [G.art, G.art && (G.mask || 'mask-' + G.art), ...((G.over || []).map(([, k]) => 'pont-' + k)), ...(cfg.mode === 'survival' ? TIER_IMGS : [])];
  freeMaps(names);
  showLoader(LOAD_TIPS[Math.floor(Math.random()*LOAD_TIPS.length)]);
  const t0 = performance.now();
  Promise.race([needImages(names, .1, .95), new Promise(r => setTimeout(r, 15000))]).then(() => {
    setLoader(1);
    setTimeout(() => { startGameNow(cfg); requestAnimationFrame(() => requestAnimationFrame(hideLoader)); }, Math.max(150, 700 - (performance.now() - t0)));
  });
}
function startGameNow(cfg){
  buildMap(cfg.g, cfg.mode === 'campaign' ? cfg.l : 0, cfg.mode === 'survival' ? survG(cfg.map) : null);
  const base = {wave:0, state:'build', plants:[], enemies:[], shots:[], fx:[], parts:[], beams:[], pops:[], queue:[], waveT:0,
    placing:null, sel:null, ghost:null, speed:save.opts.speed || 1, time:0, over:false, paused:false, dim:0,
    auto:!!save.opts.auto, autoT:0, endless:false, seenTypes:new Set(['brume']), seenTiers:new Set([1]), cfg};
  if (cfg.mode === 'campaign'){
    const L = levelDef(cfg.g, cfg.l);
    S = {...base, gold:L.gold, lives:L.lives, maxLives:L.lives, total:L.waves, startN:L.startN, allowed:L.plants,
      maxLevel:L.maxLevel, pool:L.pool, boss:L.boss, hp:L.hp, rw:L.rw || 1, ramp:!!L.ramp, seed:cfg.g*10 + cfg.l};
  } else if (cfg.sandbox){
    // bac à sable : rosée et cœurs infinis, toutes les plantes, on envoie les ombres qu'on veut
    S = {...base, gold:Infinity, lives:Infinity, maxLives:Infinity, total:Infinity, startN:1, sandbox:true,
      allowed:Object.keys(PLANTS), maxLevel:3, pool:['brume','furtive','nuee','voilee','colosse'], boss:false, hp:1, seed:cfg.g + 50};
  } else {
    const D = DIFFS[cfg.diff];
    S = {...base, gold:Math.round(350*D.gold), lives:D.lives, maxLives:D.lives, total:Infinity, startN:1,
      allowed:['luciole','ronce','lanterne','lotus', ...NEW_PLANTS.filter(plantOpen)], maxLevel:3, pool:['brume','furtive','nuee','voilee','colosse'], boss:false, hp:D.hp, seed:cfg.g + 50};
  }
  S.used = {}; S.placedN = 0;
  if (cfg.mode === 'survival' && !cfg.sandbox){ S.recordStart = save.best[survKey(cfg.map, cfg.diff)] || 0; S.gain = 0; }
  if (cfg.defi){   // défi du jour : la règle change la partie
    const R = cfg.defi;
    if (R === 'vite'){ S.spdMul = 2; S.hpMul = .7; }
    else if (R === 'ronces') S.allowed = ['luciole', 'ronce'];
    else if (R === 'riche'){ S.gold *= 2; S.hpMul = 1.5; }
    else if (R === 'petit') S.maxPlants = 5;
    else if (R === 'coeurs'){ S.lives = S.maxLives = 3; }
    else if (R === 'givre' && !S.pool.includes('givree')) S.pool = [...S.pool, 'givree'];
  }
  if (cfg.resume) applyResume(cfg.resume);
  buildShop(); buildSandbox(); hideScreen(); resize(); openDrawer();
  if (!cfg.resume) snapshot();
  SND.duck(false); SND.music(levelMusic()); if (S.boss) SND.preload('boss');
  if (cfg.mode === 'campaign' && cfg.g === 0 && cfg.l === 0) toast('Fais glisser la Luciole depuis le panneau jusque sur l’herbe !', 5);
  else if (cfg.defi){ const R = DEFIS.find(x => x.id === cfg.defi); toast(`Défi du jour : ${R.name} — ${R.desc}`, 5); }
  else if (cfg.resume) toast(`On reprend à la vague ${S.wave + 1} !`, 2.5);
  else toast(cfg.mode === 'campaign' ? `${GARDENS[cfg.g].name} · niveau ${cfg.g*3 + cfg.l + 1}` : cfg.sandbox ? 'Bac à sable : envoie les ombres de ton choix en bas de l’écran' : `Survie · ${survG(cfg.map).name}`, cfg.sandbox ? 4 : 2.5);
}

// force de la vague ; à partir du niveau 10, les 5 premières vagues montent en douceur
const RAMP = [.25, .4, .55, .7, .85];
// ralentissement des chemins courts : complet au début, il s'efface dans la seconde moitié du niveau
const paceNow = () => {
  const p = MAP.pace || 1;
  if (p >= 1 || !isFinite(S.total)) return p;
  const t = Math.max(0, Math.min(1, (S.wave - S.total*.5)/(S.total*.3)));
  return p + (1 - p)*.8*t;
};
const waveN = () => {
  const n = S.startN + S.wave - 1;
  return S.ramp && S.wave >= 1 && S.wave <= RAMP.length ? Math.max(1, Math.round(1 + (n - 1)*RAMP[S.wave - 1])) : n;
};
// reprendre une partie : l'état est noté entre deux vagues (et quand on quitte l'appli pendant la préparation) ;
// si l'appli est fermée en pleine vague, on reprend juste avant cette vague
function snapshot(){
  if (!S || S.over || S.sandbox || S.state !== 'build') return;
  const c = S.cfg, cfg = {mode:c.mode, g:c.g, l:c.l, diff:c.diff, defi:c.defi, map:c.map};
  save.resume = {cfg, wave:S.wave, gold:S.gold, lives:S.lives, kills:S.kills || 0, used:S.used, placedN:S.placedN, endless:S.endless, t:Date.now(), buf:{bRate:S.bRate, bRange:S.bRange, bType:S.bType, spdMul:S.spdMul, gain:S.gain, recordBeat:S.recordBeat, recordStart:S.recordStart},
    plants:S.plants.map(p => ({type:p.type, x:p.x, y:p.y, hill:p.hill, level:p.level, branch:p.branch, spent:p.spent, face:p.face}))};
  persist();
}
function clearResume(){ if (save.resume){ delete save.resume; persist(); } }
function applyResume(r){
  Object.assign(S, {wave:r.wave, gold:r.gold, lives:r.lives, kills:r.kills, used:r.used || {}, placedN:r.placedN || 0, endless:!!r.endless});
  if (r.buf) for (const [k, v] of Object.entries(r.buf)) if (v !== undefined && v !== null) S[k] = v;
  S.plants = (r.plants || []).filter(p => PLANTS[p.type]).map(p => ({...p, cd:0, flash:0}));
}
function startWave(){
  if (!S || S.over || (S.state !== 'build' && !S.sandbox)) return;
  if (S.state === 'build') snapshot();
  const off = S.state === 'wave' ? S.waveT + .5 : 0;
  if (S.state !== 'wave'){ S.state = 'wave'; S.waveT = 0; S.queue = []; }
  S.wave++; S.autoT = 0; SND.play('waveStart');
  const n = waveN(), surv = S.cfg.mode === 'survival';
  const colosses = surv ? (n >= 10 && n % 5 === 0 ? 1 + Math.floor((n-10)/20) : 0)
                        : (S.pool.includes('colosse') && S.wave % 3 === 0 ? 1 + Math.floor(S.cfg.l/2) : 0);
  const pw = surv || S.sandbox ? 0 : pressAt(S.wave); S.press = 1 + PRESS.hp*pw;
  const groups = makeWave(n, S.pool, S.seed, colosses, surv, surv ? 0 : S.wave, 1 + PRESS.n*pw);
  if (surv){ const r = rng(n*389 + S.seed*7 + 3); for (const gr of groups) gr[4] = pickTier(n, r); }
  if ((surv && n % 25 === 0) || (S.boss && S.wave === S.total)) groups.push([surv || S.boss === true ? 'eclipse' : S.boss, 1, 1, 6]);
  S.special = null; S.fog = false;
  if (surv && !S.sandbox){
    const k0 = groups[0] && groups[0][4] || 1;
    if (n % 25 === 0) banner('Éclipse !', 'Une ombre géante arrive…', 'boss');
    else if (n >= 6 && n % 7 === 4){
      const sp = ['nuee', 'brouillard', 'geants'][Math.floor(n/7) % 3]; S.special = sp;
      if (sp === 'nuee'){ groups.length = 0; groups.push(['nuee', Math.round(n*1.3) + 8, .32, 0, k0], ['furtive', Math.round(n*.45) + 3, .55, 2.5, k0]); banner('Vague Nuée', 'Des dizaines de petites ombres très rapides !', 'nuee'); }
      else if (sp === 'brouillard'){ S.fog = true; banner('Vague Brouillard', 'Tes plantes voient moins loin…', 'fog'); }
      else { groups.length = 0; groups.push(['colosse', 2 + Math.floor(n/8), 2.8, 0, Math.min(TIERS.length, k0 + 1)]); banner('Vague Géants', 'Peu d’ombres… mais très costaudes !', 'geant'); }
    }
  }
  if (S.cfg.defi === 'givre' && !groups.some(g => g[0] === 'givree')) groups.push(['givree', 1 + Math.floor(S.wave/4), 3, 2]);
  for (const [type, count, gap, delay, k] of groups) for (let i = 0; i < count; i++) S.queue.push({t:off + delay + i*gap, type, k});
  S.queue.sort((a, b) => a.t - b.t);
  if (S.queue.some(q => SHADOWS[q.type].freeze)) loadGel();   // images des plantes gelées, chargées avant l arrivée des Givrées
}

function spawn(type, force, tier = 1, at = null){
  const d = SHADOWS[type], n = force || waveN(), surv = S.cfg.mode === 'survival';
  if (d.freeze) loadGel();
  if (d.boss){ tier = 1; SND.play('bossAppear'); SND.music('boss'); }
  const T = TIERS[tier - 1];
  if (!S.sandbox){
    // chaque conseil n'est donné qu'une fois (il reste en mémoire d'une partie à l'autre)
    const tips = save.tips || (save.tips = {}), tip = k => { if (tips[k]) return false; tips[k] = 1; persist(); return true; };
    if (!S.seenTypes.has(type)){ S.seenTypes.add(type); if (NEW_SHADOW[type] && tip('o-' + type)) toast(NEW_SHADOW[type], 4.5); }
    else if (!S.seenTiers.has(tier)){ S.seenTiers.add(tier); if (NEW_TIER[tier] && tip('t-' + tier)) toast(NEW_TIER[tier], 4.5); }
  }
  const hp = Math.max(1, Math.round(d.hp*(d.boss ? 1 + (n-1)*(surv ? .1 : .06) : surv ? hpMultS(n)*T.hp : hpMult(n))*S.hp*(S.hpMul || 1)*(surv || d.boss ? 1 : S.press || 1)*10)/10);
  const p0 = MAP.G.pts[0];
  const route = at ? at.route : d.fly ? MAP.airI : pickRoute();
  const d0 = at ? at.d : MAP.G.inside ? 0 : -extLen(), [sx, sy, si] = posAt(d0, route);
  S.enemies.push({type, tier, n, hp, max:hp, d:d0, x:sx, y:sy, si, route, speed:d.speed*(1 + Math.min(.5, (n-1)*.01))*T.sp*(S.spdMul || 1), phase:0, digT:Math.random()*2, frzT:2 + Math.random()*2,
    bark: d.bark ? Math.round(d.bark*hp/d.hp*10)/10 : 0, barkMax: d.bark ? Math.round(d.bark*hp/d.hp*10)/10 : 0,
    reward:Math.round(d.reward*(1 + (n-1)*.03)*T.rw*(S.rw || 1)), r:d.r, slow:0, slowT:0, slowAmt:0, stun:0, hit:0,
    seed:Math.random()*6.28, dead:false, dimCd:5});
}
function damage(e, v){
  if (e.dead) return;
  // Ombre Écorce : tant que la carapace tient, elle prend les coups ; un petit tir (1 ou 2) l'entame moitié moins
  if (e.bark > 0){
    const b = Math.max(v*.5, v - 1); e.hit = .1;
    if (b < e.bark){ e.bark -= b; return; }
    v = (b - e.bark)*v/b; e.bark = 0; barkBreak(e);
    if (v <= 0) return;
  }
  e.hp -= v; e.hit = .1;
  const D = SHADOWS[e.type];
  // le Roi Cauchemar lâche des Ombres Mères à 2/3 et à 1/3 de sa vie
  if (D.boss && D.split && !(e.hp <= 0)) while (e.phase < 2 && e.hp < e.max*(1 - (e.phase + 1)/3)){ e.phase++; splitOf(e); }
  if (e.hp <= 0){ e.dead = true; S.gold += e.reward; stat('kills'); S.kills = (S.kills || 0) + 1; misEv('kill'); SND.play(D.boss ? 'bossDie' : e.r > 20 ? 'popBig' : 'pop', {pan:sPan(e.x)});
    if (D.boss){ stat('bosses'); persist(); if (!S.enemies.some(x => !x.dead && SHADOWS[x.type].boss)) SND.music(levelMusic()); } burst(e.x, e.y, e.r > 20 ? 30 : 10, ['#fff3a8','#ffd6f0','#c9f7ff']); if (D.split) splitOf(e); }
}
// l'écorce casse : les morceaux tombent et l'ombre, plus légère, court plus vite
function barkBreak(e){
  e.bare = true; e.speed *= 1.5; SND.play('bark', {pan:sPan(e.x)});
  burst(e.x, e.y, 14, ['#8a5a32', '#6b4a2e', '#b07a45', '#7bbf4a']);
  for (let i = 0; i < 6; i++){ const a = -Math.PI*(.15 + .7*Math.random()), v = 50 + Math.random()*50; S.parts.push({x:e.x, y:e.y, vx:Math.cos(a)*v, vy:Math.sin(a)*v, life:.8, c:i % 3 ? '#7a4f2c' : '#9bd25a', s:3.5 + Math.random()*2}); }
}
// une ombre qui se divise : ses petites ombres repartent du même endroit du chemin
function splitOf(e){
  const [type, k] = SHADOWS[e.type].split, route = e.route === MAP.airI ? 0 : e.route; SND.play('split', {pan:sPan(e.x)});
  for (let i = 0; i < k; i++) spawn(type, e.n, e.tier || 1, {d:Math.max(0, e.d - 6 - i*9), route});
  burst(e.x, e.y, 12, ['#ffc2e8', '#c9a8ff', '#ffffff']);
}
// l'ombre la plus avancée qu'une plante peut toucher (pour se tourner vers elle)
function faceTarget(p, L, r){
  const far = p.type === 'sniper', R2 = (r || 150)*1.15; let best = null, bp = -1;
  for (const e of S.enemies){
    if (e.dead || e.under) continue;
    const dd = dist(p, e);
    if (far ? dd - e.r < (L.minR || 0) : dd > R2 + e.r) continue;
    const pr = prog(e); if (pr > bp){ bp = pr; best = e; }
  }
  return best;
}
function burst(x, y, n, cols){
  if (S.parts.length > 400) return;
  for (let i = 0; i < n; i++){
    const a = Math.random()*6.28, v = 30 + Math.random()*60;
    S.parts.push({x, y, vx:Math.cos(a)*v, vy:Math.sin(a)*v, life:.6 + Math.random()*.4, c:cols[i % cols.length], s:2 + Math.random()*2.5});
  }
}
const isLit = e => S.plants.some(p => (p.type === 'lanterne' || (p.type === 'prisme' && lv(p).reveal)) && dist(p, e) <= R(p));
const stunFor = (e, t) => { e.stun = Math.max(e.stun, SHADOWS[e.type].boss ? t*.15 : e.type === 'colosse' ? t*.3 : t); };
const overLocal = (b, x, y) => { const dx = x - b.x, dy = y - b.y, c = Math.cos(b.a), s = Math.sin(b.a); return [dx*c + dy*s, -dx*s + dy*c]; };
const underOver = e => (MAP.over || []).some(b => { const [al, ac] = overLocal(b, e.x, e.y); return Math.abs(al) < b.w/2 + 3 && Math.abs(ac) < b.len/2; });
const onDeck = (x, y) => (MAP.over || []).some(b => { const [al, ac] = overLocal(b, x, y); return Math.abs(al) < b.w/2 && Math.abs(ac) < b.len/2*.8; });
const inTunnel = e => e.under || (e.route !== MAP.airI && (underBridge(e) || inTunnel0(e) || underOver(e)));
const targetable = e => !inTunnel(e) && (e.type !== 'voilee' || isLit(e));

const GEL_TIME = 5, GEL_JUMP = 85;
let gelLoaded = false;
function loadGel(){ if (gelLoaded) return; gelLoaded = true; for (const n of Object.values(IMGS).flatMap(o => Object.values(o).flat())) loadOne(n + '-gel'); }   // Givrée : durée du gel d'une plante (s), distance à laquelle elle saute sur une plante
// sens du regard des ombres : -1 vers la gauche (sens des dessins), 1 vers la droite ; on regarde un peu plus loin sur le chemin
function turnFace(e, dt){ const f = e.face ?? -1; e.fs = (e.fs ?? f) + (f - (e.fs ?? f))*Math.min(1, dt*9); }
function faceAlong(e, dt){
  const dx = posAt(e.d + 14, e.route)[0] - e.x;
  if (Math.abs(dx) > 2) e.face = dx > 0 ? 1 : -1;
  turnFace(e, dt);
}
function update(dt){
  S.time += dt;
  if (S.dim > 0) S.dim -= dt;
  if (S.state === 'build' && S.auto && !S.over && (S.wave > 0 || S.cfg.mode === 'survival')){ S.autoT += dt; if (S.autoT > 2) startWave(); }
  if (S.state === 'wave'){
    S.waveT += dt;
    while (S.queue.length && S.queue[0].t <= S.waveT){ const q = S.queue.shift(); spawn(q.type, q.n, q.k || 1); }

    for (const e of S.enemies){
      const D = SHADOWS[e.type];
      let slow = 0;
      if (!D.fly) for (const p of S.plants) if (p.type === 'ronce' && !(p.frozen > 0) && dist(p, e) < R(p) + e.r*.5) slow = Math.max(slow, Math.min(.9, lv(p).slow + (p.type === 'ronce' ? .04*upLv('ronce', 'vite') : 0)));
      // Givrée : dès qu'une plante non gelée est à sa portée, elle quitte le chemin, saute dessus, la gèle et disparaît (elle se sacrifie)
      if (D.freeze && !e.dead){
        if (e.jump){
          const j = e.jump; j.t += dt; const k = Math.min(1, j.t/j.dur);
          e.x = j.x0 + (j.p.x - j.x0)*k; e.y = j.y0 + (j.p.y - 10 - j.y0)*k - Math.sin(k*Math.PI)*36;
          if (Math.abs(j.p.x - j.x0) > 2) e.face = j.p.x > j.x0 ? 1 : -1;
          turnFace(e, dt);
          if (e.hit > 0) e.hit -= dt;
          if (k >= 1){
            e.dead = true;   // pas de récompense : elle s'est sacrifiée
            if (S.plants.includes(j.p) && !(j.p.frozen > 0)){
              j.p.frozen = GEL_TIME; j.p.thaw = 0;
              S.fx.push({x:j.p.x, y:j.p.y, r:30, t:0, life:.6, c:'#c8ecff', k:'frost'});
            }
            burst(j.p.x, j.p.y - 12, 16, ['#e6f7ff', '#9fd8ff', '#ffffff']);
          }
          continue;
        }
        if (e.d > 20){
          let best = null, bd = GEL_JUMP;
          for (const p of S.plants){ const k = dist(p, e); if (k < bd && !(p.frozen > 0) && !(p.thaw > 0) && !(p.gelBy && !p.gelBy.dead)){ bd = k; best = p; } }
          if (best){ best.gelBy = e; e.jump = {p:best, t:0, dur:.55, x0:e.x, y0:e.y}; SND.play('gel', {pan:sPan(e.x)}); }
        }
      }
      if (e.slowT > 0){ e.slowT -= dt; slow = Math.max(slow, e.slowAmt); }
      if (SHADOWS[e.type].boss) slow *= .5;
      let f = 1 - slow;
      if (e.stun > 0){ e.stun -= dt; f = 0; }
      e.d += e.speed*f*dt*paceNow();
      [e.x, e.y, e.si] = posAt(e.d, e.route);
      faceAlong(e, dt);
      if (e.hit > 0) e.hit -= dt;
      if (D.dim){ e.dimCd -= dt; if (e.dimCd <= 0){ S.dim = 3; e.dimCd = 8; SND.play('dim'); } }
      if (e.d >= MAP.routes[e.route || 0].len && !e.dead){ e.dead = true; SND.play('leak'); if (!S.sandbox) S.lives -= (SHADOWS[e.type].lives || 1) + TIERS[(e.tier || 1) - 1].lives; burst(MAP.house.x, MAP.house.y, 6, ['#7a6bd8']); }
    }

    const inRange = (p, r, lit) => S.enemies.filter(e => !e.dead && (!lit || targetable(e)) && dist(p, e) <= r + e.r);
    pimentBuffs();
    for (const p of S.plants){
      if (p.frozen > 0 && p.pb){ p.frozen = 0; p.thaw = .6; S.fx.push({x:p.x, y:p.y, r:24, t:0, life:.5, c:'#ffb04a', k:'ring'}); }   // un Piment voisin fait fondre le givre
      const L = lv(p), r = R(p);
      if (p.frozen > 0){ p.frozen -= dt; if (p.frozen <= 0) p.thaw = .6; continue; }   // gelée par une Givrée : elle ne tire plus
      if (p.thaw > 0) p.thaw -= dt;   // vient de dégeler : protégée un instant
      // elle se tourne vers l'ombre qu'elle vise, avec un petit demi-tour
      if ((p.ft = (p.ft || 0) - dt) <= 0){ p.ft = .12; const fe = faceTarget(p, L, r); if (fe && Math.abs(fe.x - p.x) > 3) p.face = fe.x < p.x ? -1 : 1; }
      { const f = p.face || 1; p.fs = (p.fs ?? f) + (f - (p.fs ?? f))*Math.min(1, dt*16); }
      p.cd = Math.max(0, (p.cd || 0) - dt*(1 + (p.pb ? p.pb.spd : 0)));   // réchauffée par un Piment : elle recharge plus vite
      if (p.flash > 0) p.flash -= dt;
      if (p.type === 'ronce' && L.freeze){
        p.fcd = (p.fcd ?? L.every) - dt;
        if (p.fcd <= 0){
          const ts = inRange(p, r);
          if (ts.length){ ts.forEach(e => stunFor(e, L.freeze)); S.fx.push({x:p.x, y:p.y, r, t:0, life:.6, c:'#c8ecff', k:'frost'}); p.flash = .3; SND.play('frost', {pan:sPan(p.x)}); }
          p.fcd = L.every;
        }
      }
      if (p.cd > 0) continue;
      if (p.type === 'luciole'){
        const ts = inRange(p, r, true).sort((a, b) => prog(b) - prog(a));
        if (ts.length){
          for (let i = 0; i < L.shots; i++) S.shots.push({x:p.x, y:p.y-8, t:ts[i % ts.length], dmg:L.dmg, chain:L.chain || 0, hitSet:[], col:L.col});
          SND.play('luciole', {pan:sPan(p.x)});
          p.cd = L.rate*rateMul(p.type); p.flash = .12;
        }
      } else if (p.type === 'lanterne'){
        const ts = S.enemies.filter(e => !e.dead && !inTunnel(e) && dist(p, e) <= r).sort((a, b) => prog(b) - prog(a)).slice(0, L.max);
        if (ts.length){
          for (const e of ts){
            damage(e, L.dmg);
            if (L.slow){ e.slowAmt = Math.max(e.slowT > 0 ? e.slowAmt : 0, L.slow); e.slowT = L.slowT; }
            if (L.stun) stunFor(e, L.stun);
          }
          S.fx.push({x:p.x, y:p.y, r, t:0, life:.55, c:L.col, k:'light'}); p.cd = L.rate*rateMul(p.type); p.flash = .2; SND.play('lanterne', {pan:sPan(p.x)});
        }
      } else if (p.type === 'lotus'){
        const ts = inRange(p, r, true).sort((a, b) => prog(b) - prog(a));
        if (ts.length){
          SND.play('lotus', {pan:sPan(p.x)});
          S.shots.push({x:p.x, y:p.y-6, t:ts[0], dmg:L.dmg, chain:0, hitSet:[], col:'#8fd8ff', bubble:true, knock:L.knock, splash:L.splash || 0, slow:L.slow || 0, slowT:L.slowT || 0});
          p.cd = L.rate*rateMul(p.type); p.flash = .12;
        }
      } else if (p.type === 'gland'){
        // Piment : il ne tire pas, il réchauffe ; une petite vague de chaleur de temps en temps
        if (p.cd <= 0){ S.fx.push({x:p.x, y:p.y, r, t:0, life:.8, c:L.acc, k:'ring'}); p.cd = 2.2; }
      } else if (p.type === 'sniper'){
        // Iris Chasseur : tire n'importe où sur la carte, sauf tout près de lui
        const ts = S.enemies.filter(e => !e.dead && targetable(e) && dist(p, e) - e.r >= L.minR).sort((a, b) => prog(b) - prog(a));
        if (ts.length){
          const e = ts[0], sz = (50 + p.level*3)*(PLANTS.sniper.sz || 1); p.face = e.x < p.x ? -1 : 1;
          S.shots.push({x:p.x + p.face*sz*.42, y:p.y - 6 - sz*.08, t:e, dmg:L.dmg, chain:0, hitSet:[], col:L.acc, seed:true, spd:900, stun:L.stun || 0}); SND.play('sniper', {pan:sPan(p.x)});
          p.cd = L.rate*rateMul(p.type); p.flash = .1;
        }
      } else if (p.type === 'nuage'){
        // Fleur-Nuage : un coup de vent qui repousse les ombres en arrière sur le chemin
        const ts = S.enemies.filter(e => !e.dead && !e.under && dist(p, e) <= r + e.r);
        if (ts.length){
          for (const e of ts){
            e.d = Math.max(0, e.d - L.push*(SHADOWS[e.type].boss ? .25 : 1));
            if (L.dmg) damage(e, L.dmg);
            if (L.stun && !e.dead) stunFor(e, L.stun);
            if (L.slowA){ e.slowT = Math.max(e.slowT, L.slowT); e.slowAmt = Math.max(e.slowAmt, L.slowA); }
          }
          S.fx.push({x:p.x, y:p.y, r, t:0, life:.55, c:L.dmg ? '#ffe14d' : '#e6f4ff', k:'wind'}); p.cd = L.rate*rateMul(p.type); p.flash = .15; SND.play('nuage', {pan:sPan(p.x)});
        }
      } else if (p.type === 'prisme'){
        // rayon perçant : il touche toutes les ombres sur sa ligne
        const see = e => !e.dead && !inTunnel(e) && (e.type !== 'voilee' || L.see || isLit(e));
        const ts = S.enemies.filter(e => see(e) && dist(p, e) <= r + e.r).sort((a, b) => prog(b) - prog(a));
        if (ts.length){
          const ox = p.x, oy = p.y - 14, a0 = Math.atan2(ts[0].y - oy, ts[0].x - ox), hit = new Set();
          for (const a of L.beams > 1 ? [a0 - .3, a0, a0 + .3] : [a0]){
            const b = {x1:ox, y1:oy, x2:ox + Math.cos(a)*r, y2:oy + Math.sin(a)*r, l:r};
            for (const e of S.enemies) if (!hit.has(e) && see(e) && distSeg(e.x, e.y, b) <= e.r + 5){ hit.add(e); damage(e, L.dmg); if (hit.size <= 3) burst(e.x, e.y, 2, [L.col, '#ffffff']); }
            S.beams.push({...b, c:L.col, rb:!!L.rainbow, t:0, life:.24});
          }
          SND.play('prisme', {pan:sPan(p.x)});
          p.cd = L.rate*rateMul(p.type); p.flash = .12;
        }
      } else if (p.type === 'etoile'){
        // vise toujours l'ombre la plus forte, de très loin
        const ts = inRange(p, r, true).sort((a, b) => b.hp - a.hp);
        if (ts.length){
          for (let i = 0; i < L.stars; i++) S.shots.push({x:p.x + (i - (L.stars - 1)/2)*7, y:p.y - 20, t:ts[i % ts.length], dmg:L.dmg, chain:0, hitSet:[], col:L.col, acc:L.acc,
            star:true, spd:640, big:L.stars > 1 ? .8 : 1 + Math.min(1, L.dmg/90), splash:L.splash || 0, stun:L.stun || 0});
          SND.play('etoile', {pan:sPan(p.x)});
          p.cd = L.rate*rateMul(p.type); p.flash = .15;
        }
      } else if (p.type === 'ronce' && L.thorn){
        const ts = inRange(p, r, true).sort((a, b) => prog(b) - prog(a));
        if (ts.length){
          for (let i = 0; i < Math.min(L.thorns, ts.length); i++) S.shots.push({x:p.x, y:p.y-4, t:ts[i], dmg:L.thorn, chain:0, hitSet:[], col:L.acc, thorn:true});
          SND.play('thorn', {pan:sPan(p.x)});
          p.cd = L.rate*rateMul(p.type); p.flash = .12;
        }
      }
    }
  }

  for (const s of S.shots){
    const t = s.t; if (t.dead){ s.done = true; continue; }
    const dx = t.x - s.x, dy = t.y - s.y, dd = Math.hypot(dx, dy), step = (s.spd || 360)*dt;
    if (dd <= step + t.r*.5){
      damage(t, s.dmg); s.done = true; SND.play(s.seed ? 'seedHit' : s.star ? 'starHit' : s.bubble ? 'bubble' : 'hit', {pan:sPan(t.x), vol:s.thorn ? .8 : 1});
      if (s.seed){ if (s.stun && !t.dead) stunFor(t, s.stun); burst(t.x, t.y, 6, [s.col, '#ffffff']); }
      else if (!s.star && !s.bubble) burst(t.x, t.y, 3, [s.col || '#fff3a8', '#ffffff']);
      if (s.star){
        burst(t.x, t.y, s.splash ? 16 : 8, [s.col, s.acc, '#ffffff']);
        if (s.stun && !t.dead) stunFor(t, s.stun);
        if (s.splash){
          for (const e of S.enemies) if (e !== t && !e.dead && !inTunnel(e) && dist(e, t) <= s.splash + e.r){ damage(e, s.dmg*.5); if (s.stun) stunFor(e, s.stun); }
          S.fx.push({x:t.x, y:t.y, r:s.splash, t:0, life:.4, c:s.col});
        }
      }
      if (s.bubble){
        const push = e => { const f = SHADOWS[e.type].boss ? .15 : e.type === 'colosse' ? .4 : 1; e.d = Math.max(e.d - s.knock*f, -extLen()); if (s.slow){ e.slowAmt = Math.max(e.slowT > 0 ? e.slowAmt : 0, s.slow); e.slowT = s.slowT; } };
        push(t);
        if (s.splash){
          for (const e of S.enemies) if (e !== t && !e.dead && dist(e, t) <= s.splash){ damage(e, s.dmg); push(e); }
          S.fx.push({x:t.x, y:t.y, r:s.splash, t:0, life:.35, c:'#8fd8ff'});
        }
        burst(t.x, t.y, 4, ['#bfe8ff', '#ffffff']);
      }
      if (s.chain > 0){
        const hs = [...s.hitSet, t];
        const nx = S.enemies.filter(e => !e.dead && !hs.includes(e) && targetable(e) && dist(e, t) < 90).sort((a, b) => dist(a, t) - dist(b, t))[0];
        if (nx) S.shots.push({x:t.x, y:t.y, t:nx, dmg:s.dmg, chain:s.chain-1, hitSet:hs, col:s.col});
      }
    } else { (s.tr ||= []).push(s.x, s.y); if (s.tr.length > 10) s.tr.splice(0, 2); s.vx = dx/dd; s.vy = dy/dd; s.x += s.vx*step; s.y += s.vy*step; }
  }
  S.shots = S.shots.filter(s => !s.done);
  S.enemies = S.enemies.filter(e => !e.dead);
  for (const f of S.fx) f.t += dt;
  S.fx = S.fx.filter(f => f.t < f.life);
  for (const b of S.beams) b.t += dt;
  S.beams = S.beams.filter(b => b.t < b.life);
  for (const q of S.pops) q.t += dt;
  S.pops = S.pops.filter(q => q.t < q.life);
  for (const q of S.parts){ q.x += q.vx*dt; q.y += q.vy*dt; q.vx *= .94; q.vy = q.vy*.94 - 12*dt; q.life -= dt; }
  S.parts = S.parts.filter(q => q.life > 0);
  for (const m of MAP.motes){ m.x = (m.x + (m.vx + Math.sin(S.time + m.p)*4)*dt + W) % W; m.y = (m.y + (m.vy + Math.cos(S.time*.8 + m.p)*4)*dt + H) % H; }

  if (S.lives <= 0 && !S.over) return endGame(false);
  if (S.state === 'wave' && !S.queue.length && !S.enemies.length && !S.over) waveDone();
}

function waveDone(){
  for (const p of S.plants){ p.frozen = 0; p.thaw = 0; p.gelBy = null; }   // fin de vague : les plantes gelées dégèlent
  S.state = 'build'; S.shots = []; S.dim = 0;
  if (S.sandbox) return;
  const n = waveN(), bonus = Math.round((30 + n*4)*(S.rw || 1));
  S.gold += bonus;
  for (const p of S.plants) if (p.type === 'tournesol'){
    const L = lv(p);
    const dew = Math.round(L.dew*(1 + .15*upLv('tournesol', 'vite'))); S.gold += dew; S.pops.push({x:p.x, y:p.y, txt:'+' + dew, c:'#bff3ff', t:0, life:1.4});
    burst(p.x, p.y - 10, 8, ['#8fe8ff', '#ffffff', '#ffd23f']);
    if (L.heal && S.lives < S.maxLives){ const h = Math.min(L.heal, S.maxLives - S.lives); S.lives += h; SND.play('heal', {delay:.8}); S.pops.push({x:p.x, y:p.y - 16, txt:'+' + h + ' ♥', c:'#ff9fc7', t:-.35, life:1.4}); }
  }
  stat('waves'); if (S.cfg.mode === 'survival') misEv('survWave', S.wave); persist();
  S.fog = false; S.special = null;
  if (S.cfg.mode === 'survival'){
    const key = survKey(S.cfg.map, S.cfg.diff);
    if (S.wave > (save.best[key] || 0)){ save.best[key] = S.wave; persist(); }
    if (S.wave % 5 === 0){ addGraines(2); S.gain = (S.gain || 0) + 2; S.pops.push({x:W/2, y:H*.4, txt:'+2 graines d’étoile', c:'#ffe58a', t:0, life:2}); persist(); }
    if (!S.recordBeat && S.recordStart > 0 && S.wave > S.recordStart){
      S.recordBeat = true; addGraines(10); S.gain = (S.gain || 0) + 10; persist();
      banner('Nouveau record !', `Vague ${S.wave} · +10 graines d’étoile`, 'rec'); SND.play('trophy'); recordParty();
    }
    if (S.wave === 100 && !S.endless){ S.paused = true; return show100(); }
    if (S.wave % 10 === 0){ snapshot(); SND.play('waveDone'); S.paused = true; setTimeout(showPalier, S.recordBeat && S.wave === S.recordStart + 1 ? 2200 : 700); return; }
  } else if (S.wave >= S.total) return endGame(true);
  snapshot();
  toast(`Vague ${S.wave} repoussée ! +${bonus}`, 1.8); SND.play('waveDone');
  if (S.plants.some(p => p.type === 'tournesol')) SND.play('dew', {delay:.5});
}

function endGame(win){
  clearResume();
  S.over = true; S.state = 'build'; SND.music(null);
  const c = S.cfg;
  if (c.defi){   // défi du jour : pas d'étoiles de campagne, une récompense par jour
    if (win){
      misEv('win'); misEv('defi'); if (!S.used.luciole) misEv('winNoLuc'); if (S.placedN <= 5) misEv('winFew');
      const d = today(); if (save.defi.won !== d){ save.defi.won = d; S.gain = DEFI_GAIN; addGraines(DEFI_GAIN); }
      persist();
    }
    return showEnd(win, win ? 3 : 0);
  }
  if (c.mode === 'campaign'){
    if (win){
      const st = S.lives >= S.maxLives*.9 ? 3 : S.lives >= S.maxLives*.5 ? 2 : 1;
      const key = `${c.g}-${c.l}`, first = !save.camp[key], before = save.camp[key] || 0;
      S.gain = 5 + 5*Math.max(0, st - before);   // graines d'étoile : 5 par victoire, +5 par nouvelle étoile
      save.graines = (save.graines || 0) + S.gain;
      misEv('win'); if (st === 3) misEv('win3'); if (!S.used.luciole) misEv('winNoLuc'); if (S.placedN <= 5) misEv('winFew');
      save.camp[key] = Math.max(before, st); stat('wins'); persist();
      const after = () => showEnd(true, st);
      if (c.l === 2 && first && STORY[`${c.g}-outro`]) showStory(STORY[`${c.g}-outro`], after); else after();
    } else showEnd(false, 0);
  } else {
    if (c.mode === 'survival' && !S.sandbox) persist();   // les graines de la Survie sont gagnées pendant la partie
    showEnd(false, 0);
  }
}

/* ================= Dessin ================= */
function strokePath(c){
  c.beginPath();
  if (c === ctx && !MAP.G.inside){ const [x, y] = posAt(-extLen()); c.moveTo(x, y); MAP.G.pts.forEach(([x, y]) => c.lineTo(x, y)); }
  else MAP.G.pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
  c.stroke();
}
function star(c, x, y, r){
  c.beginPath();
  for (let i = 0; i < 10; i++){ const a = i/10*6.28 - 1.57, rr = i % 2 ? r*.45 : r; c.lineTo(x + Math.cos(a)*rr, y + Math.sin(a)*rr); }
  c.fill();
}
function face(c, x, y, s){
  c.fillStyle = '#2a1f4a';
  c.beginPath(); c.arc(x-3.5*s, y-1*s, 1.7*s, 0, 7); c.arc(x+3.5*s, y-1*s, 1.7*s, 0, 7); c.fill();
  c.strokeStyle = '#2a1f4a'; c.lineWidth = 1.3*s; c.beginPath(); c.arc(x, y+1.5*s, 2.6*s, .25, 2.9); c.stroke();
  c.fillStyle = 'rgba(255,120,160,.55)'; c.beginPath(); c.arc(x-6.5*s, y+2*s, 1.8*s, 0, 7); c.arc(x+6.5*s, y+2*s, 1.8*s, 0, 7); c.fill();
}
const RAINBOW = ['#ff5f6d', '#ffc371', '#fff36b', '#7df0b4', '#5fb8ff', '#b98cf5'];
function drawPlant(c, type, x, y, L, level, t, alpha = 1, flash = 0, sx = 1, frz = 0){
  c.save(); c.globalAlpha = alpha; c.translate(x, y); if (sx !== 1) c.scale(sx, 1);
  const bob = Math.sin(t*2.4 + x)*1.5*(1 - frz), col = L.col, acc = L.acc, spr = L.img && IMG[L.img], gel = frz > 0 && L.img && IMG[L.img + '-gel'];
  c.fillStyle = 'rgba(10,30,25,.45)'; c.beginPath(); c.ellipse(0, 10, 15, 5.5, 0, 0, 7); c.fill();
  if (spr){
    const sz = level < 0 ? 40 : (50 + level*3)*(PLANTS[type].sz || 1);
    if (flash > 0){ c.fillStyle = hexA(col, Math.min(.6, flash*3)); c.beginPath(); c.arc(0, -6, sz*.45, 0, 7); c.fill(); }
    if (gel){   // gelée par une Givrée : l'image de la plante prise dans la glace, en fondu
      if (frz < 1){ c.globalAlpha = alpha*(1 - frz); c.drawImage(spr, -sz/2, -sz/2 - 6 + bob*.6, sz, sz); }
      c.globalAlpha = alpha*frz; c.drawImage(gel, -sz/2, -sz/2 - 6, sz, sz);
      c.globalAlpha = alpha*frz; c.globalCompositeOperation = 'lighter';   // petits éclats de givre qui scintillent
      for (let i = 0; i < 3; i++){ const a = Math.max(0, Math.sin(t*3 + i*2.1 + x)); if (a < .2) continue;
        const gx = Math.cos(i*2.4 + x)*sz*.32, gy = -6 + Math.sin(i*1.7 + x)*sz*.3, gr = 2.5 + a*2.5;
        c.fillStyle = `rgba(235,250,255,${a*.9})`; c.beginPath(); c.moveTo(gx, gy - gr); c.lineTo(gx + gr*.3, gy); c.lineTo(gx, gy + gr); c.lineTo(gx - gr*.3, gy); c.fill();
        c.beginPath(); c.moveTo(gx - gr, gy); c.lineTo(gx, gy + gr*.3); c.lineTo(gx + gr, gy); c.lineTo(gx, gy - gr*.3); c.fill(); }
      c.globalCompositeOperation = 'source-over';
    } else c.drawImage(spr, -sz/2, -sz/2 - 6 + bob*.6, sz, sz);
  } else if (type === 'luciole'){
    c.translate(0, -4 + bob);
    c.fillStyle = hexA(col, .28 + flash*3); c.beginPath(); c.arc(0, 0, 17 + Math.max(0, level)*1.5 + Math.sin(t*5)*2, 0, 7); c.fill();
    c.fillStyle = hexA(acc, .9);
    c.beginPath(); c.ellipse(-9, -7, 7, 4.5, -.5, 0, 7); c.fill();
    c.beginPath(); c.ellipse(9, -7, 7, 4.5, .5, 0, 7); c.fill();
    if (level >= 2){ c.beginPath(); c.ellipse(-8, -1, 5, 3, -.2, 0, 7); c.fill(); c.beginPath(); c.ellipse(8, -1, 5, 3, .2, 0, 7); c.fill(); }
    c.fillStyle = col; c.beginPath(); c.arc(0, 0, 10, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(-3, -3, 4, 0, 7); c.fill();
    c.strokeStyle = '#4a3a20'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-3,-9); c.quadraticCurveTo(-6,-16,-9,-15); c.moveTo(3,-9); c.quadraticCurveTo(6,-16,9,-15); c.stroke();
    face(c, 0, 1, 1);
  } else if (type === 'lotus'){
    c.fillStyle = '#3fae6a'; c.beginPath(); c.ellipse(0, 4, 17, 9, 0, .3, 6.0); c.lineTo(0, 4); c.fill();
    c.translate(0, -2 + bob*.4);
    c.fillStyle = hexA(col, .3 + flash*2); c.beginPath(); c.arc(0, 0, 15, 0, 7); c.fill();
    c.fillStyle = col;
    for (let i = 0; i < 6; i++){ const a = i/6*6.28 - 1.57; c.beginPath(); c.ellipse(Math.cos(a)*7, Math.sin(a)*5 - 2, 7, 4, a, 0, 7); c.fill(); }
    c.fillStyle = acc; c.beginPath(); c.arc(0, -2, 6.5, 0, 7); c.fill();
    face(c, 0, -1, .8);
  } else if (type === 'lanterne'){
    c.strokeStyle = '#5fcf7a'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(0, 9); c.quadraticCurveTo(-3, 0, 0, -6); c.stroke();
    c.fillStyle = '#5fcf7a'; c.beginPath(); c.ellipse(-7, 4, 6, 3, -.6, 0, 7); c.fill(); c.beginPath(); c.ellipse(7, 3, 6, 3, .6, 0, 7); c.fill();
    c.translate(0, -12 + bob*.5);
    c.fillStyle = hexA(col, .3 + flash*2); c.beginPath(); c.arc(0, 0, 18 + Math.max(0, level)*1.5, 0, 7); c.fill();
    const n = level >= 2 ? 8 : 5;
    c.fillStyle = col;
    for (let i = 0; i < n; i++){ const a = i/n*6.28 - 1.57 + (level >= 2 ? t*.4 : 0); c.beginPath(); c.ellipse(Math.cos(a)*8.5, Math.sin(a)*8.5, 6.5, 4.5, a, 0, 7); c.fill(); }
    c.fillStyle = acc; c.beginPath(); c.arc(0, 0, 8.5, 0, 7); c.fill();
    face(c, 0, 1, .9);
  } else {
    c.translate(0, -2);
    const n = level >= 2 ? 10 : 8, len = 16 + Math.max(0, level)*1.5;
    for (let i = 0; i < n; i++){
      const a = i/n*6.28 + Math.sin(t)*.05;
      c.fillStyle = col; c.beginPath(); c.moveTo(Math.cos(a-.33)*9, Math.sin(a-.33)*9); c.lineTo(Math.cos(a)*len, Math.sin(a)*len); c.lineTo(Math.cos(a+.33)*9, Math.sin(a+.33)*9); c.fill();
      c.fillStyle = acc; c.beginPath(); c.arc(Math.cos(a)*(len-.5), Math.sin(a)*(len-.5), 1.8, 0, 7); c.fill();
    }
    c.fillStyle = acc; c.beginPath(); c.arc(0, 0, 10, 0, 7); c.fill();
    face(c, 0, 1, 1);
  }
  c.restore();
  if (level >= 2){
    c.save(); c.globalAlpha = alpha; c.fillStyle = acc;
    for (let i = 0; i < 3; i++){ const a = t*1.6 + i*2.09; star(c, x + Math.cos(a)*20, y - 4 + Math.sin(a)*12, 2.6); }
    c.restore();
  }
  if (level >= 3 && !spr){
    c.save(); c.globalAlpha = alpha; c.fillStyle = '#ffd23f'; c.translate(x, y - 30 + bob);
    c.beginPath(); c.moveTo(-8, 4); c.lineTo(-8, -3); c.lineTo(-4, 1); c.lineTo(0, -5); c.lineTo(4, 1); c.lineTo(8, -3); c.lineTo(8, 4); c.closePath(); c.fill();
    c.restore();
  }
}
function drawShadow(c, e, t){
  const d = SHADOWS[e.type], ratio = Math.max(0, e.hp/e.max);
  if (e.under){
    c.save(); c.translate(e.x, e.y);
    c.fillStyle = '#6b4a2e'; c.beginPath(); c.ellipse(0, 4, e.r*1.1, e.r*.55, 0, Math.PI, 0); c.fill();
    c.fillStyle = '#8a6440'; for (const [dx, dy] of [[-6, 2], [5, 0], [0, -2]]){ c.beginPath(); c.arc(dx, dy, 2.5, 0, 7); c.fill(); }
    c.restore(); return;
  }
  if (d.fly){ c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(e.x, e.y + 16, e.r*.9, e.r*.35, 0, 0, 7); c.fill(); }
  let a = (d.boss ? 1 : .55 + .45*ratio) * (MAP.G.inside ? Math.min(1, Math.max(0, e.d/40)) : 1);
  if (e.type === 'furtive') a *= .8;
  if (e.type === 'voilee' && !isLit(e)) a = .12;
  const r = d.boss ? e.r : e.r*(.75 + .25*ratio), wob = Math.sin(t*6 + e.seed);
  c.save(); c.globalAlpha = a; c.translate(e.x, e.y + wob*1.5);
  if (d.boss){
    c.fillStyle = 'rgba(255,210,63,.35)'; c.beginPath(); c.arc(0, 0, r + 9 + Math.sin(t*3)*2, 0, 7); c.fill();
    c.strokeStyle = '#ffd23f'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, r + 3, 0, 7); c.stroke();
  }
  const tk = e.tier > 1 ? TIERS[e.tier - 1] : null;
  c.fillStyle = tk ? hexA(tk.c, .24) : 'rgba(190,160,255,.22)'; c.beginPath(); c.arc(0, 0, r+5, 0, 7); c.fill();
  const spr = (e.bare && IMG[d.img + '-nue']) || (tk && IMG[`${d.img}-${e.tier}`]) || IMG[d.img];
  { const dir = e.fs ?? e.face ?? -1, sx = spr ? -dir : dir; c.scale(Math.abs(sx) < .08 ? (sx < 0 ? -.08 : .08) : sx, 1); }   // les dessins regardent à gauche
  if (spr){
    const sz = r*(d.boss ? 3.4 : 4);
    const gl = c.createRadialGradient(0, 0, 0, 0, 0, sz*.55);
    gl.addColorStop(0, 'rgba(230,215,255,.55)'); gl.addColorStop(1, 'rgba(230,215,255,0)');
    c.fillStyle = gl; c.beginPath(); c.arc(0, 0, sz*.55, 0, 7); c.fill();
    c.drawImage(spr, -sz/2, -sz/2, sz, sz);
    const tint = d.boss ? '' : e.hit > 0 ? 'rgba(255,255,255,.5)' : e.stun > 0 ? 'rgba(160,220,255,.5)' : e.slowT > 0 ? 'rgba(150,110,255,.35)' : '';
    if (tint){ c.fillStyle = tint; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); }
  } else {
    c.fillStyle = d.boss ? d.body : e.hit > 0 ? '#ffffff' : e.stun > 0 ? '#9fd8ff' : e.slowT > 0 ? '#8a6fe0' : d.body;
    c.beginPath();
    c.moveTo(-r*.55, r*.75);
    c.bezierCurveTo(-r*1.2, r*1.1 + wob*2, -r*1.9, r*.9, -r*2.1, r*.2 + wob*2);
    c.bezierCurveTo(-r*1.5, r*.55, -r*1.1, r*.2, -r*.9, -r*.1);
    c.fill();
    c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.arc(r*.3, -r*.45, r*.3, 0, 7); c.fill();
    c.fillStyle = '#1b1446'; c.beginPath(); c.ellipse(0, r*.42, r*.13, r*.16, 0, 0, 7); c.fill();
    c.fillStyle = d.eye;
    c.beginPath(); c.ellipse(-r*.35, -r*.2, r*.24, r*.3, 0, 0, 7); c.ellipse(r*.35, -r*.2, r*.24, r*.3, 0, 0, 7); c.fill();
    c.fillStyle = '#1b1446';
    c.beginPath(); c.arc(-r*.3, -r*.12, r*.12, 0, 7); c.arc(r*.4, -r*.12, r*.12, 0, 7); c.fill();
    if (e.type === 'furtive'){ c.strokeStyle = 'rgba(143,255,233,.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-r-4, -2); c.lineTo(-r-12, -2); c.moveTo(-r-4, 4); c.lineTo(-r-9, 4); c.stroke(); }
  }
  c.restore();
  if (e.hp < e.max && a > .2 && !d.boss && !inTunnel(e)){
    c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(e.x-10, e.y-e.r-9, 20, 3.5);
    c.fillStyle = '#ffd23f'; c.fillRect(e.x-10, e.y-e.r-9, 20*ratio, 3.5);
  }
  // carapace d'écorce entamée : petite barre brune au-dessus
  if (e.bark > 0 && e.bark < e.barkMax && a > .2 && !inTunnel(e)){
    c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(e.x-10, e.y-e.r-14, 20, 3.5);
    c.fillStyle = '#b07a45'; c.fillRect(e.x-10, e.y-e.r-14, 20*e.bark/e.barkMax, 3.5);
  }
}
function drawHouse(c){
  const {x, y} = MAP.house;
  if (MAP.G.artHouse && IMG[MAP.G.art]) return;
  if (IMG['maison-v2']){ c.drawImage(IMG['maison-v2'], x-40, y-62, 80, 80); return; }
  c.save(); c.translate(x, y);
  c.fillStyle = 'rgba(255,210,120,.18)'; c.beginPath(); c.arc(0, 0, 30, 0, 7); c.fill();
  c.fillStyle = '#ffb46b'; c.fillRect(-15, -8, 30, 24);
  c.fillStyle = '#e8577a'; c.beginPath(); c.moveTo(-20, -6); c.lineTo(0, -24); c.lineTo(20, -6); c.fill();
  c.fillStyle = '#ffe9a0'; c.fillRect(-9, -2, 8, 8);
  c.fillStyle = '#7a4a3a'; c.fillRect(3, 2, 8, 14);
  c.restore();
}
function drawDecor(c, d, kind){
  const {x, y, s, k} = d;
  if (k < .45){ c.strokeStyle = 'rgba(80,170,130,.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x-3*s, y); c.lineTo(x-4*s, y-6*s); c.moveTo(x, y); c.lineTo(x, y-8*s); c.moveTo(x+3*s, y); c.lineTo(x+4*s, y-6*s); c.stroke(); return; }
  if (kind === 'potager' && k > .8){ c.fillStyle = '#5fbf6a'; c.beginPath(); c.arc(x, y, 6*s, 0, 7); c.fill(); c.fillStyle = '#8fe08f'; c.beginPath(); c.arc(x, y, 3*s, 0, 7); c.fill(); return; }
  if (kind === 'verger' && k > .85){ c.fillStyle = '#1f6b45'; c.beginPath(); c.arc(x, y, 11*s, 0, 7); c.fill(); c.fillStyle = '#ff8f6b'; c.beginPath(); c.arc(x-4*s, y-2*s, 2*s, 0, 7); c.arc(x+4*s, y+3*s, 2*s, 0, 7); c.fill(); return; }
  if (kind === 'eau' && k > .8){ c.fillStyle = '#3fae6a'; c.beginPath(); c.ellipse(x, y, 7*s, 4*s, 0, .3, 6.1); c.lineTo(x, y); c.fill(); return; }
  if (kind === 'cristal' && k > .75){ c.fillStyle = 'rgba(200,236,255,.75)'; c.beginPath(); c.moveTo(x, y-9*s); c.lineTo(x+4*s, y); c.lineTo(x, y+4*s); c.lineTo(x-4*s, y); c.fill(); return; }
  if (kind === 'lune' && k > .75){ c.fillStyle = 'rgba(255,240,180,.8)'; star(c, x, y, 3*s); return; }
  if (k < .75){ c.fillStyle = d.c; for (let i = 0; i < 5; i++){ const a = i/5*6.28; c.beginPath(); c.arc(x + Math.cos(a)*2.6*s, y + Math.sin(a)*2.6*s, 2*s, 0, 7); c.fill(); } c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(x, y, 1.6*s, 0, 7); c.fill(); return; }
  c.fillStyle = 'rgba(120,140,170,.6)'; c.beginPath(); c.ellipse(x, y, 5*s, 3.5*s, 0, 0, 7); c.fill();
}
// petite copie très floue de l'illustration, pour remplir les bords de l'écran
const BLUR = new Map();
function blurOf(art){
  if (BLUR.has(art)) return BLUR.get(art);
  const w = 96, h = Math.max(8, Math.round(96*art.height/art.width)), cv2 = document.createElement('canvas'), x = cv2.getContext('2d');
  cv2.width = w; cv2.height = h; x.imageSmoothingQuality = 'high'; x.drawImage(art, 0, 0, w, h);
  try {
    const im = x.getImageData(0, 0, w, h), d = im.data, t = new Float32Array(d.length), r = 3;
    const pass = (src, dst, dx, dy, n, m) => {
      for (let j = 0; j < m; j++) for (let i = 0; i < n; i++){
        const o = (dx ? j*w + i : i*w + j)*4; let a = [0, 0, 0], k = 0;
        for (let q = -r; q <= r; q++){ const ii = Math.min(n - 1, Math.max(0, i + q)), oo = (dx ? j*w + ii : ii*w + j)*4; a[0] += src[oo]; a[1] += src[oo+1]; a[2] += src[oo+2]; k++; }
        dst[o] = a[0]/k; dst[o+1] = a[1]/k; dst[o+2] = a[2]/k; dst[o+3] = 255;
      }
    };
    for (let it = 0; it < 3; it++){ pass(d, t, 1, 0, w, h); pass(t, d, 0, 1, h, w); }
    x.putImageData(im, 0, 0);
  } catch (e) {}
  BLUR.set(art, cv2); return cv2;
}
// couleurs moyennes du haut et du bas de l'illustration (et leurs versions sombres) pour le dégradé des bords
const EDGE = new Map();
function edgeCols(art){
  if (EDGE.has(art)) return EDGE.get(art);
  let t = [20, 18, 50], b = [20, 30, 30];
  try {
    const cv = document.createElement('canvas'); cv.width = 16; cv.height = 32; const x = cv.getContext('2d');
    x.drawImage(art, 0, 0, 16, 32); const d = x.getImageData(0, 0, 16, 32).data;
    const avg = (r0, r1) => { const a = [0, 0, 0]; let n = 0; for (let j = r0; j < r1; j++) for (let i = 0; i < 16; i++){ const o = (j*16 + i)*4; a[0] += d[o]; a[1] += d[o+1]; a[2] += d[o+2]; n++; } return a.map(v => v/n); };
    t = avg(0, 2); b = avg(30, 32);
  } catch (e) {}
  const css = (a, k) => `rgb(${a.map(v => Math.round(v*k)).join(',')})`;
  const r = {t:css(t, 1), b:css(b, 1), dt:css(t, .45), db:css(b, .45)}; EDGE.set(art, r); return r;
}
const view = c => c === ctx ? {x:-OX/scale, y:-OY/scale, w:CW/scale, h:CH/scale} : {x:0, y:0, w:W, h:H};
function drawGround(c){
  const V = view(c), G = MAP.G, g = c.createLinearGradient(0, V.y, 0, V.y + V.h);
  g.addColorStop(0, G.ground[0]); g.addColorStop(1, G.ground[1]);
  c.fillStyle = g; c.fillRect(V.x, V.y, V.w, V.h);
  const art = G.art && IMG[G.art];
  if (art){
    const sc = Math.max(W/art.width, H/art.height), aw = art.width*sc, ah = art.height*sc;
    if (c === ctx && (V.x < -1 || V.y < (H - ah)/2 - 1 || V.x + V.w > W + 1 || V.y + V.h > (H + ah)/2 + 1)){
      // bords : un simple dégradé des couleurs du haut et du bas de l'illustration, qui s'assombrit vers l'écran
      // (jamais une copie de la carte : elle donnait des arbres et des buissons en double)
      const ec = edgeCols(art), top = (H - ah)/2, bot = (H + ah)/2, span = Math.max(1, V.h);
      const gr = c.createLinearGradient(0, V.y, 0, V.y + V.h), cl = v => Math.min(1, Math.max(0, v));
      gr.addColorStop(0, ec.dt); gr.addColorStop(cl((top - V.y)/span), ec.t); gr.addColorStop(cl((bot - V.y)/span), ec.b); gr.addColorStop(1, ec.db);
      c.fillStyle = gr; c.fillRect(V.x, V.y, V.w, V.h);
    }
    c.drawImage(art, (W - aw)/2, (H - ah)/2, aw, ah);
    // sous le tiroir (flouté par lui) : la carte continue en miroir, pour que le flou prolonge le jardin
    if (c === ctx && drawer.classList.contains('open') && V.x + V.w > (W + aw)/2 + 1){ const xr = (W + aw)/2; c.save(); c.translate(2*xr, 0); c.scale(-1, 1); c.drawImage(art, (W - aw)/2, (H - ah)/2, aw, ah); c.restore(); }
  }
  const sol = !art && (IMG['sol-' + (MAP.g + 1)] || IMG.herbe);
  if (sol){ const pat = c === ctx ? (patGrass ||= mkPat(sol, .3)) : mkPat(sol, .3, c); c.fillStyle = pat; c.fillRect(V.x, V.y, V.w, V.h); c.globalAlpha = .35; c.fillStyle = g; c.fillRect(V.x, V.y, V.w, V.h); c.globalAlpha = 1; }
  else if (!art) for (const d of MAP.decor) drawDecor(c, d, G.decor);
  for (const [cx, cy, rx, ry] of (art ? [] : MAP.ponds)){
    if (IMG['deco-mare']){ c.drawImage(IMG['deco-mare'], cx - rx*1.25, cy - ry*1.9, rx*2.5, ry*3.8); continue; }
    c.fillStyle = '#123a5c'; c.beginPath(); c.ellipse(cx, cy, rx+5, ry+5, 0, 0, 7); c.fill();
    c.fillStyle = '#2a6fa8'; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, 7); c.fill();
    c.fillStyle = 'rgba(200,236,255,.35)'; c.beginPath(); c.ellipse(cx - rx*.3, cy - ry*.3, rx*.3, ry*.2, 0, 0, 7); c.fill();
  }
  for (const d of MAP.deco) if (d.k === 'colline' || d.k === 'flaque') drawDeco(c, d);
  c.lineCap = 'round'; c.lineJoin = 'round';
  if (G.artPath && art) return drawGroundDeco(c);
  c.strokeStyle = 'rgba(0,0,0,.22)'; c.lineWidth = 64; strokePath(c);
  c.strokeStyle = '#3f8a4f'; c.lineWidth = 54; c.lineCap = 'round'; c.setLineDash([2, 6]); strokePath(c); c.setLineDash([]);
  c.strokeStyle = '#2a5e3a'; c.lineWidth = 49; strokePath(c);
  c.strokeStyle = G.path[0]; c.lineWidth = 45; strokePath(c);
  c.strokeStyle = G.path[1]; c.lineWidth = 41; strokePath(c);
  const ch = IMG['chemin-' + (MAP.g + 1)] || IMG.chemin;
  if (ch){ const pat = c === ctx ? (patPath ||= mkPat(ch, .2)) : mkPat(ch, .2, c); c.globalAlpha = .85; c.strokeStyle = pat; strokePath(c); c.globalAlpha = 1; }
  else { c.setLineDash([3, 14]); c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 4; strokePath(c); c.setLineDash([]); }
  c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = 14; strokePath(c);
  for (const d of MAP.deco) if (BLOCKERS.includes(d.k) && d.k !== 'flaque') drawDeco(c, d);
}
// un élément de décor : image générée, ou dessin simple de secours
function drawGroundDeco(c){ for (const d of MAP.deco) if (BLOCKERS.includes(d.k) && d.k !== 'flaque') drawDeco(c, d); }
function drawDeco(c, d){
  const im = IMG[DECO_IMG[d.k]], {x, y, s} = d;
  if (d.k === 'tunnel'){
    // deux entrées de pierre, puis une butte d'herbe par-dessus le chemin
    for (const side of [-1, 1]){
      c.fillStyle = '#6a6490'; c.beginPath(); c.ellipse(x + side*s*.38, y, 14, 23, 0, 0, 7); c.fill();
      c.fillStyle = '#4a4470'; c.beginPath(); c.ellipse(x + side*s*.38, y + 1, 11, 19, 0, 0, 7); c.fill();
      c.fillStyle = '#0d0822'; c.beginPath(); c.ellipse(x + side*s*.38, y + 3, 8, 15, 0, 0, 7); c.fill();
    }
    const hill = IMG['deco-colline'];
    if (hill) c.drawImage(hill, x - s*.42, y - s*.42, s*.84, s*.72);
    else { const gr = c.createRadialGradient(x - s*.1, y - s*.15, 2, x, y, s*.45); gr.addColorStop(0, '#5fbf7a'); gr.addColorStop(1, '#2a6b4a'); c.fillStyle = gr; c.beginPath(); c.ellipse(x, y - 4, s*.4, 30, 0, 0, 7); c.fill(); }
    return;
  }
  if (im){
    if (d.k === 'colline') c.drawImage(im, x - s*.6, y - s*.55, s*1.2, s*1.1);
    else if (d.k === 'flaque') c.drawImage(im, x - s/2, y - s*.4, s, s*.8);
    else { const z = BLOCKERS.includes(d.k) && d.k !== 'rocher' && d.k !== 'flaque' ? s*1.3 : s; c.drawImage(im, x - z/2, y - z*.66, z, z); }
    return;
  }
  c.save(); c.translate(x, y);
  if (d.k === 'colline'){ const gr = c.createRadialGradient(-s*.1, -s*.15, 2, 0, 0, s*.5); gr.addColorStop(0, '#5fbf7a'); gr.addColorStop(1, '#2a6b4a'); c.fillStyle = gr; c.beginPath(); c.ellipse(0, 0, s*.5, s*.38, 0, 0, 7); c.fill(); }
  else if (d.k === 'flaque'){ c.fillStyle = 'rgba(80,150,220,.7)'; c.beginPath(); c.ellipse(0, 0, s*.45, s*.28, 0, 0, 7); c.fill(); }
  else if (d.k === 'tunnel'){ c.fillStyle = '#5a5480'; c.fillRect(-s*.42, -26, s*.84, 52); c.fillStyle = '#3f8a55'; c.fillRect(-s*.42, -30, s*.84, 14); }
  else if (d.k === 'lampe'){ c.fillStyle = '#6a4a2a'; c.fillRect(-3, -s*.35, 6, s*.6); c.fillStyle = '#ffd27a'; c.beginPath(); c.arc(0, -s*.38, 8, 0, 7); c.fill(); }
  else if (d.k === 'champi'){ c.fillStyle = '#ff8fd6'; c.beginPath(); c.arc(0, -4, s*.3, Math.PI, 0); c.fill(); c.fillStyle = '#f4e6ff'; c.fillRect(-3, -4, 6, 10); }
  else if (d.k === 'rocher'){ c.fillStyle = '#7a7898'; c.beginPath(); c.arc(-s*.12, 0, s*.25, 0, 7); c.arc(s*.15, s*.05, s*.2, 0, 7); c.fill(); }
  else { c.fillStyle = d.k === 'sapin' ? '#7fc8ff' : d.k === 'arbreLune' ? '#9a7ad8' : '#2f7a4a'; c.beginPath(); c.arc(0, -s*.1, s*.42, 0, 7); c.fill(); }
  c.restore();
}
function drawBridge(c, b){
  const art = MAP.G.artPath && IMG[MAP.G.art];
  if (art){
    // pont de l'illustration redessiné par-dessus les ombres qui passent dessous
    const sc = Math.max(W/art.width, H/art.height), ox = (W - art.width*sc)/2, oy = (H - art.height*sc)/2;
    const [bl, bs] = MAP.G.bridgeBox || [44, 26], hw = b.h ? bl : bs, hh = b.h ? bs : bl;
    c.drawImage(art, (b.x - hw - ox)/sc, (b.y - hh - oy)/sc, 2*hw/sc, 2*hh/sc, b.x - hw, b.y - hh, 2*hw, 2*hh);
    return;
  }
  const G = MAP.G, len = 92, w = 50;
  c.save(); c.translate(b.x, b.y); if (!b.h) c.rotate(Math.PI/2);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-len/2 - 4, -w/2 + 6, len + 8, w + 6);
  c.fillStyle = G.path[0]; c.fillRect(-len/2, -w/2 + 3, len, w - 6);
  c.fillStyle = G.path[1]; c.fillRect(-len/2, -w/2 + 6, len, w - 12);
  const ch = IMG['chemin-' + (MAP.g + 1)];
  if (ch && c === ctx){ c.globalAlpha = .85; c.fillStyle = patPath ||= mkPat(ch, .2); c.fillRect(-len/2, -w/2 + 6, len, w - 12); c.globalAlpha = 1; }
  for (const sd of [-1, 1]){
    const y = sd*(w/2 - 2);
    c.fillStyle = '#3a3460'; c.beginPath(); c.roundRect(-len/2 - 2, y - 5, len + 4, 10, 5); c.fill();
    c.fillStyle = '#b8b4d8'; c.beginPath(); c.roundRect(-len/2, y - 4, len, 7, 4); c.fill();
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-len/2 + 4, y - 3, len - 8, 2);
    for (const px of [-len/2, len/2]){ c.fillStyle = '#3a3460'; c.beginPath(); c.arc(px, y, 7, 0, 7); c.fill(); c.fillStyle = '#d8d4f0'; c.beginPath(); c.arc(px, y - 1, 5, 0, 7); c.fill(); }
  }
  c.restore();
}
const drawBridges = c => { for (const b of MAP.bridges) drawBridge(c, b); };
const drawTunnels = c => { for (const d of MAP.deco) if (d.k === 'tunnel') drawDeco(c, d); };

// eau animée : des reflets qui scintillent et de petits ronds qui s'élargissent, seulement sur les cases « eau » du masque des plantes
let WATERFX = null;
function waterSpots(){
  const m = placeMask(), art = MAP && MAP.G.art && IMG[MAP.G.art];
  if (!m || !art) return null;
  if (WATERFX && WATERFX.mk === m.art && WATERFX.W === W && WATERFX.H === H) return WATERFX;
  const sc = Math.max(W/art.width, H/art.height), aw = art.width*sc, ah = art.height*sc, cw = aw/m.w, chh = ah/m.h, x0 = (W - aw)/2, y0 = (H - ah)/2;
  const wet = (gx, gy) => gx >= 0 && gy >= 0 && gx < m.w && gy < m.h && m.d[(gy*m.w + gx)*4] > 127;
  // l'illustration en petit, pour ne garder que les endroits vraiment bleus (pas le pont, les nénuphars ni les pierres)
  const vw = m.w*3, vh = m.h*3, cv = document.createElement('canvas'); cv.width = vw; cv.height = vh;
  const vx = cv.getContext('2d', {willReadFrequently:true}); vx.drawImage(art, 0, 0, vw, vh);
  const vd = vx.getImageData(0, 0, vw, vh).data;
  const blue = (x, y) => { const px = Math.floor((x - x0)/aw*vw), py = Math.floor((y - y0)/ah*vh); if (px < 0 || py < 0 || px >= vw || py >= vh) return false;
    const i = (py*vw + px)*4, r = vd[i], g = vd[i+1], b = vd[i+2]; return b > 90 && b > r + 40 && b > g + 10; };
  // pas de reflets ni de ronds sur une cascade (l'eau y tombe) : on écarte ses nappes, avec une marge
  const fq = MAP.G.falls || [], fu = sc*art.width/1536;
  const onFall = (x, y) => { for (let i = 0; i < fq.length; i += 6){
    const ty = y0 + fq[i+2]*fu - 6, by = y0 + fq[i+5]*fu + 16; if (y < ty || y > by) continue;
    const f = Math.min(1, Math.max(0, (y - ty)/(by - ty))), l = x0 + (fq[i] + (fq[i+3] - fq[i])*f)*fu - 10, r = x0 + (fq[i+1] + (fq[i+4] - fq[i+1])*f)*fu + 10;
    if (x > l && x < r) return true; } return false; };
  const cells = [];   // cases d'eau entourées d'eau : les reflets ne débordent pas sur les bords
  for (let gy = 1; gy < m.h - 1; gy++) for (let gx = 1; gx < m.w - 1; gx++)
    if (wet(gx, gy) && (wet(gx + 1, gy) + wet(gx - 1, gy) + wet(gx, gy + 1) + wet(gx, gy - 1)) >= 3){ const cx = x0 + (gx + .5)*cw, cy = y0 + (gy + .5)*chh; if (blue(cx, cy) && !onFall(cx, cy)) cells.push([cx, cy]); }
  let seed = 7; const rnd = () => (seed = (seed*16807) % 2147483647)/2147483647;
  const glints = [];
  for (let i = 0, n = Math.min(90, Math.round(cells.length/2.5)); i < n; i++){
    const c = cells[Math.floor(rnd()*cells.length)], gx = c[0] + (rnd() - .5)*cw*.6, gy = c[1] + (rnd() - .5)*chh*.6;
    if (!blue(gx, gy) || onFall(gx, gy)) continue;
    glints.push({x:gx, y:gy, ph:rnd()*6.28, sp:.7 + rnd()*1.1, w:2 + rnd()*3});
  }
  WATERFX = {mk:m.art, W, H, cells, glints, rings:[], next:0};
  return WATERFX;
}
// eau vivante : la partie bleue de l'illustration est recopiée, puis redessinée en fines bandes qui ondulent,
// avec des reflets qui glissent et le reflet de la Lune dans la plus grande étendue d'eau
let WATERANIM = null;
function waterAnim(){
  const m = placeMask(), art = MAP && MAP.G.art && IMG[MAP.G.art];
  if (!m || !art) return null;
  if (WATERANIM && WATERANIM.mk === m.art && WATERANIM.W === W && WATERANIM.H === H) return WATERANIM.ok ? WATERANIM : null;
  WATERANIM = {mk:m.art, W, H, ok:false};
  const sc = Math.max(W/art.width, H/art.height), aw = art.width*sc, ah = art.height*sc, x0 = (W - aw)/2, y0 = (H - ah)/2;
  // l'eau d'après le masque, et seulement là où l'illustration est vraiment bleue (pas le pont, les pierres ni les nénuphars)
  const vw = m.w*2, vh = m.h*2, cv = document.createElement('canvas'); cv.width = vw; cv.height = vh;
  const vx = cv.getContext('2d', {willReadFrequently:true}); vx.drawImage(art, 0, 0, vw, vh);
  const id = vx.getImageData(0, 0, vw, vh), d = id.data;
  let bx0 = vw, by0 = vh, bx1 = -1, by1 = -1, n = 0;
  const wetG = new Uint8Array(vw*vh);
  for (let y = 0; y < vh; y++) for (let x = 0; x < vw; x++){
    const i = (y*vw + x)*4, mi = ((y >> 1)*m.w + (x >> 1))*4, r = d[i], g = d[i+1], b = d[i+2];
    const w = m.d[mi] > 127 && b > 70 && b > r + 25 && b > g;
    d[i] = d[i+1] = d[i+2] = 255; d[i+3] = w ? 255 : 0;
    if (w){ wetG[y*vw + x] = 1; n++; if (x < bx0) bx0 = x; if (y < by0) by0 = y; if (x > bx1) bx1 = x; if (y > by1) by1 = y; }
  }
  if (n < 30) return null;
  vx.putImageData(id, 0, 0);
  // la plus grande nappe d'eau, pour y poser le reflet de la Lune
  const lab = new Int32Array(vw*vh), sizes = [0]; let best = 0;
  for (let i = 0; i < vw*vh; i++) if (wetG[i] && !lab[i]){
    const id2 = sizes.length, st = [i]; lab[i] = id2; let cnt = 0, sx = 0, sy = 0, mnx = vw, mxx = 0, mny = vh, mxy = 0;
    while (st.length){ const j = st.pop(), x = j % vw, y = (j - x)/vw; cnt++; sx += x; sy += y; if (x < mnx) mnx = x; if (x > mxx) mxx = x; if (y < mny) mny = y; if (y > mxy) mxy = y;
      for (const k of [j - 1, j + 1, j - vw, j + vw]) if (k >= 0 && k < vw*vh && wetG[k] && !lab[k] && Math.abs((k % vw) - x) <= 1){ lab[k] = id2; st.push(k); } }
    sizes.push({cnt, cx:sx/cnt, cy:sy/cnt, w:mxx - mnx, h:mxy - mny});
    if (!best || cnt > sizes[best].cnt) best = id2;
  }
  const P = 1.6;   // pixels de travail par unité de jeu
  const gx = v => x0 + v/vw*aw, gy = v => y0 + v/vh*ah;
  const X0 = Math.floor(gx(bx0) - 6), Y0 = Math.floor(gy(by0) - 6), X1 = Math.ceil(gx(bx1 + 1) + 6), Y1 = Math.ceil(gy(by1 + 1) + 6);
  const cw = Math.max(8, Math.round((X1 - X0)*P)), ch = Math.max(8, Math.round((Y1 - Y0)*P));
  const mk = c2(cw, ch, x => { x.filter = 'blur(2px)'; x.drawImage(cv, (X0 - x0)/aw*vw, (Y0 - y0)/ah*vh, (X1 - X0)/aw*vw, (Y1 - Y0)/ah*vh, 0, 0, cw, ch); x.filter = 'none'; });
  const patch = c2(cw, ch, x => x.drawImage(art, (X0 - x0)/sc, (Y0 - y0)/sc, (X1 - X0)/sc, (Y1 - Y0)/sc, 0, 0, cw, ch));
  // reflets : un motif doux qui glisse
  const glint = c2(128, 128, x => { for (let i = 0; i < 26; i++){ const px = (i*53) % 128, py = (i*37 + (i % 3)*11) % 128, r = 6 + (i % 4)*3;
    const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(200,235,255,.9)'); g.addColorStop(1, 'rgba(200,235,255,0)');
    x.fillStyle = g; x.save(); x.translate(px, py); x.scale(2.2, .45); x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); x.restore(); } });
  const B = sizes[best];
  const moon = B && B.cnt > 60 ? {x:gx(B.cx), y:gy(B.cy - B.h*.12), w:Math.min(26, B.w/vw*aw*.18), h:Math.min(20, B.h/vh*ah*.35)} : null;
  Object.assign(WATERANIM, {ok:true, X0, Y0, X1, Y1, cw, ch, P, mk, patch, glint, moon, tmp:c2(cw, ch), gp:null});
  return WATERANIM;
}
function c2(w, h, f){ const c = document.createElement('canvas'); c.width = w; c.height = h; if (f) f(c.getContext('2d')); return c; }
function drawWaterAnim(c){
  if (c !== ctx || save.opts.lowfx) return;
  const A = waterAnim(); if (!A) return;
  const t = performance.now()/1000, x = A.tmp.getContext('2d'), P = A.P;
  x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, A.cw, A.ch);
  const st = 3;
  for (let y = 0; y < A.ch; y += st){
    const yy = y/P, ox = (Math.sin(yy*.55 + t*1.7)*1.1 + Math.sin(yy*.19 - t*1.1)*.7)*P;
    x.drawImage(A.patch, 0, y, A.cw, st, ox, y, A.cw, st);
  }
  // reflets qui glissent
  A.gp ||= x.createPattern(A.glint, 'repeat');
  x.globalCompositeOperation = 'lighter';
  for (const [vx, vy, al, sc] of [[9, 2, .22, 1], [-6, 3, .16, 1.6]]){
    x.save(); x.globalAlpha = al; x.translate((t*vx*P) % (128*sc), (t*vy*P) % (128*sc)); x.scale(sc, sc*.6); x.fillStyle = A.gp; x.fillRect(-128, -128, A.cw/sc + 256, A.ch/(sc*.6) + 256); x.restore();
  }
  // la Lune qui se reflète, découpée par les vaguelettes
  if (A.moon){
    const M = A.moon, mx = (M.x - A.X0)*P, my = (M.y - A.Y0)*P;
    const g = x.createRadialGradient(mx, my, 0, mx, my, M.w*2.2*P); g.addColorStop(0, 'rgba(190,220,255,.22)'); g.addColorStop(1, 'rgba(190,220,255,0)');
    x.globalAlpha = 1; x.fillStyle = g; x.beginPath(); x.ellipse(mx, my, M.w*2.2*P, M.h*1.2*P, 0, 0, 7); x.fill();
    for (let i = 0; i < 7; i++){
      const k = (i - 3)/3, yy = my + k*M.h*.55*P, ww = M.w*(1 - Math.abs(k)*.55)*(.75 + .25*Math.sin(t*2.6 + i*1.9))*P;
      x.globalAlpha = .55 - Math.abs(k)*.3; x.fillStyle = '#eef8ff';
      x.beginPath(); x.ellipse(mx + Math.sin(t*2.1 + i*2.3)*1.4*P, yy, ww, Math.max(1, .9*P), 0, 0, 7); x.fill();
    }
  }
  x.globalAlpha = 1; x.globalCompositeOperation = 'destination-in'; x.drawImage(A.mk, 0, 0);
  x.globalCompositeOperation = 'source-over';
  c.drawImage(A.tmp, A.X0, A.Y0, A.X1 - A.X0, A.Y1 - A.Y0);
}
function drawWater(c){
  const w = waterSpots(); if (!w || !w.cells.length) return;
  const t = performance.now()/1000;
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const g of w.glints){
    const a = Math.pow(Math.max(0, Math.sin(t*g.sp + g.ph)), 2)*.85; if (a < .03) continue;
    const gx = g.x + Math.sin(t*.6 + g.ph)*2, gw = g.w*(.7 + .3*a);
    c.globalAlpha = a*.6; c.fillStyle = '#7fc8ff';
    c.beginPath(); c.ellipse(gx, g.y, gw*1.6, gw*.55, 0, 0, 7); c.fill();
    c.globalAlpha = a; c.fillStyle = '#f2fbff';
    c.beginPath(); c.ellipse(gx, g.y, gw, gw*.28, 0, 0, 7); c.fill();
  }
  if (t > w.next){   // un petit rond dans l'eau de temps en temps
    const cl = w.cells[Math.floor(Math.random()*w.cells.length)];
    w.rings.push({x:cl[0], y:cl[1], t0:t}); w.next = t + Math.max(.25, 2.2 - w.cells.length/300)*(.6 + Math.random()*.8);
  }
  c.lineWidth = 1.4;
  w.rings = w.rings.filter(r => t - r.t0 < 2);
  for (const r of w.rings){
    const k = (t - r.t0)/2, rr = 2 + k*11;
    c.globalAlpha = (1 - k)*.7; c.strokeStyle = '#e4f6ff';
    c.beginPath(); c.ellipse(r.x, r.y, rr, rr*.42, 0, 0, 7); c.stroke();
    if (k > .2){ const r2 = rr*.55; c.globalAlpha = (1 - k)*.4; c.beginPath(); c.ellipse(r.x, r.y, r2, r2*.42, 0, 0, 7); c.stroke(); }
  }
  c.restore();
}

// feuillages des niveaux qui bougent au vent : chaque arbre (ellipse [cx, cy, rx, ry] en pixels de l'image 1536×1024) est recopié
// avec des bords fondus, puis redessiné en fines colonnes qui ondulent ; la marge fondue cache le raccord avec le décor
let LEAFFX = null;
function levelLeaves(){
  const L = MAP.G.leaves, art = L && MAP.G.art && IMG[MAP.G.art]; if (!art) return null;
  if (LEAFFX && LEAFFX.art === MAP.G.art) return LEAFFX;
  const k = art.width/1536, patches = [];
  for (const [cx, cy, rx, ry] of L){
    const x0 = Math.max(0, cx - rx), y0 = Math.max(0, cy - ry), x1 = Math.min(1536, cx + rx), y1 = Math.min(1024, cy + ry), w = Math.ceil(x1 - x0), h = Math.ceil(y1 - y0);
    if (w < 8 || h < 8) continue;
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d');
    g.drawImage(art, x0*k, y0*k, w*k, h*k, 0, 0, w, h);
    g.globalCompositeOperation = 'destination-in';
    g.setTransform(1, 0, 0, ry/rx, cx - x0, (cy - y0));
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, '#000'); gr.addColorStop(.72, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, 7); g.fill();
    patches.push({cv, x0, y0, w, h, ph:cx*.013});
  }
  return LEAFFX = {art:MAP.G.art, patches};
}
function drawLevelLeaves(c){
  const lf = levelLeaves(), art = lf && IMG[MAP.G.art]; if (!lf) return;
  const sc = Math.max(W/art.width, H/art.height), fu = sc*art.width/1536, ox = (W - art.width*sc)/2, oy = (H - art.height*sc)/2, t = performance.now()/1000, cw = 6;
  c.save(); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  for (const p of lf.patches){
    for (let cx = 0; cx < p.w; cx += cw){
      const gx = p.x0 + cx, ph = t*1.1 - gx*.012 + p.ph, gust = .6 + .4*Math.sin(t*.37 + gx*.002);
      const dx = (3.2*Math.sin(ph) + 1.2*Math.sin(t*2.3 - gx*.045))*gust, dy = 1.3*Math.sin(ph*1.3 + 1)*gust;
      const sw = Math.min(cw + 1, p.w - cx);
      c.drawImage(p.cv, cx, 0, sw, p.h, ox + (gx + dx)*fu, oy + (p.y0 + dy)*fu, sw*fu, p.h*fu);
    }
  }
  c.restore();
}

// cascades : de fins filets de lumière qui descendent, seulement à l'intérieur de chaque nappe d'eau
// q = suite de [x haut gauche, x haut droite, y haut, x bas gauche, x bas droite, y bas] en pixels de l'image ; position = o + pixel*u
function drawFalls(c, q, u, ox, oy){
  const t = performance.now()/1000;
  for (let i = 0; i < q.length; i += 6){
    const tl = ox + q[i]*u, tr = ox + q[i+1]*u, ty = oy + q[i+2]*u, bl = ox + q[i+3]*u, br = ox + q[i+4]*u, by = oy + q[i+5]*u;
    const hh = by - ty, n = Math.max(4, Math.round((q[i+1] - q[i])/7));
    c.save(); c.beginPath(); c.moveTo(tl, ty); c.lineTo(tr, ty); c.lineTo(br, by); c.lineTo(bl, by); c.closePath(); c.clip();
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1; c.lineWidth = Math.max(.5, 2.2*u); c.lineCap = 'butt';
    for (let k = 0; k < n; k++){
      const f = (k + .5)/n, xt = tl + (tr - tl)*f, xb = bl + (br - bl)*f, sd = Math.sin(k*12.9898 + i*78.233)*43758.5453, rnd = sd - Math.floor(sd);
      const pr = (t*(.55 + rnd*.35) + rnd) % 1, len = .35 + rnd*.25;
      const p1 = pr*(1 + len) - len, p0 = p1 + len;
      const y1 = ty + p1*hh, y0 = ty + p0*hh, x1 = xt + (xb - xt)*p1, x0 = xt + (xb - xt)*p0;
      const g = c.createLinearGradient(x1, y1, x0, y0);
      g.addColorStop(0, 'rgba(235,250,255,0)'); g.addColorStop(.7, 'rgba(235,250,255,.32)'); g.addColorStop(1, 'rgba(235,250,255,0)');
      c.strokeStyle = g; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x0, y0); c.stroke();
    }
    c.restore();
  }
}
function drawLevelFalls(c){
  const q = MAP.G.falls, art = q && MAP.G.art && IMG[MAP.G.art]; if (!art) return;
  const sc = Math.max(W/art.width, H/art.height);
  drawFalls(c, q, sc*art.width/1536, (W - art.width*sc)/2, (H - art.height*sc)/2);
}

// fumée de cheminée animée (niveaux avec smoke:[x, y]) : des bouffées qui montent en ondulant, grossissent et s'effacent
// une cheminée qui fume : (x0, y0) = sortie de la cheminée, u = taille d'une unité, rise = hauteur de montée
function smokePuffs(c, x0, y0, u, rise = 72, drift = 1){
  const N = 11, life = 5, t = performance.now()/1000;
  c.save(); c.globalCompositeOperation = 'source-over';
  for (let i = N - 1; i >= 0; i--){
    const k = (t/life + i/N) % 1;                         // âge de la bouffée, de 0 (sortie) à 1 (disparue)
    const y = y0 - k*rise*u, x = x0 + (Math.sin(k*5.5 + i*1.9)*4.5*k + k*k*26*drift)*u;
    const r = (4 + k*12)*u, a = Math.min(1, k/.07)*Math.pow(1 - k, 1.2)*.8, sp = i*2.4;
    for (let j = 0; j < 3; j++){                           // chaque bouffée : trois boules qui tournent doucement, comme un petit nuage
      const q = sp + j*2.1 + k*2, bx = x + Math.cos(q)*r*.38, by = y + Math.sin(q)*r*.3, br = r*(.62 + .1*j);
      const g = c.createRadialGradient(bx - br*.3, by - br*.35, 0, bx, by, br);
      g.addColorStop(0, `rgba(250,246,255,${a})`); g.addColorStop(.5, `rgba(212,192,246,${a*.85})`); g.addColorStop(1, 'rgba(176,146,228,0)');
      c.fillStyle = g; c.beginPath(); c.arc(bx, by, br, 0, 7); c.fill();
    }
  }
  c.restore();
}
function drawSmoke(c){ const sm = MAP.G.smoke; if (sm) smokePuffs(c, sm[0], sm[1], 1); }

// brume au loin : de grands voiles pâles qui glissent lentement en haut de la carte
let MISTSPR = null;
function mistSprite(){ return MISTSPR || (MISTSPR = c2(256, 96, x => { const g = x.createRadialGradient(128, 48, 0, 128, 48, 128); g.addColorStop(0, 'rgba(185,200,255,.55)'); g.addColorStop(.6, 'rgba(170,185,245,.22)'); g.addColorStop(1, 'rgba(160,175,240,0)'); x.fillStyle = g; x.save(); x.translate(128, 48); x.scale(1, .375); x.translate(-128, -48); x.beginPath(); x.arc(128, 48, 128, 0, 7); x.fill(); x.restore(); })); }
function drawMist(c){
  if (!MAP.G.art || save.opts.lowfx) return;
  MISTSPR = mistSprite();
  const t = performance.now()/1000, V = view(c), top = V.y;
  c.save();
  for (let i = 0; i < 6; i++){
    const w = 260 + (i % 3)*90, h = w*.3, sp = 4 + (i % 3)*2.5, span = W + w*2;
    const x = ((i*173 + t*sp) % span) - w, y = top + 18 + (i % 3)*26 + Math.sin(t*.2 + i)*6;
    c.globalAlpha = .26 + .08*Math.sin(t*.3 + i*1.7);
    c.drawImage(MISTSPR, x, y - h/2, w, h);
  }
  c.restore();
}
let FLYSPR = null;
function fireflySprite(){
  return FLYSPR ||= c2(32, 32, x => { const g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, 'rgba(255,250,200,1)'); g.addColorStop(.12, 'rgba(255,240,140,.95)'); g.addColorStop(.35, 'rgba(255,220,90,.35)'); g.addColorStop(1, 'rgba(255,200,60,0)');
    x.fillStyle = g; x.fillRect(0, 0, 32, 32); });
}
function draw(){
  const k = scale*dpr, t = S.time;
  ctx.setTransform(k, 0, 0, k, OX*dpr, OY*dpr);
  drawGround(ctx);
  drawLevelLeaves(ctx);
  drawHouse(ctx);
  drawWaterAnim(ctx);
  drawWater(ctx);
  drawMist(ctx);
  drawLevelFalls(ctx);
  drawSmoke(ctx);

  // la nuit, percée par la lumière des plantes
  dctx.setTransform(1, 0, 0, 1, 0, 0); dctx.clearRect(0, 0, dark.width, dark.height);
  dctx.setTransform(k, 0, 0, k, OX*dpr, OY*dpr);
  const V = view(ctx);
  dctx.globalCompositeOperation = 'source-over'; dctx.fillStyle = S.dim > 0 ? 'rgba(8,4,30,.75)' : MAP.G.art && IMG[MAP.G.art] ? 'rgba(14,8,48,.14)' : 'rgba(14,8,48,.4)'; dctx.fillRect(V.x, V.y, V.w, V.h);
  dctx.globalCompositeOperation = 'destination-out';
  const hole = (x, y, r, mid, a) => { const gr = dctx.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(mid, `rgba(0,0,0,${a})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); dctx.fillStyle = gr; dctx.beginPath(); dctx.arc(x, y, r, 0, 7); dctx.fill(); };
  for (const p of S.plants) p.type === 'lanterne' ? hole(p.x, p.y, glowR(p), .8, .95) : hole(p.x, p.y, glowR(p), .4, .6);
  for (const s of S.shots) hole(s.x, s.y, 16, .3, .6);
  for (const m of MAP.motes) hole(m.x, m.y, 12, .3, .4);
  hole(MAP.house.x, MAP.house.y, 44, .5, .8);
  for (const [lx, ly, lr] of MAP.G.lights || []) hole(lx, ly, lr, .45, .8);
  for (const b of MAP.over || []) if (b.kind === 'pierre') hole(b.x, b.y, 58, .45, .8);
  for (const d of MAP.deco){
    if (d.k === 'lampe') hole(d.x, d.y - d.s*.35, 78, .45, .75);
    else if (d.k === 'champi') hole(d.x, d.y, 42, .4, .6);
  }
  dctx.globalCompositeOperation = 'source-over';
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(dark, 0, 0); ctx.setTransform(k, 0, 0, k, OX*dpr, OY*dpr);
  if (S.fog){   // vague Brouillard : des nappes pâles qui glissent sur toute la carte
    const MS = mistSprite();
    ctx.save(); ctx.fillStyle = 'rgba(140,150,200,.16)'; ctx.fillRect(V.x, V.y, V.w, V.h);
    const tt = performance.now()/1000;
    for (let i = 0; i < 9; i++){ const w = 360 + (i % 3)*120, h = w*.32, span = W + w*2, x = ((i*211 + tt*(10 + (i % 3)*5)) % span) - w, y = (i/9)*H + Math.sin(tt*.3 + i)*10;
      ctx.globalAlpha = .55; ctx.drawImage(MS, x, y - h/2, w, h); }
    ctx.restore();
  }

  ctx.globalCompositeOperation = 'lighter';
  for (const d of MAP.deco) if (d.k === 'lampe' || d.k === 'champi'){
    const ly = d.k === 'lampe' ? d.y - d.s*.35 : d.y, lr = d.k === 'lampe' ? 64 : 34, col = d.k === 'lampe' ? '255,200,100' : '255,120,220';
    const gr = ctx.createRadialGradient(d.x, ly, 0, d.x, ly, lr); gr.addColorStop(0, `rgba(${col},${.22 + .05*Math.sin(t*2 + d.x)})`); gr.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(d.x, ly, lr, 0, 7); ctx.fill();
  }
  // un halo doux sous chaque plante, de sa couleur, qui respire
  if (!save.opts.lowfx) for (const p of S.plants) if (p.type !== 'lanterne' && p !== S.moving){
    const col = lv(p).col || '#ffe066', r = 30 + p.level*4, a = .13 + .04*Math.sin(t*1.6 + p.x*.07);
    const gr = ctx.createRadialGradient(p.x, p.y - 8, 0, p.x, p.y - 8, r); gr.addColorStop(0, hexA(col, a)); gr.addColorStop(.6, hexA(col, a*.35)); gr.addColorStop(1, hexA(col, 0));
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(p.x, p.y - 8, r, 0, 7); ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
  for (const p of S.plants) if (p.type === 'lanterne'){
    const r = R(p), col = lv(p).col;
    ctx.globalCompositeOperation = 'lighter';
    const gr = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); gr.addColorStop(0, hexA(col, .16)); gr.addColorStop(1, hexA(col, 0));
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  }

  drawArrows(ctx, t);
  for (const e of S.enemies) drawShadow(ctx, e, t);
  drawBridges(ctx);
  for (const b of MAP.over || []){
    const im = IMG['pont-' + b.kind];
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a + Math.PI/2);
    if (im){ const h = b.len*im.height/im.width; b.w = h*.9; ctx.drawImage(im, -b.len/2, -h/2, b.len, h); }
    else { ctx.fillStyle = '#8a5a32'; ctx.fillRect(-b.len/2, -b.w/2, b.len, b.w); }
    ctx.restore();
  }
  for (const e of S.enemies) if (onBridge(e)) drawShadow(ctx, e, t);
  drawTunnels(ctx);
  for (const p of S.plants){
    const L = lv(p), frz = p.frozen > 0 ? Math.max(0, Math.min(1, (GEL_TIME - p.frozen)/.35, p.frozen/.5)) : 0;
    drawPlant(ctx, p.type, p.x, p.y, L, p.level, t, p === S.moving ? .3 : 1, p.flash > 0 ? p.flash : 0, p.fs ?? p.face ?? 1, frz);
    if (p.frozen > 0 && !(L.img && IMG[L.img + '-gel'])){   // pas encore d'image gelée : un bloc de glace par-dessus
      ctx.save(); ctx.globalAlpha = Math.min(1, p.frozen*2)*.75;
      ctx.fillStyle = 'rgba(190,235,255,.55)'; ctx.strokeStyle = '#e6f7ff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(p.x - 18, p.y - 40, 36, 44, 8); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.moveTo(p.x - 10, p.y - 32); ctx.lineTo(p.x - 4, p.y - 20); ctx.stroke();
      ctx.restore();
    }
  }

  ctx.globalCompositeOperation = 'lighter';
  // Prisme : un rayon de lumière qui s'affine et s'efface au bout
  for (const b of S.beams){
    const q = b.t/b.life, k = q < .2 ? q/.2 : 1 - (q - .2)/.8;
    const len = Math.hypot(b.x2 - b.x1, b.y2 - b.y1) || 1, nx = -(b.y2 - b.y1)/len, ny = (b.x2 - b.x1)/len, w0 = 4.5*k + 1, w1 = .5;
    const gr = ctx.createLinearGradient(b.x1, b.y1, b.x2, b.y2);
    if (b.rb) RAINBOW.forEach((c, n) => gr.addColorStop(n/(RAINBOW.length - 1), hexA(c, .5*k*(1 - .8*n/(RAINBOW.length - 1)))));
    else { gr.addColorStop(0, hexA(b.c, .55*k)); gr.addColorStop(1, hexA(b.c, 0)); }
    ctx.fillStyle = gr; ctx.beginPath();
    ctx.moveTo(b.x1 + nx*w0, b.y1 + ny*w0); ctx.lineTo(b.x2 + nx*w1, b.y2 + ny*w1); ctx.lineTo(b.x2 - nx*w1, b.y2 - ny*w1); ctx.lineTo(b.x1 - nx*w0, b.y1 - ny*w0); ctx.closePath(); ctx.fill();
    const g2 = ctx.createLinearGradient(b.x1, b.y1, b.x2, b.y2); g2.addColorStop(0, `rgba(255,255,255,${.6*k})`); g2.addColorStop(.45, 'rgba(255,255,255,0)');
    ctx.strokeStyle = g2; ctx.lineWidth = 1.2*k + .3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(b.x1, b.y1); ctx.lineTo(b.x2, b.y2); ctx.stroke();
    ctx.fillStyle = `rgba(255,255,255,${.9*k})`;
    for (let n = 1; n <= 4; n++){ const u = (n/5 + q*.35) % 1; star(ctx, b.x1 + (b.x2 - b.x1)*u, b.y1 + (b.y2 - b.y1)*u, (2.6 - u*1.4)*k + .4); }
  }
  ctx.globalAlpha = 1;
  for (const s of S.shots){
    const tr = s.tr || [];
    if (s.star){   // Fleur d'Étoile : une étoile et sa poussière
      const sz = 6.5*s.big + (s.splash ? 2 : 0);
      for (let n = 0; n < tr.length; n += 2){ const k = (n + 2)/(tr.length + 2); ctx.globalAlpha = k*.6; ctx.fillStyle = s.acc; star(ctx, tr[n], tr[n + 1], sz*.5*k); }
      ctx.globalAlpha = 1;
      ctx.fillStyle = hexA(s.col, .35); ctx.beginPath(); ctx.arc(s.x, s.y, sz*1.4, 0, 7); ctx.fill();
      ctx.fillStyle = s.acc; star(ctx, s.x, s.y, sz);
      continue;
    }
    if (s.seed){   // Iris : une petite graine lumineuse
      for (let n = 0; n < tr.length; n += 2){ const k = (n + 2)/(tr.length + 2); ctx.fillStyle = hexA(s.col, .4*k); ctx.beginPath(); ctx.arc(tr[n], tr[n + 1], 3.4*k, 0, 7); ctx.fill(); }
      const gr = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, 8); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.35, hexA(s.col, .95)); gr.addColorStop(1, hexA(s.col, 0));
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(s.x, s.y, 8, 0, 7); ctx.fill();
      continue;
    }
    if (s.thorn){   // Ronce : une épine, pointe en avant
      ctx.save(); ctx.globalCompositeOperation = 'source-over'; ctx.translate(s.x, s.y); ctx.rotate(s.vx != null ? Math.atan2(s.vy, s.vx) : 0);
      ctx.fillStyle = s.col; ctx.strokeStyle = 'rgba(25,35,20,.85)'; ctx.lineWidth = 1; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-6, -4.2); ctx.lineTo(-3, 0); ctx.lineTo(-6, 4.2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
      continue;
    }
    if (s.bubble){   // Lotus : une bulle qui ondule
      const rr = 5.5*(1 + Math.sin(S.time*14 + s.x*.1)*.08);
      ctx.fillStyle = 'rgba(150,215,255,.22)'; ctx.beginPath(); ctx.arc(s.x, s.y, rr, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(220,245,255,.85)'; ctx.lineWidth = 1.3; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.beginPath(); ctx.arc(s.x - rr*.35, s.y - rr*.35, 1.4, 0, 7); ctx.fill();
      continue;
    }
    // Luciole : une boule de lumière et sa petite traînée
    for (let n = 0; n < tr.length; n += 2){ const k = (n + 2)/(tr.length + 2); ctx.fillStyle = hexA(s.col || '#fff3a8', .35*k); ctx.beginPath(); ctx.arc(tr[n], tr[n + 1], 2.6*k, 0, 7); ctx.fill(); }
    const gr = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, 6.5); gr.addColorStop(0, 'rgba(255,255,240,1)'); gr.addColorStop(.4, hexA(s.col || '#fff3a8', .8)); gr.addColorStop(1, hexA(s.col || '#fff3a8', 0));
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(s.x, s.y, 6.5, 0, 7); ctx.fill();
  }
  for (const f of S.fx){
    const q = f.t/f.life, Rr = f.r*(.3 + .7*q), a = 1 - q;
    if (f.k === 'light'){   // Lanterne : une vague de lumière douce
      const gr = ctx.createRadialGradient(f.x, f.y, Rr*.5, f.x, f.y, Rr); gr.addColorStop(0, hexA(f.c, 0)); gr.addColorStop(.78, hexA(f.c, .3*a)); gr.addColorStop(1, hexA(f.c, 0));
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(f.x, f.y, Rr, 0, 7); ctx.fill();
    } else if (f.k === 'ring'){   // Piment : une vague de chaleur douce
      const gr = ctx.createRadialGradient(f.x, f.y, Rr*.6, f.x, f.y, Rr); gr.addColorStop(0, hexA(f.c, 0)); gr.addColorStop(.85, hexA(f.c, .22*a)); gr.addColorStop(1, hexA(f.c, 0));
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(f.x, f.y, Rr, 0, 7); ctx.fill();
    } else if (f.k === 'roots'){   // Gland : des racines qui sortent du sol tout autour
      ctx.save(); ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = hexA(f.c, .9*a); ctx.lineCap = 'round';
      for (let n = 0; n < 8; n++){
        const an = n/8*6.283 + f.x*.013, r0 = f.r*.2, r1 = f.r*(.3 + .55*Math.min(1, q*2.4)), rm = (r0 + r1)/2;
        const tx = f.x + Math.cos(an)*r1, ty = f.y + Math.sin(an)*r1;
        const path = () => { ctx.beginPath(); ctx.moveTo(f.x + Math.cos(an)*r0, f.y + Math.sin(an)*r0); ctx.quadraticCurveTo(f.x + Math.cos(an + .4)*rm, f.y + Math.sin(an + .4)*rm, tx, ty); };
        ctx.strokeStyle = `rgba(40,24,10,${.75*a})`; ctx.lineWidth = 6*a + 2.5; path(); ctx.stroke();
        ctx.strokeStyle = hexA(f.c, .95*a); ctx.lineWidth = 3.4*a + 1.2; path(); ctx.stroke();
        ctx.fillStyle = `rgba(120,200,90,${.9*a})`; ctx.beginPath(); ctx.ellipse(tx, ty, 3.6, 1.8, an + .8, 0, 7); ctx.fill();
      }
      ctx.restore();
    } else if (f.k === 'wind'){   // Fleur-Nuage : des rafales qui tournent vers l'extérieur
      ctx.strokeStyle = hexA(f.c, .6*a); ctx.lineCap = 'round'; ctx.lineWidth = 3*a + 1;
      for (let n = 0; n < 3; n++){ const a0 = n*2.094 + q*2.6; ctx.beginPath(); ctx.arc(f.x, f.y, Rr, a0, a0 + 1.15); ctx.stroke(); ctx.beginPath(); ctx.arc(f.x, f.y, Rr*.72, a0 + .6, a0 + 1.4); ctx.stroke(); }
    } else if (f.k === 'frost'){   // Ronce givrée : un cercle de givre et ses cristaux
      ctx.strokeStyle = hexA(f.c, .5*a); ctx.lineWidth = 2*a + .6; ctx.beginPath(); ctx.arc(f.x, f.y, Rr, 0, 7); ctx.stroke();
      ctx.fillStyle = `rgba(255,255,255,${.85*a})`; for (let n = 0; n < 8; n++){ const an = n/8*6.283; star(ctx, f.x + Math.cos(an)*Rr, f.y + Math.sin(an)*Rr, 3.4*a + 1); }
    } else {   // éclaboussure (étoile, bulle) : un anneau doux
      const gr = ctx.createRadialGradient(f.x, f.y, Rr*.55, f.x, f.y, Rr); gr.addColorStop(0, hexA(f.c, 0)); gr.addColorStop(.85, hexA(f.c, .35*a)); gr.addColorStop(1, hexA(f.c, 0));
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(f.x, f.y, Rr, 0, 7); ctx.fill();
    }
  }
  for (const q of S.parts){ ctx.globalAlpha = Math.max(0, q.life); ctx.fillStyle = q.c; star(ctx, q.x, q.y, q.s); }
  ctx.globalAlpha = 1;
  { const spr = fireflySprite();   // lucioles : elles s'allument et s'éteignent doucement, chacune à son rythme
    for (const m of save.opts.lowfx ? MAP.motes.slice(0, 8) : MAP.motes){ const b = Math.max(0, Math.sin(t*(.9 + (m.p % 1)*.8) + m.p*3)), a = .15 + .85*b*b, sz = 9 + 5*b;
      ctx.globalAlpha = a; ctx.drawImage(spr, m.x - sz, m.y - sz, sz*2, sz*2); }
    ctx.globalAlpha = 1; }
  ctx.globalCompositeOperation = 'source-over';
  ctx.font = '700 14px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  for (const q of S.pops){
    if (q.t < 0) continue;
    const k = q.t/q.life, y = q.y - 34 - k*24;
    ctx.globalAlpha = Math.min(1, (1 - k)*2.5); ctx.lineWidth = 4; ctx.strokeStyle = '#1b0f40'; ctx.strokeText(q.txt, q.x, y); ctx.fillStyle = q.c; ctx.fillText(q.txt, q.x, y);
  }
  ctx.globalAlpha = 1;

  if (S.sel){
    if (lv(S.sel).minR){ ctx.setLineDash([5, 5]); ctx.strokeStyle = 'rgba(255,120,140,.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(S.sel.x, S.sel.y, lv(S.sel).minR, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    else if (R(S.sel) > 0){ ctx.setLineDash([6, 6]); ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(S.sel.x, S.sel.y, R(S.sel), 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(S.sel.x, S.sel.y, 21, 0, 7); ctx.stroke();
  }
  if (S.placing && S.ghost){
    const ok = !invalid(S.ghost.x, S.ghost.y, null, S.placing), r = PLANTS[S.placing].base[0].minR || PLANTS[S.placing].base[0].range*(onHill(S.ghost.x, S.ghost.y) ? HILL : 1) || 22;
    ctx.fillStyle = ok ? 'rgba(125,240,180,.15)' : 'rgba(255,100,120,.18)'; ctx.strokeStyle = ok ? 'rgba(125,240,180,.8)' : 'rgba(255,100,120,.8)';
    ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(S.ghost.x, S.ghost.y, r, 0, 7); ctx.fill(); ctx.stroke();
    drawPlant(ctx, S.placing, S.ghost.x, S.ghost.y, PLANTS[S.placing].base[0], -1, t, .6);
  }
  if (S.moving && S.ghost){
    const p = S.moving, ok = !invalid(S.ghost.x, S.ghost.y, p, p.type), r = lv(p).minR || lv(p).range*rangeMul()*(onHill(S.ghost.x, S.ghost.y) ? HILL : 1) || 22;
    ctx.fillStyle = ok ? 'rgba(125,240,180,.15)' : 'rgba(255,100,120,.18)'; ctx.strokeStyle = ok ? 'rgba(125,240,180,.8)' : 'rgba(255,100,120,.8)';
    ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(S.ghost.x, S.ghost.y, r, 0, 7); ctx.fill(); ctx.stroke();
    ctx.setLineDash([4, 6]); ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(S.ghost.x, S.ghost.y); ctx.stroke(); ctx.setLineDash([]);
    drawPlant(ctx, p.type, S.ghost.x, S.ghost.y, lv(p), p.level, t, .8);
  }

  // barre de vie du boss
  const boss = S.enemies.find(e => SHADOWS[e.type].boss);
  if (boss){
    const bw = 260, bx = (W - bw)/2, by = H - 24;
    ctx.fillStyle = 'rgba(10,6,30,.75)'; ctx.fillRect(bx-4, by-4, bw+8, 22);
    ctx.fillStyle = '#3a2a6a'; ctx.fillRect(bx, by, bw, 14);
    ctx.fillStyle = '#ffd23f'; ctx.fillRect(bx, by, bw*Math.max(0, boss.hp/boss.max), 14);
    ctx.fillStyle = '#fff8e7'; ctx.font = '600 11px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('Grande Éclipse', W/2, by + 11);
  }
}

/* ================= Entrées ================= */
function invalid(x, y, ignore, type){
  if (x < 16 || x > W-16 || y < (MAP.G.art ? -12 : 16) || y > (MAP.G.art ? H+18 : H-16)) return 'Trop près du bord';
  if (!onDeck(x, y) && MAP.seg.some(s => distSeg(x, y, s) < (MAP.G.pathW || 52)/2 + 3)) return 'On ne peut pas planter sur le chemin';   // marge réduite (8 → 3) : on plante au bord du chemin
  if (placeMask()){
    const pts = around(x, y, 7);
    if (type === 'lotus'){ if (!pts[0].water || pts.filter(p => p.water).length < 3) return 'Le Lotus ne pousse que dans l’eau'; }   // 3 points suffisent : ruisseaux étroits
    else {
      if (pts.some(p => p.water)) return 'Seul le Lotus pousse dans l’eau';
      if (pts[0].obst || pts.filter(p => p.obst).length >= 2) return 'Il y a déjà quelque chose ici';
    }
  }
  else if (type === 'lotus'){ if (!inPond(x, y, -8)) return 'Le Lotus ne pousse que dans l’eau'; }
  else if (inPond(x, y, 10)) return 'Seul le Lotus pousse dans l’eau';
  if (Math.hypot(x-MAP.house.x, y-MAP.house.y) < 40) return 'C’est la maison !';
  if (MAP.deco.some(d => BLOCKERS.includes(d.k) && Math.hypot(d.x - x, d.y - y) < d.s*.38) || (MAP.G.block || []).some(([bx, by, br]) => Math.hypot(bx - x, by - y) < br)) return 'Il y a déjà quelque chose ici';
  if (S.plants.some(p => p !== ignore && Math.hypot(p.x-x, p.y-y) < 28)) return 'Trop près d’une autre plante';
  return '';
}
function toLocal(ev){ const r = cv.getBoundingClientRect(); return {x:(ev.clientX - r.left - OX)/scale, y:(ev.clientY - r.top - OY)/scale}; }
// position sous le doigt : sur écran tactile, la plante apparaît un peu au-dessus pour rester visible
function dragPos(ev){ const p = toLocal(ev); if (ev.pointerType === 'touch') p.y -= 38/scale; return p; }
function tryPlace(x, y, fromDrag){
  const D = PLANTS[S.placing], cost = plantCost(S.placing), why = invalid(x, y, null, S.placing);
  if (S.maxPlants && S.plants.length >= S.maxPlants){ toast(`Pas plus de ${S.maxPlants} plantes dans ce défi`, 2.2); SND.play('error'); if (fromDrag){ S.placing = null; S.ghost = null; } return; }
  if (why || S.gold < cost){
    toast(why || 'Pas assez de rosée'); SND.play('error');
    S.placing = null; S.ghost = null;   // on lâche : soit la plante est posée, soit elle retourne dans le panneau
    return;
  }
  S.gold -= cost;
  const hill = onHill(x, y);
  S.plants.push({type:S.placing, x, y, hill, level:0, branch:null, cd:0, spent:cost, flash:0, face:posAt(60)[0] < x ? -1 : 1});
  if (hill) toast('Sur la colline : portée +20 % !', 2);
  stat('plants'); if (hill) stat('hills'); S.used[S.placing] = 1; S.placedN++; misEv('plant');
  burst(x, y, 10, ['#7df0b4', '#ffd23f', '#ffffff']); SND.play('plant', {pan:sPan(x)});
  S.placing = null; S.ghost = null; S.sel = null;
}
let press = null;
cv.addEventListener('pointerdown', ev => {
  if (!S || S.over || S.paused) return;
  const {x, y} = toLocal(ev);
  if (S.placing) return tryPlace(x, y, false);
  const p = S.plants.find(q => Math.hypot(q.x-x, q.y-y) < 22*Math.max(1, W/720));
  if (!p){ S.sel = null; return; }
  press = {p, sx:ev.clientX, sy:ev.clientY, moved:false};
  try { cv.setPointerCapture(ev.pointerId); } catch (e) {}
});
cv.addEventListener('pointermove', ev => {
  if (!S) return;
  if (press){
    if (!press.moved && Math.hypot(ev.clientX - press.sx, ev.clientY - press.sy) > 10){
      if (S.state !== 'build' && !S.sandbox){ toast('Tu peux déplacer tes plantes entre les vagues', 2); SND.play('error'); press = null; return; }
      press.moved = true; S.moving = press.p; S.sel = null; closeDrawer();
    }
    if (press.moved) S.ghost = dragPos(ev);
    return;
  }
  if (S.placing && ev.pointerType === 'mouse') S.ghost = toLocal(ev);
});
cv.addEventListener('pointerup', () => {
  if (!press || !S) return;
  const pr = press; press = null;
  if (!pr.moved){ S.sel = pr.p; openDrawer(); SND.play('tap'); return; }
  const g = S.ghost; S.moving = null; S.ghost = null;
  if (!g) return;
  const why = invalid(g.x, g.y, pr.p, pr.p.type);
  if (why){ SND.play('error'); return toast(why); }
  pr.p.x = g.x; pr.p.y = g.y; pr.p.hill = onHill(g.x, g.y); SND.play('move', {pan:sPan(g.x)});
  if (pr.p.hill) toast('Sur la colline : portée +20 % !', 2);
  burst(g.x, g.y, 8, ['#7df0b4', '#ffffff']);
});
cv.addEventListener('pointercancel', () => { press = null; if (S){ S.moving = null; S.ghost = null; } });

/* ================= Tiroir des plantes ================= */
const drawer = $('drawer');
// le panneau des plantes reste toujours ouvert, comme une colonne fixe
function openDrawer(){}
function closeDrawer(){}
function drawHandle(){}

/* ================= Panneau latéral ================= */
const shop = $('shop'), icons = [];
const UNLOCK_AT = Object.fromEntries(Object.entries(PLANT_UNLOCK).map(([t, i]) => [t, 'Niveau ' + (i + 1)]));
const IK = Math.min(6, Math.ceil((window.devicePixelRatio || 1)*2));   // cases nettes sur écran Retina
function drawShopIcons(){
  for (const ic of icons){ if (ic.width !== 48*IK){ ic.width = ic.height = 48*IK; } const c = ic.getContext('2d'); c.setTransform(IK, 0, 0, IK, 0, 0); c.clearRect(0, 0, 48, 48); drawPlant(c, ic.dataset.type, 24, 28, PLANTS[ic.dataset.type].base[0], -1, 0, 1); }
}
function buildShop(){
  shop.textContent = ''; icons.length = 0;
  // les plantes disponibles d'abord, les plantes encore verrouillées ensuite
  const order = Object.keys(PLANTS).sort((a, b) => S.allowed.includes(b) - S.allowed.includes(a));
  for (const type of order){
    const D = PLANTS[type], b = document.createElement('button');
    if (!S.allowed.includes(type)){
      // plante encore verrouillée : on la montre quand même, assombrie, pour donner envie
      const U = UNLOCK_AT[type] || 'Plus tard';
      b.className = 'card locked'; b.setAttribute('aria-label', `${D.name}, se débloque : ${U}`);
      const lc = document.createElement('canvas'); lc.width = 96; lc.height = 96; lc.dataset.type = type; icons.push(lc);
      const lk = document.createElement('span'); lk.className = 'lockb'; lk.innerHTML = IMG['bois-cadenas-v2'] ? ic('bois-cadenas-v2', '🔒') : ic('icone-cadenas', '🔒');
      const tx = document.createElement('span'); tx.className = 'unl'; tx.textContent = U;
      b.append(lc, lk);
      b.onclick = () => { SND.play('error'); toast(`${D.name} : se débloque au ${U.toLowerCase()} de la campagne`, 2.4); };
      shop.append(b); continue;
    }
    b.className = 'card'; b.dataset.type = type; b.setAttribute('aria-label', D.name);
    const ic2 = document.createElement('canvas'); ic2.width = 96; ic2.height = 96; ic2.dataset.type = type; icons.push(ic2);
    const p = document.createElement('span'); p.className = 'cost'; p.innerHTML = `${plantCost(type)}<i class="drop"></i>`;
    b.append(ic2, p);
    // glisser la carte sur la carte du jardin, ou la toucher puis toucher l'herbe
    b.addEventListener('pointerdown', ev => {
      if (!S || S.over || S.paused) return;
      if (S.gold < plantCost(type)){ SND.play('error'); return toast('Pas assez de rosée'); }
      ev.preventDefault(); SND.play('pick');
      const drag = {sx:ev.clientX, sy:ev.clientY, moved:false, id:ev.pointerId};
      S.sel = null;
      const mv = e => {
        if (e.pointerId !== drag.id) return;
        if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 8){ drag.moved = true; S.placing = type; closeDrawer(); }
        if (drag.moved) S.ghost = dragPos(e);
      };
      const up = e => {
        if (e.pointerId !== drag.id) return;
        removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
        if (!drag.moved){
          if (S.placing === type){ S.placing = null; S.ghost = null; return; }
          S.placing = type; S.ghost = null; closeDrawer(); toast('Fais glisser la plante, ou touche l’herbe', 1.8);
          return;
        }
        const r = cv.getBoundingClientRect(), over = document.elementFromPoint(e.clientX, e.clientY);
        const outside = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom || (over && over.closest && over.closest('#drawer, #shop, .card'));
        if (e.type === 'pointercancel' || !S.ghost || outside){ S.placing = null; S.ghost = null; return; }
        tryPlace(S.ghost.x, S.ghost.y, true);
      };
      addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    });
    shop.append(b);
  }
  drawShopIcons();
  dropImgs();
  shop.scrollTop = 0; requestAnimationFrame(moreHint);
}
// petite flèche en bas du panneau tant qu'il reste des plantes plus bas
function moreHint(){ $('dyn').classList.toggle('more', shop.scrollHeight - shop.scrollTop - shop.clientHeight > 14); }
shop.addEventListener('scroll', moreHint, {passive:true});
addEventListener('resize', () => requestAnimationFrame(moreHint));
// les deux cartes d'amélioration d'une plante : voie A et voie B
function cardsFor(p){
  const D = PLANTS[p.type];
  const closed = L => ({L, state:'closed', note:'Voie fermée'});
  if (p.level === 0) return [{L:D.base[1], state:'buy', pips:0, n:1}, {L:null, state:'info', note:'Les pouvoirs s’ouvrent au niveau 2'}];
  if (p.level === 1){
    if (S.maxLevel < 2) return [{L:D.a[0], state:'closed', note:'Pouvoirs : jardin 2'}, {L:D.b[0], state:'closed', note:'Pouvoirs : jardin 2'}];
    return [{L:D.a[0], br:'a', state:'buy', pips:0, n:2}, {L:D.b[0], br:'b', state:'buy', pips:0, n:2}];
  }
  const own = p.branch === 'a' ? 0 : 1, other = own ? 'a' : 'b';
  const mine = p.level === 2 ? {L:D[p.branch][1], state:'buy', pips:1, n:2} : {L:D[p.branch][1], state:'max', pips:2, n:2};
  const cards = [];
  cards[own] = mine; cards[1-own] = closed(D[other][0]);
  return cards;
}
function upgrade(i){
  const p = S.sel; if (!p) return;
  const o = cardsFor(p)[i]; if (!o || o.state !== 'buy') return;
  if (S.gold < o.L.cost){ SND.play('error'); return toast('Pas assez de rosée'); }
  S.gold -= o.L.cost; p.spent += o.L.cost; p.level++; SND.play(p.level === 3 ? 'upgradeMax' : 'upgrade', {pan:sPan(p.x)});
  stat('upgrades'); misEv('upgrade'); if (p.level === 3) stat('max'); persist();
  if (o.br) p.branch = o.br;
  burst(p.x, p.y, 16, [o.L.col, o.L.acc, '#ffd23f']); toast(o.L.name + ' !', 1.5);
}
$('iUp').onclick = () => upgrade(0);
$('iUp2').onclick = () => upgrade(1);
$('iSell').onclick = () => { const p = S.sel; if (!p) return; SND.play('sell', {pan:sPan(p.x)}); S.gold += Math.floor(p.spent*.7); S.plants = S.plants.filter(q => q !== p); S.sel = null; };
$('iClose').onclick = () => { S.sel = null; SND.play('back'); };
$('waveBtn').onclick = startWave;
$('speedBtn').onclick = () => { S.speed = S.speed === 1 ? 2 : S.speed === 2 ? 3 : 1; SND.play('toggle'); };
$('autoBtn').onclick = () => { S.auto = !S.auto; S.autoT = 0; SND.play('toggle'); };
$('pauseBtn').onclick = () => { if (S && !S.over){ S.paused = true; SND.play('tap'); showPause(); } };

const cache = {};
function setText(id, v){ if (cache[id] !== v){ cache[id] = v; $(id).textContent = v; } }
function ui(){
  setText('lives', S.sandbox ? '∞' : String(Math.max(0, S.lives)));
  { const on = S.cfg.mode === 'survival' && !S.sandbox, h = $('hRec'); if (h){ h.hidden = true; if (on){ const b = Math.max(S.recordStart || 0, S.recordBeat ? S.wave : 0); setText('rec', S.recordBeat ? `Record ${b} !` : `Record ${b}`); h.classList.toggle('beat', !!S.recordBeat); } } }
  setText('gold', S.sandbox ? '∞' : String(Math.floor(S.gold)));
  setText('wave', S.sandbox && !S.wave ? 'Bac à sable' : 'Vague ' + (S.total === Infinity ? `${S.wave}${S.endless || S.sandbox ? '' : ' / 100'}` : `${S.wave} / ${S.total}`));
  { const h = (IMG['btn-vitesse'] ? '' : ic('icone-vitesse', '»', 'bico')) + `<small>×${S.speed}</small>`; if (cache.speedBtn !== h){ cache.speedBtn = h; $('speedBtn').innerHTML = h; } }
  { const h = IMG['btn-auto'] ? '' : `${ic('icone-auto', 'A', 'bico')}`; if (cache.autoBtn !== h){ cache.autoBtn = h; $('autoBtn').innerHTML = h; } }
  const surv = S.cfg.mode === 'survival';
  $('autoBtn').hidden = false; $('speedBtn').classList.toggle('x2', S.speed === 2); $('speedBtn').classList.toggle('x3', S.speed === 3);
  $('autoBtn').classList.toggle('on', S.auto);
  { const h = IMG['btn-play'] ? '' : `${ic('icone-play', '▶', 'bico')}`; if (cache.waveBtn !== h){ cache.waveBtn = h; $('waveBtn').innerHTML = h; } }
  $('waveBtn').classList.toggle('run', S.state === 'wave');
  $('waveBtn').disabled = (S.state === 'wave' && !S.sandbox) || S.over;
  for (const b of shop.children){
    b.classList.toggle('active', S.placing === b.dataset.type);
    if (b.dataset.type) b.classList.toggle('poor', S.gold < plantCost(b.dataset.type));
  }
  const p = S.sel;
  shop.classList.toggle('hidden', !!p); $('info').classList.toggle('hidden', !p); drawer.classList.toggle('sel', !!p);
  if (!p) return;
  const L = lv(p);
  setText('iName', L.name);
  { const key = `${p.type}-${p.level}-${p.branch}-${!!IMG[L.img]}`;
    if (cache.iPort !== key){ cache.iPort = key; const pc = $('iPort'); if (pc.width !== 60*IK){ pc.width = pc.height = 60*IK; } const c = pc.getContext('2d'); c.setTransform(IK, 0, 0, IK, 0, 0); c.clearRect(0, 0, 60, 60); drawPlant(c, p.type, 30, 34, L, -1, 0, 1); } }
  setText('iStats', (p.type === 'luciole' ? `Portée ${L.range} · Force ${L.dmg} · ${(1/(L.rate*rateMul(p.type))).toFixed(1)} tirs/s${L.shots > 1 ? ' · ' + L.shots + ' étincelles' : ''}${L.chain ? ' · rebondit ' + L.chain + ' fois' : ''}`
    : p.type === 'lotus' ? `Portée ${L.range} · Force ${L.dmg} · repousse ${L.knock}${L.splash ? ' · éclaboussures' : ''}${L.slow ? ' · ralentit' : ''}`
    : p.type === 'gland' ? `Les plantes autour tirent ${Math.round(((L.spd || 0) + .03*upLv('gland', 'vite'))*100)} % plus vite${L.pdmg ? ' · force +' + L.pdmg : ''}${L.prng ? ' · portée +' + Math.round(L.prng*100) + ' %' : ''} · fait fondre le givre`
    : p.type === 'sniper' ? `Tire n’importe où sur la carte, sauf tout près · Force ${L.dmg}${L.stun ? ' · étourdit' : ''}`
    : p.type === 'nuage' ? `Repousse les ombres de ${L.push}${L.dmg ? ' · force ' + L.dmg : ''}${L.stun ? ' · étourdit' : ''}${L.slowA ? ' · ralentit' : ''}`
    : p.type === 'tournesol' ? `Récolte ${Math.round(L.dew*(1 + .15*upLv('tournesol', 'vite')))} rosée après chaque vague${L.heal ? ' · soigne ' + L.heal + ' cœur' + (L.heal > 1 ? 's' : '') : ''}`
    : p.type === 'prisme' ? `Portée ${L.range} · Force ${L.dmg} · rayon qui traverse${L.beams > 1 ? ' · ' + L.beams + ' rayons' : ''}${L.see ? ' · voit les Voilées' : ''}${L.reveal ? ' et les montre' : ''}`
    : p.type === 'etoile' ? `Portée ${L.range} · Force ${L.dmg} · vise l’ombre la plus forte${L.stars > 1 ? ' · ' + L.stars + ' étoiles' : ''}${L.splash ? ' · explose' : ''}${L.stun ? ' · étourdit' : ''}`
    : p.type === 'lanterne' ? `Halo ${L.range} · Force ${L.dmg} sur ${L.max} ombres${L.slow ? ' · ralentit' : ''}${L.stun ? ' · endort' : ''}`
    : `Portée ${L.range} · Ralentit ${Math.round(L.slow*100)} %${L.thorn ? ' · ' + L.thorns + ' épine(s) force ' + L.thorn : ''}${L.freeze ? ' · gèle' : ''}`) + (p.hill && L.range ? ' · colline +20 %' : ''));
  cardsFor(p).forEach((o, i) => {
    const b = $(i ? 'iUp2' : 'iUp');
    const img = o.L && o.L.img && IMG[o.L.img] ? `<img class="ubg" src="assets/img/${o.L.img}.png" alt="">` : '';
    const pips = o.n ? `<span class="pips">${Array.from({length:o.n}, (_, k) => `<i class="${k < o.pips ? 'on' : ''}"></i>`).join('')}</span>` : '';
    const poor = o.state === 'buy' && S.gold < o.L.cost;
    const h = o.state === 'buy' ? `${img}${pips}<b>${esc(o.L.name)}</b><small>${esc(o.L.desc)}</small><span class="uprice">${o.L.cost}<i class="drop"></i></span>`
      : o.state === 'max' ? `${img}${pips}<b>${esc(o.L.name)}</b><small>Niveau maximum atteint</small><span class="uprice">♛ Max</span>`
      : `${img}<b>${o.L ? esc(o.L.name) : 'Pouvoirs'}</b><small>${esc(o.note)}</small>`;
    if (cache[b.id] !== h + poor){ cache[b.id] = h + poor; b.innerHTML = h; dropImgs(); }
    b.className = `upc ${o.state}${poor ? ' poor' : ''}`;
    b.disabled = o.state !== 'buy';
  });
  setText('iSell', `Vendre pour ${Math.floor(p.spent*.7)}`);
}

/* ================= Toast ================= */
let toastTimer = 0;
function toast(msg, sec = 2.2){
  const t = $('toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), sec*1000);
}

/* ================= Écrans ================= */
const screen = $('screen');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// met à jour un écran sans tout recréer : les images déjà là ne se rechargent pas (pas de flash), le défilement reste en place
function morph(a, b){
  if (a.nodeType !== b.nodeType || a.nodeName !== b.nodeName || (a.nodeType !== 1 && a.nodeType !== 3)){ a.replaceWith(b); return; }
  if (a.nodeType === 3){ if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; }
  for (const at of [...a.attributes]) if (!b.hasAttribute(at.name)) a.removeAttribute(at.name);
  for (const at of [...b.attributes]) if (a.getAttribute(at.name) !== at.value) a.setAttribute(at.name, at.value);
  const ac = [...a.childNodes], bc = [...b.childNodes];
  for (let i = 0; i < Math.max(ac.length, bc.length); i++){
    if (i >= bc.length) ac[i].remove();
    else if (i >= ac.length) a.appendChild(bc[i]);
    else morph(ac[i], bc[i]);
  }
}
function show(html, full = false, over = false){
  const cur = screen.firstElementChild;
  if (!screen.hidden && cur && screen.childElementCount === 1 && cur.classList.contains('fx')){
    const t = document.createElement('template'); t.innerHTML = html; const nw = t.content.firstElementChild;
    if (t.content.childElementCount === 1 && nw && nw.className === cur.className){
      morph(cur, nw); screen.classList.toggle('full', full); screen.classList.toggle('over', over); return;
    }
  }
  screen.innerHTML = html; screen.hidden = false; screen.classList.toggle('full', full); screen.classList.toggle('over', over);
}
function hideScreen(){ curScreen = null; screen.hidden = true; screen.innerHTML = ''; }
const starTxt = n => IMG['ico2-etoile'] ? [0, 1, 2].map(i => `<img class="sico${i < n ? '' : ' off'}" src="assets/img/ico2-etoile.png" alt="">`).join('') : '★'.repeat(n) + '☆'.repeat(3-n);

// ——— accueil : personnages posés sur le fond (coordonnées en pixels de accueil-fond-v2, 1672×941) ———
const HB_W = 1672, HB_H = 941;
const hspr = (cls, x, y, w, html) => `<div class="hspr ${cls}" style="left:${(x/HB_W*100).toFixed(2)}%;top:${(y/HB_H*100).toFixed(2)}%;width:${(w/HB_W*100).toFixed(2)}%">${html}</div>`;
// les ombres remontent le chemin violet jusqu'à la porte de la maison, de plus en plus petites (elles s'éloignent)
const HOMB_PATH = [[1330,990],[1300,890],[1268,850],[1231,820],[1195,790],[1170,760],[1160,730],[1172,700],[1213,670],[1280,640],[1355,612],[1435,585],[1470,555],[1475,520],[1450,490],[1412,462],[1402,432],[1425,404]];
function homeShadows(){
  const box = document.querySelector('.h-ombs'); if (!box) return;
  const P = HOMB_PATH, cum = [0];
  for (let i = 1; i < P.length; i++) cum.push(cum[i-1] + Math.hypot(P[i][0] - P[i-1][0], P[i][1] - P[i-1][1]));
  const L = cum[cum.length - 1], N = 4, T = 17;
  const at = d => { let i = 1; while (i < P.length - 1 && cum[i] < d) i++; const f = (d - cum[i-1])/(cum[i] - cum[i-1]); return [P[i-1][0] + (P[i][0] - P[i-1][0])*f, P[i-1][1] + (P[i][1] - P[i-1][1])*f]; };
  const els = Array.from({length:N}, (_, i) => { const e = document.createElement('div'); e.className = 'h-omb';
    e.innerHTML = `<div class="hob" style="animation-delay:${(-i*.37).toFixed(2)}s"><img src="assets/img/acc-ombre-corps.webp" alt=""><img class="yeux" src="assets/img/acc-ombre-yeux.webp" alt="" style="animation-delay:${(-i*1.3 - Math.random()*3).toFixed(1)}s"></div>`;
    box.appendChild(e); return e; });
  const t0 = performance.now() - 6000;
  const step = now => {
    if (!box.isConnected) return;
    const t = (now - t0)/1000;
    els.forEach((e, i) => {
      const k = ((t/T + i/N) % 1), [x, y] = at(k*L), near = Math.min(1, Math.max(0, (y - 404)/(990 - 404)));
      const w = 56 + 62*near, h = w*300/203;
      e.style.left = ((x - w/2)/HB_W*100).toFixed(3) + '%'; e.style.top = ((y - h*.93)/HB_H*100).toFixed(3) + '%';
      e.style.width = (w/HB_W*100).toFixed(3) + '%'; e.style.zIndex = Math.round(y);
      e.style.opacity = k > .9 ? ((1 - k)/.1).toFixed(2) : 1;
    });
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
// ——— accueil : le Village de Lumi (image 2224 × 1024). Chaque lieu ouvre un menu ; le village se répare au fil de la campagne ———
const VIL_W = 2912, VIL_H = 1456;
const VIL_LAYER = {"puits":[1838,307,278,339],"arbre":[440,2,866,779],"lampe":[2153,272,205,557],"maison":[1221,237,648,645],"vitrine":[2313,554,307,401],"serre":[424,650,549,554],"cadeau":[1487,917,276,389],"missions":[2099,860,367,467]};
const VIL_ORDER = ["puits", "arbre", "lampe", "maison", "vitrine", "serre", "cadeau", "missions"];   // ordre des calques, du fond vers l’avant   // calque réparé de chaque lieu : x, y, largeur, hauteur
const VIL_PL = {"gland":{"fanee":[506,520,137,132],"vivante":[465,532,197,174]},"luciole":{"fanee":[874,613,139,100],"vivante":[990,420,139,280]},"lanterne":{"vivante":[1173,704,178,176],"fanee":[1193,736,139,144]},"ronce":{"fanee":[451,993,160,140],"vivante":[451,990,160,143]},"tournesol":{"vivante":[907,805,107,187],"fanee":[916,844,93,148]},"etoile":{"vivante":[1133,359,144,229],"fanee":[1152,445,106,143]},"nuage":{"fanee":[1697,911,144,143],"vivante":[1697,897,144,158]},"lotus":{"fanee":[1072,1218,148,102],"vivante":[1032,1187,158,117]},"sniper":{"fanee":[2530,646,152,163],"vivante":[2530,647,152,162]},"prisme":{"fanee":[2610,1192,135,147],"vivante":[2555,1186,206,191]}};
const VIL_PV = {tournesol:'-v2', etoile:'-v2', prisme:'-v2', gland:'-v3', lotus:'-v2', lanterne:'-v2'};   // plantes redessinées dans le décor (nouveau nom de fichier pour le cache)   // chaque plante du village, fanée puis vivante : x, y, largeur, hauteur
// lieu : action, nom, zone à toucher (x0, y0, x1, y1), étiquette (x, y), niveaux gagnés pour qu'il soit réparé
const VIL = [
  {k:'maison', a:'campaign', n:'Campagne', z:[1306, 310, 1784, 820], l:[1529, 855], need:0, big:true, sg:'post', s:[1383, 834]},
  {k:'arbre', a:'survival', n:'Survie', z:[509, 48, 1237, 750], l:[877, 546], need:50, big:true, sg:'post', s:[1030, 692], ar:[895, 528]},
  {k:'serre', a:'upgrades', n:'Améliorations', z:[501, 718, 896, 1146], l:[710, 1165], need:10, sg:'post', s:[677, 1187]},
  {k:'cadeau', a:'gift', n:'Cadeau', z:[1509, 940, 1741, 1291], l:[1592, 1318], need:2, dot:() => giftReady(), sg:'notif', s:[1594, 997]},
  {k:'missions', a:'missions', n:'Missions', z:[2128, 888, 2437, 1309], l:[2239, 859], need:4, dot:() => misReady(), sg:'roof', s:[2239, 994]},
  {k:'puits', a:'defi', n:'Défi', z:[1860, 327, 2094, 633], l:[1947, 306], need:20, dot:() => !defiToday().won, sg:'post', s:[1820, 641]},
  {k:'lampe', a:null, n:'Lampadaire', z:[2169, 305, 2342, 807], l:[2248, 306], need:14, sg:'none'},
  {k:'vitrine', a:'trophies', n:'Trophées', z:[2337, 578, 2596, 939], l:[2421, 531], need:30, sg:'post', s:[2654, 1001]},
];
const VIL_STARS = [[1383, 124], [1451, 91], [1518, 127], [1585, 91], [1649, 124]];   // les 5 Étoiles-Gardiennes, quand elles sont libérées
const VIL_GARD = ['racines', 'givre', 'brumes', 'nuages', 'lune'];
const vp = (x, y) => `left:${(x/VIL_W*100).toFixed(3)}%;top:${(y/VIL_H*100).toFixed(3)}%`;
// eau animée de la mare de l'accueil : un petit programme WebGL (vaguelettes, reflet de lune, ondes, scintillements)
// dessiné seulement sur l'eau, d'après le masque de village5-eau-v1.png ; les nénuphars et les pierres restent ceux de l'image
const WATER_BOX = [1003, 1108, 422, 226];
const WATER_FS = `precision mediump float;
uniform sampler2D u_tex; uniform float u_t; varying vec2 v;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y); }
float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++){ s += a*noise(p); p *= 2.03; a *= 0.5; } return s; }
float ring(vec2 uv, vec2 c, float k, float t){ float r = fract(t*0.22 + k); float d = length((uv - c)*vec2(1.0, 1.75));
  return smoothstep(0.010, 0.0, abs(d - r*0.16)) * (1.0 - r) * smoothstep(0.0, 0.1, r); }
void main(){
  vec4 tx = texture2D(u_tex, v); float a = tx.a; if (a < 0.01) discard;
  float t = u_t; vec2 p = v*vec2(7.0, 4.0);
  float h1 = fbm(p + vec2(t*0.16, t*0.05)), h2 = fbm(p*1.7 - vec2(t*0.11, -t*0.13));
  vec2 n = vec2(h1 - h2, fbm(p.yx + t*0.09) - 0.5);
  vec3 col = texture2D(u_tex, v + n*0.010).rgb;
  float w = fbm(vec2(p.x*1.2 + t*0.22, p.y*2.4 - t*0.08));
  col += vec3(0.30, 0.42, 0.85) * smoothstep(0.60, 0.74, w) * 0.32;
  vec2 mp = v - vec2(0.48, 0.30); mp.x += (h1 - 0.5)*0.05;
  float moon = exp(-mp.x*mp.x*700.0) * exp(-mp.y*mp.y*30.0);
  col += vec3(0.80, 0.84, 1.0) * moon * (0.55 + 0.45*sin(v.y*95.0 - t*2.6 + h2*6.0)) * 0.55;
  float sp = smoothstep(0.92, 0.99, noise(v*vec2(150.0, 90.0) + vec2(0.0, t*0.45))) * (0.5 + 0.5*sin(t*4.0 + v.x*60.0));
  col += vec3(0.85, 0.9, 1.0) * sp * 0.55;
  col += vec3(0.45, 0.58, 0.95) * (ring(v, vec2(0.32, 0.47), 0.0, t) + ring(v, vec2(0.64, 0.36), 0.37, t) + ring(v, vec2(0.58, 0.62), 0.71, t)) * 0.35;
  gl_FragColor = vec4(col*a, a);
}`;
// vent dans les arbres de l'accueil : chaque feuillage (ellipse cx, cy, rx, ry en pixels du décor) est recopié
// avec des bords fondus, puis redessiné en fines bandes qui ondulent, plus fort vers la cime
const VIL_TREES = [[164, 372, 150, 105], [372, 493, 118, 86], [186, 920, 160, 106], [2573, 361, 150, 105], [2748, 580, 118, 96], [2682, 1073, 150, 115]];
function vilWind(cv, amb){
  const ims = ['village5-base-v3.jpg', 'village5-base-v3.jpg'].map(n => { const i = new Image(); i.src = 'assets/img/' + n; return i; });
  const ctx = cv.getContext('2d'); let patches = null, W = 0, H = 0, last = 0;
  const build = () => {
    const r = cv.getBoundingClientRect(), dpr = Math.min(save.opts.lowfx ? 1 : 1.5, devicePixelRatio || 1);
    W = cv.width = Math.round(r.width*dpr); H = cv.height = Math.round(r.height*dpr);
    const k = W/VIL_W;
    patches = VIL_TREES.map(([cx, cy, rx, ry]) => {
      const x0 = cx - rx, y0 = cy - ry, w = rx*2, h = ry*2, pw = Math.max(4, Math.round(w*k)), ph = Math.max(4, Math.round(h*k));
      const c = document.createElement('canvas'); c.width = pw; c.height = ph; const x = c.getContext('2d');
      x.drawImage(ims[0], x0, y0, w, h, 0, 0, pw, ph);
      x.globalAlpha = amb; x.drawImage(ims[1], x0, y0, w, h, 0, 0, pw, ph); x.globalAlpha = 1;
      const g = x.createRadialGradient(pw/2, ph/2, 0, pw/2, ph/2, pw/2); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.72, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      x.globalCompositeOperation = 'destination-in'; x.save(); x.scale(1, ph/pw); x.fillStyle = g; x.fillRect(0, 0, pw, pw); x.restore();
      return {c, x:x0*k, y:y0*k, w:pw, h:ph, ph:Math.random()*6.3};
    });
  };
  const frame = now => {
    if (!cv.isConnected) return;
    requestAnimationFrame(frame);
    if (now - last < 33) return; last = now;
    if (!ims.every(i => i.complete && i.naturalWidth)) return;
    if (!patches || Math.abs(cv.getBoundingClientRect().width*Math.min(save.opts.lowfx ? 1 : 1.5, devicePixelRatio || 1) - W) > 2) build();
    ctx.clearRect(0, 0, W, H);
    const t = now/1000, gust = .6 + .4*Math.sin(t*.35) + .25*Math.sin(t*1.3);   // rafales
    for (const P of patches){
      const st = 3;
      for (let y = 0; y < P.h; y += st){
        const top = 1 - y/P.h, a = (Math.sin(t*1.6 + P.ph + y*.05)*1.2 + Math.sin(t*2.7 + P.ph*2 + y*.11)*.5)*gust*top*top*(W/1100);
        ctx.drawImage(P.c, 0, y, P.w, st, P.x + a, P.y + y, P.w, st);
      }
    }
  };
  requestAnimationFrame(frame);
}
// petits insectes qui passent de temps en temps : papillons de nuit et papillon bleu, en SVG
const BUG_SVG = (c1, c2) => `<svg viewBox="0 0 40 30" aria-hidden="true"><g class="bw l"><path d="M20 15 C10 0 0 4 4 13 C6 19 14 18 20 15Z" fill="${c1}"/><path d="M20 16 C12 22 6 27 10 28 C15 29 18 22 20 16Z" fill="${c2}"/></g><g class="bw r"><path d="M20 15 C30 0 40 4 36 13 C34 19 26 18 20 15Z" fill="${c1}"/><path d="M20 16 C28 22 34 27 30 28 C25 29 22 22 20 16Z" fill="${c2}"/></g><ellipse cx="20" cy="16" rx="1.6" ry="6" fill="#3a2350"/></svg>`;
function vilWater(cv){
  if (!cv) return;
  let gl; try { gl = cv.getContext('webgl', {premultipliedAlpha: true, alpha: true, antialias: false}); } catch (e) {}
  if (!gl) { cv.remove(); return; }
  const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p; varying vec2 v; void main(){ v = vec2(p.x*0.5 + 0.5, 0.5 - p.y*0.5); gl_Position = vec4(p, 0.0, 1.0); }'));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, WATER_FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { cv.remove(); return; }
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const ut = gl.getUniformLocation(pr, 'u_t'), tex = gl.createTexture(), img = new Image();
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, t0 = performance.now();
  const frame = () => {
    if (!cv.isConnected) return;
    const r = Math.min(2, devicePixelRatio || 1), w = Math.round(cv.clientWidth*r), h = Math.round(cv.clientHeight*r);
    if (w && (cv.width !== w || cv.height !== h)) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
    if (!document.hidden){ gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(ut, (performance.now() - t0)/1000); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    if (!still) requestAnimationFrame(frame);
  };
  img.onload = () => {
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.uniform1i(gl.getUniformLocation(pr, 'u_tex'), 0); frame();
  };
  img.src = 'assets/img/village5-eau-v1.png';
}
const vbox = (x, y, w, h) => `${vp(x, y)};width:${(w/VIL_W*100).toFixed(3)}%;height:${(h/VIL_H*100).toFixed(3)}%`;
function vilPhrases(fresh, freshP = []){
  const P = [];
  if (freshP.length) P.push(`${PLANTS[freshP[0]].name} se réveille !`);
  if (fresh.length) P.push(`${{maison:'La maison', arbre:'L’arbre creux', serre:'La serre', cadeau:'La boîte aux lettres', missions:'Le panneau', puits:'Le puits', lampe:'Le lampadaire', vitrine:'La vitrine'}[fresh[0]]} brille de nouveau !`);
  if (giftReady()) P.push('Un cadeau t’attend dans la boîte aux lettres !');
  if (misReady()) P.push('Une mission est réussie : va voir le panneau !');
  const nx = Array.from({length:GARDENS.length*3}, (_, i) => i).find(i => !save.camp[`${Math.floor(i/3)}-${i % 3}`]);
  if (nx == null) P.push('Tous les jardins sont sauvés. Merci !');
  else P.push(nx ? `${GARDENS[Math.floor(nx/3)].name} a besoin de toi…` : 'Bienvenue au village ! Touche la maison pour commencer.');
  if (!defiToday().won) P.push('Le puits aux vœux propose un défi aujourd’hui.');
  P.push('Chaque jardin sauvé rallume le village.', 'Touche un lieu pour y aller !');
  return [...new Set(P)];
}
let vilCri = null, vilAura = null, vilFresh = [], vilFreshP = [], vilFreshT = 0;
let resumeAsked = false;
function resumeName(r){
  const c = r.cfg;
  return c.mode === 'survival' ? `Survie · ${survG(c.map).name}` : c.defi ? 'Défi du jour' : `${GARDENS[c.g].name} · niveau ${c.g*3 + (c.l || 0) + 1}`;
}
function showResumeAsk(){
  const r = save.resume; if (!r || curScreen !== showMenu) return;
  if (Date.now() - r.t > 7*864e5){ clearResume(); return; }
  const d = document.createElement('div'); d.className = 'resq';
  d.innerHTML = `<div class="resp"><img class="resl" src="assets/img/lumi.png" alt=""><b class="rest">Partie en cours</b>
    <p>${esc(resumeName(r))}<br><small>Vague ${r.wave + 1}${isFinite(r.lives) ? ` · ${r.lives} cœurs` : ''}</small></p>
    <div class="resb"><button class="ebig2" data-r="go">Reprendre</button><button class="eno" data-r="no">Non merci</button></div></div>`;
  d.onclick = e => { const b = e.target.closest('[data-r]'); if (!b) return; d.remove(); SND.play('tap');
    if (b.dataset.r === 'go'){ const rr = save.resume; startGame({...rr.cfg, resume:rr}); } else clearResume(); };
  document.body.appendChild(d);
}
// ——— Décorer l'accueil : peindre les lieux, couleur des lumières, décorations, saisons ———
const DECO_PRICE = 30;
const PAL = {   // b : teinte d'origine ; chaque option : id, nom, pastille, teinte, ×saturation, ×clarté, mode (décale la teinte, ou « tint » : teinte posée sur une pierre grise)
  toit:   {b:280, o:[['violet','Violet','#8a4fc4'], ['rouge','Rouge','#cf4a3e',6,1.05,1.02], ['bleu','Bleu','#3d6fd4',218], ['vert','Vert','#3f9d55',128,.95], ['dore','Doré','#e3aa3a',44,1.3,1.42], ['rose','Rose','#e46cab',330,1,1.08]]},
  murs:   {b:20, o:[['pierre','Pierre','#a49a8e'], ['claire','Pierre claire','#e6dcc8',38,.16,1.22,'tint'], ['sable','Sable','#e2b98a',30,.38,1.1,'tint'], ['bleue','Pierre bleue','#93a6c9',218,.26,1.04,'tint'], ['rose','Pierre rose','#d6a0a8',350,.3,1.08,'tint'], ['sauge','Sauge','#9fb89a',110,.22,1.05,'tint']]},
  bois:   {b:24, o:[['bois','Bois','#a0642e'], ['rouge','Rouge','#c7423a',2,1.05], ['bleu','Bleu','#3b6fcf',214,.9,1.05], ['vert','Vert','#3e9a52',128,.9], ['jaune','Jaune','#e6b640',46,1.25,1.3], ['violet','Violet','#8b55c8',278,.9,1.05]]},
  metal:  {b:192, o:[['bleuvert','Bleu-vert','#3f8f98'], ['blanc','Blanc','#e8eef2',200,.12,1.45,'tint'], ['noir','Noir','#3a3a48',240,.25,.62,'tint'], ['rose','Rose','#e07aa8',330], ['dore','Doré','#d9a63c',44,1.2,1.3]]},
  chemin: {b:18, o:[['terre','Terre','#b77a4e'], ['sable','Sable','#e0bf86',40,.75,1.16], ['pierre','Pierre grise','#a7a3a8',240,.08,1.02,'tint'], ['rose','Rose','#d98f96',350,.75,1.05], ['lune','Bleu lune','#8aa0cf',220,.35,1.02,'tint']]},
  lum:    {b:42, o:[['dore','Doré','#ffc95a'], ['bleu','Bleu lune','#8fd0ff',200,.95,1.05], ['rose','Rose','#ff8fc8',328], ['vert','Vert magique','#8dff9a',128], ['violet','Violet','#c79bff',275]]},
};
const DECO_T = [   // ce qu'on peut peindre : clé, calque, masque, palette, nom
  {k:'maison.toit', l:'maison', p:'toit', pal:'toit', n:'Toit de la maison'},
  {k:'maison.murs', l:'maison', p:'murs', pal:'murs', n:'Murs de la maison'},
  {k:'maison.porte', l:'maison', p:'porte', pal:'bois', n:'Porte'},
  {k:'puits.toit', l:'puits', p:'toit', pal:'toit', n:'Toit du puits'},
  {k:'vitrine.toit', l:'vitrine', p:'toit', pal:'toit', n:'Toit de la vitrine'},
  {k:'missions.toit', l:'missions', p:'toit', pal:'toit', n:'Toit du panneau'},
  {k:'cadeau.corps', l:'cadeau', p:'corps', pal:'bois', n:'Boîte aux lettres'},
  {k:'serre.armature', l:'serre', p:'armature', pal:'metal', n:'Serre'},
  {k:'chemin', l:'base', p:'chemin', pal:'chemin', n:'Chemin'},
  {k:'lum', l:'*', p:'lum', pal:'lum', n:'Lumières'},
];
const LUM_LAYERS = ['maison', 'vitrine', 'missions', 'lampe', 'serre', 'base'];
const DECO_ITEMS = [   // décorations : image, place fixe (x, y, largeur, hauteur), prix
  {k:'fanions', b:[1140, 950, 300, 100], price:50},
  {k:'guirlande', b:[1790, 704, 220, 76], price:70, glow:1},
  {k:'bac', b:[1165, 710, 150, 80], price:50},
  {k:'nichoir', b:[595, 502, 90, 158], price:40},
  {k:'brouette', b:[1815, 969, 170, 151], price:60},
  {k:'citrouilles', b:[2000, 1147, 80, 143], price:50},
  {k:'lanternes', b:[432, 920, 75, 90], price:70, glow:1},
];
const DECO_SEASON = {'sapin':{k:'sapin', b:[2140, 585, 120, 175]}, 'citrouille-halloween':{k:'citrouille-halloween', b:[1455, 721, 90, 89], glow:1}, 'arche':{k:'arche', b:[1030, 827, 170, 173]}};
const SEASON_ITEMS = {noel:'sapin', halloween:'citrouille-halloween', printemps:'arche'};
function season(){ const d = new Date(Date.now() + DAY_OFF*864e5), m = d.getMonth() + 1, j = d.getDate();
  if ((m === 12) || (m === 1 && j <= 6)) return 'noel';
  if ((m === 10 && j >= 15) || (m === 11 && j <= 3)) return 'halloween';
  if ((m === 3 && j >= 20) || m === 4 || m === 5) return 'printemps';
  return null; }
const deco = () => (save.deco ||= {own:{}, sel:{}, on:{}, saison:true});
const decoOpt = (t, id) => PAL[DECO_T.find(q => q.k === t).pal].o.find(o => o[0] === id);
const decoSel = t => deco().sel[t] || PAL[DECO_T.find(q => q.k === t).pal].o[0][0];
let decoPrev = null;   // aperçu en cours : {t, id}
const selOf = t => decoPrev && decoPrev.t === t ? decoPrev.id : decoSel(t);
const PCACHE = new Map(), DIMGP = new Map();
const dLoadImg = src => { if (!DIMGP.has(src)) DIMGP.set(src, new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = src; })); return DIMGP.get(src); };
function hsl2(r, g, b){ r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn)/2; let h = 0, s = 0;
  if (mx !== mn){ const d = mx - mn; s = l > .5 ? d/(2 - mx - mn) : d/(mx + mn); h = mx === r ? (g - b)/d + (g < b ? 6 : 0) : mx === g ? (b - r)/d + 2 : (r - g)/d + 4; h *= 60; }
  return [h, s, l]; }
function rgb2(h, s, l){ h = ((h % 360) + 360) % 360/360; if (!s) return [l*255, l*255, l*255];
  const q = l < .5 ? l*(1 + s) : l + s - l*s, p = 2*l - q, f = t => { t = (t + 1) % 1; return t < 1/6 ? p + (q - p)*6*t : t < .5 ? q : t < 2/3 ? p + (q - p)*(2/3 - t)*6 : p; };
  return [f(h + 1/3)*255, f(h)*255, f(h - 1/3)*255]; }
// recolore une image d'après des masques : renvoie l'adresse d'une nouvelle image (gardée en mémoire)
function recolor(src, jobs){
  const key = src + '|' + jobs.map(j => j.m + ':' + j.o[0]).join(',');
  if (PCACHE.has(key)) return PCACHE.get(key);
  const pr = (async () => {
    const im = await dLoadImg(src), W = im.naturalWidth, H = im.naturalHeight;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
    const d = x.getImageData(0, 0, W, H), px = d.data;
    for (const j of jobs){
      const mi = await dLoadImg('assets/img/' + j.m + '.png'), mc = document.createElement('canvas'); mc.width = W; mc.height = H;
      const mx = mc.getContext('2d'); mx.drawImage(mi, 0, 0, W, H); const md = mx.getImageData(0, 0, W, H).data;
      const [, , , th, sm = 1, lm = 1, mode] = j.o, tint = mode === 'tint', dh = th - j.b;
      for (let i = 0; i < md.length; i += 4){ const a = md[i]; if (a < 8) continue;
        const [h, s, l] = hsl2(px[i], px[i + 1], px[i + 2]);
        const [r, g, b] = tint ? rgb2(th, Math.min(1, sm*(.6 + s)), Math.min(1, l*lm)) : rgb2(h + dh, Math.min(1, s*sm), Math.min(1, l*lm));
        const k = a/255; px[i] += (r - px[i])*k; px[i + 1] += (g - px[i + 1])*k; px[i + 2] += (b - px[i + 2])*k; }
    }
    x.putImageData(d, 0, 0);
    return await new Promise(ok => c.toBlob(b => ok(b ? URL.createObjectURL(b) : src), /\.jpg$/.test(src) ? 'image/jpeg' : 'image/png', .9));
  })().catch(() => src);
  PCACHE.set(key, pr); return pr;
}
const LAYER_MASKS = {arbre:['lum'], maison:['toit', 'murs', 'porte', 'lum'], puits:['toit'], vitrine:['toit', 'lum'], missions:['toit', 'lum'], cadeau:['corps'], serre:['armature', 'lum'], lampe:['lum'], base:['chemin', 'lum']};
function decoJobs(l){
  const jobs = [];
  for (const p of LAYER_MASKS[l] || []){
    const t = p === 'lum' ? DECO_T.find(q => q.k === 'lum') : DECO_T.find(q => q.l === l && q.p === p); if (!t) continue;
    const id = selOf(t.k), pal = PAL[t.pal]; if (id === pal.o[0][0]) continue;
    jobs.push({m:`peint-${l}-${p}`, o:pal.o.find(o => o[0] === id) || pal.o[0], b:pal.b});
  }
  return jobs;
}
// applique peintures et lumières sur l'accueil affiché
function decoApply(){
  const v = $('vil'), w = v && v.closest('.vwrap'); if (!w) return;
  for (const im of w.querySelectorAll('img.vlay, img.vbase, img.vblur')){
    const l = im.dataset.k || 'base';
    const orig = im.dataset.orig || (im.dataset.orig = im.getAttribute('src')), jobs = decoJobs(l);
    if (!jobs.length){ if (im.getAttribute('src') !== orig) im.src = orig; continue; }
    const want = orig + '|' + jobs.map(j => j.m + j.o[0]).join(); im.dataset.want = want;
    recolor(orig, jobs).then(u => { if (im.dataset.want === want) im.src = u; });
  }
  const lo = decoOpt('lum', selOf('lum'));
  w.style.setProperty('--ffc', lo[2]); w.style.setProperty('--ffg', lo[2] + 'b3');
}
function decoItemsHTML(){
  const on = deco().on, s = deco().saison !== false ? season() : null;
  const items = DECO_ITEMS.filter(d => on[d.k] || (decoPrev && decoPrev.t === 'deco' && decoPrev.id === d.k));
  if (s){ const it = DECO_SEASON[SEASON_ITEMS[s]]; if (it) items.push(it); }
  return items.sort((a, b) => (a.b[1] + a.b[3]) - (b.b[1] + b.b[3])).map(d => `<img class="vdeco${d.glow ? ' glow' : ''}" data-d="${d.k}" src="assets/img/deco-${d.k}-v1.png" alt="" style="${vbox(...d.b)}">`).join('')
    + (s ? `<div class="vsaison ${s}">${Array.from({length:s === 'printemps' ? 14 : 22}, (_, i) => `<i style="left:${(Math.random()*100).toFixed(1)}%;--d:${(6 + Math.random()*7).toFixed(1)}s;--o:${(-Math.random()*12).toFixed(1)}s;--s:${(.6 + Math.random()*.8).toFixed(2)}"></i>`).join('')}</div>` : '');
}
function decoRefreshItems(){ const v = $('vil'); if (!v) return; v.querySelectorAll('.vdeco, .vsaison').forEach(e => e.remove()); v.querySelector('.vff')?.insertAdjacentHTML('beforebegin', decoItemsHTML()); }
let decoTab = 'maison.toit';
function decoOpen(){
  const w = screen.querySelector('.vwrap'); if (!w) return;
  w.classList.add('decor');
  let pan = w.querySelector('.dpan'); if (!pan){ pan = document.createElement('div'); pan.className = 'dpan'; w.appendChild(pan); }
  decoPanel();
}
function decoClose(){ decoPrev = null; decoApply(); decoRefreshItems(); const w = screen.querySelector('.vwrap'); w?.classList.remove('decor'); w?.querySelector('.dpan')?.remove(); SND.play('tap'); }
function decoPanel(){
  const w = screen.querySelector('.vwrap'), pan = w && w.querySelector('.dpan'); if (!pan) return;
  const D = deco(), tabs = [...DECO_T.map(t => [t.k, t.n]), ['deco', 'Décorations'], ['saison', 'Saisons']];
  const chips = tabs.map(([k, n]) => `<button class="dchip${decoTab === k ? ' on' : ''}" data-dt="${k}">${esc(n)}</button>`).join('');
  let opts = '', buy = '';
  if (decoTab === 'deco'){
    opts = DECO_ITEMS.map(d => { const own = D.own['d.' + d.k], on = D.on[d.k], pv = decoPrev && decoPrev.t === 'deco' && decoPrev.id === d.k;
      return `<button class="ditem${on ? ' on' : ''}${pv ? ' pv' : ''}" data-dd="${d.k}"><img src="assets/img/deco-${d.k}-v1.png" alt=""><b>${own ? (on ? '✓' : '') : `${ic('ico2-graine', '✦', 'dgi')}${d.price}`}</b></button>`; }).join('');
    if (decoPrev && decoPrev.t === 'deco'){ const d = DECO_ITEMS.find(q => q.k === decoPrev.id); buy = `<button class="dbuy${(save.graines || 0) < d.price ? ' poor' : ''}" data-dbuy="1">Garder · ${ic('ico2-graine', '✦', 'dgi')}${d.price}</button>`; }
  } else if (decoTab === 'saison'){
    const s = season(), N = {noel:'Noël', halloween:'Halloween', printemps:'Printemps'};
    opts = `<p class="dtxt">${s ? `C’est la saison : <b>${N[s]}</b>. Le village se décore tout seul.` : 'Pas de fête en ce moment. À Noël, Halloween et au printemps, le village se décore tout seul.'}</p>
      <button class="dtog${D.saison !== false ? ' on' : ''}" data-dsais="1">${D.saison !== false ? 'Activé' : 'Désactivé'}</button>`;
  } else {
    const t = DECO_T.find(q => q.k === decoTab), pal = PAL[t.pal], cur = selOf(t.k);
    opts = pal.o.map((o, i) => { const own = !i || D.own[t.k + '.' + o[0]];
      return `<button class="dsw${cur === o[0] ? ' on' : ''}" data-ds="${o[0]}" aria-label="${esc(o[1])}"><i style="background:${o[2]}"></i><b>${own ? (decoSel(t.k) === o[0] ? '✓' : '') : `${ic('ico2-graine', '✦', 'dgi')}${DECO_PRICE}`}</b></button>`; }).join('');
    if (decoPrev && decoPrev.t === t.k){ buy = `<button class="dbuy${(save.graines || 0) < DECO_PRICE ? ' poor' : ''}" data-dbuy="1">Garder · ${ic('ico2-graine', '✦', 'dgi')}${DECO_PRICE}</button>`; }
  }
  pan.innerHTML = `<div class="dchips">${chips}</div><div class="dopts">${opts}${buy}</div><button class="dclose" data-dclose="1" aria-label="Fermer">✓</button>`;
  const ch = pan.querySelector('.dchips'), on = ch.querySelector('.dchip.on');   // garde l'onglet choisi en vue, sans faire défiler l'écran
  if (on) ch.scrollLeft = Math.max(0, on.offsetLeft - (ch.clientWidth - on.offsetWidth)/2);
  pan.onclick = e => {
    const b = e.target.closest('button'); if (!b) return; e.stopPropagation();
    if (b.dataset.dclose) return decoClose();
    if (b.dataset.dt){ decoPrev = null; decoTab = b.dataset.dt; decoApply(); decoRefreshItems(); SND.play('blip'); return decoPanel(); }
    if (b.dataset.dsais){ D.saison = D.saison === false; persist(); decoRefreshItems(); SND.play('blip'); return decoPanel(); }
    if (b.dataset.ds){ const t = decoTab, id = b.dataset.ds, i = PAL[DECO_T.find(q => q.k === t).pal].o.findIndex(o => o[0] === id);
      if (!i || D.own[t + '.' + id]){ D.sel[t] = id; decoPrev = null; persist(); SND.play('plant'); } else { decoPrev = {t, id}; SND.play('blip'); }
      decoApply(); return decoPanel(); }
    if (b.dataset.dd){ const k = b.dataset.dd;
      if (D.own['d.' + k]){ D.on[k] = !D.on[k]; decoPrev = null; persist(); SND.play(D.on[k] ? 'plant' : 'blip'); }
      else decoPrev = decoPrev && decoPrev.id === k ? null : {t:'deco', id:k};
      decoRefreshItems(); return decoPanel(); }
    if (b.dataset.dbuy && decoPrev){
      const price = decoPrev.t === 'deco' ? DECO_ITEMS.find(q => q.k === decoPrev.id).price : DECO_PRICE;
      if ((save.graines || 0) < price){ SND.play('error'); toast('Pas assez de graines', 1.6); return; }
      save.graines -= price;
      if (decoPrev.t === 'deco'){ D.own['d.' + decoPrev.id] = 1; D.on[decoPrev.id] = 1; }
      else { D.own[decoPrev.t + '.' + decoPrev.id] = 1; D.sel[decoPrev.t] = decoPrev.id; }
      decoPrev = null; persist(); SND.play('upgradeMax');
      const gp = screen.querySelector('.vtop .vpill b'); if (gp) gp.textContent = (save.graines || 0).toLocaleString('fr-FR');
      decoApply(); decoRefreshItems(); return decoPanel(); }
  };
}
// en mode Décorer, toucher un lieu choisit ce qu'on peint
function decoPick(k){
  const t = k === 'lampe' ? 'lum' : (DECO_T.find(q => q.l === k) || {}).k; if (!t) return;
  decoPrev = null; decoTab = t; decoApply(); SND.play('blip'); decoPanel();
  const im = screen.querySelector(`.vlay[data-k="${k}"]`); if (im){ im.classList.remove('dflash'); void im.offsetWidth; im.classList.add('dflash'); }
}
const BRUSH = '<svg class="vri" viewBox="0 0 40 40" aria-hidden="true"><path d="M27 4 L36 13 L20 27 L13 20 Z" fill="#c98a4b" stroke="#4a2410" stroke-width="2.5" stroke-linejoin="round"/><path d="M13 20 L20 27 L17 30 L10 23 Z" fill="#e8e2d6" stroke="#4a2410" stroke-width="2.5" stroke-linejoin="round"/><path d="M10 23 L17 30 Q14 37 5 36 Q6 27 10 23 Z" fill="#ff7fb8" stroke="#4a2410" stroke-width="2.5" stroke-linejoin="round"/><path d="M28 8 L32 12" stroke="#f5d09a" stroke-width="2.5" stroke-linecap="round"/></svg>';

function showMenu(){
  if (pendingUpdate){ pendingUpdate = false; forceUpdate(false); }
  curScreen = showMenu; SND.music('menu');
  if (S){ S = null; }
  if (!resumeAsked && save.resume){ resumeAsked = true; setTimeout(showResumeAsk, 600); }
  const won = Object.keys(save.camp).filter(k => save.camp[k] > 0).length;
  const stars = Object.values(save.camp).reduce((a, b) => a + (+b || 0), 0);
  const ok = unlockAll() ? VIL.map(v => v.k) : VIL.filter(v => stars >= v.need).map(v => v.k);   // les lieux se réparent avec les étoiles gagnées au total
  const seen = save.vil || null; let fresh = seen ? ok.filter(k => !seen.includes(k)) : [];
  if (fresh.length){ vilFresh = fresh; vilFreshT = Date.now(); } else if (Date.now() - vilFreshT < 4000) fresh = vilFresh;   // l'accueil peut s'afficher deux fois au démarrage
  if (!seen || fresh.length){ save.vil = ok; persist(); }
  // plantes du village : fanées tant qu'elles ne sont pas débloquées dans la campagne
  const pAlive = Object.keys(VIL_PL).filter(k => { const i = PLANT_UNLOCK[k] || 0; return unlockAll() || levelReached(Math.floor(i/3), i % 3); });   // comme les lieux : la vraie progression
  const seenP = save.vilP || null; let freshP = seenP ? pAlive.filter(k => !seenP.includes(k)) : [];
  if (freshP.length){ vilFreshP = freshP; } else if (Date.now() - vilFreshT < 4000) freshP = vilFreshP;
  if (freshP.length) vilFreshT = Date.now();
  if (!seenP || pAlive.some(k => !seenP.includes(k))){ save.vilP = pAlive; persist(); }
  const pimg = (k, st, cls) => { const [x, y, w, h] = VIL_PL[k][st]; return `<img class="vpl${cls}" src="assets/img/village2-p-${k}-${st}${VIL_PV[k] || ''}.webp" alt="" style="${vbox(x, y, w, h)};--pd:${(-(x % 37)/9).toFixed(2)}s;--ps:${(3.2 + (y % 13)/8).toFixed(2)}s">`; };
  const plants = 0 && Object.keys(VIL_PL).map(k => !pAlive.includes(k) ? pimg(k, 'fanee', '')
    : freshP.includes(k) ? pimg(k, 'fanee', ' out') + pimg(k, 'vivante', ' rev') + (() => { const [x, y, w, h] = VIL_PL[k].vivante; return `<i class="vburst sm" style="${vp(x + w/2, y + h*.6)}"></i>`; })()
    : pimg(k, 'vivante', k === 'luciole' ? ' fly' : ' live')).join('');
  const amb = unlockAll() ? 1 : Math.min(1, stars/30);
  const R = Math.random;
  const ff = Array.from({length:Math.round(4 + amb*22)}, () => `<i class="ff" style="--x:${(R()*100).toFixed(1)}%;--y:${(30 + R()*65).toFixed(1)}%;--mx:${((R()-.5)*160).toFixed(0)}px;--my:${((R()-.5)*120).toFixed(0)}px;--d:${(6 + R()*8).toFixed(1)}s;--b:${(1.5 + R()*2.5).toFixed(1)}s"></i>`).join('');
  const shoot = [0, 1, 2].map(i => `<i class="vshoot" style="left:${[30, 58, 80][i]}%;top:${[3, 9, 5][i]}%;--d:${[-2, -9, -15][i]}s;--t:${[13, 19, 23][i]}s"></i>`).join('');
  const tw = Array.from({length:Math.round(6 + amb*40)}, () => `<i class="vtw" style="${vp(R()*VIL_W, 8 + R()*230)};--d:${(2 + R()*3).toFixed(1)}s;--o:${(-R()*4).toFixed(1)}s"></i>`).join('');
  const gard = VIL_STARS.map(([x, y], i) => (save.camp[`${5 + i}-2`] || unlockAll()) ? `<div class="vgs" style="${vp(x, y)};--o:${-i*.7}s"><i></i><img src="assets/img/etoile-gardienne-${VIL_GARD[i]}.png" alt=""></div>` : '').join('');
  const libre = VIL_STARS.filter((_, i) => save.camp[`${5 + i}-2`] || unlockAll());
  const cons = libre.length > 1 ? `<svg class="vcons" viewBox="0 0 ${VIL_W} ${VIL_H}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${libre.map(p => p.join(',')).join(' ')}"/></svg>` : '';
  const lay = VIL.filter(v => ok.includes(v.k)).sort((a, b) => VIL_ORDER.indexOf(a.k) - VIL_ORDER.indexOf(b.k)).map(v => { const [x, y, w, h] = VIL_LAYER[v.k];
    return `<img class="vlay${fresh.includes(v.k) ? (v.k === 'arbre' ? ' nw nwv' : ' nw') : ''}" data-k="${v.k}" src="assets/img/village5-${v.k}-${v.k === 'serre' || v.k === 'maison' ? 'v3' : 'v2'}.webp" alt="" style="${vbox(x, y, w, h)}">${fresh.includes(v.k) ? `<i class="vburst" style="${vp(x + w/2, y + h/2)}"></i>` : ''}`; }).join('');
  // pas de texte : les lieux réparés et jamais visités brillent, avec une petite flèche qui sautille ; une bulle signale cadeau, mission ou défi
  const vu = save.vilVu || [], open = v => v.a && ok.includes(v.k);
  const hot = VIL.filter(open).map(v => { const [x0, y0, x1, y1] = v.z;
    return `<button class="vhot" data-vgo="${v.a}" data-k="${v.k}" aria-label="${v.n}" style="${vbox(x0, y0, x1 - x0, y1 - y0)}"></button>`; }).join('');
  const ARROW = '<svg viewBox="0 0 40 44" aria-hidden="true"><path d="M20 41 L4 21 H13 V5 Q13 2 16 2 H24 Q27 2 27 5 V21 H36 Z" fill="#ffd56b" stroke="#5a2e0e" stroke-width="3" stroke-linejoin="round"/><path d="M17 7 V22" stroke="#fff6d0" stroke-width="3" stroke-linecap="round" opacity=".8"/></svg>';
  const NOTIF = {cadeau:'icone-cadeau', missions:'icone-missions', puits:'icone-defi'};
  const lab = VIL.filter(open).map(v => { const [x0, y0, x1, y1] = v.z, cx = (x0 + x1)/2;
    const fresh = !vu.includes(v.k);
    const glow = fresh ? `<i class="vglow" style="${vbox(x0 - (x1 - x0)*.08, y0 - (y1 - y0)*.05, (x1 - x0)*1.16, (y1 - y0)*1.1)}"></i><i class="varrow" style="${vp(...(v.ar || [cx, y0 + (y1 - y0)*.06]))}">${ARROW}</i>` : '';
    const dot = v.dot && v.dot() ? `<button class="vnotif" data-vgo="${v.a}" data-k="${v.k}" aria-label="${v.n}" style="${vp(...(v.k === 'cadeau' ? v.s : [cx, y0 + (y1 - y0)*.1]))}"><b>!</b></button>` : '';
    return glow + (fresh ? '' : dot); }).join('');
  const done = save.camp['9-2'] > 0;
  show(`<div class="vwrap"><img class="vblur" src="assets/img/village5-base-v3.jpg" alt="">
    <div class="vil" id="vil">
      <img class="vbase" src="assets/img/village5-base-v3.jpg" alt="">
      <img class="vbase" src="assets/img/village5-base-v3.jpg" alt="" style="opacity:${amb.toFixed(3)}">
      <canvas class="vwind"></canvas>
      <canvas class="vwater" style="${vbox(...WATER_BOX)}"></canvas>
      <div class="vsky">${shoot}${tw}${cons}${gard}</div>
      ${lay}
      ${[0, 1.4, 2.8, 4.2].map(d => `<i class="vsmoke" style="${vp(1474, 327)};animation-delay:${d}s"></i>`).join('')}
      ${fresh.includes('arbre') ? `<video class="vrest" src="assets/video/rest-arbre.mp4" muted playsinline autoplay preload="auto" style="${vbox(336, 0, 1076, 866)}"></video>` : ''}
      ${decoItemsHTML()}
      <div class="vff">${ff}</div>
      <div class="vbugs">${[['#e9d8ff', '#b9a0f0', 12, 0, 26], ['#bfe6ff', '#6fb4ff', 55, -9, 34], ['#ffe2b8', '#f0b06a', 78, -21, 30]].map(([c1, c2, y, d, dur]) => `<i class="vbug" style="top:${y}%;--d:${d}s;--t:${dur}s"><b>${BUG_SVG(c1, c2)}</b></i>`).join('')}</div>
      ${hot}${lab}
      ${VIL.filter(v => v.need && !ok.includes(v.k)).map(v => `<div class="vneed" style="${vp(...v.l)}">${ic('ico2-etoile', '★', 'vni')}<b>${stars}/${v.need}</b></div>`).join('')}
      <div class="vlumi" style="${vp(1842, 855)}">
        <button class="vtalk" aria-label="Lumi"><p class="vbub"></p><img src="assets/img/lumi.png" alt="">${done ? '<img class="vpe" src="assets/img/petite-etoile-joie.png" alt="">' : ''}</button>
      </div>
    </div>
    <img class="vlogo" src="assets/img/logo-lumi-v1.png" alt="Lumi TD">
    <div class="vtop">
      <div class="vpill">${ic('ico2-graine', '✦', 'vpi')}<b>${(save.graines || 0).toLocaleString('fr-FR')}</b></div>
      <div class="vpill">${ic('ico2-etoile', '★', 'vpi')}<b>${stars} / 90</b></div>
      <button class="vround vpaint" data-act="decor" aria-label="Décorer">${BRUSH}</button>
      <button class="vround" data-act="stats" aria-label="Statistiques">${ic('icone-stats', '▮', 'vri')}</button>
      <button class="vround" data-act="settings" aria-label="Réglages">${ic('icone-reglages', '⚙', 'vri')}</button>
    </div>
  </div>` + (canInstall() ? `<button class="install" data-act="install"><img src="assets/icon-v3-192.png" alt="">Installer l’appli</button>` : ''), true);
  const vil = $('vil'), bub = screen.querySelector('.vbub'), ph = vilPhrases(fresh, freshP); let pi = 0;
  vilWater(screen.querySelector('.vwater')); if (!save.opts.lowfx) vilWind(screen.querySelector('.vwind'), amb);
  const say = () => { bub.classList.remove('on'); void bub.offsetWidth; bub.textContent = ph[pi % ph.length]; bub.classList.add('on'); pi++; };
  setTimeout(say, fresh.length || freshP.length ? 1600 : 500);
  if (fresh.length || freshP.length) setTimeout(() => SND.play('upgradeMax'), 700);
  screen.querySelector('.vtalk').onclick = () => { SND.play('blip'); say(); };
  let going = false;
  decoApply();
  for (const b of screen.querySelectorAll('[data-vgo]')) b.onclick = () => {
    if (screen.querySelector('.vwrap.decor')) return decoPick(b.dataset.k);
    if (going) return; going = true;
    const v = VIL.find(q => q.k === b.dataset.k), [x0, y0, x1, y1] = v.z;
    if (!(save.vilVu || []).includes(v.k)){ save.vilVu = [...(save.vilVu || []), v.k]; persist(); }
    SND.play(v.big ? 'open' : 'tap');
    vil.style.transformOrigin = `${((x0 + x1)/2/VIL_W*100).toFixed(2)}% ${((y0 + y1)/2/VIL_H*100).toFixed(2)}%`;
    vil.classList.add('zoom');
    setTimeout(() => { going = false; if (curScreen === showMenu) ACT[v.a](); }, 430);
  };
  // grillons, de temps en temps
  clearTimeout(vilCri);
  const cri = () => { if (curScreen !== showMenu) return; SND.play('grillon', {pan:(Math.random() - .5)*1.4, vol:.5 + Math.random()*.4}); vilCri = setTimeout(cri, 5000 + Math.random()*7000); };
  vilCri = setTimeout(cri, 2500);
  // de temps en temps, un lieu déjà visité s'entoure du même halo doux que les lieux nouveaux (sans la flèche), pour donner envie de le toucher
  clearTimeout(vilAura);
  const auraV = VIL.filter(v => open(v) && vu.includes(v.k));
  const aura = () => { if (curScreen !== showMenu) return;
    if (auraV.length && !document.hidden){
      const v = auraV[Math.floor(Math.random()*auraV.length)], [x0, y0, x1, y1] = v.z, g = document.createElement('i');
      g.className = 'vglow vonce'; g.style.cssText = vbox(x0 - (x1 - x0)*.08, y0 - (y1 - y0)*.05, (x1 - x0)*1.16, (y1 - y0)*1.1);
      vil.querySelector('.vff').before(g); setTimeout(() => g.remove(), 4500); }
    vilAura = setTimeout(aura, 5000 + Math.random()*4000); };
  vilAura = setTimeout(aura, 2500);
  // l'arbre de la Survie se répare en vidéo, puis son image réparée prend le relais
  const rv = vil.querySelector('.vrest');
  if (rv){ let fin = false; const done = () => { if (fin) return; fin = true; vil.querySelector('.vlay.nwv')?.classList.add('go'); rv.classList.add('out'); setTimeout(() => rv.remove(), 1000); };
    rv.onended = done; rv.onerror = done; setTimeout(done, 7500); rv.play?.().catch(done); }
  if (giftReady() && Object.keys(save.camp).length && giftShown !== today()){ giftShown = today(); setTimeout(() => { if (curScreen === showMenu) showGift(); }, 1400); }
}
// ——— écrans : cadeau du jour, missions, défi du jour ———
const gpill = () => `<div class="gpill">${ic('ico2-graine', '✦', 'gico')}<span>${(save.graines || 0).toLocaleString('fr-FR')}</span></div>`;
const backBtn = () => `<button class="back" data-act="menu" aria-label="Retour">${ic('icone-retour', '←', 'bico')}</button>`;
// ——— écrans décorés (maquettes 1846×852) : le décor est une image, le contenu vivant est posé dessus en unités de la maquette ———
const fxAt = (x, y, w, h) => `left:calc(var(--u)*${x});top:calc(var(--u)*${y});width:calc(var(--u)*${w})${h != null ? `;height:calc(var(--u)*${h})` : ''}`;
const fxScene = (bg, cls, inner) => `<div class="fx ${cls}"><img class="fxblur" src="assets/img/${bg}" alt=""><div class="fxs"><img class="fxbg" src="assets/img/${bg}" alt="">${inner}</div></div>`;
// bouton retour : le bouton rond du jeu remplit tout l'anneau doré peint (cx, cy = centre de l'anneau, d = son diamètre extérieur)
const fxBack = (cx, cy, d) => `<button class="fxback" data-act="menu" aria-label="Retour" style="${fxAt(cx - d/2, cy - d/2, d, d)}"><img src="assets/img/da-retour.png" alt=""></button>`;
// texte écrit en direct sur les décors (centre cx, cy en unités de maquette ; taille de police en unités)
const fxTitle = (cx, cy, size, txt) => `<b class="fxtit" style="left:calc(var(--u)*${cx});top:calc(var(--u)*${cy});font-size:calc(var(--u)*${size})">${txt}</b>`;
const fxText = (cx, cy, w, size, html, cls = '') => `<p class="fxtxt ${cls}" style="left:calc(var(--u)*${cx - w/2});top:calc(var(--u)*${cy});width:calc(var(--u)*${w});font-size:calc(var(--u)*${size})">${html}</p>`;
const fxCount = (x, y, w, h) => `<div class="fxcount" style="${fxAt(x, y, w, h)}">${ic('ico2-graine', '✦', 'fxci')}<b>${save.graines || 0}</b></div>`;
const fxLuc = (x, y, w) => `<div class="fxluc" style="${fxAt(x, y, w)}"><i class="hglow"></i><img src="assets/img/perso-luciole-v2.png" alt=""></div>`;
const fxOmb = (x, y, w) => `<div class="fxomb" style="${fxAt(x, y, w)}"><div class="fxob"><img src="assets/img/perso-ombre.png" alt=""></div></div>`;
// cadeau du jour : la boîte aux lettres et la corde à linge avec les 7 enveloppes de la semaine (décor cadeau-fond-v1, 2000 × 1000)
const GIFT_ROPE = x => -0.0001995*x*x + 0.49549*x + 96.15;   // hauteur de la corde peinte
const GIFT_X = [765, 920, 1075, 1238, 1400, 1560, 1743];
function showGift(){
  curScreen = showGift; SND.music('menu');
  const ready = giftReady(), cur = (save.gift.n || 0) % 7;
  const done = i => ready ? i < cur : i < (cur === 0 ? 7 : cur);   // enveloppes déjà ouvertes dans ce tour de 7 jours
  const envs = GIFTS.map((g, i) => { const big = i === 6, now = ready && i === cur, d = done(i);
    const h = big ? 255 : 195, w = big ? 240 : 160, x = GIFT_X[i], top = GIFT_ROPE(x) - 26;
    const img = d ? 'ouverte' : now ? 'jour' : big ? 'grosse' : 'fermee';
    return `<div class="genv${now ? ' now' : ''}${d ? ' got' : ''}${big ? ' big' : ''}" style="${fxAt(x - w/2, top, w, h + 64)};--d:${(i*.35).toFixed(2)}s">
      <span class="gei" style="height:calc(var(--u)*${h})"><img src="assets/img/cadeau-env-${img}.webp" alt=""></span>
      <b class="gev">${d ? '✓' : `+${g}`}</b><span class="gej">${big ? 'Jour 7' : `Jour ${i + 1}`}</span></div>`; }).join('');
  const boite = ready ? `<div class="gbox" style="${fxAt(270, 330, 200, 200)}"><img src="assets/img/cadeau-env-boite.webp" alt=""><i></i></div>` : '';
  const btn = ready ? `<button class="gbtn" data-act="giftTake" style="${fxAt(720, 800, 560, 118)}">${ic('ico2-graine', '✦', 'gbi')}<b>Ouvrir : +${GIFTS[cur]}</b></button>`
    : `<div class="gbtn off" style="${fxAt(620, 812, 760, 100)}"><b>Reviens demain pour le jour ${((cur) % 7) + 1} !</b></div>`;
  const tip = ready ? (cur === 6 ? 'C’est le gros cadeau de la semaine !' : 'Une lettre t’attend dans la boîte !') : 'Tu as déjà ouvert ton cadeau aujourd’hui.';
  show(fxScene('cadeau-fond-v5.jpg', 'fxgift2 fxcover', `<b class="stitle" style="${fxAt(762, 59, 486, 96)}">Cadeau du jour</b>`
    + fxBack(70, 90, 110) + fxCount(1640, 46, 320, 104)
    + `<div class="sluc" style="${fxAt(140, 40, 190)}"><img src="assets/img/lumi.png" alt=""><p class="sbub">${tip}</p></div>`
    + boite + envs + btn), true);
}
const MIS_ICON = {kill:'icone-mis-ombres', survWave:'icone-infini', win:'icone-mis-etoile-v2', win3:'icone-mis-3etoiles', winNoLuc:'icone-mis-dodo', winFew:'icone-mis-petit', plant:'icone-mis-planter', upgrade:'icone-ameliorer', defi:'icone-defi'};
// le panneau des missions : décor peint (missions-fond-v1), trois planches, une liane qui pousse pour la progression,
// trois lanternes qui s'allument quand une mission est récupérée, un bonus quand les trois brillent
const MIS_PL = [[424, 326, 359, 293, 452, 574, 305], [819, 326, 364, 293, 846, 574, 308], [1217, 326, 362, 293, 1243, 574, 310]];   // planche x, y, l, h ; rainure x, y, l
const MIS_LANT = [[607, 743], [1000, 743], [1393, 743]];
const MIS_BONUS = 20;
const MIS_BAR = 'a';   // style de la barre de progression des missions
function showMissions(){
  curScreen = showMissions; SND.music('menu');
  const L = missions(), got = L.filter(m => m.got).length, U = v => `calc(var(--u)*${v})`;
  const plaques = L.map((m, i) => { const [x, y, w, h, gx, gy, gw] = MIS_PL[i], ok = m.p >= m.n && !m.got, f = m.n ? Math.min(1, m.p/m.n) : 0;
    const ico = IMG[MIS_ICON[m.ev]] ? MIS_ICON[m.ev] : 'icone-missions';
    const rew = m.got ? `<span class="mpr got">✓</span>`
      : `<${ok ? `button data-act="misTake" data-id="${m.id}"` : 'span'} class="mpr${ok ? ' ready' : ''}">${ic('ico2-graine', '✦', 'mpi')}<b>+${m.r}</b></${ok ? 'button' : 'span'}>`;
    const vh = Math.round(gw*83/238);
    return `<div class="mpl${ok ? ' ok' : ''}${m.got ? ' done' : ''}" style="${fxAt(x, y, w, h)}">
        <img class="mic" src="assets/img/${ico}.png" alt="">${rew}
        <p class="mtx">${esc(m.txt)}</p>
        <span class="mct">${m.p.toLocaleString('fr-FR')} / ${m.n.toLocaleString('fr-FR')}</span></div>
      <div class="mbar mbar-${MIS_BAR}${f >= 1 ? ' full' : ''}" style="${fxAt(gx + 4, gy - 17, gw - 8, 34)}"><i style="width:${(f*100).toFixed(1)}%"></i>${[1, 2, 3, 4].map(k => `<b style="left:${k*20}%"></b>`).join('')}</div>`; }).join('');
  const lant = MIS_LANT.map(([x, y], i) => i < got ? `<i class="mlg" style="${fxAt(x - 110, y - 110, 220, 220)}"></i><span class="mlon" style="${fxAt(x - 61, y - 117, 122, 194)};--d:${(-i*.7).toFixed(1)}s"><img src="assets/img/mis-lanterne-on-v2-${i + 1}.webp" alt=""></span>` : '').join('');
  const bonusOk = got >= 3 && !save.mis.bonus;
  const bonus = save.mis.bonus ? `<span class="mbon got" style="${fxAt(905, 852, 190, 74)}">✓ Bonus</span>`
    : `<${bonusOk ? 'button data-act="misBonus"' : 'span'} class="mbon${bonusOk ? ' ready' : ''}" style="${fxAt(905, 852, 190, 74)}">${ic('ico2-graine', '✦', 'mpi')}<b>+${MIS_BONUS}</b></${bonusOk ? 'button' : 'span'}>`;
  const d = new Date(), hrs = Math.max(1, Math.ceil((new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) - d)/36e5));
  const tip = L.some(m => m.p >= m.n && !m.got) ? 'Touche les graines pour les prendre !' : bonusOk ? 'Les trois lanternes brillent : prends ton bonus !'
    : got >= 3 ? 'Bravo ! Reviens demain pour de nouvelles missions.' : 'Réussis les missions pour allumer les lanternes !';
  show(fxScene('missions-fond-v7.jpg', 'fxmis2 fxcover', `<b class="stitle" style="${fxAt(762, 59, 486, 96)}">Missions du jour</b>`
    + fxBack(70, 90, 110) + fxCount(1640, 46, 320, 104)
    + `<div class="sluc" style="${fxAt(140, 40, 190)}"><img src="assets/img/lumi.png" alt=""><p class="sbub">${tip}</p></div>`
    + plaques + lant + bonus + `<p class="mtime" style="${fxAt(40, 880, 520, 60)}">Nouvelles missions dans ${hrs} h</p>`), true);
}
// icône de chaque règle du défi
const DEFI_ICO = {
  coeurs:() => '<span class="dhearts">' + '<img src="assets/img/ico2-coeur.png" alt="">'.repeat(3) + '</span>',
  vite:() => '<img class="dico" src="assets/img/icone-defi-vite.png" alt="">',
  ronces:() => '<span class="dico dron"><img src="assets/img/perso-ronce.png" alt=""></span>',
  riche:() => '<span class="dhearts">' + '<img src="assets/img/hud-rosee-v2.png" alt="">'.repeat(3) + '</span>',
  petit:() => '<img class="dico" src="assets/img/icone-mis-petit.png" alt="">',
  givre:() => '<img class="dico" src="assets/img/icone-defi-givre.png" alt="">',
};
// défi du jour : le puits (la carte du niveau se reflète dans l'eau) et le parchemin de la règle (décor defi-fond-v4, 2000 × 1000)
function showDefi(){
  curScreen = showDefi; SND.music('menu');
  const D = defiToday(), M = typeof LEVEL_MAPS !== 'undefined' && LEVEL_MAPS[`${D.g}-${D.l}`], art = M && M.art;
  const play = '<svg class="dplay" viewBox="0 0 40 44" aria-hidden="true"><path d="M8 5 L35 22 L8 39 Z" fill="#5a2e0e"/></svg>';
  const d = new Date(), hrs = Math.max(1, Math.ceil((new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) - d)/36e5));
  const tip = D.won ? 'Bravo ! Reviens demain pour un nouveau défi.' : 'Un nouveau défi t’attend !';
  show(fxScene('defi-fond-v4.jpg', 'fxdefi2 fxcover', `<b class="stitle" style="${fxAt(762, 59, 486, 96)}">Défi du jour</b>`
    + fxBack(70, 90, 110) + fxCount(1640, 46, 320, 104)
    + `<div class="sluc" style="${fxAt(140, 40, 190)}"><img src="assets/img/lumi.png" alt=""><p class="sbub">${tip}</p></div>`
    + (art ? `<div class="dwater" style="${fxAt(440, 583, 236, 92)}"><canvas class="dwcv" data-art="assets/img/${art}${imgExt(art)}"></canvas></div>` : '')
    + `<b class="dlvl" style="${fxAt(489, 750, 135, 70)}">${D.g*3 + D.l + 1}</b>`
    + `<div class="dpar" style="${fxAt(1222, 276, 470, 450)}">
        <div class="dic">${(DEFI_ICO[D.rule.id] || DEFI_ICO.coeurs)()}</div>
        <span class="dgard">${esc(GARDENS[D.g].name)} · niveau ${D.g*3 + D.l + 1}</span>
        <h3>${esc(D.rule.name)}</h3><p>${esc(D.rule.desc)}</p>
        ${D.won ? '<i class="dstamp">Réussi !</i>' : ''}</div>`
    + `<b class="drew${D.won ? ' won' : ''}" style="${fxAt(1500, 688, 170, 64)}">${D.won ? '✓' : `${ic('ico2-graine', '✦', 'drwi')}+${DEFI_GAIN}`}</b>`
    + `<button class="dgo2" data-act="defiPlay" style="${fxAt(1215, 838, 470, 104)}">${play}<b>${D.won ? 'Rejouer' : 'Relever le défi'}</b></button>`
    + `<p class="dtime" style="${fxAt(38, 780, 200, 112)}"><span>Nouveau défi</span><span>dans ${hrs} h</span></p>`), true);
  const wcv = screen.querySelector('.dwcv'); if (wcv) wellWater(wcv);
}
let giftShown = '';
// l'eau du puits : la carte du niveau vue sous l'eau (réfraction qui ondule, teinte des profondeurs, reflets de lumière, gouttes qui tombent)
let wellCaus = null;
function wellCaustics(){
  if (wellCaus) return wellCaus;
  const N = 128, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), im = x.createImageData(N, N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++){
    const u = i/N*Math.PI*2, v = j/N*Math.PI*2;
    let w = Math.sin(u*2 + Math.sin(v*3)*1.2) + Math.sin(v*2 + Math.sin(u*3 + 1)*1.2) + Math.sin((u + v)*3 + Math.sin(u - v)*1.5);
    w = Math.pow(Math.max(0, 1 - Math.abs(w)/1.1), 4);
    const k = (j*N + i)*4; im.data[k] = 210; im.data[k + 1] = 240; im.data[k + 2] = 255; im.data[k + 3] = Math.round(w*255);
  }
  x.putImageData(im, 0, 0); return wellCaus = c;
}
function wellWater(cv){
  const img = new Image(); img.src = cv.dataset.art;
  const ctx = cv.getContext('2d'), buf = document.createElement('canvas'), bx = buf.getContext('2d');
  const caus = wellCaustics(), drops = [];
  let W = 0, H = 0, t0 = performance.now(), nextDrop = 1.5;
  const frame = now => {
    if (!cv.isConnected) return;
    requestAnimationFrame(frame);
    if (!img.complete || !img.naturalWidth) return;
    const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    const w = Math.max(40, Math.round(r.width*dpr)), h = Math.max(20, Math.round(r.height*dpr));
    if (w !== W || h !== H){ W = cv.width = buf.width = w; H = cv.height = buf.height = h; }
    const t = (now - t0)/1000;
    // la carte, un peu floue (dessinée petite puis agrandie) et plus profonde qu'au bord
    const sw = img.naturalWidth*.8, sh = sw*H/W, sx = (img.naturalWidth - sw)/2 + Math.sin(t*.13)*sw*.03, sy = (img.naturalHeight - sh)/2 + Math.cos(t*.11)*sh*.03;
    bx.globalCompositeOperation = 'source-over'; bx.imageSmoothingEnabled = true;
    bx.drawImage(img, sx, sy, sw, sh, 0, 0, W, H);
    // réfraction : chaque bande horizontale glisse, puis chaque colonne, comme sous une surface qui bouge
    ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, W, H);
    const st = Math.max(2, Math.round(H/40));
    for (let y = 0; y < H; y += st){
      const ox = Math.sin(y*.09 + t*2.1)*W*.012 + Math.sin(y*.031 - t*1.3)*W*.008;
      ctx.drawImage(buf, 0, y, W, st, ox, y, W, st);
    }
    bx.clearRect(0, 0, W, H); bx.drawImage(cv, 0, 0);
    const sc = Math.max(2, Math.round(W/60));
    for (let x = 0; x < W; x += sc){
      const oy = Math.sin(x*.05 + t*1.7)*H*.02 + Math.sin(x*.017 - t*.9)*H*.012;
      ctx.drawImage(buf, x, 0, sc, H, x, oy, sc, H);
    }
    // teinte de l'eau : bleu-vert profond, plus sombre vers les parois
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = 'rgb(125,190,220)'; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over';
    let g = ctx.createRadialGradient(W*.5, H*.45, 0, W*.5, H*.5, W*.55);
    g.addColorStop(0, 'rgba(60,140,200,0)'); g.addColorStop(.6, 'rgba(15,55,105,0.18)'); g.addColorStop(1, 'rgba(4,14,40,0.8)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // reflets de lumière qui dansent au fond (deux couches qui glissent en sens contraire)
    ctx.globalCompositeOperation = 'lighter';
    const cs = W*1.1;
    for (const [a, vx, vy, al] of [[0, 9, 4, .13], [1, -7, 6, .09]]){
      ctx.globalAlpha = al; const ox = ((t*vx*dpr) % cs + cs) % cs, oy = ((t*vy*dpr) % cs + cs) % cs;
      for (let x = -cs; x < W + cs; x += cs) for (let y = -cs; y < H + cs; y += cs) ctx.drawImage(caus, x + ox + a*cs*.37, (y + oy)*.5, cs, cs*.5);
    }
    ctx.globalAlpha = 1;
    // la Lune qui se reflète à la surface, déformée par les vaguelettes
    const mx = W*.62 + Math.sin(t*.7)*W*.01, my = H*.3;
    for (let i = 0; i < 6; i++){
      const yy = my + (i - 2.5)*H*.035, ww = W*(.07 - Math.abs(i - 2.5)*.009)*(1 + Math.sin(t*3 + i*1.7)*.25);
      ctx.globalAlpha = .55 - Math.abs(i - 2.5)*.08; ctx.fillStyle = '#e8f6ff';
      ctx.beginPath(); ctx.ellipse(mx + Math.sin(t*2.5 + i*2)*W*.012, yy, ww, H*.012, 0, 0, Math.PI*2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // gouttes : des ronds qui s'agrandissent et s'effacent
    if (t > nextDrop){ drops.push({x:.2 + Math.random()*.6, y:.25 + Math.random()*.5, t}); nextDrop = t + 1.8 + Math.random()*2.5; }
    ctx.lineWidth = Math.max(1, dpr*.9);
    for (let i = drops.length - 1; i >= 0; i--){
      const d = drops[i], a = t - d.t; if (a > 2.2){ drops.splice(i, 1); continue; }
      for (const k of [0, .35]){ const aa = a - k; if (aa <= 0) continue;
        ctx.strokeStyle = `rgba(220,245,255,${(.55*(1 - aa/2.2)).toFixed(3)})`;
        ctx.beginPath(); ctx.ellipse(d.x*W, d.y*H, aa*W*.07, aa*H*.07*.42/.42*.45, 0, 0, Math.PI*2); ctx.stroke(); }
    }
    // reflet du ciel sur le haut de l'eau et ombre de la margelle
    ctx.globalCompositeOperation = 'source-over';
    g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'rgba(0,8,25,0.6)'); g.addColorStop(.18, 'rgba(140,190,240,0.12)'); g.addColorStop(.35, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,10,30,0.35)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  };
  requestAnimationFrame(frame);
}

// ——— écran des améliorations des plantes (Graines d'étoile) ———
const UP_ICO = {prix:'icone-up-prix', ronce:'icone-up-ralentit', tournesol:'icone-up-recolte', lanterne:'icone-up-brille', nuage:'icone-up-souffle', def:'icone-up-vite'};
const UP_PIC = {luciole:'<img src="assets/img/perso-luciole-v2.png" alt="">', lanterne:'<img src="assets/img/perso-lanterne.png" alt="">',
  ronce:'<img src="assets/img/perso-ronce.png" alt="">'};
// la serre : décor peint (serre-fond-v2), les plantes posées dans les pots peints, le panneau de droite rempli par le jeu
// position du pot de chaque plante : [centre x, haut du pot], en unités de la scène (2000 × 1000) ; la Luciole vole, sans pot
// chaque plante est peinte avec son pot (serre-pot-*) : [centre x, bas du pot sur la planche, hauteur] en unités de la scène ; la Luciole vole
const SERRE_POT = {ronce:[738, 468, 200], lanterne:[966, 468, 200], tournesol:[478, 681, 190], lotus:[662, 681, 185], prisme:[841, 681, 190], nuage:[1015, 681, 185],
  etoile:[500, 882, 190], gland:[733, 882, 185], sniper:[966, 882, 185]};
const SERRE_VOL = {luciole:[505, 430]};
let upSel = null, upPop = null;
function showUpgrades(){
  curScreen = showUpgrades; SND.music('menu');
  const order = Object.keys(PLANT_UNLOCK).sort((a, b) => PLANT_UNLOCK[a] - PLANT_UNLOCK[b]);
  const isOpen = t => unlockAll() || plantOpen(t);
  if (!upSel || !order.includes(upSel)) upSel = order.find(isOpen) || order[0];
  const pic = t => `assets/img/${PLANTS[t].base[0].img}.png`;
  const lvTot = t => upLv(t, 'prix') + upLv(t, 'vite');
  const U = v => `calc(var(--u)*${v})`;
  const pots = order.filter(t => SERRE_POT[t] || SERRE_VOL[t]).map((t, i) => { const o = isOpen(t), sel = t === upSel, vol = SERRE_VOL[t];
    const dots = '';
    const cls = `spot${sel ? ' sel' : ''}${o ? '' : ' lock'}${vol ? ' fly' : ''}${upPop === t ? ' pop' : ''}`;
    if (vol){ const [cx, b] = vol, ph = 165, w = 190;
      return `<button class="${cls}" data-act="upSel" data-t="${t}" aria-label="${esc(PLANTS[t].name)}" style="${fxAt(cx - w/2, b - ph, w, ph + 30)};--d:${(-i*.6).toFixed(1)}s">
        <span class="splw" style="bottom:${U(30)};height:${U(ph)}"><img class="spl" src="${pic(t)}" alt=""></span><i class="scorn"></i>${dots}${o ? '' : ic('icone-cadenas', '🔒', 'slk')}</button>`; }
    const [cx, by, ph] = SERRE_POT[t], w = 210;
    return `<button class="${cls}" data-act="upSel" data-t="${t}" aria-label="${esc(PLANTS[t].name)}" style="${fxAt(cx - w/2, by - ph - 14, w, ph + 20)};--d:${(-i*.6).toFixed(1)}s">
      <span class="splw pot" style="bottom:${U(6)};height:${U(ph)}"><img class="spl" src="assets/img/serre-pot-${t === 'gland' ? 'gland-v2' : t}.webp" alt=""></span>
      ${o ? '' : `<img class="scl" src="assets/img/serre-cloche-v1.webp" alt="" style="left:${U(0)};bottom:${U(2)};width:${U(w)};height:${U(ph + 18)}">${ic('icone-cadenas', '🔒', 'slk')}`}
      <i class="scorn"></i>${dots}</button>`; }).join('');
  const t = upSel, P = PLANTS[t], o = isOpen(t);
  const row = (key, U, ico) => {
    const k = upLv(t, key), max = k >= 3, price = UPG_PRICE[k];
    const txt = max ? `${U.v(3)} ${U.u}` : k ? `${U.v(k)} → ${U.v(k + 1)} ${U.u}` : `${U.v(1)} ${U.u}`;
    return `<div class="srow"><span class="sric"><img src="assets/img/${ico}.png" alt=""></span>
      <div class="stx"><b>${U.name}</b><span>${txt}</span></div>
      ${max ? '<span class="smax">Max</span>' : `<button class="sbuy${(save.graines || 0) < price ? ' poor' : ''}" data-act="upBuy" data-t="${t}" data-k="${key}">${ic('ico2-graine', '✦', 'sbi')}<b>${price}</b></button>`}</div>`;
  };
  const panel = `<div class="spanel" style="${fxAt(1352, 236, 512, 660)}">
      <h3>${esc(P.name)}</h3>
      <div class="sbig${o ? '' : ' off'}${upPop === t ? ' pop' : ''}"><img src="${pic(t)}" alt=""></div>
      ${o ? row('prix', UPG_PRIX, UP_ICO.prix) + row('vite', upVite(t), UP_ICO[t] || UP_ICO.def)
          : `<p class="snote">${ic('icone-cadenas', '🔒', 'slk2')}Elle arrive au niveau ${PLANT_UNLOCK[t] + 1}</p>`}
      <div class="sfoot"><i class="sfl"></i><p>Les améliorations sont gardées pour toujours.</p></div></div>`;
  const tip = o ? (lvTot(t) >= 6 ? 'Elle est au maximum, bravo !' : (save.graines || 0) >= UPG_PRICE[Math.min(upLv(t, 'prix'), upLv(t, 'vite'))] ? 'Tu peux l’améliorer !' : 'Gagne des étoiles pour avoir des graines.') : 'Celle-là, on la découvrira bientôt…';
  show(fxScene('serre-fond-v10.jpg', 'fxupg fxserre fxcover', `<b class="stitle" style="${fxAt(762, 59, 486, 96)}">La serre</b>`
    + fxBack(70, 90, 110) + fxCount(1640, 46, 320, 104)
    + `<div class="sluc" style="${fxAt(140, 40, 190)}"><img src="assets/img/lumi.png" alt=""><p class="sbub">${tip}</p></div>`
    + pots + panel), true);
  upPop = null;
}
function buyUp(t, key){
  const k = upLv(t, key), price = UPG_PRICE[k];
  if (k >= 3) return;
  if ((save.graines || 0) < price){ SND.play('error'); return toast('Pas assez de graines d’étoile', 2); }
  SND.play('buy'); save.graines -= price; (save.up[t] ||= {})[key] = k + 1; persist();
  upSel = t; upPop = t; showUpgrades(); SND.play('heal', {vol:.6});
  toast(`${PLANTS[t].name} améliorée !`, 1.6);
}
let resetArmed = false;
// réglages : un panneau de bois sur le village, interrupteurs à gauche, boutons à droite
function showSettings(){
  curScreen = showSettings; SND.music('menu'); resetArmed = false;
  const o = save.opts, on = v => v !== false;
  const row = (y, ico, txt, act, v) => `<button class="optrow${v ? ' on' : ''}" data-act="${act}" style="${fxAt(300, y, 690, 80)}" aria-pressed="${v}">
      <span class="sric2">${ico}</span><b>${txt}</b><i class="sw"><i></i></i></button>`;
  const sp = o.speed || 1;
  const rows = row(270, '♪', 'Bruitages', 'optSfx', on(o.sfx)) + row(364, '♫', 'Musique', 'optMusic', on(o.music))
    + row(458, '〰', 'Tremblements', 'optShake', on(o.shake)) + row(552, '⟳', 'Vagues automatiques', 'optAuto', !!o.auto)
    + row(646, '⚡', 'Économie de batterie', 'optLowfx', !!o.lowfx)
    + `<div class="optrow sspd" style="${fxAt(300, 740, 690, 80)}"><span class="sric2">»</span><b>Vitesse</b>
        <span class="sseg">${[1, 2, 3].map(v => `<button class="${v === sp ? 'on' : ''}" data-act="optSpeed" data-v="${v}">×${v}</button>`).join('')}</span></div>`;
  const btn = (y, cls, act, txt, id = '') => `<button class="sbtn ${cls}" data-act="${act}" ${id ? `id="${id}"` : ''} style="${fxAt(1060, y, 620, 80)}">${txt}</button>`;
  let y = 270;
  const right = btn(y, 'gold', 'replayIntro', 'Revoir l’intro') + btn(y += 94, '', 'replayStory', 'Revoir l’histoire')
    + (canInstall() ? btn(y += 94, 'mint', 'install', 'Installer l’appli') : '')
    + btn(y += 94, '', 'forceUpdate', 'Mettre à jour le jeu')
    + `<button class="optrow slim${unlockAll() ? ' on' : ''}" data-act="optUnlock" style="${fxAt(1060, y += 94, 620, 80)}"><b>Tout ouvert (démo)</b><i class="sw"><i></i></i></button>`
    + btn(y += 94, 'red', 'reset', 'Effacer ma progression', 'resetBtn');
  show(fxScene('village5-base-v3.jpg', 'fxset fxcover', `<img class="scadre" src="assets/img/cadre-titre-v3.webp" alt="" style="${fxAt(685, 31, 640, 164)}">
    <b class="stitle" style="${fxAt(762, 65, 486, 96)}">Réglages</b>${fxBack(70, 90, 110)}
    <div class="spanel" style="${fxAt(250, 225, 1500, 690)}"></div>${rows}${right}
    <p class="sver" style="${fxAt(1060, 846, 620, 40)}">Lumi TD · version ${APP_VERSION}</p>`), true);
}
// Statistiques, d'après la maquette (1846 × 852) : 8 cases, puis les records de la Survie (Le Grand Jardin, par difficulté)
function showStats(){
  curScreen = showStats; SND.music('menu');
  const st = save.stats, stars = Object.values(save.camp).reduce((a, b) => a + b, 0), fr = v => (v || 0).toLocaleString('fr-FR');
  const tiles = [['ombre-brume-da3', fr(st.kills), 'Ombres dissipées'], ['icone-mis-planter', fr(st.plants), 'Plantes plantées'],
    ['icone-ameliorer', fr(st.upgrades), 'Améliorations'], ['icone-mis-ombres', fr(st.waves), 'Vagues repoussées'],
    ['icone-trophee', fr(st.wins), 'Niveaux gagnés'], ['icone-mis-3etoiles', `${stars} / ${GARDENS.length*9}`, 'Étoiles'],
    ['ombre-eclipse-da3', fr(st.bosses), 'Éclipses vaincues'], ['icone-infini', fr(maxBest()), 'Record Survie']];
  const CX = [180, 560, 932, 1308], CY = [185, 325];
  const cards = tiles.map(([img, v, k], i) => {
    const x = CX[i % 4], y = CY[i >> 2];
    return `<img class="sico${img.startsWith('ombre') ? ' glow' : ''}" src="assets/img/${img}.png" alt="" style="${fxAt(x + 14, y + 6, 106, 106)}">`
      + `<b class="snum" style="left:calc(var(--u)*${x + 134});top:calc(var(--u)*${y + 41})">${v}</b>`
      + `<span class="slab" style="left:calc(var(--u)*${x + 134});top:calc(var(--u)*${y + 84})">${k}</span>`;
  }).join('');
  const DI = {facile:'icone-feuille', normal:'icone-fleur-v2', difficile:'icone-lotus'}, COLX = [925, 1212, 1498];
  const head = `<span class="sth" style="left:calc(var(--u)*246);top:calc(var(--u)*560)"><img src="assets/img/icone-carte.png" alt="">Jardin</span>`
    + Object.entries(DIFFS).map(([k, D], i) => `<span class="sth c" style="left:calc(var(--u)*${COLX[i]});top:calc(var(--u)*560)"><img src="assets/img/${DI[k]}.png" alt="">${D.name}</span>`).join('');
  const row = `<img class="sthumb" src="assets/img/${SURVIVAL_MAP.art}${imgExt(SURVIVAL_MAP.art)}" alt="" style="${fxAt(232, 638, 128, 62)}">`
    + `<span class="srow" style="left:calc(var(--u)*388);top:calc(var(--u)*669)">${esc(SURVIVAL_MAP.name)}</span>`
    + Object.keys(DIFFS).map((d, i) => { const b = save.best[`grand-${d}`] || 0;
      return `<span class="sval${b ? '' : ' none'}" style="left:calc(var(--u)*${COLX[i]});top:calc(var(--u)*669)">${b ? `${b} <small>vague${b > 1 ? 's' : ''}</small>` : '—'}</span>`; }).join('');
  show(fxScene('stats-v1.jpg', 'fxstats', fxBack(205, 104, 92)
    + `<b class="stit" style="left:calc(var(--u)*290);top:calc(var(--u)*102)">Statistiques</b>`
    + endSpr('e-luc', 1000, 6, 152, '<i class="hglow"></i><img src="assets/img/perso-luciole-v2.png" alt="">')
    + endSpr('e-lan', 1170, 14, 168, '<img src="assets/img/perso-lanterne.png" alt="">')
    + endSpr('e-ron', 1326, 24, 156, '<img src="assets/img/perso-ronce.png" alt="">')
    + endSpr('e-omb', 1490, 0, 108, '<img src="assets/img/perso-ombre.png" alt="">')
    + cards + `<b class="sban" style="left:calc(var(--u)*922);top:calc(var(--u)*496)">Records de Survie</b>` + head + `<i class="sline" style="${fxAt(226, 585, 1394, 3)}"></i>` + row), true);
}
// la vitrine : décor peint (trophees-fond-v4), un trophée posé sur chaque coussin, le panneau de droite rempli par le jeu
// centre x de chaque colonne et haut des coussins de chaque étagère, en unités de la scène (2000 × 1000)
const TR_X = [431, 591, 751, 910], TR_Y = [440, 616, 783], TR_H = 132;
let trSel = null;
function showTrophies(){
  curScreen = showTrophies; SND.music('menu');
  const got = t => !!save.trophies[t.id], n = TROPHIES.filter(got).length;
  if (!trSel || !TROPHIES.some(t => t.id === trSel)) trSel = (TROPHIES.find(got) || TROPHIES[0]).id;
  const T = TROPHIES.find(t => t.id === trSel), g = got(T);
  const slots = TROPHIES.map((t, i) => { const cx = TR_X[i % 4], y = TR_Y[Math.floor(i/4)], w = 150;
    return `<button class="tslot${got(t) ? ' got' : ''}${t.id === trSel ? ' sel' : ''}" data-act="trSel" data-t="${t.id}" aria-label="${esc(t.name)}" style="${fxAt(cx - w/2, y - TR_H - 6, w, TR_H + 40)};--d:${(-i*.45).toFixed(2)}s">
      <span class="splw"><img class="tspr" src="assets/img/troph-${t.id}${t.id === 'eclats' ? '-v2' : ''}.webp" alt=""></span><i class="scorn"></i></button>`; }).join('')
    + `<span class="tslot deco" style="${fxAt(TR_X[3] - 75, TR_Y[2] - TR_H - 6, 150, TR_H + 40)}"><span class="splw"><img class="tspr" src="assets/img/troph-deco.webp" alt=""></span></span>`;
  const when = g ? new Date(save.trophies[T.id]) : null;
  const tip = n === TROPHIES.length ? 'Tu as tous les trophées !' : n ? 'Touche un trophée !' : 'Gagne ton premier trophée !';
  show(fxScene('trophees-fond-v4.jpg', 'fxtroph fxcover', `<b class="stitle" style="${fxAt(762, 59, 486, 96)}">Trophées</b>`
    + fxBack(70, 90, 110)
    + `<div class="fxcount" style="${fxAt(1640, 46, 320, 104)}"><img class="fxci" src="assets/img/troph-max.webp" alt=""><b>${n} / ${TROPHIES.length}</b></div>`
    + `<div class="sluc" style="${fxAt(140, 40, 190)}"><img src="assets/img/lumi.png" alt=""><p class="sbub">${tip}</p></div>`
    + slots
    + `<div class="tpan${g ? ' got' : ''}" style="${fxAt(1350, 236, 500, 640)}">
        <div class="tbig"><img src="assets/img/troph-${T.id}${T.id === 'eclats' ? '-v2' : ''}.webp" alt=""></div>
        <h3>${esc(T.name)}</h3><i class="tline"></i><p>${esc(T.desc)}</p>
        <b class="tstate">${g ? `Gagné le ${when.getDate()}/${when.getMonth() + 1}` : 'Pas encore gagné'}</b></div>`), true);
}
const CAMP_COL = ['#7ad62a', '#ffc83d', '#5fb8ff', '#7fe3d2', '#b98cf5', '#c8a26a', '#9fe3ff', '#5fd8a8', '#ff9ad6', '#d040ff'];
const CAMP_ICO = [['icone-fleur-v2', '🌼'], ['luciole-1-da3', '✨'], ['icone-lotus', '🪷'], ['icone-feuille', '🍃'], ['icone-croissant', '🌙'],
  ['icone-feuille', '🍃'], ['ico2-etoile', '❄️'], ['icone-lotus', '🪷'], ['nuage-1-da3', '☁️'], ['ombre-roi-da3', '👑']];
const CAMP_SHORT = ['Le Potager<br>de Mamie', 'Le Verger<br>des Lucioles', 'Le Jardin<br>d’Eau', 'La Serre<br>de Cristal', 'Le Jardin<br>de la Lune'];
// points des niveaux sur la carte de la campagne, en % de l'illustration (5403 x 852, faite d'après les 4 maquettes)
// le point de chaque bulle est le centre de son dôme ; la Lune (15) et le château (30) sont eux-mêmes les boutons
const MAP_W = 5521, MAP_H = 852, PM = (x, y) => [x/MAP_W*100, y/MAP_H*100];
const MOON_I = 14, CASTLE_I = 29;
const WORLD = [[301,441],[200,535],[389,593],[494,448],[597,399],[826,391],[939,425],[996,514],[1117,553],[1367,549],[1474,446],[1595,398],[1746,389],[1881,339],[1794,190],[2361,462],[2517,573],[2679,517],[3032,548],[3300,502],[3718,426],[3871,500],[4129,558],[4416,461],[4555,353],[4659,309],[4749,178],[4964,344],[5075,372],[5314,334]].map(([x, y]) => PM(x, y));
let worldPick = null, worldAnim = 0;
// ouverture de la campagne : l'écran de chargement habituel (logo et barre) pendant que la grande carte se charge
function openCampaign(){
  showLoader(LOAD_TIPS[Math.floor(Math.random()*LOAD_TIPS.length)]);
  const t0 = performance.now(), one = src => new Promise(res => { const im = new Image(); im.onload = im.onerror = () => res(); im.src = src; });
  Promise.race([Promise.all([one('assets/img/campagne-v2.jpg'), needImages(['da-bulle-verte-v2', 'da-bulle-verrou', 'cadenas-or', 'lumi'], .1, .95)]), new Promise(r => setTimeout(r, 12000))]).then(() => {
    setLoader(1);
    setTimeout(() => { showCampaign(); requestAnimationFrame(() => requestAnimationFrame(hideLoader)); }, Math.max(150, 700 - (performance.now() - t0)));
  });
}
// la révélation : le Roi Cauchemar surgit des nuages, puis les nuages s'ouvrent sur les niveaux 16 à 30
const CIEL_LINES = [['Lumi', 'Les nuages tremblent… Quelqu’un arrive !'],
  ['Roi Cauchemar', 'Ha ha ha ! Petite lumière… Tu as sauvé la Lune, bravo.'],
  ['Roi Cauchemar', 'Mais derrière ces nuages, c’est MON royaume. Mes ombres t’attendent !'],
  ['Lumi', 'Je n’ai pas peur de toi ! On va rallumer toutes les étoiles !']];
function cielReveal(sc){
  const wm = screen.querySelector('.wmap'), cl = wm && wm.querySelector('.wclouds'); if (!cl || wm.querySelector('.ciel')) return;
  const box = sc.firstElementChild; sc.scrollTo({left:Math.max(0, .40*box.offsetWidth - sc.clientWidth*.2), behavior:'smooth'});
  SND.music('boss'); SND.play('thunder'); SND.play('bossAppear', {delay:1.3});
  const ov = document.createElement('div'); ov.className = 'ciel';
  ov.innerHTML = `<div class="cdark"></div><img class="cbolt b1" src="assets/img/fx-eclair.png" alt=""><img class="cbolt b2" src="assets/img/fx-eclair.png" alt="">
    <div class="croi"><img src="assets/img/ombre-roi-da3-hd.png" alt=""></div><div class="cflash"></div>
    <div class="cfoot"><div class="cbub"><b class="cwho"></b><p class="ctxt"></p></div><button class="cnext">Suivant</button></div>`;
  wm.appendChild(ov);
  let i = -1;
  const next = () => {
    i++;
    if (i >= CIEL_LINES.length){ end(); return; }
    const [who, t] = CIEL_LINES[i];
    ov.classList.toggle('roi', who !== 'Lumi');
    ov.querySelector('.cwho').textContent = who; ov.querySelector('.ctxt').textContent = t;
    ov.querySelector('.cnext').textContent = i === CIEL_LINES.length - 1 ? 'On y va !' : 'Suivant';
    ov.querySelector('.cbub').classList.remove('pop'); void ov.offsetWidth; ov.querySelector('.cbub').classList.add('pop');
    SND.play(who !== 'Lumi' ? 'dim' : 'blip');
  };
  const end = () => {
    ov.classList.add('out'); SND.play('smoke');
    setTimeout(() => { cl.classList.add('open'); SND.play('rise'); }, 700);
    setTimeout(() => { save.seen.ciel2 = 1; persist(); worldPick = MOON_I + 1; showCampaign(); }, 3200);
  };
  ov.querySelector('.cnext').onclick = e => { e.stopPropagation(); SND.play('tap'); next(); };
  setTimeout(() => { ov.classList.add('go'); next(); }, 1900);
}
function showCampaign(){
  curScreen = showCampaign; SND.music('menu');
  const nodes = WORLD.map(([x, y], i) => ({x, y, g:Math.floor(i/3), l:i%3, i}));
  const cloudy = !save.seen.ciel2;   // la 2e moitié du monde (niveaux 16 à 30) reste sous les nuages jusqu'à la révélation
  const open = n => levelOpen(n.g, n.l) && !(cloudy && n.i > MOON_I);
  let last = 0; nodes.forEach(n => { if (levelReached(n.g, n.l)) last = n.i; });   // la luciole reste à ta vraie progression
  if (worldPick == null || !open(nodes[worldPick])) worldPick = last;
  const total = nodes.reduce((a, n) => a + starsOf(n.g, n.l), 0);
  show(`<div class="wmap">
    <div class="wscroll"><div class="wbox">
      <img class="wbg" src="assets/img/campagne-v2.jpg" alt="">
      ${nodes.filter(n => !(cloudy && n.i > MOON_I)).map(n => { const o = open(n), st = starsOf(n.g, n.l);
        if (n.i === MOON_I || n.i === CASTLE_I)   // pas de bulle au sol : on touche la Lune ou la porte du château, avec le numéro du niveau (un cadenas tant qu'il est fermé)
          return `<button class="wnode moon${n.i === CASTLE_I ? ' castle' : ''}${o ? '' : ' off'}" data-act="wpick" data-i="${n.i}" style="left:${n.x}%;top:${n.y}%" aria-label="Niveau ${n.i + 1}"${o ? '' : ' disabled'}><b class="wnum">${o ? n.i + 1 : ic('cadenas-or', '🔒', 'wlock')}</b>${o ? `<span class="wst">${starTxt(st)}</span>` : ''}</button>`;
        return `<button class="wnode${o ? '' : ' off'}" data-act="wpick" data-i="${n.i}" style="left:${n.x}%;top:${n.y}%;--c:${CAMP_COL[n.g]}"${o ? '' : ' disabled'}>
          <span class="wdome">${o ? `<i>${n.i + 1}</i>` : ic('icone-cadenas', '🔒', 'lockico')}</span>
          ${o ? `<span class="wst">${starTxt(st)}</span>` : ''}</button>`; }).join('')}
      ${cloudy ? `<div class="wclouds" data-act="cielTap"><img src="assets/img/campagne-nuages-v2.webp" alt=""><img class="wcl c1" src="assets/img/campagne-nuages-c1.webp" alt=""><img class="wcl c2" src="assets/img/campagne-nuages-c2.webp" alt="">${[[12, 0, 1], [38, -21, 2], [63, -9, 1], [84, -33, 2]].map(([t, d, k]) => `<img class="wvol" src="assets/img/campagne-volute-${k}.webp" alt="" style="top:${t}%;--d:${d}s">`).join('')}${Array.from({length:14}, (_, i) => `<i class="wtw" style="left:${8 + (i*37) % 90}%;top:${6 + (i*53) % 86}%;--d:${(-i*.7).toFixed(1)}s"></i>`).join('')}</div>` : ''}
      <img class="wlumi" src="assets/img/lumi.png" alt="">
    </div></div>
    <div class="chead"><button class="cback" data-act="menu" aria-label="Retour"><img class="bico" src="assets/img/da-retour.png" alt=""></button><h2 class="ctitle">Campagne</h2></div>
    <div class="wstars"><img class="ico" src="assets/img/ico2-etoile.png" alt=""><span>${total} / ${nodes.length*3}</span><i class="wsep"></i><img class="ico" src="assets/img/ico2-graine.png" alt=""><span>${(save.graines || 0).toLocaleString('fr-FR')}</span></div>
    <div class="wbar"></div>
  </div>`, true);
  const sc = screen.querySelector('.wscroll'), lumi = screen.querySelector('.wlumi');
  startWorldFX(sc.firstElementChild);
  // se promener sur la carte : glisser avec la souris, avec un peu d'élan
  let drag = null, moved = false, vel = 0, glide = 0;
  sc.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button) return;
    cancelAnimationFrame(glide); drag = {x:e.clientX, s:sc.scrollLeft, t:performance.now(), lx:e.clientX}; moved = false; vel = 0;
  });
  addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x; if (Math.abs(dx) > 6) moved = true;
    if (moved){ sc.classList.add('drag'); sc.scrollLeft = drag.s - dx; const now = performance.now(); vel = (drag.lx - e.clientX)/Math.max(1, now - drag.t)*16; drag.lx = e.clientX; drag.t = now; }
  });
  addEventListener('pointerup', () => {
    if (!drag) return; drag = null; sc.classList.remove('drag');
    const go = () => { if (Math.abs(vel) < .5 || !sc.isConnected) return; sc.scrollLeft += vel; vel *= .93; glide = requestAnimationFrame(go); };
    go();
  });
  sc.addEventListener('click', e => { if (moved){ e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
  sc.addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)){ sc.scrollLeft += e.deltaY; e.preventDefault(); } }, {passive:false});
  const at = i => [nodes[i].x, nodes[i].y];
  const place = ([x, y]) => { lumi.style.left = x + '%'; lumi.style.top = y + '%'; };
  const show_ = (i, smooth) => { const box = sc.firstElementChild, x = nodes[i].x/100*box.offsetWidth - sc.clientWidth*.42; sc.scrollTo({left:Math.max(0, x), behavior:smooth ? 'smooth' : 'auto'}); };
  place(at(worldPick)); requestAnimationFrame(() => show_(worldPick, false));
  if (cloudy && starsOf(4, 2) > 0){ setTimeout(() => cielReveal(sc), 700); }
  else if (!campIntro()){ let gNew = 0; for (let g = 0; g < 10; g++) if (gardenOpen(g)) gNew = g; worldIntro(gNew); }
  const bar = () => {
    const n = nodes[worldPick], G = GARDENS[n.g], [im, em] = CAMP_ICO[n.g];
    screen.querySelector('.wbar').innerHTML = `
      <span class="wico">${ic(im, em, 'nico')}</span>
      <b class="wname">${esc(G.name)}</b>
      <span class="wst big">${starTxt(starsOf(n.g, n.l))}</span>
      <i class="wsep"></i>
      <button class="wplay" data-act="level" data-g="${n.g}" data-l="${n.l}">Jouer</button>`;
    screen.querySelectorAll('.wnode').forEach(b => b.classList.toggle('sel', +b.dataset.i === worldPick));
  };
  bar();
  worldMove = i => {
    if (i === worldPick){ playLevel(nodes[i].g, nodes[i].l); return; }
    const from = worldPick, dir = Math.sign(i - from), path = [];
    for (let k = from; k !== i; k += dir){ const a = at(k), b = at(k + dir); for (let t = 0; t < 1; t += .1) path.push([a[0] + (b[0] - a[0])*t, a[1] + (b[1] - a[1])*t]); }
    path.push(at(i));
    worldPick = i; bar(); show_(i, true);
    const id = ++worldAnim, dur = Math.min(1800, 300*Math.abs(i - from)), t0 = performance.now();
    lumi.classList.toggle('flip', dir < 0);
    const step = now => {
      if (id !== worldAnim || !lumi.isConnected) return;
      const p = Math.min(1, (now - t0)/dur), e = p < .5 ? 2*p*p : 1 - (-2*p + 2)**2/2;
      place(path[Math.min(path.length - 1, Math.round(e*(path.length - 1)))]);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  worldGarden = g => {
    if (!gardenOpen(g)){ toast('Termine le jardin d’avant pour ouvrir celui-ci', 2.2); return; }
    let k = g*3; for (let l = 0; l < 3; l++) if (levelOpen(g, l)) k = g*3 + l;
    if (k !== worldPick) worldMove(k); else show_(k, true);
  };
}
let worldGarden = () => {};
// les décors d'histoire qui ont une version animée, et la vidéo d'éveil de chaque monde
const STORY_VIDS = [];   // vidéos d'histoire retirées : images fixes
const WORLD_VIDS = [];   // vidéos d'entrée de monde retirées
// vidéo d'introduction, une seule fois, à la première ouverture de la campagne ; textes, dialogues et bruitages ajoutés par le jeu
// [début, fin, qui parle ('' = narrateur), texte]
const INTRO_CAP = [[0.4, 4.0, '', 'Une nuit, tout était calme au jardin…'], [4.7, 8.3, '', '…quand la Grande Éclipse avala la lumière de la Lune.'],
  [9.0, 10.9, '', 'Ses petites ombres envahirent les jardins.'], [11.0, 12.7, 'ombres', 'Hi hi hi ! Fini, la lumière !'],
  [13.3, 15.0, 'lumi', 'Oh non… le jardin de Mamie !'], [15.1, 17.0, 'lumi', 'Je ne vais pas me laisser faire !'],
  [17.6, 21.2, '', 'Lumi partit retrouver les éclats de lune…'], [21.9, 24.0, 'lumi', 'Tu viens m’aider ?'],
  [24.1, 26.5, 'lumi', 'Plante des lumières et sauve les jardins !']];
// bruitages : [temps, son, volume, vitesse]
const INTRO_SFX = [[0.3, 'grillon', .7], [1.6, 'grillon', .5], [3.0, 'grillon', .6], [4.5, 'dim', .9], [5.2, 'smoke', .6, .8], [6.9, 'thunder', .55],
  [7.1, 'flash', .9], [7.25, 'star', .8], [7.5, 'rise', .5, 1.3], [8.9, 'smoke', .8], [9.6, 'nuage', .6, .8], [10.4, 'dim', .6],
  [11.0, 'leak', .7, .7], [14.6, 'luciole', .8], [15.6, 'heal', .7], [16.3, 'rise', .7], [17.5, 'luciole', .6], [18.6, 'etoile', .5],
  [20.2, 'luciole', .5], [21.6, 'dew', .7], [22.0, 'joy', .6], [24.2, 'reward', .8]];
function campIntro(){
  if (save.seen.introCamp) return false;
  save.seen.introCamp = 1; persist();
  const ov = document.createElement('div'); ov.className = 'wvid wintro';
  ov.innerHTML = `<video src="assets/video/intro-campagne-v2.mp4" autoplay muted playsinline disablepictureinpicture preload="auto"></video>
    <p class="wcap"></p><button class="btn ghost wvskip">Passer</button>`;
  const v = ov.querySelector('video'), cap = ov.querySelector('.wcap'); let cur = -1, sfx = 0, last = 0, talk = null;
  const voice = (who, txt) => {   // petite voix en « blips », comme un jeu de Nintendo
    clearInterval(talk); let n = Math.min(26, Math.ceil(txt.length/2.2));
    talk = setInterval(() => { if (--n < 0 || !ov.isConnected) return clearInterval(talk); SND.play('blip', {vol:.55, rate:who === 'ombres' ? .55 + Math.random()*.1 : 1.5 + Math.random()*.35}); }, 70);
  };
  v.addEventListener('timeupdate', () => { const t = v.currentTime;
    if (t < last - .5) sfx = 0; last = t;
    while (sfx < INTRO_SFX.length && INTRO_SFX[sfx][0] <= t){ const [, n, vol, rate] = INTRO_SFX[sfx++]; if (t - INTRO_SFX[sfx - 1][0] < .6) SND.play(n, {vol, rate}); }
    const i = INTRO_CAP.findIndex(([a, b]) => t >= a && t < b);
    if (i !== cur){ cur = i; cap.classList.remove('on'); clearInterval(talk);
      if (i >= 0) setTimeout(() => { const [, , who, txt] = INTRO_CAP[i]; if (cur !== i) return;
        cap.className = 'wcap' + (who ? ' talk ' + who : '');
        cap.innerHTML = (who ? `<b>${who === 'lumi' ? 'Lumi' : 'Les Ombres'}</b>` : '') + `<span>${esc(txt)}</span>`;
        requestAnimationFrame(() => cap.classList.add('on')); if (who) voice(who, txt); }, 160); } });
  const end = () => { if (!ov.isConnected) return; clearInterval(talk); ov.classList.add('out'); setTimeout(() => ov.remove(), 600); if (curScreen === showCampaign) SND.music('menu'); };
  v.addEventListener('ended', end); v.addEventListener('error', end); ov.querySelector('.wvskip').addEventListener('click', e => { e.stopPropagation(); end(); });
  let guard = setTimeout(end, 6000); v.addEventListener('playing', () => { clearTimeout(guard); guard = setTimeout(end, 32000); }, {once:true});   // sécurité : jamais bloquée
  screen.appendChild(ov); SND.music('histoire');
  const p = v.play(); if (p && p.catch) p.catch(end);
  return true;
}
function worldIntro(g){
  const vu = save.vidW || [];
  if (!WORLD_VIDS[g] || vu.includes(g)) return;
  save.vidW = [...vu, g]; persist();
  const ov = document.createElement('div'); ov.className = 'wvid';
  ov.innerHTML = `<video src="assets/video/monde-${WORLD_VIDS[g]}.mp4" autoplay muted playsinline disablepictureinpicture></video>
    <div class="wvtxt"><small>Nouveau jardin</small><b>${esc(GARDENS[g].name)}</b></div><button class="btn ghost wvskip">Passer</button>`;
  const v = ov.querySelector('video');
  const end = () => { if (!ov.isConnected) return; ov.classList.add('out'); setTimeout(() => ov.remove(), 600); };
  v.addEventListener('ended', end); v.addEventListener('error', end); ov.querySelector('.wvskip').addEventListener('click', e => { e.stopPropagation(); end(); });
  setTimeout(end, 9000);   // sécurité : la vidéo ne bloque jamais la carte
  screen.appendChild(ov); SND.play('open');
  const p = v.play(); if (p && p.catch) p.catch(end);
}

// ——— vie de la carte du monde : lumières, eau, feuilles, lucioles, étoiles ———
const WFX = {
  lights:[[5310,152,30,'#ffcf6a'],[5357,157,22,'#ffcf6a'],[5228,178,27,'#ffcf6a'],[1794,190,36,'#ffcf6a'],[5410,212,27,'#ffcf6a'],[228,211,18,'#ffcf6a'],[5146,227,24,'#ffcf6a'],[1117,231,46,'#ffcf6a'],[5491,248,21,'#ffcf6a'],[1121,272,46,'#ffcf6a'],[5396,289,28,'#ffcf6a'],[1329,293,25,'#ffcf6a'],[1476,293,25,'#ffcf6a'],[5088,301,20,'#ffcf6a'],[330,312,34,'#ffcf6a'],[83,318,18,'#ffcf6a'],[104,319,18,'#ffcf6a'],[82,343,18,'#ffcf6a'],[105,344,18,'#ffcf6a'],[5314,346,45,'#ffcf6a'],[3615,380,28,'#ffcf6a'],[226,392,46,'#ffcf6a'],[3450,405,30,'#ffcf6a'],[253,409,36,'#ffcf6a'],[3564,421,37,'#ffcf6a'],[3520,430,46,'#ffcf6a'],[3491,448,21,'#ffcf6a'],[5063,456,29,'#ffcf6a'],[5085,456,28,'#ffcf6a'],[5261,462,31,'#ffcf6a'],[5284,461,27,'#ffcf6a'],[2305,614,32,'#ffcf6a'],[2324,615,34,'#ffcf6a'],[2344,614,33,'#ffcf6a'],[689,651,42,'#ffcf6a'],[1240,381,32,'#e0a8ff'],[5406,404,21,'#e0a8ff'],[5409,442,24,'#e0a8ff'],[1500,611,39,'#e0a8ff'],[1482,624,28,'#e0a8ff'],[1542,628,26,'#e0a8ff']]
    .map(([x, y, r, c]) => [...PM(x, y), r/8.52, c]),
  moons:[[4369,59,48],[3065,55,46],[1003,67,52]].map(([x, y, r]) => [...PM(x, y), r/8.52]),
  smoke:[-999, -999],   // la fumée de la cheminée est déjà peinte sur la nouvelle carte
};
function startWorldFX(box){
  const cv = document.createElement('canvas'); cv.className = 'wfx'; box.insertBefore(cv, box.querySelector('.wnode'));
  const x = cv.getContext('2d'), R = Math.random, t0 = performance.now();
  let w = 0, h = 0, dpr = 1;
  const size = () => { w = box.offsetWidth; h = box.offsetHeight; dpr = Math.min(1.5, devicePixelRatio || 1); cv.width = w*dpr; cv.height = h*dpr; };
  size();
  const X = p => p/100*w, Y = p => p/100*h;
  const leaves = Array.from({length:26}, () => ({x:R()*100, y:R()*100, s:.6 + R()*.8, r:R()*6, v:.6 + R()*.8, ph:R()*6, c:['#7fd65a','#a8e26a','#ff9ad6','#c89cff','#f7c96a'][R()*5|0]}));
  const flies = Array.from({length:34}, () => ({x:R()*100, y:20 + R()*60, ph:R()*6, sp:.4 + R()*.6}));
  let shoot = null, nextShoot = 1.5;
  const leafImg = new Image(), leafBg = new Image(); if (CAMP_LEAVES.length){ leafImg.src = 'assets/img/campagne-feuilles-v1.webp'; leafBg.src = 'assets/img/campagne-feuilles-fond-v1.webp'; }
  const glow = (cx, cy, r, col, a) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = a; x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); };
  let last = t0;
  const frame = now => {
    if (!cv.isConnected) return;
    if (box.offsetWidth !== w || box.offsetHeight !== h) size();
    const t = (now - t0)/1000, dt = Math.min(.05, (now - last)/1000); last = now;
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h);
    // grandes feuilles des arbres qui bougent au vent : le fond peint derrière, puis les feuilles découpées en fines colonnes qui ondulent
    if (leafImg.complete && leafImg.naturalWidth && leafBg.complete && leafBg.naturalWidth){
      const u = w/MAP_W, cw = 4; x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
      for (const [lx, ly, lw, lh, sy, fy] of CAMP_LEAVES){
        x.drawImage(leafBg, 0, fy, lw/2, lh/2, lx*u, ly*u, lw*u, lh*u);
        for (let cx = 0; cx < lw; cx += cw){
          const gx = lx + cx, ph = t*1.1 - gx*.021, gust = .6 + .4*Math.sin(t*.37 + gx*.002);
          const dx = (4*Math.sin(ph) + 1.5*Math.sin(t*2.3 - gx*.05))*gust, dy = 1.6*Math.sin(ph*1.3 + 1)*gust;
          const sw = Math.min(cw + 1, lw - cx);
          x.drawImage(leafImg, cx, sy, sw, lh, (gx + dx)*u, (ly + dy)*u, sw*u, lh*u);
        }
      }
    }
    x.globalCompositeOperation = 'lighter';
    // lune qui respire
    WFX.moons.forEach(([mx, my, mr], k) => glow(X(mx), Y(my), Y(mr)*2.2, 'rgba(200,220,255,.55)', .55 + .2*Math.sin(t*.8 + k*2)));
    // eau : cascades qui coulent, écume au pied, reflets qui scintillent, petits ronds
    { const u = w/MAP_W, Wd = CAMP_WATER; x.globalCompositeOperation = 'lighter'; x.lineCap = 'round';
      drawFalls(x, Wd.c, u, 0, 0); x.globalCompositeOperation = 'lighter';
      for (let i = 0; i < Wd.g.length; i += 2){
        const ph = i*1.618, a = Math.pow(Math.max(0, Math.sin(t*(.7 + (i % 7)*.13) + ph)), 2)*.85; if (a < .03) continue;
        const gx = Wd.g[i]*u + Math.sin(t*.6 + ph)*2*u, gy = Wd.g[i+1]*u, gw = (4 + (i % 5)*1.2)*u*(.7 + .3*a);
        x.globalAlpha = a*.55; x.fillStyle = '#7fc8ff'; x.beginPath(); x.ellipse(gx, gy, gw*1.6, gw*.55, 0, 0, 7); x.fill();
        x.globalAlpha = a; x.fillStyle = '#f2fbff'; x.beginPath(); x.ellipse(gx, gy, gw, gw*.28, 0, 0, 7); x.fill();
      }
      for (let i = 0; i < Wd.r.length; i += 2){
        const per = 3.5 + (i % 9)*.6, k = ((t + i*.77) % per)/2.2; if (k >= 1) continue;
        const rr = (5 + k*24)*u; x.globalAlpha = (1 - k)*.6; x.strokeStyle = '#e4f6ff'; x.lineWidth = Math.max(1, 2*u);
        x.beginPath(); x.ellipse(Wd.r[i]*u, Wd.r[i+1]*u, rr, rr*.42, 0, 0, 7); x.stroke();
      }
      x.globalAlpha = 1; }
    // fumée de la cheminée de la maison
    { const u = w/MAP_W; smokePuffs(x, WFX.smoke[0]*u, WFX.smoke[1]*u, 3*u, 36, -.4); x.globalCompositeOperation = 'lighter'; x.globalAlpha = 1; }
    // étoile filante
    nextShoot -= dt;
    if (!shoot && nextShoot <= 0){ shoot = {x:10 + R()*70, y:1 + R()*6, vx:(R() < .5 ? -1 : 1)*(28 + R()*18), vy:9 + R()*6, life:0}; nextShoot = 3 + R()*5; }
    if (shoot){
      shoot.life += dt; shoot.x += shoot.vx*dt*(h/w)*3; shoot.y += shoot.vy*dt;
      const hx = X(shoot.x), hy = Y(shoot.y), tx = hx - shoot.vx*h*.006, ty = hy - shoot.vy*h*.006;
      const g = x.createLinearGradient(hx, hy, tx, ty); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(160,190,255,0)');
      x.globalAlpha = Math.max(0, 1 - shoot.life/1.2); x.strokeStyle = g; x.lineWidth = h*.006; x.lineCap = 'round';
      x.beginPath(); x.moveTo(hx, hy); x.lineTo(tx, ty); x.stroke();
      glow(hx, hy, h*.02, 'rgba(255,255,255,1)', x.globalAlpha);
      if (shoot.life > 1.2) shoot = null;
    }
    // lumières qui s'allument une par une puis vacillent
    WFX.lights.forEach(([lx, ly, r, c], i) => {
      const on = Math.min(1, Math.max(0, (t - .25 - i*.12)/.5));
      if (!on) return;
      const fl = .72 + .14*Math.sin(t*7.3 + i*2.1) + .1*Math.sin(t*13.1 + i) ;
      const pop = on < 1 ? 1 + .6*Math.sin(on*Math.PI) : 1;
      glow(X(lx), Y(ly), Y(r)*1.25*pop, c, on*fl*.75);
      glow(X(lx), Y(ly), Y(r)*.35, 'rgba(255,255,230,1)', on*fl*.55);
    });
    x.globalCompositeOperation = 'lighter';
    // lucioles qui se promènent
    for (const f of flies){
      f.x += Math.cos(t*f.sp + f.ph)*dt*.9; f.y += Math.sin(t*f.sp*1.3 + f.ph*2)*dt*.7;
      if (f.x < 0) f.x += 100; if (f.x > 100) f.x -= 100;
      const a = .3 + .7*Math.max(0, Math.sin(t*2.2 + f.ph*3));
      glow(X(f.x), Y(f.y), h*.022, 'rgba(255,230,110,1)', a*.7);
      glow(X(f.x), Y(f.y), h*.005, 'rgba(255,255,220,1)', a);
    }
    // feuilles et pétales portés par le vent
    x.globalCompositeOperation = 'source-over';
    for (const l of leaves){
      l.x += (2.2*l.v + Math.sin(t*1.3 + l.ph)*1.5)*dt*(h/w)*3; l.y += (3.2*l.v + Math.cos(t*1.7 + l.ph)*2)*dt; l.r += dt*(1.2 + l.v);
      if (l.y > 104 || l.x > 104){ l.y = -4 - R()*20; l.x = R()*100 - 10; }
      const cx = X(l.x), cy = Y(l.y), sz = h*.011*l.s;
      x.save(); x.translate(cx, cy); x.rotate(l.r); x.scale(1, .45 + .55*Math.abs(Math.sin(l.r*1.3)));
      x.globalAlpha = .85; x.fillStyle = l.c; x.beginPath(); x.ellipse(0, 0, sz, sz*.5, 0, 0, 7); x.fill();
      x.globalAlpha = .35; x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(-sz*.25, -sz*.12, sz*.4, sz*.15, 0, 0, 7); x.fill();
      x.restore();
    }
    x.globalAlpha = 1;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
let worldMove = () => {};
function drawThumb(c, g){
  const keep = MAP, kw = W, kh = H; buildMap(g);
  const x = c.getContext('2d'); x.setTransform(c.width/W, 0, 0, c.height/H, 0, 0);
  drawGround(x); drawBridges(x); drawHouse(x);
  MAP = keep; W = kw; H = kh;
}
let survPick = {g:0, diff:'normal', sandbox:false, map:'grand'};
// les cartes de Survie : le Grand Jardin, puis deux cartes de la campagne à débloquer
const SURV_MAPS = [
  {k:'grand', g:0, name:'Le Village de Lumi', open:() => true}];
// cartes de Survie mises de côté pour l'instant (Jardin Givré, Royaume des Nuages)
const SURV_MAPS_OFF = [
  {k:'neige', g:6, l:2, name:'Le Jardin Givré'},
  {k:'nuages', g:8, l:2, name:'Le Royaume des Nuages'}];
const survMapOf = k => SURV_MAPS.find(m => m.k === k) || SURV_MAPS[0];
const SURV_G = {};
function survG(k){
  const m = survMapOf(k); if (m.k === 'grand') return SURVIVAL_MAP;
  return SURV_G[m.k] ||= {...GARDENS[m.g], routes:undefined, artPonds:undefined, bridgeBox:undefined, ...LEVEL_MAPS[`${m.g}-${m.l}`], name:m.name};
}
const survKey = (map, diff) => `${map && map !== 'grand' ? map : 'grand'}-${diff}`;
const survBestAny = map => Math.max(0, ...Object.keys(DIFFS).map(d => save.best[survKey(map, d)] || 0));
const MEDALS = [[25, 'bronze', 'Bronze'], [50, 'argent', 'Argent'], [100, 'or', 'Or']];
function showSurvival(){
  curScreen = showSurvival; SND.music('menu');
  const sbx = survPick.sandbox, m = survMapOf(survPick.map), open = m.open(), G = survG(m.k);
  const mi = SURV_MAPS.indexOf(m);
  const diffs = Object.entries(DIFFS).map(([k, D], i) => {
    const b = save.best[survKey(m.k, k)] || 0;
    return `<button class="sdiff${survPick.diff === k ? ' on' : ''}" data-act="sd" data-d="${k}" style="${fxAt(1120, 262 + i*150, 720, 132)}">
      <span class="sdn">${D.name}<span class="sleaf">${'<img src="assets/img/icone-feuille.png" alt="">'.repeat(i + 1)}</span></span><span class="sdr">Record : <b>${b}</b> vague${b > 1 ? 's' : ''}</span>
      <span class="smed">${MEDALS.map(([w, c, n]) => `<i class="med ${c}${b >= w ? ' got' : ''}" title="${n} : ${w} vagues"><b>${w}</b></i>`).join('')}</span></button>`; }).join('');
  const sand = `<div class="ssand" style="${fxAt(1120, 262, 720, 432)}"><b>Bac à sable</b><p>Rosée et cœurs infinis, toutes les plantes. Envoie les ombres de ton choix : leur couleur, leur nombre et leur force.</p>
      <div class="tiers">${TIERS.map(T => `<i style="background:${T.c}" title="${T.f}"></i>`).join('')}</div></div>`;
  show(fxScene('survie-fond-v2.jpg', 'fxset fxsurv fxcover', `<img class="scadre" src="assets/img/cadre-titre-v3.webp" alt="" style="${fxAt(685, 31, 640, 164)}">
    <b class="stitle" style="${fxAt(762, 65, 486, 96)}">Survie</b>${fxBack(70, 90, 110)}${fxCount(1640, 46, 320, 104)}
    <div class="smode" style="${fxAt(1120, 182, 720, 66)}"><button class="${sbx ? '' : 'on'}" data-act="smode" data-m="0">Survie</button><button class="${sbx ? 'on' : ''}" data-act="smode" data-m="1">Bac à sable</button></div>
    <div class="scard${open ? '' : ' lock'}" style="${fxAt(150, 200, 900, 700)}">
      <img class="smapi" src="assets/img/${G.art}${imgExt(G.art)}" alt="">
      ${open ? '' : `<div class="slockc">${ic('cadenas-or', '🔒', 'slki')}<p>${esc(m.lock)}</p></div>`}
      <div class="sname"><b>${esc(m.name)}</b><span class="sdots">${SURV_MAPS.length < 2 ? '' : SURV_MAPS.map((x, i) => `<i class="${i === mi ? 'on' : ''}${x.open() ? '' : ' off'}"></i>`).join('')}</span></div>
    </div>
    ${SURV_MAPS.length > 1 ? `<button class="sarrow l" data-act="smap" data-dir="-1" aria-label="Carte précédente" style="${fxAt(95, 500, 110, 110)}">‹</button>
    <button class="sarrow r" data-act="smap" data-dir="1" aria-label="Carte suivante" style="${fxAt(995, 500, 110, 110)}">›</button>` : ''}
    ${sbx ? sand : diffs}
    <button class="splay2${open ? '' : ' off'}" data-act="splay" style="${fxAt(1120, 730, 720, 120)}">Jouer</button>`), true);
}
// une grande bannière au milieu de l'écran (vague spéciale, Éclipse, record)
function banner(t, sub, kind = ''){
  const st = $('stage'); if (!st) return;
  st.querySelectorAll('.wban').forEach(e => e.remove());
  const d = document.createElement('div'); d.className = 'wban' + (kind ? ' wb-' + kind : ''); d.innerHTML = `<b>${esc(t)}</b><span>${esc(sub)}</span>`;
  st.appendChild(d); setTimeout(() => d.remove(), 3200);
}
function recordParty(){
  const st = $('stage'); if (!st) return;
  const d = document.createElement('div'); d.className = 'recp';
  d.innerHTML = Array.from({length:40}, (_, i) => `<i style="left:${(i*37 + 7) % 100}%;--d:${(i % 10)*.06}s;--h:${[45, 50, 300, 200, 130][i % 5]};--x:${((i*53) % 60) - 30}vw"></i>`).join('');
  st.appendChild(d); setTimeout(() => d.remove(), 3500);
}
// paliers de la Survie : toutes les 10 vagues, une récompense à choisir parmi trois
const PALIER = [
  {id:'rosee', ico:'hud-rosee-v2', t:n => `+${150 + n*10} rosée`, d:() => 'Pour planter tout de suite', go:n => { S.gold += 150 + n*10; }},
  {id:'coeurs', ico:'ico2-coeur', t:() => '+5 cœurs', d:() => 'Et 5 cœurs de plus au maximum', go:() => { S.lives += 5; S.maxLives += 5; }},
  {id:'cadence', ico:'icone-up-vite', t:() => 'Tir rapide', d:() => 'Toutes tes plantes tirent 10 % plus vite', go:() => { S.bRate = (S.bRate || 1)*.9; }},
  {id:'portee', ico:'icone-up-brille', t:() => 'Longue vue', d:() => 'Toutes tes plantes voient 10 % plus loin', go:() => { S.bRange = (S.bRange || 1)*1.1; }},
  {id:'lent', ico:'icone-up-ralentit', t:() => 'Pas lourds', d:() => 'Les ombres avancent 8 % moins vite', go:() => { S.spdMul = (S.spdMul || 1)*.92; for (const e of S.enemies) e.speed *= .92; }},
  {id:'type', ico:'icone-up-vite', t:(n, k) => `${PLANTS[k].name} turbo`, d:(n, k) => `Tes ${PLANTS[k].name}s tirent 25 % plus vite`, go:(n, k) => { S.bType = S.bType || {}; S.bType[k] = (S.bType[k] || 1)*.8; }},
  {id:'graines', ico:'ico2-graine', t:() => '+4 graines d’étoile', d:() => 'Pour la serre', go:() => { addGraines(4); S.gain = (S.gain || 0) + 4; persist(); }}];
let palierOpts = [];
function showPalier(){
  if (!S || S.over) return;
  const types = [...new Set(S.plants.map(p => p.type))], r = rng(S.wave*131 + S.seed*7 + (S.recordStart || 0));
  const pool = PALIER.filter(o => o.id !== 'type' || types.length);
  const pick = []; while (pick.length < 3 && pool.length){ pick.push(pool.splice(Math.floor(r()*pool.length), 1)[0]); }
  palierOpts = pick.map(o => ({o, k:o.id === 'type' ? types[Math.floor(r()*types.length)] : null}));
  curScreen = null; SND.duck(true); SND.play('gift');
  const plantIco = k => { const L = PLANTS[k].base[0]; return L.img && IMG[L.img] ? `<img src="assets/img/${L.img}.png" alt="">` : ''; };
  show(`<div class="palier"><div class="phead"><b>Palier : vague ${S.wave} !</b><span>Choisis une récompense</span></div>
    <div class="pcards">${palierOpts.map(({o, k}, i) => `<button class="pcard" data-act="palier" data-i="${i}" style="--d:${(i*.12).toFixed(2)}s">
      <span class="pico">${k ? plantIco(k) : ic(o.ico, '★', 'pimg')}</span><b>${esc(o.t(S.wave, k))}</b><p>${esc(o.d(S.wave, k))}</p></button>`).join('')}</div></div>`, false, true);
}
function palierPick(i){
  const c = palierOpts[i]; if (!c || !S) return;
  c.o.go(S.wave, c.k); SND.play('reward'); SND.duck(false);
  hideScreen(); S.paused = false; palierOpts = []; snapshot();
  toast(c.o.t(S.wave, c.k) + ' !', 1.8);
}

/* ================= Bac à sable : envoyer les ombres de son choix ================= */
const SB_TYPES = ['brume', 'furtive', 'nuee', 'voilee', 'colosse', 'ecorce', 'givree', 'mere', 'volante', 'eclipse', 'roi'];
const SB_QTY = [1, 5, 10, 25];
const SB_FORCE = [1, 5, 10, 15, 20, 30, 40, 50, 60, 75, 100];
const sb = {q:0, f:0, k:1, open:true};
function buildSandbox(){
  const on = !!(S && S.sandbox);
  $('sbox').hidden = !on; document.body.classList.toggle('sandbox', on);
  if (!on) return;
  sbList();
  sbUI();
}
function sbList(){
  const im = t => sb.k > 1 && TIER_IMGS.includes(`${SHADOWS[t].img}-${sb.k}`) ? `${SHADOWS[t].img}-${sb.k}` : SHADOWS[t].img;
  $('sbList').innerHTML = SB_TYPES.map(t => `<button class="sbb" data-t="${t}" aria-label="Envoyer : ${esc(shadowName(t, sb.k))}"><img src="assets/img/${im(t)}.png" alt=""></button>`).join('');
}
function sbUI(){
  $('sbQty').textContent = '×' + SB_QTY[sb.q];
  $('sbForce').textContent = SB_FORCE[sb.f];
  $('sbTier').style.background = TIERS[sb.k - 1].c; $('sbTier').setAttribute('aria-label', 'Couleur : ' + TIERS[sb.k - 1].f);
  $('sbox').classList.toggle('closed', !sb.open);
}
function sbSend(type){
  if (!S || !S.sandbox || S.over || S.paused) return;
  const n = SB_QTY[sb.q], force = SB_FORCE[sb.f];
  if (S.enemies.length + S.queue.length + n > 400) return toast('Il y a déjà beaucoup d’ombres sur le chemin !', 2);
  if (S.state !== 'wave'){ S.state = 'wave'; S.waveT = 0; S.queue = []; }
  const gap = SHADOWS[type].boss ? 3 : type === 'colosse' ? 1.3 : GAP[type];
  const last = S.queue.length ? S.queue[S.queue.length - 1].t + .4 : 0, t0 = Math.max(S.waveT + .1, last);
  for (let i = 0; i < n; i++) S.queue.push({t:t0 + i*gap, type, n:force, k:sb.k});
  S.queue.sort((a, b) => a.t - b.t);
  toast(`${shadowName(type, sb.k)} ×${n} · force ${force}`, 1.3);
}
$('sbList').addEventListener('click', e => { const b = e.target.closest('.sbb'); if (b) sbSend(b.dataset.t); });
$('sbQty').onclick = () => { sb.q = (sb.q + 1) % SB_QTY.length; sbUI(); };
$('sbTier').onclick = () => { sb.k = sb.k % TIERS.length + 1; sbList(); sbUI(); toast('Ombres ' + TIERS[sb.k - 1].f + 's', 1); };
$('sbMinus').onclick = () => { sb.f = Math.max(0, sb.f - 1); sbUI(); };
$('sbPlus').onclick = () => { sb.f = Math.min(SB_FORCE.length - 1, sb.f + 1); sbUI(); };
$('sbTog').onclick = () => { sb.open = !sb.open; sbUI(); };
$('sbClear').onclick = () => {
  if (!S || !S.sandbox) return;
  S.queue = [];
  for (const e of S.enemies) if (!e.dead){ e.dead = true; burst(e.x, e.y, 6, ['#c9f7ff', '#ffffff']); }
};
let story = null;
function showStory(lines, done){
  curScreen = null; SND.music('histoire');
  story = {lines, i:0, done};
  // les personnages des scènes sont chargés juste avant (2,5 s au plus), pour ne pas alourdir le démarrage
  const need = [...new Set(lines.flatMap(s => [...(s.a || []).map(a => a.i), ...fxNeed(s.fx)]))].filter(n => !IMG[n]);
  if (!need.length) return renderStory();
  Promise.race([Promise.all(need.map(loadOne)), new Promise(r => setTimeout(r, 2500))]).then(() => { if (story && story.lines === lines) renderStory(); });
}
// ——— grands moments des histoires : étoile qui remonte, arrivée d'un boss, fin du Roi Cauchemar ———
// chaque séquence est réglée à la milliseconde par des animations CSS ; le texte attend la fin du moment fort
const FX_WAIT = {rise:1.5, boss:1.7, finale:2.7};
const fxImg = (n, cls, st = '') => `<img class="${cls}" src="assets/img/${n}.png" alt="" style="${st}">`;
function fxSparks(x, y, t, n = 14, r = 90, hot = false){
  return `<div class="fsp" style="left:${x}%;top:${y}%;--t:${t}s">${Array.from({length:n}, (_, k) =>
    `<i class="${hot ? 'hot' : ''}" style="--a:${(k*360/n + Math.random()*14).toFixed(0)}deg;--r:${(r*(.6 + Math.random()*.6)).toFixed(0)}px;--w:${(.75 + Math.random()*.5).toFixed(2)}"></i>`).join('')}</div>`;
}
function storyFx(fx){
  if (!fx) return '';
  if (fx.k === 'rise'){
    // l'étoile part du bas, pâle, file vers sa place avec une traînée de lumière, puis s'allume dans un éclat
    return `<div class="sfxw"><div class="fzone">${fx.s.map(s => {
      const d = s.d || 0, dy = ((92 - s.y)/s.h*100).toFixed(0), arrive = d + 1.35;
      return `<div class="frise" style="left:${s.x}%;top:${s.y}%;height:${s.h}%;--d:${d}s;--dy:${dy}%">
          <i class="fglow"></i>${fxImg('fx-trainee', 'ftrail')}${fxImg(s.i, 'fstar on')}${fxImg(s.i, 'fstar off')}</div>
        ${fxImg('fx-flash', 'fburst', `left:${s.x}%;top:${s.y}%;height:${s.h*2.6}%;--t:${arrive}s`)}
        ${fxSparks(s.x, s.y, arrive)}`;
    }).join('')}</div></div>`;
  }
  if (fx.k === 'boss'){
    // la scène s'assombrit, deux éclairs, un flash, une onde de choc… et le boss apparaît
    return `<div class="sfxw fboss-on" style="--x:${fx.x}%;--y:${fx.y}%">
      <div class="fdark"></div>
      <div class="fzone">
        ${fxImg('fx-eclair', 'fbolt b1', `left:${fx.x}%`)}${fxImg('fx-eclair', 'fbolt b2', `left:${fx.x - 13}%`)}
        <div class="fring" style="left:${fx.x}%;top:${fx.y}%"></div>
        <div class="fboss" style="left:${fx.x}%;top:${fx.y}%;height:${fx.h}%">${fxImg(fx.i, 'fbimg')}</div>
        ${fxSparks(fx.x, fx.y, 1.47, 16, 150, true)}
        ${fx.star ? `<div class="fbstar" style="left:${fx.star.x}%;top:${fx.star.y}%;height:${fx.star.h}%">${fxImg(fx.star.i, 'pale')}</div>` : ''}
      </div>
      <div class="fflash" style="--t:1.33s"></div></div>`;
  }
  if (fx.k === 'finale'){
    // 1. le Roi se fissure et se défait en fumée — 2. un grand flash — 3. la petite étoile s'ouvre au milieu
    // 14 bouffées qui partent de tout le corps du Roi et s'envolent en s'étalant
    const smoke = Array.from({length:14}, (_, k) => { const a = k*360/14 + Math.random()*16, r = 120 + Math.random()*80, rad = a*Math.PI/180;
      const sx = Math.cos(rad)*22 + (Math.random() - .5)*16, sy = Math.sin(rad)*26 + (Math.random() - .5)*16;
      return fxImg('fx-fumee-v2', 'fsmoke', `--sx:${sx.toFixed(0)}%;--sy:${sy.toFixed(0)}%;--tx:${(sx + Math.cos(rad)*r).toFixed(0)}%;--ty:${(sy + Math.sin(rad)*r - 45).toFixed(0)}%;--rot:${(Math.random()*200 - 100).toFixed(0)}deg;--s:${(1.3 + Math.random()*.6).toFixed(2)};--d:${(1.4 + (k % 7)*.07 + Math.random()*.05).toFixed(2)}s`); }).join('');
    return `<div class="sfxw ffin-on" style="--x:${fx.x}%;--y:${fx.y}%">
      <div class="fdark fin"></div>
      <div class="fzone"><div class="ffin" style="left:${fx.x}%;top:${fx.y}%;height:${fx.h}%">
        ${fxImg('fx-flash', 'frays')}${fxImg('ombre-roi-da3-hd', 'froi')}${fxImg('roi-fissure-v2', 'ffis')}${smoke}
        ${fxImg('roi-transformation', 'ftrans')}${fxImg('petite-etoile-joie', 'fjoie')}
        ${fxImg('fx-flash', 'fburst big', '--t:2s')}<div class="fring gold"></div>
      </div>${fxSparks(fx.x, fx.y, 2.02, 22, 220, true)}${fxSparks(fx.x, fx.y - 4, 3.7, 14, 110)}</div>
      <div class="fflash fin" style="--t:1.98s"></div></div>`;
  }
  return '';
}
const fxNeed = fx => !fx ? [] : fx.k === 'rise' ? ['fx-trainee', 'fx-flash', ...fx.s.map(s => s.i)] : fx.k === 'boss' ? ['fx-eclair', fx.i, fx.star && fx.star.i]
  : ['fx-flash', 'fx-fumee-v2', 'ombre-roi-da3-hd', 'roi-fissure-v2', 'roi-transformation', 'petite-etoile-joie'];
let typer = 0;
function renderStory(){
  const {lines, i} = story, sc = lines[i], last = i === lines.length - 1;
  story.typed = false;
  const actor = (a, k) => IMG[a.i] ? `<div class="actor e-${a.e || 'fade'}" style="left:${a.x}%;top:${a.y}%;height:${a.h}%;--d:${a.d || 0}s">
      <img class="l-${a.l || 'bob'}${a.g ? (a.g === 'pale' ? ' pale' : ' grey') : ''}${a.glow ? ' glow' : ''}${a.f ? ' flip' : ''}" src="assets/img/${a.i}.png" alt="" style="--o:${(k*.37) % 1}s"></div>` : '';
  const ff = Array.from({length:10}, () => { const v = Math.random;
    return `<i class="ff" style="--x:${(v()*100).toFixed(1)}%;--y:${(v()*70).toFixed(1)}%;--mx:${((v()-.5)*120).toFixed(0)}px;--my:${((v()-.5)*90).toFixed(0)}px;--d:${(5 + v()*6).toFixed(1)}s;--b:${(1.5 + v()*2).toFixed(1)}s"></i>`; }).join('');
  const calm = save.opts.shake === false;   // réglage « tremblements » coupé : pas de secousse et des flashs adoucis
  show(`<div class="scene${sc.dark ? ' dark' : ''}${sc.quake && !calm ? ' quake' : ''}${sc.fx ? ' fx-' + sc.fx.k : ''}${calm ? ' calm' : ''}" data-act="snext">
    <div class="sbg" style="background-image:url(assets/img/${sc.bg}.jpg)"></div>
    ${STORY_VIDS.includes(sc.bg) ? `<video class="sbg svid" src="assets/video/${sc.bg}.mp4" poster="assets/img/${sc.bg}.jpg" autoplay muted loop playsinline disablepictureinpicture></video>` : ''}
    <div class="svig"></div>
    ${ff}
    <div class="sarea">${sc.a.map(actor).join('')}</div>
    ${storyFx(sc.fx)}
    <div class="sdots">${lines.map((_, k) => `<i class="${k === i ? 'on' : k < i ? 'done' : ''}"></i>`).join('')}</div>
    <div class="sfoot"><div class="bubble"><b>Lumi</b><p id="stxt"></p>
      <div class="row"><button class="btn ghost" data-act="sskip">Passer</button><button class="btn go" data-act="snext">${last ? 'C’est parti !' : 'Suivant'}</button></div>
    </div></div>
  </div>`, true);
  // le texte s'écrit lettre par lettre
  const el = $('stxt'), txt = sc.t; let n = 0;
  clearInterval(typer); clearTimeout(story.wait);
  const me = story;
  const type = () => { typer = setInterval(() => {
    if (story !== me){ clearInterval(typer); return; }   // histoire passée ou fermée pendant le grand moment
    n += 2; el.textContent = txt.slice(0, n); if (n % 6 === 2 && txt[n - 1] && txt[n - 1] !== ' ') SND.play('blip', {rate:.9 + Math.random()*.25});
    if (n >= txt.length){ clearInterval(typer); story.typed = true; }
  }, 28); };
  if (sc.fx) story.wait = setTimeout(type, FX_WAIT[sc.fx.k]*1000); else type();
  // sons des grands moments, calés sur les animations
  if (sc.fx){
    const k = sc.fx.k;
    if (k === 'rise'){ SND.play('rise'); }
    else if (k === 'boss'){ SND.play('dim'); SND.play('thunder', {delay:.45}); SND.play('bossAppear', {delay:.9, vol:.8}); }
    else if (k === 'finale'){ SND.play('smoke'); SND.play('flash', {delay:1.1}); SND.play('joy', {delay:1.6}); }
  }
  story.finish = () => { clearTimeout(story.wait); clearInterval(typer); el.textContent = txt; story.typed = true; };
}
function showPause(){
  curScreen = null; SND.duck(true);
  const surv = S && S.cfg && S.cfg.mode === 'survival' && !S.sandbox;
  const rb = surv ? Math.max(S.recordStart || 0, S.recordBeat ? S.wave : 0) : 0;
  const rec = surv ? `<div class="prec${S.recordBeat ? ' beat' : ''}">${ic('icone-trophee', '🏆', 'preci')}<span>${S.recordBeat ? 'Nouveau record' : 'Record'} : <b>${rb}</b> vague${rb > 1 ? 's' : ''}</span></div>` : '';
  show(`<div class="panel pbois">
    <h2>Pause</h2>${rec}
    <button class="btn go" data-act="resume">Reprendre</button>
    <button class="btn" data-act="restart">Recommencer</button>
    <button class="btn ghost" data-act="quit">Quitter</button></div>`, false, true);
}
function show100(){
  curScreen = null; SND.play('win');
  show(`<div class="panel pbois">
    <h2>100 vagues !</h2>
    <p class="sub">Incroyable, tu as tenu 100 vagues. Tu veux continuer en mode infini pour battre ton record ?</p>
    <button class="btn go" data-act="endless">Continuer</button>
    <button class="btn ghost" data-act="quit">Terminer</button></div>`, false, true);
}
// Écrans de fin, d'après les maquettes : « Oh non… » (1846 × 852) et « Jardin sauvé ! » (1702 × 924)
const END_ICO = {
  replay: '<svg class="eico" viewBox="0 0 48 48" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"><path d="M10 23 A14 14 0 0 1 35 15"/><path d="M38 25 A14 14 0 0 1 13 33"/></g><path d="M28 13 L42 9 L39 23 Z M20 35 L6 39 L9 25 Z" fill="currentColor"/></svg>',
  play: '<svg class="eico" viewBox="0 0 40 44" aria-hidden="true"><path d="M9 5 L35 22 L9 39 Z" fill="currentColor" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/></svg>',
  map: '<svg class="eico emap" viewBox="0 0 52 44" aria-hidden="true"><path d="M3 9 L17 4 L35 9 L49 4 L49 35 L35 40 L17 35 L3 40 Z" fill="#7a3fb8" stroke="#f6dcae" stroke-width="3.5" stroke-linejoin="round"/><path d="M17 4 V35 M35 9 V40" stroke="#f6dcae" stroke-width="3"/><path d="M9 30 Q16 18 24 24 T40 14" fill="none" stroke="#f6dcae" stroke-width="2.6" stroke-dasharray="3 3.5"/><path d="M38 10 l5 5 m0 -5 l-5 5" stroke="#ff9f7a" stroke-width="3" stroke-linecap="round"/></svg>',
};
const END_IMG = {
  play: '<i class="emk" style="--m:url(assets/img/ico-jouer-v1.png);--r:.85"></i>',
  replay: '<i class="emk" style="--m:url(assets/img/ico-rejouer-v1.png);--r:1"></i>',
  replay2: '<i class="emk" style="--m:url(assets/img/ico-rejouer-v2.png);--r:.99"></i>',
  map: '<img class="emapi" src="assets/img/ico-carte-v1.png" alt="">',
};
const endSpr = (cls, x, y, w, inner) => `<div class="esp ${cls}" style="${fxAt(x, y, w)}"><div class="esi">${inner}</div></div>`;
// fins de niveau (maquettes « Victoire ! » et « Oh non… ») : posées sur la partie, qui reste visible derrière
const END_TIPS = ['Plante des Ronces près des virages pour ralentir les ombres.', 'Le Tournesol-Rosée te donne plus de rosée : plante-le tôt !',
  'Améliore tes plantes dans la serre avec tes graines d’étoile.', 'Garde de la rosée pour les grosses vagues de la fin.',
  'Une plante sur une colline voit plus loin.', 'La Luciole tire vite : mets-la là où passent beaucoup d’ombres.',
  'Améliore une plante plutôt que d’en planter trop.', 'Les ombres volantes passent au-dessus des Ronces : prévois des Lanternes.'];
const endRound = (x, act, inner, lbl, back) => `<button class="erb" ${act ? `data-act="${act}"` : back} aria-label="${lbl}" style="${fxAt(x, 792, 124, 124)}">${inner}</button>`;
function showEnd(win, st){
  curScreen = null; SND.music(null);
  if (win){ SND.play('win'); for (let i = 0; i < (S.cfg.defi ? 0 : st); i++) SND.play('star', {delay:.75 + i*.45, rate:[1, 1.26, 1.5][i]}); }
  else SND.play('lose');
  if (S.gain) SND.play('reward', {delay:win ? 2.1 : 1.2});
  const c = S.cfg, surv = c.mode === 'survival';
  const hasNext = !surv && !c.defi && !(c.g === GARDENS.length - 1 && c.l === 2);
  const best = surv ? save.best[survKey(c.map, c.diff)] || 0 : 0;
  const back = `data-act="${c.defi ? 'menu' : surv ? 'survival' : 'campaign'}"`, backTxt = c.defi ? 'Accueil' : surv ? 'Survie' : 'Carte';
  const where = surv ? 'Survie' : `${esc(GARDENS[c.g].name)} · niveau ${c.g*3 + (c.l || 0) + 1}`;
  const gain = S.gain ? `<div class="egain">${ic('ico2-graine', '✦', 'egi')}<b>+${S.gain}</b></div>` : '';
  const pan = `<img class="epan" src="assets/img/fin-panneau-v1.webp" alt="" style="${fxAt(620, 200, 760, 554)}">`;
  const count = fxCount(1640, 46, 320, 104);
  const backIco = c.defi || surv ? '<svg class="eico" viewBox="0 0 48 48" aria-hidden="true"><path d="M6 24 L24 8 L42 24" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 22 V40 H36 V22" fill="currentColor"/></svg>' : END_IMG.map;
  let html;
  if (win){
    const stars = c.defi ? '' : [[830, 168, 150], [1000, 148, 180], [1170, 168, 150]].map(([x, y, d], i) =>
      `<span class="est${i < st ? ' on' : ''}" style="${fxAt(x - d/2, y - d/2, d, d)};--d:${(.75 + i*.45).toFixed(2)}s"><img class="eoff" src="assets/img/ico2-etoile-grise.png" alt=""><img class="eon" src="assets/img/ico2-etoile-grande.png" alt=""></span>`).join('');
    const conf = Array.from({length:26}, (_, i) => `<i class="econf" style="left:${(i*37 + 11) % 100}%;--d:${(-(i*.53) % 4).toFixed(2)}s;--t:${(3.2 + (i % 5)*.45).toFixed(2)}s;--h:${[45, 50, 38, 300, 55][i % 5]}"></i>`).join('');
    const sub = c.defi ? (S.gain ? 'Reviens demain pour un nouveau défi !' : 'Tu as déjà gagné la récompense du jour.')
      : st < 3 ? 'Garde plus de cœurs pour 3 étoiles !' : 'Parfait, aucune ombre n’est passée !';
    const btns = hasNext
      ? endRound(626, 'restart', END_IMG.replay2, 'Rejouer') + endRound(776, null, backIco, backTxt, back)
        + `<button class="ebig" data-act="next" style="${fxAt(930, 792, 450, 124)}">${END_IMG.play}<b>Niveau suivant</b></button>`
      : `<button class="ebig" data-act="restart" style="${fxAt(700, 792, 420, 124)}">${END_IMG.replay2}<b>Rejouer</b></button>` + endRound(1176, null, backIco, backTxt, back);
    html = `<div class="econfs">${conf}</div>${count}
      <div class="elumi win" style="${fxAt(230, 250, 390)}"><img src="assets/img/lumi.png" alt=""></div>
      ${pan}${stars}
      <b class="etit" style="${fxAt(742, 211, 516, 94)}">${c.defi ? 'Défi réussi !' : 'Victoire !'}</b>
      <div class="ebody" style="${fxAt(680, 322, 640, 350)}"><span class="ewhere">${where}</span><i class="eline"></i>${gain}
        <p class="esub">${sub}</p><span class="ekills">Ombres dissipées : ${S.kills || 0}</span></div>
      ${btns}`;
  } else {
    const title = c.defi ? 'Défi raté…' : surv ? 'Fin de la partie' : 'Oh non…';
    const line = surv ? `Tu as tenu ${Math.max(0, S.wave - 1)} vague${S.wave > 2 ? 's' : ''} !` : 'Les ombres sont passées !';
    const info = surv ? `Record : ${best} vague${best > 1 ? 's' : ''}` : `Vague ${Math.min(S.wave, S.total || S.wave)} / ${S.total || S.wave}`;
    const tip = END_TIPS[Math.floor(Math.random()*END_TIPS.length)];
    html = `${count}
      <div class="elumi lose" style="${fxAt(300, 330, 340)}"><img src="assets/img/lumi-triste-v1.webp" alt=""></div>
      ${pan}
      <b class="etit" style="${fxAt(742, 211, 516, 94)}">${title}</b>
      <div class="ebody lose" style="${fxAt(680, 322, 640, 350)}"><span class="eline1">${line}</span><i class="eline"></i><span class="ewave">${info}</span>${gain}
        <div class="etip"><img src="assets/img/ico-ampoule-v1.webp" alt=""><p><b>Astuce :</b> ${tip}</p></div></div>
      <button class="ebig" data-act="restart" style="${fxAt(690, 792, 440, 124)}">${END_IMG.replay2}<b>Réessayer</b></button>
      ${endRound(1186, null, backIco, backTxt, back)}`;
  }
  show(`<div class="fx fxend fxcover${win ? ' win' : ' lose'}" role="dialog" aria-label="${win ? 'Victoire' : 'Défaite'}"><div class="fxs">${html}</div></div>`, false, true);
}
// titre des panneaux de fin : bannière crème posée sur le bord du panneau, fleurs de chaque côté (en CSS)
const END_TITLE = t => `<div class="wtrow"><h2 class="wtit">${t}</h2></div>`;
function playLevel(g, l){
  const scenes = [];
  if (l === 0 && !save.seen[g]){ save.seen[g] = 1; scenes.push(...STORY[`${g}-intro`]); }
  for (const t of NEW_PLANTS) if (g*3 + l >= PLANT_UNLOCK[t] && !save.seen['p-' + t]){ save.seen['p-' + t] = 1; scenes.push(...STORY['p-' + t]); }
  if (l === 2 && STORY[`${g}-boss`] && !save.seen[`${g}-boss`]){ save.seen[`${g}-boss`] = 1; scenes.push(...STORY[`${g}-boss`]); }   // petite scène juste avant le boss
  const go = () => startGame({mode:'campaign', g, l});
  if (scenes.length){ persist(); showStory(scenes, go); } else go();
}
const ACT = {
  cielTap: () => { if (unlockAll()) cielReveal(screen.querySelector('.wscroll')); else toast('Termine le niveau 15 pour traverser les nuages', 2.4); },
  menu: showMenu, forceUpdate: () => forceUpdate(true), wpick: d => worldMove(+d.i), wgarden: d => worldGarden(+d.g),
  settings: showSettings,
  decor: decoOpen,
  stats: showStats,
  trophies: showTrophies,
  upgrades: showUpgrades, upBuy: d => buyUp(d.t, d.k), upSel: d => { upSel = d.t; showUpgrades(); }, trSel: d => { trSel = d.t; showTrophies(); },
  gift: showGift, giftTake: () => { const g = takeGift(); if (g){ toast(`+${g} graines d’étoile !`, 2); SND.play('gift'); } else SND.play('error'); showGift(); },
  missions: showMissions, misTake: d => { takeMission(d.id); SND.play('mission'); showMissions(); },
  misBonus: () => { if (save.mis && !save.mis.bonus && missions().every(m => m.got)){ save.mis.bonus = 1; addGraines(MIS_BONUS); persist(); toast(`+${MIS_BONUS} graines d’étoile`, 1.8); SND.play('reward'); } showMissions(); },
  defi: showDefi, defiPlay: () => { const D = defiToday(); startGame({mode:'campaign', g:D.g, l:D.l, defi:D.rule.id}); },
  optShake: () => { save.opts.shake = save.opts.shake === false; persist(); SND.play('toggle'); showSettings(); },
  optAuto: () => { save.opts.auto = !save.opts.auto; persist(); SND.play('toggle'); showSettings(); },
  optLowfx: () => { save.opts.lowfx = !save.opts.lowfx; persist(); SND.play('toggle'); resize(); showSettings(); },
  optSpeed: d => { save.opts.speed = +d.v || 1; persist(); SND.play('toggle'); showSettings(); },
  optSfx: () => { save.opts.sfx = save.opts.sfx === false; persist(); SND.setOpts({sfx:save.opts.sfx !== false}); SND.play('toggle'); showSettings(); },
  optMusic: () => { save.opts.music = save.opts.music === false; persist(); SND.setOpts({music:save.opts.music !== false}); showSettings(); },
  optUnlock: () => { save.opts.unlockAll = !unlockAll(); persist(); SND.play('toggle'); showSettings(); },
  replayIntro: () => { delete save.seen.introCamp; persist(); openCampaign(); },
  replayStory: () => { save.seen = {}; save.tips = {}; persist(); toast('L’histoire sera racontée de nouveau', 2.5); },
  reset: () => {
    if (!resetArmed){ resetArmed = true; const b = $('resetBtn'); b.textContent = 'Touche encore pour tout effacer'; return; }
    save.camp = {}; save.best = {}; save.seen = {}; save.tips = {}; save.stats = {}; save.trophies = {}; save.graines = 0; save.up = {}; save.gift = {n:0, last:''}; save.mis = null; save.defi = {}; persist(); toast('Progression effacée', 2.5); showSettings();
  },
  campaign: openCampaign,
  survival: showSurvival,
  level: d => playLevel(+d.g, +d.l),
  sg: d => { survPick.g = +d.g; showSurvival(); },
  sd: d => { survPick.diff = d.d; showSurvival(); },
  smode: d => { survPick.sandbox = d.m === '1'; showSurvival(); },
  splay: () => { const m = survMapOf(survPick.map); if (!m.open()) return toast(m.lock, 2.5); startGame({mode:'survival', g:m.g, map:m.k, diff:survPick.diff, sandbox:survPick.sandbox}); },
  smap: d => { const i = SURV_MAPS.findIndex(m => m.k === survPick.map), n = SURV_MAPS.length; survPick.map = SURV_MAPS[(i + +d.dir + n) % n].k; showSurvival(); },
  palier: d => palierPick(+d.i),
  snext: () => { if (!story) return; if (!story.typed) return story.finish(); if (story.i < story.lines.length - 1){ story.i++; renderStory(); } else { const f = story.done; story = null; f(); } },
  sskip: () => { if (!story) return; clearInterval(typer); const f = story.done; story = null; f(); },
  resume: () => { S.paused = false; SND.duck(false); hideScreen(); },
  restart: () => { clearResume(); startGame({...S.cfg, resume:undefined}); },
  quit: () => { clearResume(); SND.duck(false); return S && S.cfg.mode === 'survival' ? showSurvival() : showCampaign(); },
  next: () => { const c = S.cfg; playLevel(c.l === 2 ? c.g + 1 : c.g, c.l === 2 ? 0 : c.l + 1); },
  endless: () => { S.endless = true; S.paused = false; hideScreen(); toast('Mode infini ! Jusqu’où iras-tu ?', 3); },
};
// petit son de bouton ; certaines actions ont le leur
const ACT_SND = {menu:'back', campaign:'open', level:'open', defiPlay:'open', splay:'open', next:'open', restart:'open', snext:'tap',
  giftTake:null, misTake:null, misBonus:null, upBuy:null, upSel:'pick', trSel:'pick', optSfx:null, optShake:'toggle', optUnlock:'toggle', optMusic:'toggle', sd:'toggle', smode:'toggle', smap:'toggle', palier:null, sg:'toggle'};
screen.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (b && !b.disabled && ACT[b.dataset.act]){
    const k = b.dataset.act, sn = k in ACT_SND ? ACT_SND[k] : b.classList.contains('back') ? 'back' : 'tap';
    if (sn) SND.play(sn, k === 'snext' ? {vol:.6} : undefined);
    ACT[k](b.dataset);
  }
});

/* ================= Taille et boucle ================= */
function resize(){
  const r = $('stage').getBoundingClientRect();
  CW = Math.max(1, r.width); CH = Math.max(1, r.height);
  dpr = Math.min(window.devicePixelRatio || 1, save.opts.lowfx ? 1.5 : 2);
  cv.style.width = CW + 'px'; cv.style.height = CH + 'px';
  cv.width = Math.round(CW*dpr); cv.height = Math.round(CH*dpr);
  dark.width = cv.width; dark.height = cv.height;
  layout(true);
}
// place la carte dans la place libre (moins le tiroir s'il est ouvert)
function layout(snap){
  const dw = S && drawer.classList.contains('open') ? drawer.offsetWidth : 0;
  const aw = Math.max(200, CW - dw);
  tScale = Math.max(.2, Math.min(aw/W, CH/H));
  // carte illustrée : l'image (plus haute que la carte) remplit l'écran, le chemin reste visible
  const art = MAP && MAP.G.art && IMG[MAP.G.art];
  // si l'illustration ne remplit pas la hauteur, on agrandit un peu quitte à rogner les bords gauche et droit
  // (au plus 48 unités de chaque côté : seuls le début et la fin du chemin y passent)
  if (art){ const ah = W*art.height/art.width, fill = CH/ah, cw = aw/W; tScale = Math.max(.2, fill > cw ? Math.min(fill, aw/(W - 96)) : Math.min(cw, CH/H));
    // on cache aussi 40 unités de chaque côté quand la place le permet (les bords de l'illustration ne sont pas peints),
    // sans jamais rogner la carte elle-même en hauteur
    tScale = Math.max(tScale, Math.min(aw/(W - 80), CH/H));
    // partie peinte de la carte (view) : on ne montre que celle-là, quitte à rogner un peu le haut et le bas (au plus 20 unités)
    const vw = MAP.G.view; if (vw) tScale = Math.max(tScale, Math.min(aw/(vw[1] - vw[0]), CH/(H - 40))); }
  tOX = (aw - W*tScale)/2; tOY = (CH - H*tScale)/2;
  const vw = art && MAP.G.view;
  if (vw && W*tScale > aw){ tOX = aw/2 - (vw[0] + vw[1])/2*tScale; tOX = Math.min(0, Math.max(aw - W*tScale, tOX)); }
  if (snap){ scale = tScale; OX = tOX; OY = tOY; }
}
// longueur de chemin hors carte, jusqu'au bord de l'écran
const extLen = () => Math.max(tOX, tOY, 0)/tScale + 30;
addEventListener('resize', resize);
new ResizeObserver(resize).observe($('stage'));
// iPhone (appli plein écran) : si la page a glissé sous la barre d'état, on la remet en place,
// sinon l'image et les zones de toucher des boutons ne sont plus au même endroit
function pinPage(){
  if (window.scrollX || window.scrollY || document.documentElement.scrollTop || document.body.scrollTop){
    window.scrollTo(0, 0); document.documentElement.scrollTop = document.body.scrollTop = 0;
  }
}
addEventListener('scroll', pinPage, {passive:true});
addEventListener('orientationchange', () => { pinPage(); setTimeout(() => { pinPage(); resize(); }, 350); });
addEventListener('pageshow', () => { pinPage(); resize(); });
if (window.visualViewport){ visualViewport.addEventListener('resize', pinPage); visualViewport.addEventListener('scroll', pinPage); }
document.addEventListener('focusout', () => setTimeout(pinPage, 50));

let last = performance.now(), lastDraw = 0;
// économie de batterie : on ne redessine pas la partie quand un écran plein la cache,
// et on la redessine moins souvent (30 images/s, puis 15 sous un panneau) quand rien ne bouge vraiment
function loop(now){
  const raw = Math.min(.05, (now - last)/1000); last = now;
  if (S && MAP){
    const covered = !screen.hidden && !screen.classList.contains('over');
    if (!S.over && !S.paused && screen.hidden) update(raw*S.speed);
    const a = Math.min(1, raw*9);
    scale += (tScale - scale)*a; OX += (tOX - OX)*a; OY += (tOY - OY)*a;
    const busy = screen.hidden && !S.paused && !S.over && (S.state === 'wave' || S.enemies.length || S.placing || S.moving || S.sel || Math.abs(tScale - scale) > .002 || Math.abs(tOX - OX) > .3 || Math.abs(tOY - OY) > .3);
    const gap = covered ? Infinity : !screen.hidden ? 1000/15 : busy && !save.opts.lowfx ? 0 : 1000/30;
    if (now - lastDraw >= gap - 2){ lastDraw = now; draw(); ui(); }
  }
  requestAnimationFrame(loop);
}
/* ================= Application installable ================= */
let installEvt = null;
const inFrame = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
const standalone = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone === true;
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function canInstall(){ return !inFrame && !standalone && (installEvt || isIOS); }
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if (curScreen === showMenu) showMenu(); });
addEventListener('appinstalled', () => { installEvt = null; if (curScreen === showMenu) showMenu(); toast('Lumi TD est installé !', 3); });
ACT.install = async () => {
  if (installEvt){ installEvt.prompt(); try { await installEvt.userChoice; } catch (e) {} installEvt = null; showMenu(); return; }
  const home = screen.querySelector('.home'); if (!home) return;
  const box = document.createElement('div'); box.className = 'ios-help';
  box.innerHTML = `<div class="panel"><h2>Installer le jeu</h2>
    <p class="sub">Dans Safari, touche le bouton <b>Partager</b> (le carré avec une flèche vers le haut), puis <b>« Sur l’écran d’accueil »</b>.</p>
    <button class="btn go">J’ai compris</button></div>`;
  box.querySelector('button').onclick = () => box.remove();
  home.append(box);
};
// ——— mise à jour : compare la version de l'appli à celle du site ———
function forceUpdate(manual){
  try { persist(); } catch {}
  if (manual) toast('Mise à jour du jeu…', 2);
  const clear = 'caches' in window ? caches.keys().then(ks => Promise.all(ks.map(k => caches.delete(k)))) : Promise.resolve();
  const regs = navigator.serviceWorker ? navigator.serviceWorker.getRegistrations().then(rs => Promise.all(rs.map(r => r.update().catch(() => {})))) : Promise.resolve();
  Promise.all([clear, regs]).catch(() => {}).then(() => location.replace(location.pathname + '?maj=' + Date.now()));
}
function checkVersion(){
  if (inFrame || location.protocol !== 'https:') return;
  fetch('version.json?t=' + Date.now(), {cache:'no-store'}).then(r => r.json()).then(j => {
    if (!j || !j.v || j.v === APP_VERSION) return;
    let tried = ''; try { tried = sessionStorage.getItem('jnMaj') || ''; } catch {}
    if (tried === j.v) return;                         // déjà essayé pendant cette session : pas de boucle
    try { sessionStorage.setItem('jnMaj', j.v); } catch {}
    if (!screen.hidden || !S || S.over) forceUpdate(false);   // à l'écran d'accueil ou entre deux parties
    else pendingUpdate = true;                          // en pleine partie : on attend le retour au menu
  }).catch(() => {});
}
let pendingUpdate = false;
document.addEventListener('visibilitychange', () => { if (!document.hidden) checkVersion(); });
addEventListener('load', () => setTimeout(checkVersion, 800));
if ('serviceWorker' in navigator && location.protocol === 'https:' && !inFrame){
  addEventListener('load', () => navigator.serviceWorker.register('sw.js', {updateViaCache:'none'}).then(reg => {
    // vérifie s'il y a une nouvelle version à chaque retour dans l'appli
    const check = () => reg.update().catch(() => {});
    document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
    setInterval(check, 5*60*1000);
  }).catch(() => {}));
  // une nouvelle version vient de s'installer : on recharge une fois, sans perdre la partie si on joue
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloaded || !navigator.serviceWorker.controller) return;
    reloaded = true;
    const go = () => { persist(); location.reload(); };
    if (screen.hidden && S && !S.over && S.wave > 0) toast('Nouvelle version du jeu : elle s’ouvrira à ton prochain retour au menu', 3.5);
    else go();
  });
}

resize(); loadImages(); drawHandle(); showMenu();
requestAnimationFrame(loop);

// accès pour les tests automatiques
window.JN = {setDay:n => { DAY_OFF = n; }, loader:(k, t) => { if (k < 0) return hideLoader(); if (loader.hidden || loader.classList.contains('hide')) showLoader(t); setLoader(k, t); }, spawn:(t, n) => spawn(t, n || 1, 1), posAt:(d, r) => posAt(d, r), endGame:w => endGame(w), damage:(e, v) => damage(e, v), centerOnPath:(x, y, a) => centerOnPath(x, y, a), get S(){ return S; }, get MAP(){ return MAP; }, save, play:(g, l) => startGame({mode:'campaign', g, l}), playLoad:(g, l) => startGame({mode:'campaign', g, l}), invalid:(x, y, t) => invalid(x, y, null, t || 'luciole'), paceNow, maskAt, startGame, startGameNow, startWave, sbSend, lv, playLevel,
  // pour les tests automatiques (robot joueur) : avancer le temps, planter, améliorer
  step:dt => update(dt), get W(){ return W; }, get H(){ return H; }, plantCost,
  place:(t, x, y) => { const n = S.plants.length; S.placing = t; tryPlace(x, y, false); S.placing = null; S.ghost = null; return S.plants.length > n; },
  up:(p, i) => { const g = S.gold; S.sel = p; upgrade(i); S.sel = null; return S.gold < g; },
  cards:p => cardsFor(p).map(o => o && {state:o.state, L:o.L, br:o.br}),
  screenAt:(x, y) => { const r = cv.getBoundingClientRect(); return [r.left + OX + x*scale, r.top + OY + y*scale]; }};
}
