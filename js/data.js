'use strict';
/* Données du jeu : plantes, ombres, jardins, histoire, vagues. */

const W = 720, H = 420;

/* ---------- Plantes : niveaux 1-2 communs, puis pouvoir a ou b (niveaux 3-4) ---------- */
const PLANTS = {
  luciole: { name:'Luciole', cost:100, glow:42,
    base:[
      {name:'Luciole', col:'#ffe066', acc:'#dff0ff', range:95, rate:.7, dmg:1, shots:1},
      {name:'Luciole Dorée', col:'#ffb347', acc:'#fff2c2', range:105, rate:.5, dmg:2, shots:1, cost:100, desc:'Force 2, tire plus vite'}],
    a:[
      {name:'Luciole Étoile', col:'#7fd6ff', acc:'#e6f7ff', range:115, rate:.5, dmg:2, shots:1, chain:2, cost:200, desc:'L’étincelle rebondit sur 2 ombres'},
      {name:'Comète', col:'#ffffff', acc:'#9fe8ff', range:130, rate:.4, dmg:3, shots:1, chain:4, cost:360, desc:'Rebondit 4 fois, force 3'}],
    b:[
      {name:'Luciole de Feu', col:'#ff6b6b', acc:'#ffd0c2', range:105, rate:.32, dmg:2, shots:2, cost:200, desc:'Double tir très rapide'},
      {name:'Essaim', col:'#ff3d8b', acc:'#ffc2e0', range:115, rate:.2, dmg:2, shots:3, cost:360, desc:'Triple tir en rafale'}]},
  lanterne: { name:'Fleur-Lanterne', cost:160,
    base:[
      {name:'Fleur-Lanterne', col:'#ff7aa8', acc:'#ffc36b', range:80, rate:1.4, dmg:1, max:4},
      {name:'Fleur Dorée', col:'#ffb347', acc:'#fff0a0', range:94, rate:1.25, dmg:2, max:5, cost:130, desc:'Halo plus grand, force 2'}],
    a:[
      {name:'Fleur Soleil', col:'#ffe14d', acc:'#ffffff', range:120, rate:1.2, dmg:2, max:5, cost:220, desc:'Énorme halo qui éclaire loin'},
      {name:'Aurore', col:'#fff3b0', acc:'#ff9f6b', range:145, rate:1, dmg:3, max:7, cost:390, desc:'Halo géant, force 3'}],
    b:[
      {name:'Fleur Lune', col:'#b49cff', acc:'#efe8ff', range:94, rate:1.25, dmg:2, max:6, slow:.4, slowT:1.5, cost:220, desc:'Chaque pulsation ralentit'},
      {name:'Pleine Lune', col:'#7d5cff', acc:'#ffffff', range:102, rate:1.15, dmg:3, max:7, slow:.5, slowT:1.5, stun:.5, cost:390, desc:'Endort les ombres un instant'}]},
  ronce: { name:"Ronce d'Aube", cost:120, glow:34,
    base:[
      {name:"Ronce d'Aube", col:'#3fae6a', acc:'#7df0b4', range:70, slow:.4},
      {name:'Ronce Turquoise', col:'#2bb8a8', acc:'#a8f7ea', range:85, slow:.5, cost:90, desc:'Ralentit plus, portée +'}],
    a:[
      {name:'Ronce Givrée', col:'#7fc8ff', acc:'#e6f6ff', range:90, slow:.7, cost:190, desc:'Ralentit énormément'},
      {name:'Glacier', col:'#c8ecff', acc:'#ffffff', range:100, slow:.75, freeze:1, every:4, cost:340, desc:'Gèle les ombres toutes les 4 s'}],
    b:[
      {name:'Ronce Épineuse', col:'#c45ab3', acc:'#ffb8ec', range:95, slow:.4, thorn:3, thorns:1, rate:1, cost:190, desc:'Lance des épines (force 3)'},
      {name:'Ronce Royale', col:'#8a3ccf', acc:'#ffd23f', range:110, slow:.45, thorn:5, thorns:3, rate:.9, cost:340, desc:'3 épines à la fois (force 5)'}]},
};
PLANTS.lotus = { name:'Lotus', cost:140, glow:34, water:true,
  base:[
    {name:'Lotus', col:'#ff8fc7', acc:'#7df0b4', range:95, rate:1.1, dmg:1, knock:10},
    {name:'Lotus Rose', col:'#ff4fb0', acc:'#ffe08a', range:105, rate:.9, dmg:2, knock:14, cost:120, desc:'Bulles plus fortes, repousse plus'}],
  a:[
    {name:'Lotus Géant', col:'#ffd6ec', acc:'#8fd8ff', range:110, rate:.9, dmg:2, knock:14, splash:36, cost:210, desc:'Les bulles éclaboussent les ombres autour'},
    {name:'Lotus Royal', col:'#fff3b0', acc:'#8fd8ff', range:120, rate:.75, dmg:3, knock:16, splash:50, cost:380, desc:'Grosses éclaboussures, force 3'}],
  b:[
    {name:'Tourbillon', col:'#5fe0d8', acc:'#e6fbff', range:110, rate:.9, dmg:2, knock:28, cost:210, desc:'Repousse les ombres bien plus loin'},
    {name:'Maelström', col:'#6a6ae8', acc:'#bfe8ff', range:120, rate:.8, dmg:3, knock:40, slow:.35, slowT:1.2, cost:380, desc:'Repousse et ralentit les ombres'}]};
const IMGS = {
  luciole:  {base:['luciole-1','luciole-2'], a:['luciole-etoile','luciole-comete'], b:['luciole-feu','luciole-essaim']},
  lanterne: {base:['lanterne-1','lanterne-2'], a:['lanterne-soleil','lanterne-aurore'], b:['lanterne-lune','lanterne-pleine-lune']},
  ronce:    {base:['ronce-1','ronce-2'], a:['ronce-givree','ronce-glacier'], b:['ronce-epineuse','ronce-royale']},
  lotus:    {base:['lotus-1','lotus-2'], a:['lotus-geant','lotus-royal'], b:['lotus-tourbillon','lotus-maelstrom']},
};
for (const t in IMGS) for (const k in IMGS[t]) IMGS[t][k].forEach((n, i) => PLANTS[t][k][i].img = n);

/* ---------- Ombres ---------- */
// Les dernières améliorations coûtent plus cher : pouvoir 1 ×1,5, pouvoir maximum ×2
for (const P of Object.values(PLANTS)) for (const br of ['a', 'b']) if (P[br]){
  P[br][0].cost = Math.round(P[br][0].cost*1.5/10)*10;
  P[br][1].cost = Math.round(P[br][1].cost*2/10)*10;
}

const SHADOWS = {
  brume:   {name:'Brume',   hp:3,   speed:40, reward:4,   r:12, eye:'#ffffff', body:'#5b4bb8'},
  furtive: {name:'Furtive', hp:3,   speed:85, reward:5,   r:10, eye:'#8fffe9', body:'#3d7fb8'},
  nuee:    {name:'Nuée',    hp:1,   speed:58, reward:1,   r:7,  eye:'#ffd6f0', body:'#9a4bb8'},
  voilee:  {name:'Voilée',  hp:7,   speed:44, reward:9,   r:13, eye:'#fff3a8', body:'#4b4b7a'},
  colosse: {name:'Colosse', hp:26,  speed:20, reward:30,  r:19, eye:'#ffb4b4', body:'#3a2a6a', lives:5},
  eclipse: {name:'Grande Éclipse', hp:420, speed:13, reward:250, r:30, eye:'#ffd23f', body:'#140b2e', lives:25, boss:true},
};
for (const k in SHADOWS) SHADOWS[k].img = 'ombre-' + k;
const NEW_SHADOW = {
  furtive:'Une Furtive ! Elle court très vite : une Ronce la ralentit.',
  nuee:'Une Nuée ! Plein de petites ombres : la Fleur-Lanterne en touche plusieurs d’un coup.',
  voilee:'Une Voilée ! Invisible dans le noir : éclaire le chemin avec une Fleur-Lanterne.',
  colosse:'Un Colosse ! Très lent mais très costaud, il vole 5 cœurs.',
  eclipse:'La Grande Éclipse arrive ! Elle assombrit le jardin : tes plantes voient moins loin.',
};
const UNLOCK = {brume:1, furtive:3, nuee:5, voilee:7, colosse:10};

/* ---------- Jardins ---------- */
const GARDENS = [
  { name:'Le Potager de Mamie', color:'#7df0b4', ground:['#1f5a52','#1a4a5c'], path:['#6b4f7a','#9a7aa8'], decor:'potager',
    pts:[[93,118],[203,111],[356,106],[499,106],[539,114],[562,136],[560,164],[537,182],[499,188],[356,189],[203,190],[172,200],[156,225],[158,256],[180,275],[218,281],[356,282],[483,280],[560,276]], tree:'arbre', ponds:0, art:'map-1', inside:true, artPath:true, artHouse:true, pathW:46,
    lights:[[96,108,70],[544,235,62],[109,302,60],[167,376,50],[601,368,70]],
    block:[[616,240,62],[611,286,45],[381,373,48],[425,378,55],[488,376,48],[601,368,45],[109,302,40],[167,376,28],[91,409,45],[152,414,40],[60,62,55],[81,1,50],[361,143,18],[458,235,18],[590,62,35]], pool:['brume','furtive'], },
  { name:'Le Verger des Lucioles', color:'#ffd23f', ground:['#24553a','#1d4a46'], path:['#6a5040','#a8886a'], decor:'verger',
    pts:[[-20,129],[189,129],[189,284],[329,284],[329,77],[496,77],[496,220],[248,220],[248,351],[546,351],[546,307],[592,307]], tree:'pommier', ponds:0, art:'map-2', inside:true, artPath:true, artHouse:true, pathW:42,
    lights:[[248,141,55],[85,330,55],[558,254,45],[598,272,55],[446,298,40]],
    block:[[612,251,60],[72,20,60],[79,71,35],[248,143,18],[79,330,18],[130,402,60],[29,373,40],[403,298,38],[446,298,42],[490,298,38],[248,71,16],[612,402,22],[662,416,30],[644,298,14]], pool:['brume','furtive','nuee'], },
  { name:'Le Jardin d’Eau', color:'#8fd8ff', ground:['#1c4f5e','#16405a'], path:['#4f5f80','#8a9ab8'], decor:'eau',
    pts:[[-20,301],[204,301],[204,72],[417,72],[417,373],[144,373],[144,228],[297,228],[297,159],[508,159],[508,302],[590,302]], tree:'arbre', ponds:0, art:'map-3', inside:true, artPath:true, artHouse:true, pathW:40, bridgeBox:[48,38],
    artPonds:[[524,95,64,32],[315,302,64,31]],
    lights:[[220,420,55],[556,262,45],[598,269,55],[173,218,55],[414,143,55],[140,298,55]],
    block:[[612,244,60],[65,35,60],[79,78,35],[137,161,22],[587,402,25],[86,402,55],[22,380,35],[220,416,18]], pool:['brume','furtive','nuee','voilee'], },
  { name:'La Serre de Cristal', color:'#c8ecff', ground:['#2a4f6e','#223f66'], path:['#6a7aa8','#a8b8e0'], decor:'cristal',
    pts:[[-34.0,206.0],[15.3,209.0],[90.9,209.3],[136.1,151.3],[152.2,120.1],[172.3,104.2],[191.7,97.0],[222.7,95.0],[239.9,96.8],[278.3,125.7],[285.8,128.8],[297.5,130.4],[382.6,130.7],[393.2,127.9],[400.0,121.9],[403.0,112.4],[402.2,98.5],[394.4,61.0],[404.2,46.6],[419.3,31.9],[434.7,26.8],[483.2,19.1],[537.4,19.4],[582.5,31.7],[591.5,35.9],[605.1,47.3],[618.3,62.8],[622.4,107.8],[613.3,120.6],[595.2,132.6],[581.8,137.2],[537.0,145.9],[526.0,151.0],[508.2,164.2],[507.9,206.8],[521.3,223.1],[536.7,232.4],[592.6,238.8],[612.8,246.0],[623.6,252.6],[638.8,266.8],[642.7,272.9],[644.9,286.3],[645.0,304.2],[642.9,309.6],[632.9,325.2],[624.6,334.1],[615.1,340.8],[603.0,345.1],[548.5,353.5],[549.7,370.5],[552.7,380.6],[560.5,391.6],[575.2,401.9],[593.5,409.9],[608.8,414.0],[619.5,414.8],[646.4,409.5],[713.9,387.0],[756.0,379.0]],
    routes:[[[-34.0,206.0],[15.3,209.0],[90.9,209.3],[136.1,151.3],[152.2,120.1],[172.3,104.2],[191.7,97.0],[222.7,95.0],[239.9,96.8],[278.3,125.7],[285.8,128.8],[297.5,130.4],[382.6,130.7],[393.2,127.9],[400.0,121.9],[403.0,112.4],[402.2,98.5],[394.4,61.0],[404.2,46.6],[419.3,31.9],[434.7,26.8],[483.2,19.1],[537.4,19.4],[582.5,31.7],[591.5,35.9],[605.1,47.3],[618.3,62.8],[622.4,107.8],[613.3,120.6],[595.2,132.6],[581.8,137.2],[537.0,145.9],[526.0,151.0],[508.2,164.2],[507.9,206.8],[521.3,223.1],[536.7,232.4],[592.6,238.8],[612.8,246.0],[623.6,252.6],[638.8,266.8],[642.7,272.9],[644.9,286.3],[645.0,304.2],[642.9,309.6],[632.9,325.2],[624.6,334.1],[615.1,340.8],[603.0,345.1],[548.5,353.5],[549.7,370.5],[552.7,380.6],[560.5,391.6],[575.2,401.9],[593.5,409.9],[608.8,414.0],[619.5,414.8],[646.4,409.5],[713.9,387.0],[756.0,379.0]],[[-34.0,206.0],[15.3,209.0],[87.9,209.2],[102.8,226.2],[135.1,256.3],[155.4,306.8],[178.2,326.4],[204.3,335.9],[223.2,336.5],[247.5,331.7],[298.1,328.4],[347.5,336.1],[364.4,332.0],[400.1,314.6],[422.3,307.0],[448.4,302.9],[462.8,303.5],[490.4,311.3],[519.2,324.8],[548.4,353.4],[549.7,370.5],[552.7,380.6],[560.5,391.6],[575.2,401.9],[593.5,409.9],[608.8,414.0],[619.5,414.8],[634.7,412.5],[713.9,387.0],[756.0,379.0]]], tree:'sapin', ponds:0, art:'map-4', inside:true, artPath:true, artHouse:true, pathW:44, bridgeBox:[32,26],
    artPonds:[[308,232,121,65]],
    lights:[[491,83,75],[451,368,75]],
    block:[[491,83,28],[451,368,28],[322,4,40],[322,43,22],[31,309,40],[31,354,25],[25,-13,30],[31,63,25],[93,390,38],[135,404,24],[403,407,22],[553,69,18],[629,187,20],[573,289,18],[626,-13,18],[440,213,12],[200,156,12],[231,131,12]], pool:['brume','furtive','nuee','voilee','colosse'], },
  { name:'Le Jardin de la Lune', color:'#b49cff', ground:['#2a2466','#1b1446'], path:['#5a3f98','#9a7ad8'], decor:'lune',
    pts:[[-24,240],[140,240],[140,60],[380,60],[380,380],[600,380],[600,140],[240,140],[240,310],[470,310],[470,215]], tree:'arbreLune', ponds:1, pool:['brume','furtive','nuee','voilee','colosse'], },
];

/* ---------- Niveaux de campagne : 5 jardins × 3 niveaux ---------- */
// réglages à la main pour les niveaux jugés trop durs (clé : jardin-niveau)
const EASE = { '2-2': {waves:-2, gold:120} };   // niveau 9
function levelDef(g, l){
  const startN = 1 + g*3 + l*2, E = EASE[`${g}-${l}`] || {};
  return {
    g, l, startN,
    waves: (g === 0 ? 6 + l*2 : 8 + g*2 + l*2) + (E.waves || 0),
    gold: g >= 3 ? 1000 : Math.round(250 + (startN-1)*40) + (g === 0 ? 60 : 0) + (E.gold || 0),   // à partir du niveau 10 : 1000 de départ
    ramp: g >= 3,   // à partir du niveau 10 : les 5 premières vagues montent en douceur
    hp: (g === 0 ? .7 : 1) * (E.hp || 1),
    lives: 20,
    plants: g === 0 && l === 0 ? ['luciole'] : g === 0 && l === 1 ? ['luciole','ronce'] : g < 2 ? ['luciole','ronce','lanterne'] : ['luciole','ronce','lanterne','lotus'],
    maxLevel: g === 0 ? 1 : 3,
    pool: GARDENS[g].pool,
    boss: g === 4 && l === 2,
  };
}

/* ---------- Difficultés (mode Survie) ---------- */
const DIFFS = {
  facile:    {name:'Facile',    gold:1.25, lives:30, hp:.75},
  normal:    {name:'Normal',    gold:1,    lives:25, hp:1},
  difficile: {name:'Difficile', gold:.85,  lives:20, hp:1.3},
};

/* ---------- Génération des vagues ---------- */
function rng(seed){ let s = seed % 2147483647 || 1; return () => (s = s*16807 % 2147483647) / 2147483647; }
const COST = {brume:1, furtive:1.4, nuee:.35, voilee:2.4};
const GAP  = {brume:.6, furtive:.45, nuee:.14, voilee:.9};
// n : numéro de difficulté de la vague. gate : n'autorise un type qu'à partir de son numéro (Survie).
function makeWave(n, pool, seed, colosses, gate){
  const r = rng(n*7919 + seed*131 + 17);
  let avail = pool.filter(t => t !== 'colosse' && (!gate || n >= UNLOCK[t]));
  if (!avail.length) avail = ['brume'];
  const groups = [];
  const budget = 6 + n*2.5;
  const parts = 1 + Math.min(4, Math.floor(n/6));
  let start = 0;
  for (let i = 0; i < parts; i++){
    const type = i === 0 ? avail[avail.length-1 - Math.floor(r()*Math.min(2, avail.length))] : avail[Math.floor(r()*avail.length)];
    const count = Math.max(3, Math.round(budget/parts/COST[type]));
    const gap = GAP[type]*Math.max(.4, 1 - n*.006);
    groups.push([type, count, gap, start]);
    start += count*gap*.55 + 1;
  }
  for (let i = 0; i < colosses; i++) groups.push(['colosse', 1, 1, 3 + i*4]);
  return groups;
}
const hpMult = n => 1 + .08*(n-1) + .0008*(n-1)*(n-1);

/* ---------- Scènes animées de l'histoire ----------
   Chaque scène : t (texte de Lumi), bg (décor), a (acteurs).
   Acteur : i image, x/y centre en % de l'écran, h hauteur en % de l'écran,
   e entrée (left, right, top, pop, rise, fade), l boucle (bob, float, shake, pulse, spin, ghost, grow, jump, sway, fly),
   d délai en secondes, f retourné, g gris. */
const L = (x = 18, l = 'bob', d = 0) => ({i:'lumi', x, y:66, h:42, e:'left', l, d});
const STORY = {
  '0-intro': [
    {t:'Bonsoir ! Moi, c’est Lumi, la luciole du jardin.', bg:'histoire-lune',
      a:[L(30), {i:'icone-etoile', x:70, y:22, h:9, e:'pop', l:'pulse', d:.6}, {i:'icone-etoile', x:86, y:34, h:6, e:'pop', l:'pulse', d:.9}]},
    {t:'Cette nuit, la Grande Éclipse a avalé la lumière de la Lune… et ses petites ombres envahissent nos jardins !', bg:'histoire-lune', dark:true,
      a:[{i:'ombre-eclipse', x:52, y:24, h:40, e:'grow', l:'float'}, L(14, 'shake', .2),
         {i:'ombre-brume', x:40, y:74, h:16, e:'top', l:'bob', d:.8}, {i:'ombre-brume', x:62, y:78, h:14, e:'top', l:'bob', d:1.1}, {i:'ombre-furtive', x:82, y:72, h:16, e:'right', l:'shake', d:1.4}]},
    {t:'Les ombres détestent la lumière. Aide-moi à planter des lumières pour protéger la maison de Mamie !', bg:'histoire-1',
      a:[L(16, 'jump'), {i:'luciole-1', x:42, y:70, h:22, e:'pop', l:'float', d:.5}, {i:'ronce-1', x:60, y:76, h:22, e:'pop', l:'sway', d:.8}, {i:'lanterne-1', x:78, y:70, h:26, e:'pop', l:'sway', d:1.1}]},
  ],
  '0-outro': [
    {t:'Le potager est sauvé ! Regarde : une ombre a laissé tomber un éclat de lune.', bg:'histoire-1',
      a:[L(22, 'jump'), {i:'icone-eclat', x:58, y:50, h:30, e:'top', l:'pulse', d:.4, glow:true}]},
    {t:'Il en reste quatre, cachés dans d’autres jardins. En route !', bg:'histoire-1',
      a:[L(14), ...[0, 1, 2, 3, 4].map(k => ({i:'icone-eclat', x:34 + k*14, y:46, h:16, e:'pop', l:k ? 'float' : 'pulse', d:.2 + k*.25, g:k > 0, glow:!k}))]},
  ],
  '1-intro': [
    {t:'Bienvenue au Verger ! Ici vivent toutes mes cousines lucioles.', bg:'histoire-2',
      a:[L(18), {i:'luciole-2', x:46, y:34, h:18, e:'right', l:'fly', d:.4}, {i:'luciole-etoile', x:66, y:46, h:18, e:'right', l:'fly', d:.7}, {i:'luciole-feu', x:84, y:30, h:18, e:'right', l:'fly', d:1}]},
    {t:'Attention aux Nuées : de toutes petites ombres qui arrivent en groupe.', bg:'histoire-2', dark:true,
      a:[L(14, 'shake'), {i:'ombre-nuee', x:48, y:72, h:20, e:'right', l:'bob', d:.3}, {i:'ombre-nuee', x:66, y:62, h:18, e:'right', l:'bob', d:.6}, {i:'ombre-nuee', x:84, y:76, h:20, e:'right', l:'bob', d:.9}]},
    {t:'Bonne nouvelle : tes plantes peuvent maintenant choisir un pouvoir au niveau 3 !', bg:'histoire-2',
      a:[L(16, 'jump'), {i:'luciole-comete', x:44, y:62, h:26, e:'pop', l:'float', d:.4, glow:true}, {i:'lanterne-soleil', x:64, y:64, h:30, e:'pop', l:'sway', d:.7, glow:true}, {i:'ronce-glacier', x:84, y:70, h:24, e:'pop', l:'pulse', d:1, glow:true}]},
  ],
  '1-outro': [
    {t:'Deuxième éclat de lune ! Les lucioles du Verger brillent de nouveau.', bg:'histoire-2',
      a:[L(18, 'jump'), ...[0, 1].map(k => ({i:'icone-eclat', x:52 + k*16, y:46, h:22, e:'top', l:'pulse', d:.3 + k*.3, glow:true})),
         {i:'luciole-1', x:86, y:26, h:14, e:'right', l:'fly', d:.9}]},
  ],
  '2-intro': [
    {t:'Bienvenue au Jardin d’Eau ! Voici le Lotus : il ne pousse que dans les mares, et ses bulles repoussent les ombres en arrière.', bg:'histoire-3',
      a:[L(18, 'float'), {i:'lotus-1', x:60, y:72, h:26, e:'rise', l:'bob', d:.5, glow:true}, {i:'lotus-tourbillon', x:80, y:76, h:22, e:'rise', l:'bob', d:.8}]},
    {t:'Et méfie-toi des Voilées : elles sont invisibles dans le noir. Seul le halo d’une Fleur-Lanterne les montre !', bg:'histoire-3', dark:true,
      a:[L(14), {i:'lanterne-2', x:44, y:66, h:30, e:'pop', l:'sway', d:.3, glow:true}, {i:'ombre-voilee', x:66, y:62, h:24, e:'fade', l:'ghost', d:.8}, {i:'ombre-voilee', x:84, y:70, h:20, e:'fade', l:'ghost', d:1.3}]},
  ],
  '2-outro': [
    {t:'Troisième éclat ! Les grenouilles chantent pour te remercier.', bg:'histoire-3',
      a:[L(18, 'jump'), ...[0, 1, 2].map(k => ({i:'icone-eclat', x:46 + k*15, y:46, h:20, e:'top', l:'pulse', d:.3 + k*.3, glow:true}))]},
  ],
  '3-intro': [
    {t:'Brrr, il fait froid dans la Serre de Cristal !', bg:'histoire-4',
      a:[L(30, 'shake'), {i:'ronce-givree', x:66, y:72, h:24, e:'pop', l:'sway', d:.5}, {i:'ronce-glacier', x:84, y:66, h:22, e:'pop', l:'pulse', d:.8}]},
    {t:'On raconte qu’un Colosse se cache ici. Il est lent, mais très costaud : prépare beaucoup de lumière.', bg:'histoire-4', dark:true, quake:true,
      a:[L(14, 'shake'), {i:'ombre-colosse', x:64, y:62, h:58, e:'right', l:'stomp', d:.3}]},
  ],
  '3-outro': [
    {t:'Quatrième éclat ! Il n’en reste qu’un… et c’est la Grande Éclipse qui l’a.', bg:'histoire-4',
      a:[L(16), ...[0, 1, 2, 3].map(k => ({i:'icone-eclat', x:34 + k*12, y:56, h:16, e:'top', l:'pulse', d:.2 + k*.25, glow:true})),
         {i:'ombre-eclipse', x:84, y:30, h:34, e:'fade', l:'float', d:1.4}]},
  ],
  '4-intro': [
    {t:'Nous y sommes : le Jardin de la Lune.', bg:'histoire-5',
      a:[L(24, 'float'), {i:'icone-lune', x:76, y:26, h:18, e:'fade', l:'pulse', d:.5, g:true}]},
    {t:'La Grande Éclipse va venir en personne. Quand elle approche, tout s’assombrit et tes plantes voient moins loin.', bg:'histoire-5', dark:true, quake:true,
      a:[L(12, 'shake'), {i:'ombre-eclipse', x:60, y:46, h:66, e:'grow', l:'float', d:.2}]},
    {t:'Tiens bon jusqu’au bout. Je crois en toi !', bg:'histoire-5',
      a:[L(16, 'jump'), {i:'luciole-comete', x:40, y:64, h:24, e:'left', l:'float', d:.3, glow:true}, {i:'lanterne-pleine-lune', x:60, y:62, h:30, e:'rise', l:'sway', d:.6, glow:true}, {i:'ronce-royale', x:80, y:70, h:24, e:'right', l:'pulse', d:.9, glow:true}]},
  ],
  '4-outro': [
    {t:'Tu as réussi ! La Grande Éclipse s’est dissipée et la Lune brille de nouveau !', bg:'histoire-fin',
      a:[L(18, 'jump'), ...[0, 1, 2, 3, 4].map(k => ({i:'icone-eclat', x:36 + k*12, y:76, h:14, e:'fade', l:'up', d:.2 + k*.2, glow:true}))]},
    {t:'Tous les jardins sont sauvés. Merci, petit jardinier de la nuit !', bg:'histoire-fin',
      a:[L(14, 'jump'), {i:'luciole-1', x:34, y:66, h:20, e:'pop', l:'jump', d:.3}, {i:'lanterne-1', x:50, y:66, h:24, e:'pop', l:'jump', d:.45}, {i:'ronce-1', x:66, y:72, h:20, e:'pop', l:'jump', d:.6}, {i:'maison', x:85, y:64, h:32, e:'rise', l:'bob', d:.8}]},
    {t:'Si tu veux encore jouer, le mode Survie t’attend…', bg:'histoire-fin',
      a:[L(30, 'bob'), {i:'icone-lune', x:70, y:46, h:26, e:'pop', l:'spin', d:.4, glow:true}]},
  ],
};

/* ---------- Une carte par niveau (clé : jardin-niveau). Les niveaux 1, 4, 7 et 10 gardent la carte du jardin. ---------- */
const LEVEL_MAPS = {
  '0-1': {"art":"map-0-1","inside":true,"artPath":true,"artHouse":true,"pathW":46,"lights":[[288,21,70],[229,18,52],[164,43,70],[516,59,52],[125,104,70],[228,67,52],[570,86,52],[487,112,52],[550,127,52],[95,140,52],[322,151,52],[464,160,52],[81,173,52],[604,186,52]],"block":[[288,21,14],[229,18,14],[164,43,14],[516,59,14],[125,104,14],[228,67,14],[570,86,14],[487,112,14],[550,127,14],[95,140,14],[322,151,14],[464,160,14],[81,173,14],[604,186,14],[99,72,48],[580,254,58],[330,382,38],[410,388,42],[480,388,36],[591,354,40],[122,289,40],[160,370,26],[520,100,40],[515,195,34]],"pts":[[138,113],[165.9,113.4],[182.8,122.9],[194.1,124.5],[285.9,106.5],[308.4,104.1],[340.3,104.4],[359.1,107.2],[372.2,112.3],[383.3,121.0],[391.1,132.2],[392.8,149.1],[390.9,160.3],[379.7,173.0],[368.4,179.8],[351.6,182.7],[255.9,183.1],[229.7,187.5],[222.2,190.8],[214.7,196.3],[204.5,207.2],[199.4,216.6],[197.9,225.9],[198.4,244.7],[201.8,254.1],[207.4,261.6],[218.4,272.2],[229.7,279.0],[240.9,283.1],[257.8,285.8],[285.9,285.9],[300.9,283.9],[323.4,276.5],[368.4,254.7],[383.4,250.5],[404.1,248.4],[419.1,249.2],[441.6,254.2],[458.4,261.8],[482.8,275.5],[503.4,283.1],[514.7,283.5],[529.7,278.4]]},
  '0-2': {"art":"map-0-2","inside":true,"artPath":true,"artHouse":true,"pathW":46,"lights":[[88,82,70],[176,60,52],[366,60,52],[640,71,52],[543,80,52],[350,87,52],[588,91,52],[585,137,70],[611,115,52],[231,117,52],[520,121,52],[646,141,70],[116,138,52],[623,162,52]],"block":[[88,82,14],[176,60,14],[366,60,14],[640,71,14],[543,80,14],[350,87,14],[588,91,14],[585,137,14],[611,115,14],[231,117,14],[520,121,14],[646,141,14],[116,138,14],[623,162,14],[70,75,48],[632,115,58]],"pts":[[105.9,113.4],[122.8,113.2],[139.7,109.8],[150.9,111.0],[158.4,115.0],[167.8,122.9],[174.5,130.3],[178.8,137.8],[180.9,152.8],[180.8,169.7],[179.2,179.1],[165.3,214.7],[141.9,259.7],[139.9,269.1],[139.9,291.6],[144.3,302.8],[160.3,318.4],[175.3,325.6],[197.8,330.4],[248.4,334.5],[278.4,334.5],[308.4,329.5],[317.8,325.8],[325.3,321.0],[341.1,304.7],[346.2,293.4],[347.7,282.2],[348.0,225.9],[350.6,214.7],[355.3,205.3],[362.9,196.0],[372.2,187.6],[381.6,182.6],[390.9,181.0],[415.3,181.1],[424.7,182.7],[432.2,186.1],[443.4,196.0],[451.2,205.3],[464.8,240.9],[480.9,259.6],[492.2,268.9],[505.3,276.2],[522.2,280.9],[533.4,282.2],[550.3,281.6],[563.4,277.4],[572.8,270.7],[586.5,255.9],[590.9,244.7],[591.9,203.4],[597.2,186.6]]},
  '1-1': {"art":"map-1-1","inside":true,"artPath":true,"artHouse":true,"pathW":42,"lights":[[255,-5,52],[124,19,52],[434,58,52],[230,137,52],[214,165,52],[553,156,52],[644,196,52],[608,268,70],[584,236,52],[222,251,52],[635,252,52],[651,291,52],[82,304,52],[619,311,52]],"block":[[255,-5,14],[124,19,14],[434,58,14],[230,137,14],[214,165,14],[553,156,14],[644,196,14],[608,268,14],[584,236,14],[222,251,14],[635,252,14],[651,291,14],[82,304,14],[619,311,14],[630,275,58]],"pts":[[-20,280.3],[0.9,280.3],[8.4,274.0],[15.9,271.2],[70.3,270.9],[89.1,268.2],[104.1,263.2],[117.2,255.2],[136.5,235.3],[147.0,214.7],[149.0,203.4],[149.6,160.3],[153.3,143.4],[158.1,134.1],[173.4,117.4],[186.6,108.1],[209.1,99.9],[231.6,96.7],[248.4,96.7],[265.3,99.0],[284.1,104.9],[300.9,115.7],[309.9,124.7],[316.3,134.1],[323.3,150.9],[325.3,164.1],[325.0,192.2],[318.0,239.1],[317.8,272.8],[319.1,284.1],[324.1,297.2],[333.2,310.3],[347.8,323.8],[360.9,330.5],[383.4,336.4],[432.2,336.0],[443.4,333.1],[458.4,326.7],[475.1,312.2],[484.7,299.1],[490.0,282.2],[490.3,239.1],[488.5,199.7],[493.8,175.3],[500.0,165.9],[518.4,147.7],[537.2,137.7],[549.8,128.9],[554.6,129.7],[565.3,138.1],[576.6,144.7],[592.7,160.3],[600.7,175.3],[604.8,194.1],[615.6,208.3],[621.6,220.2],[631.2,231.9],[634.7,240.9]],"over":[[0.47,"bois"],[0.76,"bois"]]},
  '1-2': {"art":"map-1-2","inside":true,"artPath":true,"artHouse":true,"pathW":42,"lights":[[117,4,52],[177,7,52],[142,33,52],[580,83,52],[565,111,52],[632,145,52],[232,180,52],[652,194,52],[216,211,52],[612,274,70],[588,234,52],[667,271,70],[576,297,52],[85,300,52]],"block":[[117,4,14],[177,7,14],[142,33,14],[580,83,14],[565,111,14],[632,145,14],[232,180,14],[652,194,14],[216,211,14],[612,274,14],[588,234,14],[667,271,14],[576,297,14],[85,300,14],[642,295,58]],"pts":[[-20,139.7],[23.4,139.7],[42.2,137.8],[109.7,138.1],[128.4,143.4],[139.7,149.6],[156.8,167.8],[163.1,182.8],[164.2,280.3],[168.0,295.3],[174.5,306.6],[192.2,324.6],[210.9,334.3],[224.1,337.9],[255.9,341.9],[284.1,341.9],[312.2,337.2],[329.1,330.3],[347.6,314.1],[357.0,299.1],[361.5,284.1],[362.8,272.8],[362.6,242.8],[359.1,207.2],[359.4,150.9],[364.4,134.1],[374.6,115.3],[392.8,98.0],[405.9,90.7],[419.1,86.0],[434.1,83.6],[467.8,83.5],[488.4,87.8],[499.7,93.2],[514.5,106.0],[524.0,119.1],[528.9,130.3],[529.7,186.6],[527.9,207.2],[527.9,244.7],[529.2,254.1],[536.4,276.6],[557.2,308.4],[565.3,317.3],[574.7,322.3],[591.6,323.4]],"over":[[0.22,"bois"],[0.54,"bois"]]},
  '2-1': {"art":"map-2-1","inside":true,"artPath":true,"artHouse":true,"pathW":40,"lights":[[247,-7,52],[171,16,52],[85,62,70],[363,89,52],[635,199,70],[589,223,52],[613,268,70],[221,230,52],[417,244,52],[70,246,52],[638,248,52],[175,248,52],[585,253,52],[660,271,70]],"block":[[247,-7,14],[171,16,14],[85,62,14],[363,89,14],[635,199,14],[589,223,14],[613,268,14],[221,230,14],[417,244,14],[70,246,14],[638,248,14],[175,248,14],[585,253,14],[660,271,14],[630,275,58]],"pts":[[-20,160.3],[0.9,160.3],[6.8,155.8],[29.1,147.8],[38.4,147.8],[51.6,152.2],[59.1,152.6],[77.8,148.6],[90.9,144.0],[111.6,142.0],[122.4,134.0],[133.0,115.3],[150.9,96.9],[158.4,91.8],[179.1,84.9],[190.3,83.5],[239.1,83.5],[250.2,85.4],[263.6,96.0],[280.3,103.3],[291.6,115.3],[294.7,124.7],[296.4,145.3],[302.9,167.8],[309.1,180.9],[309.1,186.6],[303.0,209.1],[298.6,220.3],[291.9,231.6],[290.0,239.1],[290.5,250.3],[288.3,261.6],[288.5,269.1],[298.2,285.9],[300.4,293.4],[295.8,312.2],[297.8,321.6],[308.5,334.5],[336.6,358.7],[342.2,360.5],[360.9,361.3],[381.6,364.5],[411.6,364.1],[426.6,356.9],[432.2,355.7],[447.2,359.7],[452.7,359.7],[458.4,356.2],[462.2,348.4],[466.2,344.2],[480.4,338.4],[484.2,334.4],[491.8,310.3],[494.0,276.6],[492.1,254.1],[494.7,242.8],[491.1,220.3],[481.8,201.6],[481.5,184.7],[484.0,177.2],[492.2,164.1],[497.1,149.1],[512.8,133.4],[522.2,128.4],[529.7,126.8],[567.2,124.8],[574.7,125.7],[582.2,128.6],[591.2,136.0],[605.0,154.7],[608.1,164.1],[609.6,186.5],[612.8,191.6],[619.7,195.9]],"artPonds":[[193,230,51,42],[399,233,39,50]],"over":[[0.4,"pierre"],[0.74,"pierre"]]},
  '2-2': {"art":"map-2-2","inside":true,"artPath":true,"artHouse":true,"pathW":40,"lights":[[118,25,52],[87,64,70],[267,200,52],[219,220,52],[584,229,52],[258,241,52],[541,249,52],[558,288,70],[151,264,52],[597,290,70],[530,318,52],[570,327,52],[486,348,52],[410,354,52]],"block":[[118,25,14],[87,64,14],[267,200,14],[219,220,14],[584,229,14],[258,241,14],[541,249,14],[558,288,14],[151,264,14],[597,290,14],[530,318,14],[570,327,14],[486,348,14],[410,354,14],[590,297,58]],"pts":[[-20,315.9],[0.9,315.9],[14.1,312.9],[40.3,315.9],[75.9,313.1],[94.7,307.1],[112.9,291.5],[126.5,270.9],[129.5,255.9],[133.5,244.7],[133.7,233.4],[128.6,192.2],[128.6,158.4],[131.7,141.6],[140.7,117.3],[145.6,110.8],[173.4,90.2],[186.6,83.3],[203.4,78.7],[229.7,77.5],[250.3,74.5],[255.9,75.2],[270.9,81.2],[295.3,78.4],[314.1,84.9],[330.7,96.9],[344.2,115.3],[355.3,135.9],[356.9,141.6],[356.5,150.9],[349.9,184.7],[349.7,220.3],[351.3,229.7],[356.0,237.0],[367.3,247.3],[376.2,260.6],[381.6,263.7],[405.9,270.7],[422.8,270.9],[443.4,267.3],[458.4,260.5],[473.4,248.4],[481.9,239.1],[486.4,231.6],[501.4,192.2],[505.1,171.6],[523.0,141.6],[537.2,125.4],[546.6,119.6],[557.8,115.2],[572.8,113.4],[595.3,114.9],[604.7,121.0],[620.6,136.0],[626.4,149.1],[630.6,171.6],[630.8,199.7],[627.2,210.9]],"artPonds":[[240,211,50,50],[444,354,64,30]],"over":[[0.22,"pierre"],[0.54,"pierre"]]},
  '3-1': {"art":"map-3-1","inside":true,"artPath":true,"artHouse":true,"pathW":44,"lights":[[515,113,70],[248,151,52],[537,162,52],[526,287,52],[172,362,70]],"block":[[515,113,14],[248,151,14],[537,162,14],[526,287,14],[172,362,14]],"pts":[[-20.0,120.0],[-6.8,121.1],[13.0,129.0],[95.9,130.1],[126.4,134.1],[148.8,145.3],[154.3,150.3],[162.2,161.5],[170.5,177.8],[176.7,224.3],[181.8,244.3],[188.0,260.6],[202.1,285.6],[223.3,310.0],[238.9,321.7],[250.4,328.2],[281.8,339.8],[315.3,343.6],[355.9,341.9],[368.3,339.4],[393.8,330.1],[402.4,325.1],[419.5,311.0],[427.8,301.1],[440.4,280.4],[455.6,244.8],[458.0,234.4],[457.1,191.0],[448.6,164.1],[431.4,128.3],[427.1,116.2],[425.2,94.7],[425.7,89.8],[429.6,82.5],[438.2,70.9],[449.2,60.9],[470.9,51.5],[488.1,48.2],[512.1,46.1],[540.8,47.3],[555.9,49.9],[574.3,57.0],[597.1,71.4],[603.9,81.8],[613.6,105.7],[615.2,125.4],[614.7,151.2],[595.6,218.6],[594.7,233.6],[597.7,286.9],[606.0,307.1],[613.5,319.9],[620.7,326.1],[641.8,337.3],[660.7,341.2],[686.2,342.9],[735.3,339.7],[760.0,340.0]],"artPonds":[[317,229,55,48]]},
  '3-2': {"art":"map-3-2","inside":true,"artPath":true,"artHouse":true,"pathW":44,"lights":[[293,3,52],[478,41,70],[215,47,52],[631,68,52],[229,147,52],[464,185,52],[338,200,52],[173,385,70],[538,382,52]],"block":[[293,3,14],[478,41,14],[215,47,14],[631,68,14],[229,147,14],[464,185,14],[338,200,14],[173,385,14],[538,382,14]],"routes":[[[-20.0,220.0],[17.7,217.5],[120.3,217.9],[132.9,185.8],[141.3,170.7],[182.4,131.1],[206.3,117.1],[238.6,104.2],[273.0,97.2],[324.1,93.8],[382.2,95.5],[411.4,98.5],[448.1,109.2],[472.4,119.1],[493.3,132.2],[521.4,156.9],[537.4,186.5],[550.4,222.8],[555.1,226.9],[620.0,254.2],[708.4,272.0],[760.0,280.0]],[[-20.0,220.0],[17.7,217.5],[120.4,218.2],[125.6,230.6],[130.6,252.5],[134.4,262.6],[153.4,285.3],[176.1,303.8],[206.0,320.1],[231.9,331.1],[268.8,340.3],[299.6,344.1],[349.8,345.2],[391.7,343.1],[425.4,337.5],[444.0,332.3],[459.7,325.7],[495.1,307.2],[524.0,282.2],[533.6,264.6],[545.9,234.8],[551.8,226.5],[566.0,230.6],[620.0,254.2],[708.4,272.0],[760.0,280.0]]],"pts":[[-20.0,220.0],[17.7,217.5],[120.3,217.9],[132.9,185.8],[141.3,170.7],[182.4,131.1],[206.3,117.1],[238.6,104.2],[273.0,97.2],[324.1,93.8],[382.2,95.5],[411.4,98.5],[448.1,109.2],[472.4,119.1],[493.3,132.2],[521.4,156.9],[537.4,186.5],[550.4,222.8],[555.1,226.9],[620.0,254.2],[708.4,272.0],[760.0,280.0]],"artPonds":[[337,228,78,60]]},
  '4-0': {"art":"map-4-0","inside":true,"artPath":true,"artHouse":true,"pathW":42,"lights":[[46,13,52],[620,15,52],[676,21,52],[491,25,52],[211,71,52],[632,106,70],[248,76,70],[319,68,52],[272,97,70],[238,112,52],[495,133,52],[620,142,52],[83,192,52],[48,219,52]],"block":[[46,13,14],[620,15,14],[676,21,14],[491,25,14],[211,71,14],[632,106,14],[248,76,14],[319,68,14],[272,97,14],[238,112,14],[495,133,14],[620,142,14],[83,192,14],[48,219,14],[587,142,52]],"pts":[[-20.0,300.0],[-5.2,299.5],[20.4,295.7],[55.9,298.1],[95.6,294.9],[112.3,290.2],[141.6,271.9],[157.0,257.3],[166.7,236.9],[168.7,216.0],[165.5,168.9],[170.2,155.0],[179.6,142.6],[204.3,120.2],[223.1,110.2],[237.2,106.4],[270.6,103.9],[303.5,106.4],[317.1,111.1],[341.4,128.9],[363.3,161.0],[355.3,239.6],[358.2,253.1],[364.5,267.5],[380.6,287.9],[393.2,297.6],[408.8,305.2],[436.2,313.0],[471.3,316.7],[485.5,314.9],[526.3,305.7],[552.5,291.7],[580.9,259.4],[586.7,246.2],[589.2,231.2],[587.3,186.6]]},
  '4-1': {"art":"map-4-1","inside":true,"artPath":true,"artHouse":true,"pathW":42,"lights":[[480,41,52],[672,39,52],[540,42,52],[603,71,70],[39,51,52],[291,77,70],[650,77,52],[248,69,52],[353,70,52],[681,77,52],[624,104,70],[251,100,52],[344,102,52],[116,108,52]],"block":[[480,41,14],[672,39,14],[540,42,14],[603,71,14],[39,51,14],[291,77,14],[650,77,14],[248,69,14],[353,70,14],[681,77,14],[624,104,14],[251,100,14],[344,102,14],[116,108,14],[637,183,52]],"pts":[[-20,120.9],[0.9,120.9],[6.6,123.6],[14.1,124.6],[109.7,124.9],[119.1,127.4],[128.4,133.2],[148.8,152.8],[156.4,165.9],[162.0,192.2],[163.1,244.7],[166.9,257.8],[178.0,282.2],[207.2,312.1],[216.6,319.9],[248.4,332.2],[269.1,335.7],[287.8,341.8],[375.9,342.0],[407.8,337.6],[415.3,333.8],[462.6,285.9],[469.7,272.8],[499.7,194.1],[522.2,169.9],[533.4,162.7],[552.2,158.5],[585.9,158.6],[593.4,160.4],[602.8,167.9],[620.4,186.6],[622.8,192.2],[624.6,205.3],[630.9,214.7]],"artPonds":[[320,225,47,34]]},
  '4-2': {"art":"map-4-2","inside":true,"artPath":true,"artHouse":true,"pathW":42,"lights":[[377,9,52],[527,9,52],[78,17,52],[591,23,52],[697,50,52],[644,66,70],[197,73,70],[244,66,52],[149,68,52],[57,74,52],[643,98,52],[338,161,52],[443,176,52],[190,175,52]],"block":[[377,9,14],[527,9,14],[78,17,14],[591,23,14],[697,50,14],[644,66,14],[197,73,14],[244,66,14],[149,68,14],[57,74,14],[643,98,14],[338,161,14],[443,176,14],[190,175,14],[632,135,52]],"pts":[[-20,370.3],[109.2,370.3],[109.2,100.3],[261.1,100.3],[261.1,312.7],[402.7,312.7],[402.7,81.1],[549.8,81.1],[549.8,312.7],[632.3,312.7],[632.3,180]],"artPonds":[[192,221,26,60],[333,209,23,53]]},
};
