'use strict';
/* Données du jeu : plantes, ombres, jardins, histoire, vagues. */

// taille de la carte en unités du jeu ; la grande carte de Survie est plus grande
let W = 720, H = 420;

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
// ——— plantes débloquées pendant la campagne ———
PLANTS.tournesol = { name:'Tournesol-Rosée', cost:500, glow:30,
  base:[
    {name:'Tournesol-Rosée', col:'#ffd23f', acc:'#ff9fc7', range:0, dew:25},
    {name:'Tournesol Doré', col:'#ffb347', acc:'#fff2c2', range:0, dew:45, cost:600, desc:'Récolte 45 rosée par vague'}],
  a:[
    {name:'Grand Soleil', col:'#ffe14d', acc:'#ffffff', range:0, dew:90, cost:600, desc:'Récolte 90 rosée par vague'},
    {name:'Astre', col:'#fff3b0', acc:'#ffd23f', range:0, dew:180, cost:1200, desc:'Récolte 180 rosée par vague'}],
  b:[
    {name:'Guérisseur', col:'#ff8fc7', acc:'#ffe0ef', range:0, dew:55, heal:1, cost:500, desc:'55 rosée et soigne 1 cœur par vague'},
    {name:'Cœur d’or', col:'#ff4fa0', acc:'#ffd23f', range:0, dew:90, heal:3, cost:1000, desc:'90 rosée et soigne 3 cœurs par vague'}]};
PLANTS.prisme = { name:'Prisme de Cristal', cost:450, glow:38, sz:1.08,
  base:[
    {name:'Prisme de Cristal', col:'#a98af0', acc:'#8fe8ff', range:125, rate:1.3, dmg:2, beams:1},
    {name:'Prisme Taillé', col:'#8a6ad0', acc:'#bfe8ff', range:135, rate:1.1, dmg:3, beams:1, cost:300, desc:'Rayon plus fort et plus rapide'}],
  a:[
    {name:'Arc-en-ciel', col:'#ff7ad0', acc:'#ffe066', range:150, rate:1, dmg:4, beams:1, see:true, rainbow:true, cost:380, desc:'Voit les Voilées, rayon force 4'},
    {name:'Aurore', col:'#7df0b4', acc:'#ff7ad0', range:165, rate:.8, dmg:7, beams:1, see:true, reveal:true, rainbow:true, cost:800, desc:'Montre les Voilées à toutes les plantes autour, force 7'}],
  b:[
    {name:'Éclats', col:'#ff4f9a', acc:'#ffc2e0', range:135, rate:1, dmg:3, beams:3, cost:380, desc:'Le rayon se divise en 3'},
    {name:'Diamant', col:'#e6f6ff', acc:'#8fe8ff', range:150, rate:.75, dmg:6, beams:3, cost:800, desc:'3 rayons de diamant, force 6'}]};
PLANTS.etoile = { name:'Fleur d’Étoile', cost:800, glow:44, sz:1.15,
  base:[
    {name:'Fleur d’Étoile', col:'#ffd23f', acc:'#fff3b0', range:210, rate:2.4, dmg:8, stars:1},
    {name:'Étoile Dorée', col:'#ffb31f', acc:'#fff0a0', range:225, rate:2.2, dmg:13, stars:1, cost:500, desc:'Frappe encore plus fort (force 13)'}],
  a:[
    {name:'Pluie d’étoiles', col:'#8fd8ff', acc:'#e6f7ff', range:235, rate:1.8, dmg:13, stars:3, cost:700, desc:'Lance 3 étoiles à la fois'},
    {name:'Météores', col:'#3d7fff', acc:'#cfe0ff', range:250, rate:1.6, dmg:24, stars:5, splash:28, cost:1500, desc:'5 météores qui explosent (force 24)'}],
  b:[
    {name:'Nova', col:'#c08aff', acc:'#f0e0ff', range:235, rate:2.2, dmg:30, stars:1, splash:36, cost:700, desc:'Une étoile géante qui explose (force 30)'},
    {name:'Supernova', col:'#d040ff', acc:'#ffd23f', range:270, rate:2, dmg:90, stars:1, splash:54, stun:.45, cost:1500, desc:'Explosion énorme qui étourdit (force 90)'}]};
// ——— plantes du Monde 2 ———
PLANTS.gland = { name:'Gland-Gardien', cost:350, glow:30,
  base:[
    {name:'Gland-Gardien', col:'#b07a3c', acc:'#7fd65a', range:72, rate:1, slow:.3},
    {name:'Gland Germé', col:'#9a6630', acc:'#a8e26a', range:82, rate:1, slow:.36, cost:220, desc:'Ralentit plus fort et plus loin'}],
  a:[
    {name:'Jeune Chêne', col:'#6fa83c', acc:'#c8f08a', range:95, rate:5, slow:.42, root:.8, cost:360, desc:'Ses racines bloquent les ombres autour de lui'},
    {name:'Chêne Ancien', col:'#4f8a2c', acc:'#ffd23f', range:110, rate:4, slow:.5, root:1.2, cost:700, desc:'Grandes racines qui bloquent plus souvent'}],
  b:[
    {name:'Gland Chevalier', col:'#c08040', acc:'#ffe0a0', range:85, rate:.6, slow:.36, dmg:1, cost:380, desc:'Frappe toutes les ombres autour de lui'},
    {name:'Gland Paladin', col:'#ffc83d', acc:'#fff3b0', range:95, rate:.5, slow:.42, dmg:4, cost:760, desc:'Frappe toutes les ombres autour (force 4)'}]};
PLANTS.sniper = { name:'Iris Chasseur', cost:600, glow:32, sniper:true,
  base:[
    {name:'Iris Chasseur', col:'#5b7cff', acc:'#ffd23f', range:2000, minR:85, rate:1.8, dmg:8},
    {name:'Iris Affûté', col:'#4a66e0', acc:'#ffe27a', range:2000, minR:85, rate:1.6, dmg:12, cost:350, desc:'Tire plus fort (force 12)'}],
  a:[
    {name:'Iris Perçant', col:'#8a5cff', acc:'#ffd23f', range:2000, minR:85, rate:1.8, dmg:30, cost:520, desc:'Un tir très puissant (force 30)'},
    {name:'Iris Royal', col:'#a040ff', acc:'#ffd23f', range:2000, minR:85, rate:1.6, dmg:70, stun:.35, cost:1000, desc:'Tir royal qui étourdit (force 70)'}],
  b:[
    {name:'Iris Rafale', col:'#3fc8d0', acc:'#ffe27a', range:2000, minR:85, rate:.8, dmg:10, cost:520, desc:'Tire deux fois plus vite'},
    {name:'Iris Éclair', col:'#5fd8ff', acc:'#ffffff', range:2000, minR:85, rate:.45, dmg:14, cost:1000, desc:'Tire à toute vitesse (force 14)'}]};
PLANTS.nuage = { name:'Fleur-Nuage', cost:420, glow:34,
  base:[
    {name:'Fleur-Nuage', col:'#cfe6ff', acc:'#ffffff', range:90, rate:3, push:30},
    {name:'Grand Nuage', col:'#b8dcff', acc:'#ffffff', range:100, rate:2.6, push:40, cost:260, desc:'Souffle plus fort et plus loin'}],
  a:[
    {name:'Orage', col:'#7d8aa8', acc:'#ffe14d', range:105, rate:2.4, push:45, dmg:3, cost:420, desc:'Souffle et foudroie (force 3)'},
    {name:'Tempête', col:'#3d4560', acc:'#ffe14d', range:120, rate:2, push:60, dmg:10, stun:.5, cost:850, desc:'Grande tempête qui étourdit (force 10)'}],
  b:[
    {name:'Nuage Doux', col:'#ffc2e8', acc:'#e6d0ff', range:110, rate:2.4, push:45, slowA:.4, slowT:2, cost:400, desc:'Souffle et ralentit les ombres'},
    {name:'Arc-en-ciel', col:'#ff9ad6', acc:'#ffd23f', range:130, rate:2, push:60, slowA:.5, slowT:3, cost:800, desc:'Grand souffle qui ralentit longtemps'}]};
// niveau de campagne (compté depuis 0) où chaque plante arrive
const PLANT_UNLOCK = {luciole:0, ronce:1, lanterne:2, tournesol:4, lotus:6, prisme:9, etoile:12, gland:15, sniper:18, nuage:24};
const NEW_PLANTS = ['tournesol', 'prisme', 'etoile', 'gland', 'sniper', 'nuage'];

const IMGS = {
  luciole:  {base:['luciole-1','luciole-2'], a:['luciole-etoile','luciole-comete'], b:['luciole-feu','luciole-essaim']},
  lanterne: {base:['lanterne-1','lanterne-2'], a:['lanterne-soleil','lanterne-aurore-v2'], b:['lanterne-lune','lanterne-pleine-lune-v2']},
  ronce:    {base:['ronce-1','ronce-2'], a:['ronce-givree','ronce-glacier'], b:['ronce-epineuse','ronce-royale']},
  lotus:    {base:['lotus-1','lotus-2'], a:['lotus-geant','lotus-royal'], b:['lotus-tourbillon','lotus-maelstrom']},
  tournesol:{base:['tournesol-1','tournesol-p1-2'], a:['tournesol-p1-soleil','tournesol-p1-astre'], b:['tournesol-p1-gueri','tournesol-p1-coeur']},
  prisme:   {base:['prisme-1','prisme-2'], a:['prisme-arcenciel','prisme-aurore'], b:['prisme-eclats','prisme-diamant']},
  gland:    {base:['gland-1','gland-q1-2'], a:['gland-q1-a1','gland-q1-a2'], b:['gland-q1-b1','gland-q1-b2']},
  sniper:   {base:['sniper-b-1','sniper-2'], a:['sniper-percant','sniper-royal'], b:['sniper-rafale','sniper-eclair']},
  nuage:    {base:['nuage-1','nuage-2'], a:['nuage-orage','nuage-tempete'], b:['nuage-doux','nuage-arcenciel']},
  etoile:   {base:['fleur-etoile-1','fleur-etoile-2'], a:['fleur-etoile-pluie','fleur-etoile-meteore'], b:['fleur-etoile-nova','fleur-etoile-supernova']},
};
for (const t in IMGS) for (const k in IMGS[t]) IMGS[t][k].forEach((n, i) => PLANTS[t][k][i].img = n);

/* ---------- Ombres ---------- */
// Les dernières améliorations coûtent plus cher : pouvoir 1 ×1,5, pouvoir maximum ×2
for (const P of Object.values(PLANTS)) for (const br of ['a', 'b']) if (P[br]){
  P[br][0].cost = Math.round(P[br][0].cost*1.5/10)*10;
  P[br][1].cost = Math.round(P[br][1].cost*2/10)*10;
}
// toutes les améliorations : +10 %
for (const P of Object.values(PLANTS)) for (const L of [P.base[1], ...P.a, ...P.b]) L.cost = Math.round(L.cost*1.1/10)*10;

const SHADOWS = {
  brume:   {name:'Brume',   hp:3,   speed:40, reward:4,   r:12, eye:'#ffffff', body:'#5b4bb8'},
  furtive: {name:'Furtive', hp:3,   speed:85, reward:5,   r:10, eye:'#8fffe9', body:'#3d7fb8'},
  nuee:    {name:'Nuée',    hp:1,   speed:58, reward:1,   r:7,  eye:'#ffd6f0', body:'#9a4bb8'},
  voilee:  {name:'Voilée',  hp:7,   speed:44, reward:9,   r:13, eye:'#fff3a8', body:'#4b4b7a'},
  colosse: {name:'Colosse', hp:26,  speed:20, reward:30,  r:19, eye:'#ffb4b4', body:'#3a2a6a', lives:5},
  eclipse: {name:'Grande Éclipse', hp:420, speed:13, reward:250, r:30, eye:'#ffd23f', body:'#140b2e', lives:25, boss:true, dim:true},
  // ——— Monde 2 : La Nuit Sans Fin ———
  ecorce:     {name:'Ombre Écorce', hp:8, speed:30, reward:10, r:13, eye:'#ffd08a', body:'#6b4a2e', bark:7},   // carapace d'écorce : les petits tirs l'égratignent à peine
  givree:     {name:'Givrée',     hp:8,  speed:38, reward:9, r:13, eye:'#bff3ff', body:'#5b8fd0', freeze:true},
  mere:       {name:'Ombre Mère', hp:14, speed:32, reward:6, r:16, eye:'#ffc2e8', body:'#7a3b9a', split:['brume', 3]},
  volante:    {name:'Volante',    hp:5,  speed:52, reward:8, r:11, eye:'#fff3a8', body:'#4b6bd0', fly:true},
  eclipse_r:  {name:'Éclipse des Racines', hp:520, speed:13, reward:280, r:30, eye:'#ffd23f', body:'#2e140b', lives:25, boss:true, dim:true, img2:'ombre-eclipse-racines'},
  eclipse_g:  {name:'Éclipse de Givre',   hp:600, speed:13, reward:300, r:30, eye:'#bff3ff', body:'#0b1a2e', lives:25, boss:true, dim:true, img2:'ombre-eclipse-givre'},
  eclipse_m:  {name:'Éclipse des Brumes', hp:680, speed:13, reward:320, r:30, eye:'#7df0b4', body:'#0b2e24', lives:25, boss:true, dim:true, img2:'ombre-eclipse-brume'},
  eclipse_n:  {name:'Éclipse des Nuages', hp:760, speed:14, reward:340, r:30, eye:'#ffc2e8', body:'#2e0b24', lives:25, boss:true, dim:true, img2:'ombre-eclipse-nuage'},
  roi:        {name:'Roi Cauchemar', hp:900, speed:11, reward:500, r:34, eye:'#ff5f8f', body:'#1a0b30', lives:30, boss:true, split:['mere', 4]},
};
// art:false : dessin pas encore fait (le jeu dessine alors une ombre simple)
for (const k in SHADOWS) SHADOWS[k].img = SHADOWS[k].img2 || (SHADOWS[k].art === false ? null : 'ombre-' + k);
const NEW_SHADOW = {
  ecorce:'Une Ombre Écorce ! Sa carapace encaisse les coups : les petits tirs l’égratignent à peine. Quand l’écorce casse, elle court plus vite.',
  givree:'Une Givrée ! Elle gèle la plante la plus proche, qui s’arrête de tirer quelques secondes.',
  mere:'Une Ombre Mère ! Quand on la dissipe, elle se divise en trois petites ombres.',
  volante:'Une Volante ! Elle ne suit pas le chemin : elle vole tout droit vers la maison.',
  roi:'Le Roi Cauchemar ! Chaque fois qu’il faiblit, il lâche des Ombres Mères.',
  furtive:'Une Furtive ! Elle court très vite : une Ronce la ralentit.',
  nuee:'Une Nuée ! Plein de petites ombres : la Fleur-Lanterne en touche plusieurs d’un coup.',
  voilee:'Une Voilée ! Invisible dans le noir : éclaire le chemin avec une Fleur-Lanterne.',
  colosse:'Un Colosse ! Très lent mais très costaud, il vole 5 cœurs.',
  eclipse:'La Grande Éclipse arrive ! Elle assombrit le jardin : tes plantes voient moins loin.',
};
const UNLOCK = {brume:1, furtive:3, nuee:5, voilee:7, colosse:10, ecorce:12, givree:14, mere:16, volante:18};
/* ---------- Ombres de couleurs (Survie et Bac à sable) : même dessin, plus fortes selon la couleur ---------- */
const TIERS = [
  {f:'violette', m:'violet', c:'#a35cff', hp:1,   sp:1,    rw:1,   lives:0},
  {f:'bleue',    m:'bleu',   c:'#3d8bff', hp:1.7, sp:1.04, rw:1.4, lives:1},
  {f:'verte',    m:'vert',   c:'#3fdc5a', hp:2.6, sp:1.08, rw:1.8, lives:2},
  {f:'dorée',    m:'doré',   c:'#ffc83d', hp:3.8, sp:1.12, rw:2.3, lives:3},
  {f:'rouge',    m:'rouge',  c:'#ff4040', hp:5.2, sp:1.16, rw:2.8, lives:4},
  {f:'noire',    m:'noir',   c:'#4a4458', hp:7,   sp:1.2,  rw:3.4, lives:5},
];
const TIER_IMGS = ['brume', 'furtive', 'nuee', 'voilee', 'colosse'].flatMap(t => [2, 3, 4, 5, 6].map(k => `ombre-${t}-${k}`));
const shadowName = (type, tier = 1) => tier > 1 && !SHADOWS[type].boss ? `${SHADOWS[type].name} ${type === 'colosse' ? TIERS[tier-1].m : TIERS[tier-1].f}` : SHADOWS[type].name;
const NEW_TIER = {
  2:'Des ombres bleues ! Elles sont plus costaudes que les violettes.',
  3:'Des ombres vertes ! Encore plus résistantes.',
  4:'Des ombres dorées ! Elles sont très fortes.',
  5:'Des ombres rouges ! Il te faut une vraie armée.',
  6:'Des ombres noires ! Les plus fortes de toutes.',
};
// rang d'un groupe d'ombres en Survie : une nouvelle couleur environ toutes les 14 vagues
const pickTier = (n, r) => Math.max(1, Math.min(6, 1 + Math.floor((n - 1)/14 + r() - .35)));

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
  // ——— Monde 2 : La Nuit Sans Fin ———
  { name:'La Forêt des Racines', color:'#c8a26a', ground:['#1f5a52','#1a4a5c'], path:['#6b4f7a','#9a7aa8'], decor:'potager', tree:'arbre', ponds:0, world:2,
    pts:[[-30.0,300.0],[24.4,306.3],[93.0,306.3],[132.1,272.1],[153.0,212.0],[181.5,169.0],[221.3,144.5],[260.0,140.0],[292.4,164.3],[321.2,205.9],[344.6,251.6],[363.4,303.5],[390.8,339.5],[430.0,359.7],[470.0,360.0],[506.6,328.8],[540.2,282.9],[565.9,245.3],[585.1,211.4],[608.9,199.8],[638.3,215.7],[670.0,240.0],[707.8,267.5],[742.7,294.4],[750.0,300.0]], pool:['brume', 'furtive', 'nuee', 'voilee', 'ecorce'] },
  { name:'L’Hiver des Étoiles', color:'#bff3ff', ground:['#1f5a52','#1a4a5c'], path:['#6b4f7a','#9a7aa8'], decor:'potager', tree:'arbre', ponds:0, world:2,
    pts:[[-30.0,330.0],[24.8,348.5],[98.3,368.1],[161.2,366.4],[220.0,348.9],[261.2,317.6],[283.9,268.0],[290.0,220.0],[267.0,185.1],[240.1,157.6],[257.3,136.5],[306.3,122.3],[356.0,121.5],[408.6,135.0],[450.0,160.0],[461.2,199.7],[464.3,246.2],[490.0,286.9],[530.8,324.3],[574.9,343.6],[623.9,341.8],[670.0,330.0],[710.6,308.7],[743.0,284.9],[750.0,280.0]], pool:['brume', 'furtive', 'nuee', 'voilee', 'ecorce', 'givree'] },
  { name:'Le Marais Brumeux', color:'#7df0b4', ground:['#1f5a52','#1a4a5c'], path:['#6b4f7a','#9a7aa8'], decor:'potager', tree:'arbre', ponds:0, world:2,
    pts:[[-30.0,350.0],[16.7,342.9],[75.5,328.2],[107.9,295.4],[124.1,247.7],[151.7,208.5],[195.2,176.6],[240.0,160.0],[284.0,167.0],[322.0,190.3],[333.9,225.1],[326.1,271.9],[338.0,312.5],[376.0,349.3],[420.0,370.0],[466.4,363.2],[509.8,339.3],[530.4,306.3],[533.7,263.2],[546.4,231.4],[571.8,211.2],[600.0,205.0],[626.5,220.7],[654.6,247.4],[690.3,269.5],[731.3,290.6],[750.0,300.0]], pool:['brume', 'furtive', 'voilee', 'ecorce', 'givree', 'mere'] },
  { name:'Le Royaume des Nuages', color:'#ff9ad6', ground:['#1f5a52','#1a4a5c'], path:['#6b4f7a','#9a7aa8'], decor:'potager', tree:'arbre', ponds:0, world:2,
    pts:[[-30.0,340.0],[21.8,351.4],[90.3,361.2],[146.2,350.1],[196.0,323.1],[227.0,286.5],[231.3,236.3],[240.0,190.0],[273.1,155.5],[316.0,132.9],[360.5,132.1],[407.7,150.6],[435.5,182.3],[435.5,231.3],[440.0,280.0],[468.3,322.7],[506.9,355.1],[548.9,358.2],[595.2,337.1],[628.4,311.0],[642.5,277.4],[660.0,250.0],[699.8,241.0],[741.4,240.4],[750.0,240.0]], pool:['brume', 'furtive', 'nuee', 'voilee', 'givree', 'mere', 'volante'] },
  { name:'Le Palais de la Nuit', color:'#d040ff', ground:['#1f5a52','#1a4a5c'], path:['#6b4f7a','#9a7aa8'], decor:'potager', tree:'arbre', ponds:0, world:2,
    pts:[[-30.0,330.0],[25.9,340.8],[99.4,350.6],[157.0,342.6],[206.3,320.7],[236.9,286.9],[240.6,236.1],[250.0,190.0],[287.3,159.1],[335.0,141.4],[381.5,145.2],[428.7,168.4],[454.5,203.0],[449.0,253.2],[450.0,300.0],[481.7,334.5],[525.8,357.1],[569.9,357.0],[616.2,337.3],[647.5,309.9],[657.3,270.1],[670.0,240.0],[705.0,238.5],[742.3,248.3],[750.0,250.0]], pool:['brume', 'furtive', 'voilee', 'ecorce', 'givree', 'mere', 'volante'] },
];

/* ---------- La carte de Survie (d'après la maquette) : 900 x 600 unités, de l'arbre à la maison ---------- */
const SURVIVAL_MAP = { name:'Le Grand Jardin', color:'#7df0b4', ground:['#1f5a52','#1a4a5c'], path:['#6b4f7a','#9a7aa8'], decor:'potager', tree:'arbre', ponds:0,
  art:'map-survie-v2', inside:true, artPath:true, artHouse:true, pathW:50, W:900, H:600, pace:1.2,
  pts:[[712,160],[692,176],[670.4,189.3],[661.5,193.3],[623.0,195.5],[593.3,199.5],[544.4,199.6],[507.4,197.8],[476.3,193.8],[428.9,184.8],[354.8,165.9],[300.0,154.4],[251.1,149.4],[211.1,149.4],[143.0,157.4],[107.4,168.6],[98.5,174.7],[74.9,198.1],[69.3,205.6],[67.6,211.5],[67.5,245.6],[69.3,254.4],[74.9,261.9],[95.6,282.1],[103.0,286.9],[111.9,290.2],[125.2,292.8],[168.1,292.8],[223.0,283.1],[267.4,278.3],[328.1,278.2],[353.3,280.1],[385.9,286.5],[425.9,298.9],[434.8,305.1],[459.3,330.0],[462.2,335.9],[462.9,370.0],[461.8,375.9],[459.3,380.4],[431.9,407.0],[420.0,413.1],[400.7,418.6],[360.7,424.6],[304.4,424.7],[261.5,419.1],[187.4,401.4],[144.4,401.3],[131.1,404.9],[120.7,413.0],[102.7,432.2],[100.2,439.6],[100.0,458.9],[101.2,467.8],[104.9,473.7],[123.7,492.8],[132.6,499.0],[166.7,508.2],[205.2,513.4],[307.4,513.6],[391.9,504.3],[492.6,490.3],[563.7,484.3],[587.4,483.8],[602.2,481.3],[621.5,480.9],[637.8,474.9],[648.1,473.7],[668,482],[684,486]],
  lights:[[631,80,60],[672,484,50]], block:[[778,462,62]], artPonds:[[342,357,70,32]] };

/* ---------- Niveaux de campagne : 5 jardins × 3 niveaux ---------- */
// réglages à la main pour les niveaux jugés trop durs (clé : jardin-niveau)
const EASE = { '2-2': {waves:-2, gold:120} };   // niveau 9
function levelDef(g, l){
  const startN = 1 + g*3 + l*2, E = EASE[`${g}-${l}`] || {};
  return {
    g, l, startN,
    waves: (g === 0 ? 6 + l*2 : g >= 5 ? 14 + (g-5) + l*2 : 8 + g*2 + l*2) + (E.waves || 0),
    gold: g >= 5 ? 1200 : g >= 3 ? 1000 : Math.round(250 + (startN-1)*40) + (g === 0 ? 60 : 0) + (E.gold || 0),   // à partir du niveau 10 : 1000 de départ, Monde 2 : 1200
    ramp: g >= 3,   // à partir du niveau 10 : les 5 premières vagues montent en douceur
    hp: (g === 0 ? .7 : 1) * (E.hp || 1),
    lives: 20,
    plants: Object.keys(PLANTS).filter(t => g*3 + l >= (PLANT_UNLOCK[t] || 0)),
    maxLevel: g === 0 ? 1 : 3,
    pool: GARDENS[g].pool,
    boss: l === 2 && g >= 4 ? ['eclipse', 'eclipse_r', 'eclipse_g', 'eclipse_m', 'eclipse_n', 'roi'][g - 4] : false,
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
const COST = {brume:1, furtive:1.4, nuee:.35, voilee:2.4, ecorce:2, givree:2.2, mere:3.4, volante:1.6};
const GAP  = {brume:.6, furtive:.45, nuee:.14, voilee:.9, ecorce:.75, givree:.85, mere:1.2, volante:.6};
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
// en Survie, la force vient surtout de la couleur des ombres
const hpMultS = n => 1 + .04*(n-1) + .0004*(n-1)*(n-1);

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
      a:[L(16, 'jump'), {i:'luciole-comete', x:40, y:64, h:24, e:'left', l:'float', d:.3, glow:true}, {i:'lanterne-pleine-lune-v2', x:60, y:62, h:30, e:'rise', l:'sway', d:.6, glow:true}, {i:'ronce-royale', x:80, y:70, h:24, e:'right', l:'pulse', d:.9, glow:true}]},
  ],
  '4-outro': [
    {t:'Tu as réussi ! La Grande Éclipse s’est dissipée et la Lune brille de nouveau !', bg:'histoire-fin',
      a:[L(18, 'jump'), ...[0, 1, 2, 3, 4].map(k => ({i:'icone-eclat', x:36 + k*12, y:76, h:14, e:'fade', l:'up', d:.2 + k*.2, glow:true}))]},
    {t:'Tous les jardins sont sauvés. Merci, petit jardinier de la nuit !', bg:'histoire-fin',
      a:[L(10, 'jump'), {i:'luciole-1', x:24, y:68, h:18, e:'pop', l:'jump', d:.3}, {i:'lanterne-1', x:35, y:66, h:22, e:'pop', l:'jump', d:.4}, {i:'ronce-1', x:46, y:72, h:18, e:'pop', l:'jump', d:.5},
         {i:'tournesol-1', x:57, y:68, h:22, e:'pop', l:'jump', d:.6}, {i:'prisme-1', x:68, y:66, h:24, e:'pop', l:'jump', d:.7}, {i:'fleur-etoile-1', x:79, y:64, h:28, e:'pop', l:'jump', d:.8}, {i:'maison-v2', x:92, y:62, h:30, e:'rise', l:'bob', d:1}]},
    {t:'Mais… tout au bout du ciel, une voix ricane. C’est le Roi Cauchemar ! Notre voyage ne fait que commencer…', bg:'histoire-fin', dark:true, quake:true,
      a:[L(16, 'shake'), {i:'ombre-roi', x:68, y:48, h:46, e:'top', l:'float', d:.4}]},
  ],
  // ——— Monde 2 : La Nuit Sans Fin ———
  '5-intro': [
    {t:'La Grande Éclipse n’était qu’une servante… Son maître, le Roi Cauchemar, veut éteindre toutes les étoiles !', bg:'histoire-m2-1', dark:true,
      a:[L(16, 'shake'), {i:'ombre-roi', x:68, y:46, h:44, e:'top', l:'float', d:.4}]},
    {t:'Pour l’arrêter, il faut aller jusqu’à son palais. Première étape : la Forêt des Racines !', bg:'histoire-m2-1',
      a:[L(20, 'jump'), {i:'luciole-1', x:52, y:66, h:20, e:'left', l:'jump', d:.3}, {i:'lanterne-1', x:66, y:64, h:24, e:'left', l:'jump', d:.45}, {i:'ronce-1', x:80, y:70, h:20, e:'left', l:'jump', d:.6}]},
    {t:'Attention aux Ombres Écorces : leur carapace d’écorce encaisse les petits tirs. Quand elle casse, elles courent plus vite !', bg:'histoire-m2-1',
      a:[L(16), {i:'ombre-ecorce', x:62, y:66, h:26, e:'rise', l:'bob', d:.4}]},
  ],
  '5-outro': [
    {t:'La forêt est libérée ! Au loin, il commence à neiger…', bg:'histoire-m2-2', a:[L(20, 'jump')]},
  ],
  '6-intro': [
    {t:'Brrr ! Bienvenue dans l’Hiver des Étoiles.', bg:'histoire-m2-2',
      a:[L(18, 'shake'), {i:'icone-etoile', x:70, y:24, h:12, e:'top', l:'spin', d:.4}]},
    {t:'Les Givrées gèlent la plante la plus proche. Ne mets pas toutes tes plantes au même endroit !', bg:'histoire-m2-2',
      a:[L(16), {i:'ombre-givree', x:64, y:64, h:26, e:'right', l:'bob', d:.4}]},
  ],
  '6-outro': [
    {t:'La neige fond… et un grand marais apparaît dans la brume.', bg:'histoire-m2-3', a:[L(20, 'float')]},
  ],
  '7-intro': [
    {t:'Voici le Marais Brumeux. Tes Lotus vont adorer toutes ces mares !', bg:'histoire-m2-3',
      a:[L(18, 'jump'), {i:'lotus-1', x:66, y:70, h:22, e:'pop', l:'bob', d:.4}]},
    {t:'Méfie-toi des Ombres Mères : quand on les dissipe, elles se divisent en trois petites ombres !', bg:'histoire-m2-3',
      a:[L(16), {i:'ombre-mere', x:64, y:64, h:30, e:'right', l:'bob', d:.4}]},
  ],
  '7-outro': [
    {t:'Le marais est sauvé ! Maintenant, il faut grimper tout là-haut, dans les nuages…', bg:'histoire-m2-4', a:[L(20, 'float')]},
  ],
  '8-intro': [
    {t:'Bienvenue dans le Royaume des Nuages ! Ici, on marche sur une route de nuage.', bg:'histoire-m2-4',
      a:[L(18, 'float'), {i:'icone-etoile', x:72, y:26, h:12, e:'top', l:'spin', d:.4}]},
    {t:'Les Volantes ne suivent pas le chemin : elles volent tout droit vers la fin. Garde des plantes au milieu !', bg:'histoire-m2-4',
      a:[L(16), {i:'ombre-volante', x:66, y:40, h:24, e:'right', l:'float', d:.4}]},
  ],
  '8-outro': [
    {t:'Regarde, au loin : le Palais de la Nuit. Le Roi Cauchemar nous attend…', bg:'histoire-m2-5', dark:true, a:[L(20, 'shake')]},
  ],
  '9-intro': [
    {t:'Nous voilà devant le Palais de la Nuit. Toutes les ombres sont là pour le protéger.', bg:'histoire-m2-5', dark:true,
      a:[L(18, 'shake'), {i:'ombre-givree', x:56, y:70, h:18, e:'right', l:'bob', d:.3}, {i:'ombre-mere', x:70, y:70, h:22, e:'right', l:'bob', d:.5}, {i:'ombre-volante', x:84, y:46, h:16, e:'right', l:'float', d:.7}]},
    {t:'Montre au Roi Cauchemar toute la force de ton jardin. Je crois en toi !', bg:'histoire-m2-5',
      a:[L(14, 'jump'), {i:'fleur-etoile-1', x:46, y:62, h:30, e:'pop', l:'pulse', d:.3}, {i:'sniper-b-1', x:64, y:62, h:30, e:'pop', l:'pulse', d:.5}, {i:'nuage-1', x:82, y:64, h:28, e:'pop', l:'pulse', d:.7}]},
  ],
  '9-outro': [
    {t:'Le Roi Cauchemar s’est dissipé ! Les étoiles brillent à nouveau dans tout le ciel !', bg:'histoire-m2-fin',
      a:[L(18, 'jump'), ...[0, 1, 2, 3, 4].map(k => ({i:'icone-etoile', x:36 + k*12, y:30 + (k % 2)*8, h:12, e:'top', l:'spin', d:.2 + k*.2}))]},
    {t:'Grâce à toi, la nuit est redevenue douce et lumineuse. Bravo, grand jardinier !', bg:'histoire-m2-fin',
      a:[L(10, 'jump'), {i:'luciole-1', x:24, y:68, h:18, e:'pop', l:'jump', d:.3}, {i:'lanterne-1', x:35, y:66, h:22, e:'pop', l:'jump', d:.4}, {i:'gland-1', x:46, y:70, h:20, e:'pop', l:'jump', d:.5},
         {i:'sniper-b-1', x:57, y:66, h:24, e:'pop', l:'jump', d:.6}, {i:'nuage-1', x:68, y:66, h:22, e:'pop', l:'jump', d:.7}, {i:'fleur-etoile-1', x:80, y:62, h:28, e:'pop', l:'jump', d:.8}]},
    {t:'Si tu veux encore jouer, le mode Survie t’attend…', bg:'histoire-m2-fin',
      a:[L(30, 'bob'), {i:'icone-lune', x:70, y:46, h:26, e:'pop', l:'spin', d:.4, glow:true}]},
  ],
  'p-gland': [
    {t:'Un Gland-Gardien s’est réveillé dans la forêt ! Il ralentit toutes les ombres autour de lui.', bg:'histoire-m2-1',
      a:[L(18, 'jump'), {i:'gland-1', x:62, y:64, h:32, e:'rise', l:'bob', d:.4}]},
    {t:'Plus tard, il deviendra un vieux chêne dont les racines bloquent les ombres… ou un paladin qui les frappe toutes d’un coup !', bg:'histoire-m2-1',
      a:[L(14), {i:'gland-q1-a2', x:52, y:62, h:36, e:'pop', l:'bob', d:.3}, {i:'gland-q1-b2', x:78, y:64, h:32, e:'pop', l:'bob', d:.6}]},
  ],
  'p-sniper': [
    {t:'Voici l’Iris Chasseur ! Il vise de très loin : n’importe où sur la carte… sauf juste à côté de lui.', bg:'histoire-m2-2',
      a:[L(18, 'jump'), {i:'sniper-b-1', x:62, y:62, h:36, e:'rise', l:'pulse', d:.4}]},
    {t:'Place-le un peu à l’écart du chemin : il protégera tout ton jardin.', bg:'histoire-m2-2',
      a:[L(14), {i:'sniper-royal', x:52, y:60, h:36, e:'pop', l:'pulse', d:.3}, {i:'sniper-eclair', x:78, y:62, h:34, e:'pop', l:'pulse', d:.6}]},
  ],
  'p-nuage': [
    {t:'Une Fleur-Nuage ! Elle souffle si fort qu’elle repousse les ombres en arrière sur le chemin.', bg:'histoire-m2-4',
      a:[L(18, 'float'), {i:'nuage-1', x:62, y:62, h:34, e:'rise', l:'bob', d:.4}]},
    {t:'En Tempête, elle foudroie les ombres. En Arc-en-ciel, elle les ralentit longtemps.', bg:'histoire-m2-4',
      a:[L(14), {i:'nuage-tempete', x:52, y:60, h:34, e:'pop', l:'bob', d:.3}, {i:'nuage-arcenciel', x:78, y:62, h:32, e:'pop', l:'bob', d:.6}]},
  ],
  // ——— arrivée des nouvelles plantes ———
  'p-tournesol': [
    {t:'Oh ! Un Tournesol-Rosée vient de se réveiller dans le Verger.', bg:'histoire-2',
      a:[L(18, 'jump'), {i:'tournesol-1', x:62, y:66, h:36, e:'rise', l:'sway', d:.4}]},
    {t:'Il n’attaque pas les ombres, mais après chaque vague il te donne de la rosée. Plante-le tôt pour être riche !', bg:'histoire-2',
      a:[L(16), {i:'tournesol-p1-2', x:50, y:68, h:32, e:'pop', l:'sway', d:.3}, {i:'rosee', x:72, y:40, h:12, e:'top', l:'float', d:.7}, {i:'rosee', x:84, y:54, h:10, e:'top', l:'float', d:1}]},
    {t:'Plus tard, il deviendra un Astre plein de rosée… ou un Cœur d’or qui soigne la maison.', bg:'histoire-2',
      a:[L(14), {i:'tournesol-p1-astre', x:52, y:64, h:34, e:'pop', l:'sway', d:.3}, {i:'tournesol-p1-coeur', x:78, y:66, h:32, e:'pop', l:'sway', d:.6}]},
  ],
  'p-prisme': [
    {t:'Chut… Au fond de la Serre dort un gardien : le Prisme de Cristal.', bg:'histoire-4', dark:true,
      a:[L(16, 'shake'), {i:'prisme-1', x:64, y:62, h:48, e:'rise', l:'pulse', d:.4}]},
    {t:'Son rayon traverse toutes les ombres alignées. Place-le face à une longue ligne droite du chemin !', bg:'histoire-4',
      a:[L(14), {i:'prisme-2', x:42, y:62, h:42, e:'pop', l:'pulse', d:.3}, {i:'ombre-brume', x:64, y:72, h:15, e:'right', l:'bob', d:.6}, {i:'ombre-brume', x:76, y:72, h:15, e:'right', l:'bob', d:.8}, {i:'ombre-furtive', x:88, y:70, h:15, e:'right', l:'bob', d:1}]},
    {t:'En Arc-en-ciel, il voit même les Voilées. En Éclats, son rayon se divise en trois !', bg:'histoire-4',
      a:[L(14), {i:'prisme-aurore', x:50, y:60, h:46, e:'pop', l:'pulse', d:.3}, {i:'prisme-diamant', x:78, y:62, h:44, e:'pop', l:'pulse', d:.6}]},
  ],
  'p-etoile': [
    {t:'Regarde là-haut ! Une étoile est tombée dans le Jardin de la Lune…', bg:'histoire-5', dark:true,
      a:[L(16, 'float'), {i:'icone-etoile', x:70, y:22, h:14, e:'top', l:'spin', d:.3}]},
    {t:'C’est la Fleur d’Étoile, la plus puissante de toutes les plantes. Elle tire de très loin et vise toujours l’ombre la plus forte.', bg:'histoire-5', quake:true,
      a:[L(12, 'jump'), {i:'fleur-etoile-1', x:60, y:58, h:60, e:'grow', l:'pulse', d:.3}]},
    {t:'Elle coûte cher… mais en Météores ou en Supernova, même la Grande Éclipse va trembler !', bg:'histoire-5',
      a:[L(12), {i:'fleur-etoile-meteore', x:46, y:60, h:46, e:'pop', l:'pulse', d:.3}, {i:'fleur-etoile-supernova', x:75, y:58, h:50, e:'pop', l:'pulse', d:.6}]},
  ],
};

/* ---------- Une carte par niveau : un seul chemin continu, de la maison de Mamie (niveau 1) à l'arche de la Lune (niveau 15) ---------- */
const LEVEL_MAPS = {
  '0-0': {pace:0.55, art:'map-m2-1-v2', inside:true, artPath:true, artHouse:true, pathW:35, pts:[[142.0,205.8],[173.0,232.8],[188.9,243.3],[201.1,248.3],[213.3,251.0],[221.7,251.7],[274.2,251.7],[289.2,249.2],[297.7,246.1],[309.8,235.9],[322.0,230.0],[327.7,225.4],[352.5,200.2],[359.8,185.2],[364.5,178.6],[398.9,144.3],[410.2,138.2],[423.3,135.5],[457.0,135.6],[468.3,138.5],[494.5,152.0],[536.7,181.4],[550.8,187.8],[569.5,193.6],[583.6,195.5],[701.7,195.5],[752,195.5]], lights:[[546,55,55],[194,70,55],[194,84,55],[527,95,55],[538,101,55],[535,111,55],[521,111,55],[120,126,55],[155,132,72],[136,142,55],[36,152,55],[112,170,72],[47,153,55],[37,164,55],[47,165,55],[82,171,55],[345,251,55],[356,255,55],[366,260,55],[379,263,55],[386,270,55],[54,290,72],[526,347,72],[105,353,72],[54,357,72],[208,351,55],[310,352,55],[21,357,55],[217,357,55],[605,360,55],[536,370,72],[79,373,55],[603,374,55],[580,376,55],[141,378,55],[589,386,55],[116,385,55]], block:[]},
  '0-1': {pace:1, art:'map-m2-2-v2', inside:false, artPath:true, artHouse:true, pathW:34, pts:[[-30,166.4],[0.5,166.4],[7.0,167.3],[51.1,167.7],[65.2,170.3],[75.5,174.4],[83.0,180.5],[100.9,199.2],[104.1,205.8],[108.1,226.4],[110.7,233.0],[116.8,240.5],[137.3,261.0],[144.8,266.6],[152.3,270.3],[176.7,276.8],[187.0,278.0],[243.3,277.7],[276.1,269.8],[286.4,266.0],[292.0,262.4],[323.3,231.1],[325.7,223.6],[325.7,201.1],[324.5,195.5],[320.1,189.8],[284.7,154.2],[282.1,150.5],[280.9,145.8],[281.0,128.0],[283.2,122.3],[300.5,105.0],[305.2,102.2],[312.7,100.3],[322.0,99.0],[344.5,98.9],[358.6,100.7],[374.5,106.5],[386.7,116.7],[392.7,125.2],[393.3,141.1],[392.1,148.6],[384.2,167.3],[384.0,184.2],[385.2,189.8],[389.6,195.0],[402.7,203.9],[414.8,209.2],[432.7,226.1],[438.3,228.9],[446.7,228.6],[458.0,223.0],[469.2,222.3],[489.8,218.8],[508.6,213.2],[541.4,199.4],[578.9,189.4],[601.4,186.2],[647.3,186.1],[670.8,184.9],[698.0,181.5],[719.5,176.7],[752,176.7]], lights:[[576,70,55],[507,101,55],[45,112,55],[196,193,55],[222,197,55],[206,201,72],[230,215,55],[249,215,55],[240,220,55],[197,229,55],[177,229,55],[187,232,55],[517,261,55],[539,261,55],[527,266,55],[51,291,72],[537,280,55],[560,281,55],[548,286,55],[315,299,55],[258,314,72],[263,324,55],[571,325,55],[552,325,55],[331,334,55],[103,337,55],[343,338,55],[318,338,55],[331,342,55],[90,353,55],[115,353,55],[343,346,55],[319,346,55],[547,355,72],[102,355,72],[51,357,72],[331,348,55],[405,354,55],[19,359,55],[415,361,55],[405,361,55],[553,380,72],[77,378,72],[520,379,72],[131,379,55],[263,381,55],[107,390,55],[602,394,55],[598,402,55],[585,405,55],[484,416,55],[175,424,55],[470,424,55],[165,425,55]], block:[]},
  '0-2': {pace:1, art:'map-m2-3-v2', inside:false, artPath:true, artHouse:true, pathW:39, pts:[[-30,195.5],[17.3,195.5],[54.8,196.6],[72.7,199.5],[100.8,207.7],[122.3,219.6],[129.8,222.2],[171.1,222.2],[178.6,217.8],[197.1,199.2],[200.7,193.6],[204.4,181.4],[207.3,175.8],[224.5,158.0],[233.0,150.9],[244.2,145.4],[254.5,142.5],[289.2,142.5],[294.8,144.4],[299.5,147.8],[318.2,166.4],[322.6,172.0],[323.9,177.7],[324.0,217.0],[326.3,223.6],[351.1,248.3],[355.8,250.4],[382.0,250.6],[389.5,249.1],[395.2,245.1],[412.8,227.3],[417.1,221.7],[419.1,216.1],[419.7,182.3],[422.7,172.0],[428.0,165.5],[442.0,152.1],[448.6,148.6],[457.0,146.3],[484.2,146.0],[491.7,147.9],[497.3,151.0],[519.2,173.0],[521.8,177.7],[525.4,188.9],[529.4,194.5],[551.7,216.8],[558.3,220.4],[602.3,220.3],[658.6,202.2],[676.4,198.8],[701.7,196.4],[752,196.4]], lights:[[630,77,55],[570,90,55],[394,100,55],[637,108,55],[596,116,55],[126,158,55],[479,248,55],[598,273,55],[195,277,55],[68,302,72],[542,287,55],[40,294,55],[611,302,55],[572,313,55],[671,324,55],[690,329,55],[299,342,55],[133,343,55],[644,356,72],[372,347,55],[117,360,72],[147,361,55],[132,363,72],[373,356,55],[70,369,72],[382,364,55],[35,370,55],[399,369,55],[650,385,72],[414,371,55],[221,378,55],[714,374,55],[612,382,72],[205,384,55],[708,383,55],[112,393,72],[167,388,55],[217,390,55],[333,392,55],[679,392,55],[716,392,55],[226,398,55],[701,395,55],[207,398,55],[717,402,55],[710,405,55],[696,408,55],[365,407,55],[684,414,55],[538,428,55],[517,431,55],[575,433,55],[530,437,55]], block:[]},
  '1-0': {art:'map-m2-4-v3', inside:false, artPath:true, artHouse:true, pathW:30, pts:[[-30,214.2],[0.5,214.2],[8.0,213.3],[58.6,213.0],[88.6,208.9],[100.8,205.2],[107.3,200.9],[117.9,189.8],[120.3,185.2],[123.8,171.1],[127.0,163.6],[131.2,157.0],[139.2,148.8],[144.8,144.6],[155.2,139.2],[178.6,134.6],[200.2,135.5],[212.3,139.3],[220.8,144.0],[237.0,159.8],[247.8,179.5],[251.9,185.2],[260.2,193.1],[267.7,197.1],[279.8,198.1],[295.8,194.6],[368.9,194.6],[372.9,192.3],[375.6,186.1],[376.6,153.3],[380.2,138.3],[389.5,128.0],[396.1,122.8],[401.7,121.5],[415.8,121.6],[432.7,126.3],[445.7,138.3],[452.8,147.7],[456.4,162.7],[458.9,168.3],[472.0,182.2],[479.5,187.5],[491.7,191.3],[506.7,192.8],[522.7,196.2],[548.0,197.0],[570.5,201.8],[582.7,212.3],[599.6,231.1],[618.3,249.7],[623.0,253.0],[635.2,258.3],[641.7,259.2],[695.2,259.3],[698.9,260.1],[703.6,263.0],[752,263.0]], lights:[[272,45,55],[53,56,55],[218,56,55],[512,68,55],[173,73,55],[586,74,55],[540,94,55],[484,96,55],[79,144,72],[93,143,55],[178,242,55],[401,242,55],[455,252,55],[470,256,55],[437,266,55],[208,269,55],[260,269,55],[148,274,55],[495,281,55],[439,290,55],[79,302,72],[96,300,55],[17,334,55],[571,339,55],[124,344,55],[133,348,55],[325,349,55],[43,359,55],[518,356,55],[124,355,55],[73,357,55],[136,378,55],[103,382,55],[36,400,55],[170,406,55],[24,409,55],[48,412,55],[675,411,55],[619,416,55],[665,416,55],[36,420,55],[605,419,55],[624,427,55],[602,430,55],[614,434,55]], block:[]},
  '1-1': {art:'map-m2-5-v3', inside:false, artPath:true, artHouse:true, pathW:34, pts:[[-30,225.5],[0.5,225.5],[68.9,225.4],[76.4,223.9],[84.8,220.5],[107.3,199.2],[114.3,190.8],[118.5,177.7],[120.1,161.7],[123.0,146.7],[126.6,138.3],[131.8,131.7],[144.8,118.9],[152.3,114.7],[160.8,113.0],[186.1,113.0],[194.5,113.8],[203.0,117.3],[208.6,121.5],[220.7,133.6],[225.0,139.2],[229.4,147.7],[237.7,173.9],[254.5,191.6],[262.0,196.1],[380.2,196.7],[390.5,200.5],[411.1,204.1],[424.2,207.8],[436.4,213.6],[461.7,228.9],[475.8,234.8],[485.2,236.6],[537.7,236.5],[569.5,229.5],[594.8,226.5],[647.3,226.5],[676.4,230.1],[718.6,230.2],[752,230.2]], lights:[[502,63,55],[476,98,55],[524,98,55],[72,138,72],[393,144,55],[283,166,55],[364,166,55],[531,174,55],[173,173,55],[173,236,55],[143,249,55],[203,257,55],[597,273,55],[198,274,55],[146,274,55],[438,275,55],[466,296,55],[69,315,72],[253,309,55],[412,310,55],[462,313,55],[668,320,55],[16,338,55],[233,344,55],[43,363,55],[73,362,55],[315,366,55],[306,373,55],[100,387,55],[131,386,55],[159,412,55]], block:[]},
  '1-2': {art:'map-m2-6-v3', inside:false, artPath:true, artHouse:true, pathW:36, pts:[[-30,206.7],[0.5,206.7],[31.4,205.8],[47.3,207.0],[57.7,209.3],[71.7,214.7],[80.2,220.2],[93.0,233.0],[108.2,255.5],[118.1,272.3],[145.8,299.5],[151.4,302.6],[158.0,303.3],[177.7,303.0],[186.1,300.0],[194.5,293.8],[208.2,278.9],[209.5,273.3],[209.5,253.6],[208.7,245.2],[203.3,230.2],[191.6,206.7],[183.9,186.1],[183.3,135.5],[184.6,127.0],[193.7,109.2],[198.0,102.7],[214.2,85.8],[223.6,78.4],[237.7,70.4],[246.1,67.0],[260.2,64.5],[284.5,62.4],[313.6,62.5],[342.7,67.3],[352.0,72.3],[365.1,84.8],[371.4,93.3],[380.3,112.0],[381.9,126.1],[382.3,143.9],[385.5,153.3],[389.3,170.2],[397.4,184.2],[404.5,191.5],[410.2,194.8],[433.6,195.6],[446.7,198.3],[505.8,198.3],[519.8,196.7],[533.0,201.8],[558.3,202.1],[567.7,203.4],[582.7,206.8],[599.5,213.1],[608.0,214.2],[662.3,214.0],[683.0,209.9],[714.8,201.1],[752,201.1]], lights:[[539,63,55],[515,81,55],[563,84,55],[299,100,55],[78,121,55],[288,133,72],[77,137,72],[253,154,55],[322,157,55],[102,164,55],[464,164,55],[505,167,55],[263,180,55],[330,190,55],[292,239,55],[541,279,55],[622,278,55],[629,282,55],[619,285,55],[68,292,55],[321,294,55],[515,296,55],[563,299,55],[67,310,72],[265,327,55],[276,330,55],[258,335,55],[536,336,55],[272,337,55],[202,355,55],[209,361,55],[195,360,55],[116,385,55],[170,414,55],[503,414,55]], block:[]},
  '2-0': {art:'map-m2-7-v3', inside:false, artPath:true, artHouse:true, pathW:32, pts:[[-30,218.9],[0.5,218.9],[18.3,217.1],[68.9,217.0],[83.9,215.9],[93.3,213.9],[103.6,208.4],[117.6,195.5],[123.2,188.0],[124.5,175.8],[128.2,165.5],[130.4,149.5],[134.4,139.2],[136.9,127.0],[139.4,122.3],[145.0,115.8],[164.5,96.3],[175.8,88.8],[186.1,86.8],[215.2,87.0],[222.7,88.6],[234.8,94.1],[251.7,111.1],[254.2,116.7],[257.9,131.7],[261.1,164.5],[264.7,176.7],[271.5,186.1],[279.8,194.2],[284.5,197.2],[299.5,198.6],[311.7,202.0],[411.1,201.3],[415.8,202.8],[424.2,208.3],[428.9,209.4],[469.2,211.4],[530.2,211.9],[541.4,214.9],[550.8,220.9],[558.6,229.2],[566.1,241.4],[571.5,248.0],[593.9,270.3],[602.3,275.7],[617.3,279.8],[631.4,281.6],[701.7,281.7],[752,281.7]], lights:[[516,55,55],[72,127,72],[355,167,72],[312,170,55],[397,170,55],[19,356,55],[561,371,55],[47,381,55],[80,380,55],[172,388,72],[110,408,55],[143,410,55]], block:[]},
  '2-1': {art:'map-m2-8-v3', inside:false, artPath:true, artHouse:true, pathW:32, pts:[[-30,274.2],[0.5,274.2],[32.3,274.0],[42.7,272.4],[49.2,269.4],[56.7,263.8],[67.6,252.7],[78.5,234.8],[83.1,229.2],[94.2,218.3],[102.7,213.4],[111.1,212.4],[129.8,213.2],[144.8,221.4],[161.7,235.4],[168.3,239.2],[174.8,240.4],[197.3,240.2],[202.0,238.6],[206.7,235.4],[236.7,206.0],[247.0,198.5],[259.2,192.7],[279.8,187.8],[291.1,183.6],[395.2,183.8],[403.6,188.1],[417.7,191.4],[431.7,197.3],[442.0,203.7],[470.2,224.8],[489.8,235.5],[503.9,239.4],[528.3,239.5],[536.7,238.5],[548.9,232.6],[564.7,217.0],[572.6,205.8],[593.9,184.9],[599.5,182.2],[609.8,179.9],[622.0,178.7],[669.8,178.6],[684.8,176.7],[699.8,177.1],[706.4,180.5],[752,180.5]], lights:[[343,156,55],[507,168,55],[224,317,55],[511,316,55],[12,356,55],[38,358,55],[149,368,72],[58,379,55],[83,380,55],[106,402,55],[133,405,55]], block:[]},
  '2-2': {art:'map-m2-9-v3', inside:false, artPath:true, artHouse:true, pathW:40, pts:[[-30,188.9],[0.5,188.9],[22.0,188.7],[53.9,185.0],[63.3,182.7],[68.9,178.5],[87.5,159.8],[103.2,134.5],[128.0,109.7],[143.9,101.1],[151.4,98.2],[182.3,92.4],[228.3,92.8],[250.8,98.1],[271.4,106.8],[277.0,111.2],[294.7,128.9],[307.2,145.8],[335.2,173.7],[344.5,180.0],[357.7,184.0],[465.5,184.3],[476.7,187.7],[488.9,196.2],[496.4,197.8],[511.4,199.2],[574.2,199.1],[585.5,197.9],[600.5,194.2],[680.2,166.4],[718.6,158.0],[752,158.0]], lights:[[48,368,55],[103,390,55],[74,392,55],[164,408,55],[216,418,72],[131,413,55]], block:[]},
  '3-0': {art:'map-m2-10-v3', inside:false, artPath:true, artHouse:true, pathW:32, pts:[[-30,143.0],[6.1,143.0],[13.6,136.0],[18.3,133.5],[50.2,128.6],[86.7,118.9],[100.8,116.2],[143.9,115.8],[166.4,118.2],[174.8,120.8],[201.1,131.8],[215.2,140.2],[235.8,154.9],[245.2,159.7],[260.2,165.1],[279.8,169.1],[317.3,169.6],[328.6,173.3],[338.9,181.5],[344.5,183.2],[361.4,182.5],[376.4,176.9],[393.3,176.8],[398.9,178.0],[416.7,194.5],[424.7,203.9],[431.1,219.8],[442.8,257.3],[447.6,266.7],[465.5,285.1],[470.2,287.9],[477.7,290.6],[490.8,292.9],[531.1,292.8],[563.0,288.8],[579.8,284.0],[603.3,281.8],[664.2,281.8],[701.7,284.5],[752,284.5]], lights:[[341,44,55],[363,44,55],[383,42,55],[393,56,72],[314,56,72],[338,64,72],[366,65,72],[303,62,55],[512,108,72],[335,94,55],[370,94,55],[345,116,55],[359,116,55],[345,129,55],[359,129,55],[354,148,72],[129,160,55],[154,208,55],[335,213,55],[366,222,55],[57,303,55],[243,344,55],[518,365,72],[13,362,55],[58,386,55],[33,386,55],[79,411,55],[107,411,55]], block:[]},
  '3-1': {art:'map-m2-11-v3', inside:false, artPath:true, artHouse:true, pathW:32, pts:[[-30,222.7],[0.5,222.7],[189.8,222.6],[235.8,213.9],[241.4,211.7],[248.9,206.2],[291.1,165.6],[306.1,154.0],[311.7,151.4],[325.8,147.5],[348.3,144.1],[392.3,144.1],[399.8,145.8],[419.5,154.0],[446.7,154.3],[472.0,157.8],[494.5,158.2],[499.2,159.8],[507.7,166.1],[512.3,167.2],[610.8,164.5],[701.7,164.5],[752,164.5]], lights:[[205,76,72],[510,52,55],[395,55,55],[443,62,55],[399,72,55],[453,79,55],[418,106,55],[468,108,55],[474,122,55],[415,209,55],[473,216,55],[405,226,55],[459,236,55],[395,242,55],[377,252,55],[457,255,55],[361,261,55],[478,265,55],[343,269,55],[324,286,55],[526,286,55],[145,311,72],[533,303,55],[313,306,55],[538,320,55],[315,329,55],[239,335,55],[533,336,55],[146,339,55],[328,347,55],[517,349,55],[350,360,55],[496,365,55],[378,372,55],[467,374,55],[407,377,55],[438,378,55]], block:[]},
  '3-2': {art:'map-m2-12-v3', inside:false, artPath:true, artHouse:true, pathW:44, pts:[[-30,191.7],[0.5,191.7],[38.9,193.6],[78.3,193.6],[100.8,189.7],[117.7,184.1],[124.2,180.7],[143.0,162.9],[163.6,146.0],[173.9,140.9],[206.7,130.9],[215.2,126.3],[228.3,115.6],[234.8,111.8],[247.0,107.9],[273.3,102.9],[318.3,102.7],[347.3,104.8],[354.8,106.1],[360.5,108.2],[370.8,115.0],[378.3,118.5],[387.7,125.4],[415.8,136.1],[426.1,141.4],[436.4,148.5],[459.8,167.5],[498.3,193.5],[507.7,197.4],[518.9,199.2],[560.2,199.2],[635.2,193.7],[689.5,193.6],[701.7,192.7],[752,192.7]], routes:[[[-30,191.7],[0.5,191.7],[38.9,193.6],[78.3,193.6],[100.8,189.7],[117.7,184.1],[124.2,180.7],[143.0,162.9],[163.6,146.0],[173.9,140.9],[206.7,130.9],[215.2,126.3],[228.3,115.6],[234.8,111.8],[247.0,107.9],[273.3,102.9],[318.3,102.7],[347.3,104.8],[354.8,106.1],[360.5,108.2],[370.8,115.0],[378.3,118.5],[387.7,125.4],[415.8,136.1],[426.1,141.4],[436.4,148.5],[459.8,167.5],[498.3,193.5],[507.7,197.4],[518.9,199.2],[560.2,199.2],[635.2,193.7],[689.5,193.6],[701.7,192.7],[752,192.7]],[[-30,191.7],[0.5,191.7],[29.5,192.8],[46.4,195.4],[74.5,195.7],[85.8,198.0],[102.7,199.6],[119.5,203.7],[125.2,205.9],[138.3,214.1],[157.0,230.9],[171.1,239.5],[188.9,247.9],[220.8,259.6],[265.8,263.9],[359.5,263.8],[372.7,259.7],[386.7,257.2],[423.3,242.9],[430.8,239.1],[472.0,206.5],[480.5,202.4],[501.1,200.2],[553.6,200.1],[635.2,193.7],[689.5,193.6],[701.7,192.7],[752,192.7]]], lights:[[448,66,72],[612,58,55],[602,65,55],[207,69,55],[436,91,55],[456,92,55],[69,95,55],[79,102,55],[67,107,55],[312,138,55],[283,138,55],[405,177,55],[258,179,55],[193,181,55],[390,187,55],[418,191,55],[374,222,55],[255,227,55],[616,262,55],[615,271,55],[585,281,72],[625,272,55],[600,282,55],[148,305,72],[591,293,55],[551,300,55],[350,303,55],[260,311,55],[356,312,55],[577,329,55],[136,331,55],[157,332,55],[250,335,55],[364,336,55],[598,352,55],[522,353,55],[241,365,55],[509,363,55],[375,367,72],[522,368,55],[78,371,55],[86,378,55],[75,383,55],[382,386,55],[383,401,55]], block:[]},
  '4-0': {art:'map-m2-13-v3', inside:false, artPath:true, artHouse:true, pathW:32, pts:[[-30,209.5],[13.6,209.5],[21.1,208.6],[60.5,208.6],[98.0,211.7],[119.5,216.6],[143.0,219.5],[149.5,222.1],[166.4,231.5],[173.9,234.1],[206.7,234.4],[214.2,230.0],[236.5,207.7],[253.6,180.5],[263.4,167.3],[285.5,145.0],[290.2,141.5],[294.8,139.6],[312.7,138.3],[328.6,138.5],[341.7,140.7],[359.5,148.5],[382.0,162.0],[429.8,209.7],[442.0,215.4],[458.0,220.1],[475.8,229.6],[484.2,232.4],[509.5,233.0],[518.0,232.0],[525.5,229.2],[543.3,218.2],[551.7,214.1],[561.1,211.2],[575.2,208.8],[597.7,207.7],[697.0,208.0],[701.7,209.5],[752,209.5]], lights:[[455,58,72],[547,48,72],[434,70,72],[474,71,72],[485,81,55],[428,86,55],[414,85,55],[266,83,55],[494,86,55],[193,96,72],[70,103,72],[126,118,72],[606,128,55],[147,149,55],[420,154,55],[539,153,55],[344,194,72],[325,207,72],[363,208,72],[308,222,55],[586,278,72],[101,279,55],[567,290,72],[604,291,72],[91,285,55],[102,290,55],[351,287,55],[215,320,72],[561,305,55],[622,306,55],[193,336,72],[237,335,72],[505,334,55],[516,338,55],[495,340,55],[506,345,55],[244,350,55],[186,353,55],[172,350,55],[573,350,55],[259,351,55],[583,353,55],[563,355,55],[574,361,55],[75,359,55],[354,362,55],[683,369,55],[81,389,55],[240,422,55],[613,430,55]], block:[]},
  '4-1': {art:'map-m2-14-v3', inside:false, artPath:true, artHouse:true, pathW:42, pts:[[-30,218.0],[0.5,218.0],[5.2,215.1],[9.8,214.3],[137.3,213.2],[188.9,210.3],[224.5,206.6],[236.7,200.7],[249.8,192.2],[307.0,137.0],[339.8,117.9],[348.3,115.2],[371.7,111.3],[420.5,111.1],[440.2,114.3],[449.5,118.4],[471.8,140.2],[475.0,144.8],[476.5,150.5],[476.5,183.3],[475.1,189.8],[471.3,198.3],[464.2,209.5],[430.9,243.3],[426.7,249.8],[426.1,263.9],[427.4,269.5],[435.5,278.9],[443.9,285.9],[451.4,287.3],[485.2,286.7],[505.8,279.9],[543.3,262.6],[569.5,255.3],[627.7,248.1],[709.2,248.0],[752,248.0]], lights:[[165,42,55],[223,43,55],[465,48,72],[185,48,55],[444,53,72],[200,46,55],[484,54,72],[169,51,55],[432,66,55],[496,68,55],[178,103,72],[61,112,72],[111,129,72],[101,124,55],[95,149,55],[47,149,55],[378,173,55],[315,249,72],[294,264,72],[335,265,72],[280,277,55],[347,277,55],[113,285,55],[607,300,72],[587,314,72],[625,315,55],[206,329,72],[571,326,55],[636,327,55],[184,344,72],[226,344,72],[239,358,55],[168,358,55],[517,361,55],[581,365,55],[581,378,55],[359,376,55]], block:[]},
  '4-2': {art:'map-m2-15-v3', inside:false, artPath:true, artHouse:true, pathW:40, pts:[[-30,254.5],[17.3,254.5],[23.0,249.5],[27.7,247.2],[40.8,244.9],[53.0,240.9],[76.4,237.2],[113.9,224.8],[167.3,211.8],[183.3,210.7],[209.5,204.8],[218.0,201.8],[233.9,193.6],[239.5,189.6],[294.8,135.5],[308.0,129.7],[336.1,119.4],[354.8,115.9],[413.0,116.4],[431.7,126.6],[443.9,138.3],[448.2,143.9],[449.5,153.3],[449.5,178.6],[448.3,184.2],[440.8,194.5],[416.7,220.8],[409.6,233.9],[407.6,240.5],[407.4,252.7],[409.2,258.3],[424.2,274.2],[430.8,279.0],[436.4,279.8],[474.8,279.7],[492.7,274.4],[509.5,267.2],[522.7,258.9],[539.5,243.6],[546.1,239.4],[551.7,237.8],[570.5,237.2],[585.3,230.8],[587.9,228.1],[588.9,224.5],[588.3,220.8],[585.5,216.1]], lights:[[229,45,55],[442,51,72],[462,47,72],[482,51,72],[204,48,55],[195,52,55],[209,57,55],[374,57,55],[428,63,55],[580,62,55],[202,64,55],[494,64,55],[192,65,55],[533,83,55],[613,85,72],[572,77,55],[440,77,55],[206,104,72],[140,122,72],[94,110,72],[567,140,72],[514,119,55],[678,141,55],[533,151,55],[170,148,55],[519,152,55],[621,162,55],[362,174,72],[344,187,55],[379,187,55],[557,196,72],[331,199,55],[389,199,55],[664,243,55],[633,281,72],[245,267,55],[156,276,55],[140,277,55],[151,281,55],[614,295,72],[652,296,72],[229,324,72],[600,308,55],[661,310,55],[207,340,72],[251,339,72],[434,339,55],[539,343,55],[555,348,55],[544,349,55],[193,353,55],[264,353,55],[612,364,72],[127,374,55],[625,370,55],[599,372,55],[95,397,55],[226,402,55],[236,406,55],[216,407,55],[233,416,55],[220,417,55]], block:[]},
  // ——— Monde 2 ———
  '5-0': {art:'map-m2-16-v2', inside:false, artPath:true, artHouse:true, pathW:35, pts:[[-30,257.3],[18.3,257.3],[65.2,257.3],[84.8,256.3],[95.2,254.6],[100.8,252.0],[125.1,228.3],[131.4,220.8],[155.5,162.7],[164.3,145.8],[170.5,136.4],[193.6,113.0],[201.1,107.0],[218.0,99.4],[231.1,98.0],[250.8,98.2],[260.2,101.1],[270.5,107.6],[286.7,124.2],[300.6,147.7],[310.8,169.2],[344.7,257.3],[358.1,283.6],[365.3,293.0],[393.3,320.8],[402.7,327.3],[415.8,333.3],[422.3,334.2],[468.3,334.0],[476.7,331.5],[485.2,326.9],[522.0,290.2],[545.6,250.8],[563.3,225.5],[579.8,208.9],[591.1,202.9],[597.7,202.1],[615.5,202.3],[631.4,208.1],[651.1,219.9],[662.3,229.0],[694.2,249.6],[701.7,256.4],[752,256.4]], lights:[], block:[]},
  '5-1': {art:'map-m2-17-v2', inside:false, artPath:true, artHouse:true, pathW:35, pts:[[-30,213.3],[18.3,213.3],[35.2,212.3],[81.1,194.9],[108.3,180.4],[132.7,165.0],[167.3,140.7],[186.1,131.0],[196.4,127.4],[208.6,125.3],[240.5,125.2],[250.8,127.5],[262.0,133.9],[273.2,144.8],[276.7,149.5],[277.9,156.1],[277.7,185.2],[275.4,191.7],[269.0,201.1],[237.8,233.0],[229.2,245.2],[227.4,255.5],[227.4,289.2],[228.6,294.8],[233.9,301.4],[257.3,324.4],[263.9,328.8],[280.8,337.2],[308.0,344.8],[360.5,355.0],[369.8,358.7],[374.5,359.5],[400.8,359.2],[413.9,355.4],[425.2,354.3],[438.3,351.4],[456.1,345.4],[472.0,341.7],[488.0,334.8],[495.5,328.6],[525.4,298.6],[530.8,291.1],[537.0,277.0],[540.1,261.1],[540.6,208.6],[543.2,196.4],[545.3,191.7],[549.0,187.0],[565.8,170.3],[571.4,166.4],[577.0,165.5],[600.5,165.6],[607.0,167.0],[614.5,170.3],[630.5,182.6],[661.4,213.2],[673.6,223.3],[689.5,234.5],[701.7,239.5],[752,239.5]], lights:[], block:[]},
  '5-2': {art:'map-m2-18-v2', inside:false, artPath:true, artHouse:true, pathW:36, pts:[[-30,280.8],[18.3,280.8],[28.6,280.2],[40.8,283.5],[85.8,283.5],[97.0,281.2],[103.6,276.9],[133.4,247.0],[137.8,241.4],[139.7,236.7],[140.0,188.9],[135.4,174.8],[134.6,169.2],[134.6,143.0],[136.3,136.4],[156.1,115.9],[164.5,110.3],[174.8,107.5],[205.8,107.5],[218.9,111.8],[226.4,116.9],[244.7,135.5],[252.3,149.5],[253.6,158.0],[253.9,249.8],[257.7,264.8],[262.8,276.1],[267.1,282.7],[293.9,309.3],[299.5,312.8],[309.8,316.7],[324.8,319.2],[371.7,319.2],[381.1,317.1],[392.3,312.7],[398.0,309.3],[421.4,286.4],[430.0,275.2],[435.8,261.1],[438.3,248.0],[438.2,210.5],[435.5,189.8],[435.5,146.7],[437.3,140.2],[460.8,115.8],[468.3,109.8],[477.7,107.4],[503.9,107.4],[516.1,109.0],[526.4,113.2],[544.2,129.8],[552.2,139.2],[557.6,150.5],[559.8,158.9],[560.2,208.6],[562.6,218.9],[567.0,229.2],[570.8,234.8],[600.5,264.7],[606.1,268.9],[621.1,275.5],[639.8,281.0],[661.4,284.3],[683.9,285.9],[701.7,290.2],[752,290.2]], lights:[], block:[]},
  '6-0': {art:'map-m2-19-v2', inside:false, artPath:true, artHouse:true, pathW:36, pts:[[-30,285.5],[18.3,285.5],[26.7,290.6],[96.1,310.6],[113.9,313.5],[185.2,313.2],[200.2,309.8],[219.8,303.1],[236.7,294.6],[244.2,288.3],[273.7,258.3],[277.9,250.8],[282.3,236.7],[282.2,193.6],[274.8,178.6],[266.6,166.4],[260.8,154.2],[260.2,132.7],[261.0,125.2],[264.1,120.5],[272.3,112.1],[282.7,104.1],[296.7,99.3],[322.0,95.2],[353.9,95.3],[381.1,99.1],[404.5,106.8],[414.8,112.0],[421.4,116.9],[440.6,136.4],[448.2,149.5],[450.4,163.6],[451.0,200.2],[455.4,212.3],[461.9,225.5],[470.3,236.7],[503.0,269.4],[515.2,277.1],[528.3,283.5],[554.5,292.6],[568.6,295.5],[632.3,295.6],[653.0,293.4],[668.0,289.7],[713.0,273.0],[719.5,268.6],[752,268.6]], lights:[], block:[]},
  '6-1': {art:'map-m2-20-v2', inside:false, artPath:true, artHouse:true, pathW:37, pts:[[-30,239.5],[18.3,239.5],[39.8,238.4],[53.9,236.4],[74.5,230.5],[82.0,226.6],[110.6,198.3],[129.5,170.2],[145.0,150.5],[163.6,132.0],[179.5,121.1],[194.5,113.4],[212.3,107.1],[236.7,102.1],[264.8,102.1],[276.1,104.4],[290.2,109.8],[295.8,114.1],[307.8,126.1],[315.6,137.3],[317.7,142.0],[318.3,148.6],[318.1,179.5],[314.6,205.8],[314.6,248.9],[316.2,256.4],[323.0,269.5],[327.0,275.2],[361.4,309.7],[372.7,317.1],[391.4,324.8],[404.5,327.6],[455.2,327.3],[484.2,320.3],[516.1,308.4],[523.6,303.9],[535.8,293.7],[587.3,242.9],[599.5,235.2],[614.5,229.1],[627.7,226.5],[657.7,226.7],[680.2,232.1],[701.7,240.5],[752,240.5]], lights:[], block:[]},
  '6-2': {art:'map-m2-21-v2', inside:false, artPath:true, artHouse:true, pathW:36, pts:[[-30,214.2],[18.3,214.2],[37.0,212.7],[64.2,206.8],[91.4,206.9],[105.5,210.2],[115.8,215.6],[136.7,236.7],[156.3,263.9],[190.8,298.5],[202.0,307.2],[212.3,312.4],[221.7,315.7],[237.7,319.8],[258.3,323.5],[305.2,323.9],[313.6,322.6],[338.0,314.0],[344.5,310.0],[351.1,304.2],[378.3,276.1],[385.7,261.1],[389.8,248.0],[390.5,207.7],[389.6,198.3],[385.1,188.0],[379.7,178.6],[363.5,158.9],[353.5,143.9],[352.0,133.6],[352.1,114.8],[353.3,109.2],[370.8,90.6],[379.2,85.3],[394.2,82.5],[411.1,81.2],[447.7,81.5],[465.5,84.4],[477.7,88.3],[486.1,95.2],[502.8,113.0],[505.6,118.6],[507.9,127.0],[515.6,171.1],[516.8,183.3],[521.2,199.2],[530.9,225.5],[537.8,235.8],[575.2,273.1],[580.8,276.9],[609.8,290.5],[635.2,298.9],[663.3,304.1],[701.7,304.2],[752,304.2]], lights:[], block:[]},
  '7-0': {art:'map-m2-22-v2', inside:false, artPath:true, artHouse:true, pathW:36, pts:[[-30,289.2],[23.0,289.2],[50.2,289.1],[83.0,286.1],[110.2,280.6],[124.2,275.0],[134.5,266.7],[156.2,244.2],[166.2,224.5],[172.5,209.5],[181.5,192.7],[185.9,186.1],[210.5,161.0],[219.8,154.1],[240.5,143.8],[258.3,139.3],[293.0,139.4],[308.9,144.1],[320.2,150.8],[338.3,169.2],[340.5,173.0],[341.6,177.7],[341.7,203.0],[341.1,208.6],[337.7,218.9],[334.4,234.8],[334.3,267.7],[335.2,274.2],[340.9,282.7],[364.2,305.3],[371.7,309.4],[389.5,314.9],[398.9,316.4],[425.2,316.4],[440.2,314.4],[452.3,309.1],[472.0,290.2],[479.1,281.7],[483.5,270.5],[485.9,257.3],[487.2,232.0],[489.1,218.9],[495.0,201.1],[500.3,193.6],[517.0,177.1],[523.6,172.9],[532.0,169.9],[559.2,169.3],[572.3,173.4],[579.8,178.7],[621.1,219.7],[632.3,228.6],[660.5,242.2],[673.6,247.2],[692.3,252.7],[752,252.7]], lights:[], block:[]},
  '7-1': {art:'map-m2-23-v2', inside:false, artPath:true, artHouse:true, pathW:34, pts:[[-30,261.1],[27.7,261.1],[37.0,257.2],[45.5,255.8],[79.2,255.6],[102.7,258.9],[124.2,265.1],[130.8,268.6],[150.2,287.3],[165.6,306.1],[186.1,326.2],[204.8,337.0],[220.8,341.9],[236.7,344.4],[273.3,344.3],[293.9,339.6],[309.8,332.7],[320.2,326.5],[326.7,321.0],[345.3,302.3],[352.2,292.0],[356.6,282.7],[359.2,272.3],[359.4,240.5],[355.4,228.3],[348.0,217.0],[300.5,170.2],[293.5,161.7],[291.2,152.3],[292.0,124.2],[295.8,115.8],[301.7,107.3],[319.2,89.7],[328.6,82.6],[341.7,75.3],[352.0,71.2],[367.0,67.2],[386.7,65.2],[405.5,65.6],[425.2,69.4],[434.5,72.7],[449.5,80.7],[469.6,100.8],[474.4,109.2],[478.7,121.4],[487.5,175.8],[492.2,192.7],[500.2,212.3],[511.1,231.1],[521.0,244.2],[541.4,264.6],[555.5,274.7],[574.2,283.6],[593.0,288.9],[603.3,290.1],[635.2,289.8],[653.0,286.5],[669.8,280.5],[684.8,272.5],[700.8,260.2],[752,260.2]], lights:[], block:[]},
  '7-2': {art:'map-m2-24-v2', inside:false, artPath:true, artHouse:true, pathW:35, pts:[[-30,222.7],[27.7,222.7],[36.1,218.9],[62.3,201.0],[125.2,150.3],[151.4,133.6],[163.6,128.6],[180.5,124.6],[206.7,124.3],[216.1,126.0],[228.3,130.4],[234.8,134.0],[250.4,149.5],[253.4,156.1],[253.6,178.6],[252.5,185.2],[246.5,197.3],[236.8,212.3],[230.7,224.5],[228.6,231.1],[228.5,263.9],[230.8,271.4],[235.3,279.8],[253.6,298.5],[262.0,305.4],[273.3,311.7],[292.0,318.6],[305.2,321.6],[321.1,323.0],[344.5,322.7],[364.2,319.0],[383.9,309.2],[405.9,287.3],[416.0,270.5],[423.0,252.7],[425.5,243.3],[426.1,211.4],[425.4,202.0],[422.1,193.6],[415.1,181.4],[402.1,163.6],[397.2,155.2],[396.2,149.5],[396.1,129.8],[397.9,122.3],[417.7,102.7],[427.0,97.4],[439.2,92.6],[448.6,89.9],[472.0,85.9],[493.6,85.8],[505.8,87.1],[527.3,92.2],[546.1,100.7],[567.5,121.4],[574.3,131.7],[576.0,139.2],[576.0,165.5],[572.1,180.5],[566.1,197.3],[565.8,231.1],[566.6,236.7],[568.9,243.3],[578.5,259.2],[602.3,283.3],[612.7,291.1],[621.1,296.0],[638.0,304.1],[657.7,310.7],[692.3,317.3],[752,317.3]], lights:[], block:[]},
  '8-0': {art:'map-m2-25-v2', inside:false, artPath:true, artHouse:true, pathW:48, pts:[[-30,311.7],[2.3,311.7],[11.7,314.8],[62.3,322.6],[104.5,325.7],[125.2,325.7],[148.6,323.7],[162.7,320.5],[176.7,315.7],[198.3,304.3],[211.4,293.6],[219.8,284.5],[225.4,277.0],[232.3,263.9],[237.2,248.0],[239.3,234.8],[238.6,202.0],[239.6,191.7],[244.0,174.8],[253.4,157.0],[266.7,141.2],[285.5,127.3],[304.2,118.2],[324.8,113.2],[346.4,112.3],[359.5,113.7],[381.1,120.7],[391.4,126.4],[402.7,134.9],[409.7,142.0],[418.8,157.0],[422.7,171.1],[423.2,181.4],[420.6,213.3],[420.6,232.0],[422.5,244.2],[427.7,261.1],[439.0,280.8],[455.2,298.3],[470.2,308.5],[481.4,313.6],[492.7,317.3],[505.8,319.2],[527.3,319.2],[537.7,318.1],[555.5,313.7],[572.3,306.2],[585.5,296.4],[595.2,286.4],[602.2,276.1],[611.4,254.5],[618.8,241.4],[627.7,231.5],[640.8,222.3],[653.9,217.6],[669.8,214.6],[688.6,213.3],[717.7,213.3],[752,213.3]], lights:[], block:[]},
  '8-1': {art:'map-m2-26-v2', inside:false, artPath:true, artHouse:true, pathW:48, pts:[[-30,219.8],[2.3,219.8],[36.1,211.9],[61.4,208.0],[78.3,206.9],[105.5,209.2],[129.8,216.1],[145.8,222.1],[158.9,228.8],[170.2,236.5],[182.1,246.4],[193.6,259.2],[199.3,268.6],[203.8,279.8],[207.1,303.3],[210.4,316.4],[216.6,326.7],[225.5,335.5],[233.9,341.2],[242.3,345.2],[262.0,351.1],[274.2,352.8],[286.4,353.0],[307.0,350.7],[327.7,344.1],[345.5,333.9],[355.5,323.9],[362.8,314.5],[368.0,306.1],[372.4,294.8],[376.3,277.0],[376.2,268.6],[374.5,260.2],[371.1,249.8],[365.1,237.7],[352.1,218.9],[348.6,207.7],[348.4,196.4],[349.6,188.9],[352.5,181.4],[357.7,173.0],[367.0,162.8],[378.3,153.6],[393.3,144.6],[405.5,139.3],[418.6,134.9],[431.7,131.9],[450.5,129.9],[469.2,131.0],[492.7,135.5],[505.8,140.9],[518.9,148.9],[526.2,155.4],[531.1,161.7],[535.6,171.1],[537.6,182.3],[537.1,193.6],[531.2,221.7],[531.4,231.1],[533.5,243.3],[539.1,256.4],[545.8,266.7],[558.3,279.7],[567.7,287.2],[584.5,297.0],[612.7,306.2],[634.2,308.8],[655.8,308.8],[673.6,306.4],[700.8,300.0],[717.7,293.9],[752,293.9]], lights:[], block:[]},
  '8-2': {art:'map-m2-27-v2', inside:false, artPath:true, artHouse:true, pathW:48, pts:[[-30,318.3],[2.3,318.3],[12.7,320.9],[50.2,322.0],[77.3,317.1],[100.8,309.0],[115.8,302.6],[131.7,292.8],[144.8,281.6],[159.0,264.8],[168.7,249.8],[176.0,234.8],[179.3,221.7],[178.8,210.5],[175.7,199.2],[160.6,172.0],[157.2,163.6],[156.4,156.1],[159.0,146.7],[162.0,141.1],[166.5,135.6],[179.5,125.9],[196.4,119.3],[216.1,115.0],[228.3,115.0],[242.3,117.0],[262.0,123.6],[274.2,130.0],[287.3,139.0],[297.6,147.7],[305.4,157.0],[313.1,173.0],[314.3,178.6],[314.3,185.2],[310.1,202.0],[296.2,233.0],[291.4,248.0],[290.4,258.3],[293.5,272.3],[297.9,281.7],[305.4,292.0],[313.6,301.4],[325.8,312.1],[349.2,326.4],[371.7,334.6],[396.1,339.5],[416.7,340.7],[427.0,340.5],[449.5,337.2],[466.4,332.2],[478.6,325.9],[490.8,317.1],[499.7,307.0],[508.3,291.1],[513.0,273.3],[514.2,259.2],[511.8,242.3],[507.7,230.2],[501.8,218.9],[474.6,183.3],[471.2,174.8],[470.5,168.3],[471.7,162.7],[474.8,156.1],[483.3,146.1],[495.5,138.0],[510.5,132.7],[522.7,130.2],[532.0,129.9],[543.3,130.9],[552.7,133.1],[563.0,137.5],[574.2,144.1],[591.8,159.8],[598.6,168.3],[604.2,177.7],[610.7,194.5],[613.5,209.5],[612.8,239.5],[615.7,249.8],[619.0,256.4],[624.1,262.8],[638.9,274.3],[655.8,282.2],[672.7,287.4],[702.7,292.6],[714.6,292.4],[717.3,290.5],[718.5,286.4],[716.8,263.0],[717.7,253.6],[752,253.6]], lights:[], block:[]},
  '9-0': {art:'map-m2-28-v2', inside:false, artPath:true, artHouse:true, pathW:46, pts:[[-30,297.7],[40.8,297.7],[59.5,299.5],[151.4,299.4],[169.2,295.0],[179.5,290.4],[233.0,237.7],[239.1,230.2],[242.2,217.0],[243.7,175.8],[244.9,170.2],[247.5,165.5],[296.7,116.1],[302.3,112.6],[316.4,108.8],[383.9,108.3],[391.4,109.2],[398.0,114.0],[434.3,150.5],[437.4,155.2],[438.2,159.8],[438.3,245.2],[439.2,251.7],[444.0,258.3],[479.5,293.9],[485.2,298.7],[488.9,300.1],[552.7,300.4],[560.2,298.7],[608.9,250.8],[619.4,235.8],[658.6,196.5],[665.2,192.1],[678.3,189.8],[752,189.8]], lights:[], block:[]},
  '9-1': {art:'map-m2-29-v2', inside:false, artPath:true, artHouse:true, pathW:44, pts:[[-30,224.5],[25.8,224.5],[61.4,218.1],[120.5,218.0],[128.9,219.9],[138.3,227.4],[181.4,270.5],[187.7,278.0],[191.9,286.4],[194.2,294.8],[195.6,329.5],[196.8,334.2],[202.1,340.8],[231.1,369.5],[234.8,371.8],[239.5,372.6],[310.8,372.3],[318.3,367.9],[354.5,331.4],[358.2,324.8],[361.7,310.8],[362.2,240.5],[360.0,233.0],[348.5,213.3],[346.8,208.6],[346.5,172.0],[348.2,165.5],[373.6,139.4],[378.3,135.8],[384.8,132.8],[397.0,130.8],[452.3,131.2],[458.9,132.9],[464.5,136.6],[502.2,174.8],[505.1,182.3],[507.2,201.1],[511.4,223.6],[517.5,239.5],[524.6,253.6],[533.0,264.8],[587.3,318.9],[595.8,323.6],[605.2,325.7],[671.7,325.8],[683.0,323.9],[752,323.9]], lights:[], block:[]},
  '9-2': {art:'map-m2-30-v2', inside:true, artPath:true, artHouse:true, pathW:49, pts:[[337.0,45.5],[340.4,52.0],[351.2,64.2],[352.9,69.8],[352.8,119.5],[350.5,125.2],[299.5,176.6],[289.2,183.6],[269.5,191.6],[256.4,195.4],[242.3,198.1],[218.0,198.8],[182.3,207.2],[171.1,211.5],[128.9,252.7],[121.8,261.1],[120.7,264.8],[120.5,308.9],[121.8,314.5],[127.1,321.1],[179.5,373.4],[187.0,377.9],[197.3,380.1],[304.2,380.1],[313.6,378.7],[329.5,371.2],[337.0,365.1],[403.3,298.6],[407.0,293.0],[416.2,272.3],[420.6,266.7],[473.0,214.3],[477.7,210.8],[482.3,209.6],[534.8,209.6],[542.3,212.0],[587.0,256.4],[590.3,262.0],[596.2,282.7],[599.1,288.3],[643.6,333.2],[648.3,337.0],[652.0,338.5],[678.3,340.8],[752,340.8]], lights:[], block:[]},
};
