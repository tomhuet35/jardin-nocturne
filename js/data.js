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
  fouisseuse: {name:'Fouisseuse', hp:6,  speed:46, reward:7, r:12, eye:'#ffd08a', body:'#6b4a2e', dig:true},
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
  fouisseuse:'Une Fouisseuse ! Elle passe sous terre par moments : personne ne peut la toucher pendant ce temps.',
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
const UNLOCK = {brume:1, furtive:3, nuee:5, voilee:7, colosse:10, fouisseuse:12, givree:14, mere:16, volante:18};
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
    pts:[[-30.0,300.0],[24.4,306.3],[93.0,306.3],[132.1,272.1],[153.0,212.0],[181.5,169.0],[221.3,144.5],[260.0,140.0],[292.4,164.3],[321.2,205.9],[344.6,251.6],[363.4,303.5],[390.8,339.5],[430.0,359.7],[470.0,360.0],[506.6,328.8],[540.2,282.9],[565.9,245.3],[585.1,211.4],[608.9,199.8],[638.3,215.7],[670.0,240.0],[707.8,267.5],[742.7,294.4],[750.0,300.0]], pool:['brume', 'furtive', 'nuee', 'voilee', 'fouisseuse'] },
  { name:'L’Hiver des Étoiles', color:'#bff3ff', ground:['#1f5a52','#1a4a5c'], path:['#6b4f7a','#9a7aa8'], decor:'potager', tree:'arbre', ponds:0, world:2,
    pts:[[-30.0,330.0],[24.8,348.5],[98.3,368.1],[161.2,366.4],[220.0,348.9],[261.2,317.6],[283.9,268.0],[290.0,220.0],[267.0,185.1],[240.1,157.6],[257.3,136.5],[306.3,122.3],[356.0,121.5],[408.6,135.0],[450.0,160.0],[461.2,199.7],[464.3,246.2],[490.0,286.9],[530.8,324.3],[574.9,343.6],[623.9,341.8],[670.0,330.0],[710.6,308.7],[743.0,284.9],[750.0,280.0]], pool:['brume', 'furtive', 'nuee', 'voilee', 'fouisseuse', 'givree'] },
  { name:'Le Marais Brumeux', color:'#7df0b4', ground:['#1f5a52','#1a4a5c'], path:['#6b4f7a','#9a7aa8'], decor:'potager', tree:'arbre', ponds:0, world:2,
    pts:[[-30.0,350.0],[16.7,342.9],[75.5,328.2],[107.9,295.4],[124.1,247.7],[151.7,208.5],[195.2,176.6],[240.0,160.0],[284.0,167.0],[322.0,190.3],[333.9,225.1],[326.1,271.9],[338.0,312.5],[376.0,349.3],[420.0,370.0],[466.4,363.2],[509.8,339.3],[530.4,306.3],[533.7,263.2],[546.4,231.4],[571.8,211.2],[600.0,205.0],[626.5,220.7],[654.6,247.4],[690.3,269.5],[731.3,290.6],[750.0,300.0]], pool:['brume', 'furtive', 'voilee', 'fouisseuse', 'givree', 'mere'] },
  { name:'Le Royaume des Nuages', color:'#ff9ad6', ground:['#1f5a52','#1a4a5c'], path:['#6b4f7a','#9a7aa8'], decor:'potager', tree:'arbre', ponds:0, world:2,
    pts:[[-30.0,340.0],[21.8,351.4],[90.3,361.2],[146.2,350.1],[196.0,323.1],[227.0,286.5],[231.3,236.3],[240.0,190.0],[273.1,155.5],[316.0,132.9],[360.5,132.1],[407.7,150.6],[435.5,182.3],[435.5,231.3],[440.0,280.0],[468.3,322.7],[506.9,355.1],[548.9,358.2],[595.2,337.1],[628.4,311.0],[642.5,277.4],[660.0,250.0],[699.8,241.0],[741.4,240.4],[750.0,240.0]], pool:['brume', 'furtive', 'nuee', 'voilee', 'givree', 'mere', 'volante'] },
  { name:'Le Palais de la Nuit', color:'#d040ff', ground:['#1f5a52','#1a4a5c'], path:['#6b4f7a','#9a7aa8'], decor:'potager', tree:'arbre', ponds:0, world:2,
    pts:[[-30.0,330.0],[25.9,340.8],[99.4,350.6],[157.0,342.6],[206.3,320.7],[236.9,286.9],[240.6,236.1],[250.0,190.0],[287.3,159.1],[335.0,141.4],[381.5,145.2],[428.7,168.4],[454.5,203.0],[449.0,253.2],[450.0,300.0],[481.7,334.5],[525.8,357.1],[569.9,357.0],[616.2,337.3],[647.5,309.9],[657.3,270.1],[670.0,240.0],[705.0,238.5],[742.3,248.3],[750.0,250.0]], pool:['brume', 'furtive', 'voilee', 'fouisseuse', 'givree', 'mere', 'volante'] },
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
const COST = {brume:1, furtive:1.4, nuee:.35, voilee:2.4, fouisseuse:1.8, givree:2.2, mere:3.4, volante:1.6};
const GAP  = {brume:.6, furtive:.45, nuee:.14, voilee:.9, fouisseuse:.7, givree:.85, mere:1.2, volante:.6};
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
    {t:'Attention aux Fouisseuses : elles creusent sous terre, et personne ne peut les toucher pendant ce temps.', bg:'histoire-m2-1',
      a:[L(16), {i:'ombre-fouisseuse', x:62, y:66, h:26, e:'rise', l:'bob', d:.4}]},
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
  '0-0': {"pace":0.55,"art":"map-n01","inside":true,"artPath":true,"artHouse":true,"pathW":46,"pts":[[130.3,180.9],[147.2,187.4],[152.8,190.9],[179.1,222.2],[188.4,230.8],[199.7,237.6],[216.6,245.2],[235.3,250.5],[278.4,255.9],[321.6,255.4],[359.1,249.9],[377.8,243.8],[392.8,235.9],[405.3,224.1],[411.6,214.7],[425.4,184.7],[434.2,173.4],[447.2,161.3],[458.4,154.3],[471.6,148.6],[507.2,141.9],[518.4,141.7],[531.6,143.6],[554.1,149.9],[569.1,157.4],[610.3,183.6],[644.1,198.3],[672.2,205.0],[692.8,207.1],[717.2,207.2],[760,207.2]],"lights":[[530,25,55],[607,30,55],[642,83,72],[118,131,72],[87,99,55],[152,118,72],[54,146,72],[98,176,55],[61,178,55],[53,240,55],[390,248,55],[422,260,55],[24,272,55],[56,296,72],[99,316,55],[99,374,72]],"block":[[530,25,14],[607,30,14],[642,83,14],[118,131,14],[87,99,14],[152,118,14],[54,146,14],[98,176,14],[61,178,14],[53,240,14],[390,248,14],[422,260,14],[24,272,14],[56,296,14],[99,316,14],[99,374,14],[62,105,52],[655,45,45]],"artPonds":[[459,210,20,39],[380,354,111,66]]},
  '0-1': {"pace":1,"art":"map-n02","inside":true,"artPath":true,"artHouse":true,"pathW":46,"pts":[[-20,180.9],[2.8,180.9],[68.4,181.3],[85.3,184.2],[100.3,190.0],[111.5,198.0],[121.3,209.1],[125.4,218.4],[129.4,242.8],[132.8,252.2],[140.1,263.4],[154.7,277.8],[167.8,286.3],[190.3,295.3],[212.8,300.5],[235.3,302.8],[267.2,302.0],[289.7,297.8],[312.2,291.5],[332.8,283.1],[347.8,274.5],[359.1,265.2],[369.2,254.1],[372.4,248.4],[373.9,240.9],[373.8,222.2],[371.8,214.7],[360.9,201.6],[331.2,175.3],[327.3,169.7],[325.4,162.2],[325.9,147.2],[331.2,137.8],[345.9,125.1],[362.8,119.3],[375.9,117.3],[402.2,117.8],[413.4,121.5],[424.6,130.4],[431.0,139.7],[432.2,149.1],[431.1,160.3],[423.2,179.1],[423.1,188.4],[424.8,194.0],[430.4,201.1],[447.2,213.4],[464.1,229.4],[473.4,234.6],[516.6,233.3],[539.1,229.3],[565.3,221.8],[615.9,201.1],[644.1,191.2],[696.6,183.1],[717.2,182.8],[760,182.8]],"lights":[[530,25,55],[606,29,55],[642,80,72],[646,139,55],[273,208,55],[211,216,55],[425,218,55],[455,231,55],[51,238,55],[235,254,55],[24,272,55],[540,269,55],[56,296,72],[513,283,55],[584,301,72],[98,317,55]],"block":[[530,25,14],[606,29,14],[642,80,14],[646,139,14],[273,208,14],[211,216,14],[425,218,14],[455,231,14],[51,238,14],[235,254,14],[24,272,14],[540,269,14],[56,296,14],[513,283,14],[584,301,14],[98,317,14],[655,45,45]],"artPonds":[[380,337,111,80]]},
  '0-2': {"pace":1,"art":"map-n03","inside":true,"artPath":true,"artHouse":true,"pathW":46,"pts":[[-20,210.9],[2.8,210.9],[30.9,211.3],[55.3,215.9],[111.6,239.8],[130.3,245.3],[143.4,246.6],[175.3,245.7],[199.7,237.4],[214.5,225.9],[223.4,212.8],[228.8,194.1],[235.0,180.9],[255.9,159.2],[263.4,154.9],[274.7,151.6],[306.6,151.3],[315.9,154.2],[323.4,159.0],[334.4,169.7],[339.7,177.2],[342.0,186.6],[342.6,229.7],[348.3,240.9],[359.1,251.5],[372.2,259.3],[381.6,261.4],[402.2,261.5],[413.4,260.1],[422.8,255.9],[432.2,248.3],[440.6,239.1],[444.9,227.8],[446.5,179.1],[451.2,171.6],[460.3,162.9],[475.3,155.7],[499.7,155.0],[507.2,156.9],[514.7,161.1],[527.6,173.4],[533.2,180.9],[540.1,207.2],[545.4,216.6],[559.7,229.7],[574.7,234.7],[600.9,235.1],[615.9,232.1],[630.9,226.3],[675.9,203.0],[696.6,196.2],[717.2,192.2],[760,192.2]],"lights":[[617,99,55],[572,106,55],[585,133,55],[52,239,55],[24,272,55],[56,296,72],[592,283,55],[552,291,55],[416,289,55],[99,316,55],[572,316,55],[177,324,55],[99,374,72],[408,351,55],[14,347,55],[596,377,72]],"block":[[617,99,14],[572,106,14],[585,133,14],[52,239,14],[24,272,14],[56,296,14],[592,283,14],[552,291,14],[416,289,14],[99,316,14],[572,316,14],[177,324,14],[99,374,14],[408,351,14],[14,347,14],[596,377,14]]},
  '1-0': {"pace":0.56,"art":"map-n04","inside":true,"artPath":true,"artHouse":true,"pathW":46,"pts":[[-20,225.9],[57.2,225.9],[94.7,222.4],[122.8,221.6],[134.1,219.2],[141.6,215.8],[150.8,208.9],[157.9,199.7],[161.9,188.4],[166.9,165.9],[172.1,156.6],[184.7,145.5],[201.6,139.9],[229.7,140.0],[244.7,145.3],[262.8,162.2],[280.7,190.2],[287.8,196.5],[295.3,200.0],[310.3,201.5],[329.1,199.8],[389.1,199.6],[396.5,198.5],[402.9,193.8],[405.6,186.6],[405.6,173.4],[402.2,147.2],[402.6,134.1],[405.5,126.6],[413.5,117.6],[422.8,111.6],[430.3,109.9],[449.1,109.9],[460.3,113.2],[472.5,124.7],[478.1,135.9],[486.8,167.8],[496.0,179.0],[507.2,188.8],[518.4,193.9],[533.4,197.0],[591.6,198.1],[610.3,201.0],[623.4,205.6],[632.8,211.6],[641.2,220.3],[655.5,248.4],[661.2,255.8],[668.4,261.9],[689.1,272.8],[760,272.8]],"lights":[[272,32,55],[294,66,55],[259,68,55],[594,86,55],[229,90,55],[563,117,55],[602,121,55],[102,129,55],[534,137,55],[54,141,55],[87,156,55],[644,157,55],[360,196,72],[198,234,55],[194,264,55],[502,273,55]],"block":[[272,32,14],[294,66,14],[259,68,14],[594,86,14],[229,90,14],[563,117,14],[602,121,14],[102,129,14],[534,137,14],[54,141,14],[87,156,14],[644,157,14],[360,196,14],[198,234,14],[194,264,14],[502,273,14]],"artPonds":[[361,130,25,40],[355,298,27,64]]},
  '1-1': {"pace":0.77,"art":"map-n05","inside":true,"artPath":true,"artHouse":true,"pathW":46,"pts":[[-20,257.8],[45.9,257.8],[59.1,264.6],[81.6,264.8],[96.6,262.5],[107.8,259.0],[128.4,247.7],[141.4,233.4],[152.1,212.8],[156.0,195.9],[159.2,158.4],[162.7,147.2],[167.7,137.8],[177.2,126.9],[190.3,118.0],[199.7,115.5],[218.4,115.3],[233.4,117.8],[250.1,132.2],[259.7,145.3],[269.5,171.6],[274.4,180.9],[285.9,193.8],[295.3,199.6],[308.4,201.5],[338.4,199.7],[389.1,200.7],[402.2,206.1],[422.8,210.0],[437.8,214.7],[454.7,223.5],[501.6,254.3],[510.9,258.2],[522.2,260.7],[570.9,261.4],[627.2,254.4],[644.1,254.1],[653.4,256.0],[662.8,263.4],[760,263.4]],"lights":[[289,34,55],[310,68,55],[275,69,55],[541,92,55],[512,124,55],[550,128,55],[90,133,55],[388,133,55],[49,136,55],[76,160,55],[589,170,55],[335,180,55],[377,182,55],[356,205,72],[212,238,55],[183,274,55]],"block":[[289,34,14],[310,68,14],[275,69,14],[541,92,14],[512,124,14],[550,128,14],[90,133,14],[388,133,14],[49,136,14],[76,160,14],[589,170,14],[335,180,14],[377,182,14],[356,205,14],[212,238,14],[183,274,14]],"artPonds":[[361,131,21,41],[358,301,23,64]]},
  '1-2': {"pace":0.98,"art":"map-n06","inside":true,"artPath":true,"artHouse":true,"pathW":46,"pts":[[-20,212.8],[30.9,212.8],[81.6,217.4],[94.7,221.2],[105.9,226.6],[115.3,233.6],[125.1,244.7],[134.3,259.7],[147.7,287.8],[164.1,306.1],[171.6,311.1],[180.9,313.7],[195.9,313.7],[205.3,311.1],[212.8,306.1],[221.6,297.2],[225.3,291.6],[227.4,284.1],[227.2,265.3],[220.8,240.9],[217.1,218.4],[216.6,195.9],[220.8,162.2],[229.2,139.7],[241.3,120.9],[265.3,98.6],[291.6,86.0],[310.3,80.9],[321.6,79.7],[347.8,79.8],[359.1,81.7],[375.9,89.0],[388.7,100.3],[395.2,109.7],[399.4,120.9],[402.0,141.6],[402.7,165.9],[406.9,182.8],[412.3,192.2],[421.0,201.3],[426.6,205.4],[435.9,209.3],[445.3,210.8],[505.3,211.0],[524.1,212.7],[561.6,213.4],[587.8,219.5],[625.3,235.4],[634.7,237.0],[655.3,237.1],[670.3,235.0],[677.8,232.0],[705.9,207.7],[717.2,199.7],[760,199.7]],"lights":[[181,33,55],[204,67,55],[166,68,55],[596,87,55],[136,95,55],[566,118,55],[605,121,55],[100,129,55],[530,133,55],[308,139,55],[85,156,55],[346,154,55],[277,158,55],[455,185,55],[495,185,55],[313,183,55]],"block":[[181,33,14],[204,67,14],[166,68,14],[596,87,14],[136,95,14],[566,118,14],[605,121,14],[100,129,14],[530,133,14],[308,139,14],[85,156,14],[346,154,14],[277,158,14],[455,185,14],[495,185,14],[313,183,14]],"artPonds":[[461,134,27,43],[456,308,33,67]]},
  '2-0': {"pace":0.55,"art":"map-n07","inside":true,"artPath":true,"artHouse":true,"pathW":46,"pts":[[-20,229.7],[2.8,229.7],[102.2,229.6],[113.4,228.0],[124.7,223.9],[143.3,207.2],[150.8,195.9],[152.7,184.7],[153.2,143.4],[155.3,135.9],[160.6,128.4],[175.3,114.3],[184.7,109.6],[195.9,107.9],[229.7,108.2],[237.2,110.3],[242.8,114.0],[260.4,132.2],[263.1,139.7],[263.5,171.6],[265.1,180.9],[272.9,192.2],[287.8,204.7],[297.2,207.0],[321.6,207.1],[345.9,201.7],[415.3,201.9],[424.7,205.9],[443.4,222.5],[460.3,228.8],[479.1,231.5],[554.1,232.4],[565.3,239.3],[580.8,255.9],[583.8,265.3],[584.3,291.6],[585.8,299.1],[591.8,308.4],[610.3,325.8],[619.7,329.6],[638.4,332.6],[717.2,332.8],[760,332.8]],"lights":[[588,119,55],[535,123,55],[377,197,72],[408,231,55],[186,285,55],[239,290,55],[56,376,55],[80,396,55],[111,396,55],[228,398,55],[200,426,55],[141,418,72]],"block":[[588,119,14],[535,123,14],[377,197,14],[408,231,14],[186,285,14],[239,290,14],[56,376,14],[80,396,14],[111,396,14],[228,398,14],[200,426,14],[141,418,14]],"artPonds":[[383,137,62,45],[560,124,45,27],[350,257,36,26],[212,288,46,28]]},
  '2-1': {"pace":0.81,"art":"map-n08","inside":true,"artPath":true,"artHouse":true,"pathW":46,"pts":[[-20,342.2],[2.8,342.2],[30.9,345.8],[60.9,345.9],[74.1,345.0],[83.4,341.9],[92.8,334.6],[106.7,319.7],[110.3,312.2],[115.6,293.4],[119.9,285.9],[132.2,273.3],[141.6,268.0],[162.2,267.2],[171.6,268.8],[194.1,285.7],[205.3,290.8],[239.1,291.5],[248.4,290.1],[255.9,285.5],[266.8,274.7],[273.2,265.3],[283.4,244.7],[302.8,224.3],[312.2,218.1],[336.6,208.0],[345.9,205.7],[404.1,205.3],[417.2,207.8],[447.2,223.4],[484.7,258.9],[492.2,263.6],[503.4,267.6],[514.7,269.0],[570.9,269.0],[589.7,266.4],[599.1,263.5],[606.6,258.9],[626.6,239.1],[632.5,227.8],[637.4,201.6],[644.2,192.2],[655.3,182.0],[662.8,178.6],[670.3,177.4],[717.2,177.2],[760,177.2]],"lights":[[543,115,55],[596,115,55],[376,202,72],[176,174,55],[224,174,55],[515,359,55],[564,359,55],[56,377,55],[110,396,55],[225,423,72],[140,418,55],[179,422,72]],"block":[[543,115,14],[596,115,14],[376,202,14],[176,174,14],[224,174,14],[515,359,14],[564,359,14],[56,377,14],[110,396,14],[225,423,14],[140,418,14],[179,422,14]],"artPonds":[[379,138,60,46],[568,115,45,25],[200,173,38,23],[359,283,31,44],[538,358,40,25]]},
  '2-2': {"pace":0.76,"art":"map-n09","inside":true,"artPath":true,"artHouse":true,"pathW":46,"pts":[[-20,195.9],[2.8,195.9],[64.7,195.9],[81.6,192.4],[89.1,187.9],[101.6,175.3],[116.3,145.3],[130.3,130.4],[139.7,122.6],[152.8,115.1],[171.6,108.6],[188.4,104.9],[212.8,102.3],[248.4,105.6],[274.7,114.2],[282.2,119.5],[294.9,132.2],[309.2,156.6],[325.3,172.9],[344.1,183.1],[362.8,188.1],[381.6,188.3],[402.2,184.8],[456.6,184.9],[465.9,187.3],[484.7,197.1],[503.4,202.3],[533.4,207.0],[565.3,207.0],[602.8,200.8],[627.2,193.4],[679.7,172.2],[717.2,164.1],[760,164.1]],"lights":[[523,100,55],[477,103,55],[408,162,55],[434,183,72],[185,178,55],[238,179,55],[412,211,55],[457,212,55],[56,375,55],[80,396,55],[110,396,55],[228,398,55],[200,425,55],[142,419,55]],"block":[[523,100,14],[477,103,14],[408,162,14],[434,183,14],[185,178,14],[238,179,14],[412,211,14],[457,212,14],[56,375,14],[80,396,14],[110,396,14],[228,398,14],[200,425,14],[142,419,14]],"artPonds":[[381,126,51,36],[499,107,39,20],[211,182,43,29],[392,261,43,45]]},
  '3-0': {"pace":0.56,"art":"map-n10","inside":true,"artPath":true,"artHouse":true,"pathW":46,"pts":[[-20,147.2],[2.8,147.2],[75.9,146.7],[100.3,142.3],[139.7,127.8],[162.2,124.9],[180.9,125.0],[205.3,131.1],[254.1,165.5],[261.6,168.9],[280.3,173.9],[315.9,179.0],[340.3,178.9],[377.8,175.5],[402.2,181.3],[413.4,186.2],[422.8,192.6],[431.0,201.6],[437.7,212.8],[442.0,225.9],[444.0,250.3],[446.5,263.4],[454.1,280.3],[459.0,287.7],[467.8,295.2],[484.7,303.9],[525.9,318.9],[550.3,323.3],[591.6,322.6],[602.8,320.4],[621.6,313.4],[638.4,304.4],[649.7,300.3],[677.8,294.3],[696.6,293.1],[717.2,289.7],[760,289.7]],"lights":[[385,37,55],[374,74,72],[517,109,72],[353,103,55],[399,111,55],[169,164,55],[135,194,55],[408,225,55],[494,399,72]],"block":[[385,37,14],[374,74,14],[517,109,14],[353,103,14],[399,111,14],[169,164,14],[135,194,14],[408,225,14],[494,399,14],[374,70,62]],"artPonds":[[255,215,90,40],[250,360,38,80]]},
  '3-1': {"pace":0.57,"art":"map-n11","inside":true,"artPath":true,"artHouse":true,"pathW":46,"pts":[[-20,285.9],[2.8,285.9],[12.2,287.3],[59.1,284.1],[119.1,284.1],[141.6,285.9],[225.9,285.2],[265.3,273.9],[299.1,253.1],[318.3,233.4],[336.1,207.2],[345.6,190.3],[353.5,180.9],[368.4,167.4],[389.1,158.5],[409.7,154.7],[432.2,154.9],[443.4,157.2],[452.8,160.9],[460.3,166.3],[469.0,175.3],[475.3,184.7],[760,184.7]],"lights":[[486,155,55],[502,184,72],[185,369,72]],"block":[[486,155,14],[502,184,14],[185,369,14]],"artPonds":[[480,110,22,140],[505,348,88,52]]},
  '3-2': {"pace":0.92,"art":"map-n12","inside":true,"artPath":true,"artHouse":true,"pathW":46,"pts":[[-20,222.2],[2.8,222.2],[62.8,226.3],[109.7,238.9],[126.6,238.7],[167.8,232.7],[184.7,226.7],[212.8,200.1],[224.1,192.8],[237.2,187.7],[255.9,184.6],[272.8,179.2],[284.1,173.2],[299.1,161.3],[306.6,157.0],[323.4,150.4],[336.6,149.1],[362.8,149.7],[377.8,152.9],[417.2,180.0],[464.1,192.5],[471.6,198.0],[482.4,209.1],[495.7,229.7],[503.5,238.8],[510.9,243.9],[522.2,247.7],[557.8,252.0],[593.4,251.9],[655.3,226.3],[670.3,224.1],[717.2,224.1],[760,224.1]],"lights":[[458,104,72],[272,119,55],[247,141,55],[448,217,55],[321,279,55],[375,279,55],[348,300,55],[174,295,55],[173,326,72]],"block":[[458,104,14],[272,119,14],[247,141,14],[448,217,14],[321,279,14],[375,279,14],[348,300,14],[174,295,14],[173,326,14]],"artPonds":[[350,224,95,26],[358,385,26,50]],"routes":[[[-20,222.2],[2.8,222.2],[62.8,226.3],[109.7,238.9],[126.6,238.7],[167.8,232.7],[184.7,226.7],[212.8,200.1],[224.1,192.8],[237.2,187.7],[255.9,184.6],[272.8,179.2],[284.1,173.2],[299.1,161.3],[306.6,157.0],[323.4,150.4],[336.6,149.1],[362.8,149.7],[377.8,152.9],[417.2,180.0],[464.1,192.5],[471.6,198.0],[482.4,209.1],[495.7,229.7],[503.5,238.8],[510.9,243.9],[522.2,247.7],[557.8,252.0],[593.4,251.9],[655.3,226.3],[670.3,224.1],[717.2,224.1],[760,224.1]],[[-20,222.2],[2.8,222.2],[62.8,226.3],[109.7,238.9],[126.6,238.7],[175.3,231.9],[186.6,232.2],[192.2,234.6],[197.7,239.2],[213.4,259.7],[222.2,268.5],[244.7,280.4],[284.1,289.2],[299.1,294.5],[340.3,297.4],[355.3,303.6],[366.6,304.7],[398.4,303.7],[454.7,286.1],[473.4,275.5],[496.0,252.5],[505.3,247.2],[537.2,248.8],[557.8,252.0],[593.4,251.9],[655.3,226.3],[670.3,224.1],[717.2,224.1],[760,224.1]]]},
  '4-0': {"pace":0.92,"art":"map-n13","inside":true,"artPath":true,"artHouse":true,"pathW":46,"pts":[[-20,214.7],[2.8,214.7],[85.3,214.7],[105.9,217.1],[126.6,223.9],[160.3,245.9],[177.2,252.8],[192.2,255.9],[220.3,255.0],[231.6,251.7],[240.9,247.1],[259.5,229.7],[268.4,216.6],[281.6,184.7],[304.7,161.1],[314.1,155.2],[323.4,151.5],[334.7,149.4],[374.1,150.0],[381.6,152.5],[389.1,157.1],[411.8,180.9],[423.6,210.9],[436.0,225.9],[445.3,234.3],[456.6,241.3],[469.7,247.1],[484.7,251.3],[529.7,252.2],[542.8,250.8],[557.8,245.3],[593.4,224.7],[617.8,217.1],[640.3,214.7],[717.2,214.7],[760,214.7]],"lights":[[542,46,55],[154,56,55],[70,68,72],[40,75,55],[308,59,55],[93,95,72],[132,109,55],[57,123,55],[510,137,55],[188,137,55],[55,179,55],[115,291,55],[581,298,55],[411,320,55],[568,381,55],[121,388,55]],"block":[[542,46,14],[154,56,14],[70,68,14],[40,75,14],[308,59,14],[93,95,14],[132,109,14],[57,123,14],[510,137,14],[188,137,14],[55,179,14],[115,291,14],[581,298,14],[411,320,14],[568,381,14],[121,388,14]],"artPonds":[[105,289,42,19],[593,383,80,30]]},
  '4-1': {"pace":1,"art":"map-n14","inside":true,"artPath":true,"artHouse":true,"pathW":46,"pts":[[-20,225.9],[2.8,225.9],[186.6,225.9],[216.6,222.4],[239.1,214.9],[255.9,205.4],[312.2,151.4],[329.1,141.2],[344.1,135.1],[364.7,130.9],[409.7,130.5],[432.2,134.9],[452.8,142.4],[465.9,152.8],[482.7,171.6],[484.6,180.9],[483.6,207.2],[477.5,220.3],[460.3,246.6],[458.6,254.1],[458.5,272.8],[459.6,280.3],[464.4,287.8],[477.2,300.3],[486.6,306.5],[501.6,311.2],[516.6,313.7],[550.3,313.3],[567.2,310.0],[582.2,305.0],[619.7,286.5],[647.8,275.6],[660.9,273.1],[689.1,271.1],[717.2,270.9],[760,270.9]],"lights":[[71,68,72],[143,58,55],[312,60,55],[40,77,55],[93,95,72],[132,109,55],[705,131,72],[60,125,55],[577,126,55],[185,137,55],[55,178,55],[389,191,55],[284,229,55],[557,253,55],[115,291,55],[411,320,55]],"block":[[71,68,14],[143,58,14],[312,60,14],[40,77,14],[93,95,14],[132,109,14],[705,131,14],[60,125,14],[577,126,14],[185,137,14],[55,178,14],[389,191,14],[284,229,14],[557,253,14],[115,291,14],[411,320,14]],"artPonds":[[384,193,46,22],[103,296,50,22],[585,393,88,30]]},
  '4-2': {"pace":0.86,"art":"map-n15","inside":true,"artPath":true,"artHouse":true,"pathW":46,"pts":[[-20,282.2],[2.8,282.2],[15.9,280.1],[30.9,272.7],[44.1,263.1],[74.1,234.4],[85.3,227.5],[96.6,222.8],[111.6,218.5],[134.1,215.0],[184.7,214.2],[207.2,210.5],[222.2,205.2],[239.1,193.9],[255.8,177.2],[280.3,149.1],[289.7,140.2],[299.1,134.0],[317.8,125.5],[334.7,120.9],[347.8,119.1],[374.1,119.1],[394.7,121.4],[415.3,128.6],[434.0,145.3],[442.3,156.6],[443.4,179.1],[442.1,192.2],[436.1,203.4],[422.2,222.2],[419.5,229.7],[419.4,255.9],[423.4,265.3],[432.2,274.4],[439.7,279.9],[460.3,286.6],[490.3,287.6],[509.1,284.0],[518.4,280.1],[525.9,274.5],[538.4,261.6],[542.2,254.1],[541.1,147.2],[543.7,135.9],[553.3,117.2],[558.3,110.5],[563.5,107.0],[570.9,104.7],[599.1,101.0],[612.2,90.9]],"lights":[[543,46,55],[144,58,55],[70,68,72],[313,60,55],[93,95,72],[41,78,55],[133,109,55],[58,123,55],[589,163,72],[510,136,55],[188,137,55],[550,149,55],[616,149,55],[55,178,55],[618,195,55],[586,223,72]],"block":[[543,46,14],[144,58,14],[70,68,14],[313,60,14],[93,95,14],[41,78,14],[133,109,14],[58,123,14],[589,163,14],[510,136,14],[188,137,14],[550,149,14],[616,149,14],[55,178,14],[618,195,14],[586,223,14],[592,185,60]],"artPonds":[[105,296,45,20],[595,393,80,30]]},
  // ——— Monde 2 ———
  '5-0': {art:'map-m2-16', inside:false, artPath:true, artHouse:true, pathW:46, pts:[[-30,273.3],[23.9,273.3],[59.5,276.9],[100.8,277.0],[115.8,275.1],[125.2,270.6],[141.6,254.5],[148.3,242.3],[168.3,180.5],[176.1,163.6],[180.3,157.0],[199.2,137.4],[210.5,128.8],[227.3,120.3],[236.7,117.5],[243.3,116.7],[262.0,116.9],[269.5,118.9],[277.0,124.3],[293.2,141.1],[309.0,168.3],[328.8,206.7],[335.2,221.7],[355.5,278.0],[363.0,293.9],[373.9,311.7],[380.2,319.2],[402.7,341.0],[413.0,347.4],[429.8,354.5],[441.1,356.7],[474.8,356.4],[484.2,353.6],[497.3,344.9],[519.8,323.0],[530.8,310.8],[551.4,283.6],[580.4,237.7],[593.0,224.6],[598.6,220.7],[617.3,219.9],[626.7,222.2],[657.7,241.2],[678.3,255.5],[752,255.5]], lights:[], block:[]},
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
