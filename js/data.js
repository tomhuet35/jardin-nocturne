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
    {name:'Gland Robuste', col:'#9a6630', acc:'#a8e26a', range:82, rate:1, slow:.36, cost:220, desc:'Ralentit plus fort et plus loin'}],
  a:[
    {name:'Chêne-Bouclier', col:'#6fa83c', acc:'#c8f08a', range:95, rate:5, slow:.42, root:.8, cost:360, desc:'Ses racines bloquent les ombres autour de lui'},
    {name:'Grand Chêne', col:'#4f8a2c', acc:'#ffd23f', range:110, rate:4, slow:.5, root:1.2, cost:700, desc:'Grandes racines qui bloquent plus souvent'}],
  b:[
    {name:'Gland Piquant', col:'#c08040', acc:'#ffe0a0', range:85, rate:.6, slow:.36, dmg:1, cost:380, desc:'Pique toutes les ombres autour de lui'},
    {name:'Gland Tonnerre', col:'#ffc83d', acc:'#fff3b0', range:95, rate:.5, slow:.42, dmg:4, cost:760, desc:'Frappe toutes les ombres autour (force 4)'}]};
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
  gland:    {base:['gland-1','gland-2'], a:['gland-chene','gland-grandchene'], b:['gland-piquant','gland-tonnerre']},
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
         {i:'tournesol-1', x:57, y:68, h:22, e:'pop', l:'jump', d:.6}, {i:'prisme-1', x:68, y:66, h:24, e:'pop', l:'jump', d:.7}, {i:'fleur-etoile-1', x:79, y:64, h:28, e:'pop', l:'jump', d:.8}, {i:'maison', x:92, y:62, h:30, e:'rise', l:'bob', d:1}]},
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
    {t:'Plus tard, ses racines pourront bloquer les ombres… ou il les piquera toutes d’un coup !', bg:'histoire-m2-1',
      a:[L(14), {i:'gland-grandchene', x:52, y:62, h:34, e:'pop', l:'bob', d:.3}, {i:'gland-tonnerre', x:78, y:64, h:32, e:'pop', l:'bob', d:.6}]},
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
  '5-0': {art:'map-m2-16', inside:false, artPath:true, artHouse:false, pathW:46, pts:[[-30.0,300.0],[-7.8,302.2],[24.4,306.3],[60.2,308.9],[93.0,306.3],[116.7,294.9],[132.1,272.1],[143.1,242.5],[153.0,212.0],[165.0,186.4],[181.5,169.0],[200.7,154.9],[221.3,144.5],[241.5,139.2],[260.0,140.0],[276.7,148.7],[292.4,164.3],[307.3,184.3],[321.2,205.9],[334.1,227.1],[344.6,251.6],[353.8,278.1],[363.4,303.5],[375.2,324.5],[390.8,339.5],[409.6,351.5],[430.0,359.7],[450.7,363.0],[470.0,360.0],[488.3,348.3],[506.6,328.8],[524.1,305.6],[540.2,282.9],[554.4,264.1],[565.9,245.3],[575.6,226.9],[585.1,211.4],[595.9,201.6],[608.9,199.8],[623.1,205.3],[638.3,215.7],[654.0,228.1],[670.0,240.0],[687.9,252.6],[707.8,267.5],[726.9,282.2],[742.7,294.4],[750.0,300.0]], lights:[], block:[]},
  '5-1': {art:'map-m2-17', inside:false, artPath:true, artHouse:false, pathW:46, pts:[[-30.0,300.0],[-12.0,289.4],[13.6,274.4],[43.0,257.1],[72.3,240.1],[98.2,225.2],[122.4,209.8],[146.2,194.4],[169.6,181.0],[192.5,171.8],[215.4,168.0],[239.3,168.0],[262.6,171.6],[283.4,179.0],[300.0,190.0],[312.1,206.5],[320.9,228.3],[326.6,252.5],[329.5,276.1],[329.3,296.5],[321.4,316.1],[309.4,335.0],[299.4,352.1],[297.7,366.2],[309.4,376.6],[332.6,384.4],[362.1,389.5],[392.9,391.4],[420.0,390.0],[443.8,384.8],[467.4,376.1],[489.5,364.4],[509.0,350.4],[524.6,334.2],[534.9,312.7],[541.9,288.1],[548.1,264.2],[556.4,244.8],[568.0,231.8],[580.7,221.6],[594.9,215.3],[611.2,214.2],[630.0,220.0],[654.6,237.0],[684.2,263.8],[713.9,293.5],[738.7,318.9],[750.0,330.0]], lights:[], block:[]},
  '5-2': {art:'map-m2-18', inside:false, artPath:true, artHouse:false, pathW:46, pts:[[-30.0,330.0],[-12.8,333.3],[12.1,338.8],[39.9,343.4],[65.9,343.7],[86.0,336.7],[102.8,321.6],[117.5,301.2],[129.4,278.6],[138.0,256.7],[141.5,236.7],[137.9,215.8],[131.7,195.1],[127.5,176.0],[130.0,160.0],[141.6,146.3],[159.0,134.1],[179.2,124.9],[198.8,120.0],[215.0,121.1],[230.3,128.4],[245.0,140.6],[257.8,156.3],[267.6,173.9],[272.7,193.4],[272.4,216.8],[269.7,242.3],[267.8,267.5],[270.0,290.0],[276.9,310.6],[286.4,330.6],[297.9,348.6],[310.8,363.0],[324.9,372.7],[341.8,378.5],[360.6,380.6],[379.2,378.9],[395.4,373.0],[408.3,362.0],[419.3,345.3],[428.5,324.7],[435.5,302.2],[440.0,280.0],[439.7,256.5],[435.0,230.6],[429.7,204.9],[427.7,182.2],[432.5,164.8],[444.2,151.1],[460.0,140.6],[477.7,133.6],[494.8,130.2],[510.4,130.9],[527.0,135.5],[543.5,143.8],[558.3,155.4],[570.0,170.0],[576.7,190.0],[579.4,215.4],[581.2,242.3],[585.0,266.8],[593.4,285.5],[605.8,300.1],[620.6,311.9],[637.1,321.1],[654.3,328.1],[672.6,332.6],[694.4,333.7],[716.7,332.6],[736.3,330.9],[750.0,330.0],[750.0,330.0]], lights:[], block:[]},
  '6-0': {art:'map-m2-19', inside:false, artPath:true, artHouse:false, pathW:46, pts:[[-30.0,330.0],[-7.4,337.4],[24.8,348.5],[61.8,360.0],[98.3,368.1],[130.1,369.8],[161.2,366.4],[191.9,359.4],[220.0,348.9],[243.5,335.2],[261.2,317.6],[274.6,294.2],[283.9,268.0],[289.0,242.2],[290.0,220.0],[282.5,201.6],[267.0,185.1],[250.5,170.4],[240.1,157.6],[242.5,146.5],[257.3,136.5],[280.0,128.1],[306.3,122.3],[332.2,119.9],[356.0,121.5],[382.2,126.7],[408.6,135.0],[432.2,146.2],[450.0,160.0],[459.0,177.8],[461.2,199.7],[461.4,223.3],[464.3,246.2],[474.2,266.5],[490.0,286.9],[509.4,306.9],[530.8,324.3],[552.8,337.1],[574.9,343.6],[599.0,344.7],[623.9,341.8],[648.1,336.4],[670.0,330.0],[690.6,321.0],[710.6,308.7],[728.6,295.8],[743.0,284.9],[750.0,280.0]], lights:[], block:[]},
  '6-1': {art:'map-m2-20', inside:false, artPath:true, artHouse:false, pathW:46, pts:[[-30.0,280.0],[-13.0,281.6],[11.5,284.7],[39.2,286.6],[65.4,284.7],[86.2,276.2],[102.0,259.4],[115.6,237.5],[129.0,214.7],[144.2,195.1],[162.6,181.1],[183.1,169.6],[204.9,160.3],[227.4,153.7],[250.0,150.0],[274.5,148.9],[301.2,150.2],[326.9,154.5],[348.9,162.4],[364.5,174.8],[375.5,193.9],[382.5,217.5],[384.9,242.0],[382.2,263.9],[371.8,280.7],[350.6,294.4],[325.2,306.4],[302.7,317.9],[290.0,330.0],[288.2,344.1],[292.8,359.4],[303.0,373.7],[317.9,385.1],[337.0,391.6],[364.2,394.3],[396.9,393.8],[430.7,390.0],[461.3,383.0],[485.7,372.0],[507.1,355.4],[526.2,335.9],[543.6,316.4],[560.0,300.0],[573.6,286.2],[584.1,273.3],[594.6,262.2],[608.0,253.7],[627.4,248.9],[655.8,248.8],[688.8,251.9],[720.3,256.1],[744.6,259.5],[750.0,260.0]], lights:[], block:[]},
  '6-2': {art:'map-m2-21', inside:false, artPath:true, artHouse:false, pathW:46, pts:[[-30.0,260.0],[-9.7,256.9],[19.8,251.7],[52.7,247.3],[83.4,246.8],[106.8,253.0],[123.2,267.5],[136.2,286.9],[148.8,307.4],[163.9,325.3],[183.7,338.6],[206.7,350.9],[231.5,361.3],[256.4,368.1],[280.0,370.0],[303.7,366.1],[328.3,357.5],[351.3,345.2],[370.5,330.6],[383.7,314.3],[391.5,294.2],[395.0,271.2],[394.9,247.8],[391.7,226.3],[383.8,208.2],[367.6,191.6],[348.9,176.3],[334.2,162.5],[330.0,150.0],[339.2,138.2],[357.6,127.1],[381.0,117.9],[405.3,111.8],[427.0,109.8],[449.6,111.4],[473.1,116.2],[495.5,124.3],[514.7,135.5],[528.7,150.7],[537.9,171.0],[544.6,194.2],[551.2,218.0],[560.0,240.0],[570.3,261.2],[580.6,282.9],[592.6,303.4],[607.6,320.9],[627.4,333.6],[655.8,341.4],[688.8,345.6],[720.3,347.8],[744.6,349.4],[750.0,350.0]], lights:[], block:[]},
  '7-0': {art:'map-m2-22', inside:false, artPath:true, artHouse:false, pathW:46, pts:[[-30.0,350.0],[-11.0,346.8],[16.7,342.9],[47.4,337.1],[75.5,328.2],[95.6,314.9],[107.9,295.4],[116.2,271.9],[124.1,247.7],[135.1,226.1],[151.7,208.5],[172.4,191.5],[195.2,176.6],[218.3,165.5],[240.0,160.0],[261.6,160.9],[284.0,167.0],[304.9,177.2],[322.0,190.3],[332.6,205.4],[333.9,225.1],[330.0,248.1],[326.1,271.9],[327.4,293.6],[338.0,312.5],[355.1,331.7],[376.0,349.3],[398.4,362.8],[420.0,370.0],[442.2,369.6],[466.4,363.2],[489.8,352.5],[509.8,339.3],[523.8,325.0],[530.4,306.3],[532.5,284.7],[533.7,263.2],[537.5,244.9],[546.4,231.4],[558.3,220.0],[571.8,211.2],[586.1,205.9],[600.0,205.0],[613.2,210.2],[626.5,220.7],[640.1,234.0],[654.6,247.4],[670.7,258.5],[690.3,269.5],[711.6,280.6],[731.3,290.6],[746.5,298.2],[750.0,300.0]], lights:[], block:[]},
  '7-1': {art:'map-m2-23', inside:false, artPath:true, artHouse:false, pathW:46, pts:[[-30.0,300.0],[-6.5,298.7],[27.5,296.3],[65.4,294.8],[100.9,296.3],[127.8,303.0],[146.8,316.9],[161.9,335.0],[176.3,353.1],[193.2,367.0],[215.7,374.5],[242.8,378.9],[271.4,380.0],[298.2,377.2],[320.0,370.0],[337.5,356.7],[352.6,337.7],[363.9,315.8],[369.8,293.6],[368.5,273.5],[355.8,253.7],[336.2,233.8],[316.2,214.3],[302.2,195.8],[298.2,178.3],[299.2,160.7],[304.9,144.1],[315.2,130.0],[330.0,120.0],[352.9,113.6],[383.4,109.9],[416.1,109.8],[445.3,114.1],[465.6,124.1],[477.4,141.3],[484.4,163.8],[489.7,188.5],[496.7,212.6],[507.2,235.1],[518.3,259.4],[530.4,283.4],[544.1,304.5],[560.0,320.0],[579.0,329.4],[600.6,334.3],[623.4,335.3],[645.9,333.0],[666.9,327.7],[689.1,316.2],[711.2,300.6],[731.1,284.8],[746.4,272.6],[750.0,270.0]], lights:[], block:[]},
  '7-2': {art:'map-m2-24', inside:false, artPath:true, artHouse:false, pathW:46, pts:[[-30.0,270.0],[-15.2,259.4],[5.9,244.4],[30.2,227.1],[54.8,210.1],[77.2,195.2],[98.9,179.2],[120.6,163.1],[142.2,149.6],[163.2,141.2],[184.4,139.9],[207.8,144.4],[230.3,153.4],[248.8,165.7],[260.0,180.0],[259.9,197.8],[250.8,219.7],[239.0,243.3],[230.6,266.2],[231.4,286.5],[239.1,306.9],[251.2,326.9],[266.6,344.3],[284.0,357.1],[303.8,364.1],[328.9,366.8],[355.8,365.3],[380.8,359.7],[400.0,350.0],[412.8,334.3],[421.6,312.9],[427.0,288.7],[429.6,264.5],[429.4,243.1],[422.0,222.1],[410.6,201.2],[400.8,181.8],[398.3,164.9],[407.6,150.9],[426.9,138.3],[451.7,128.2],[477.5,121.7],[500.0,120.0],[519.7,123.7],[539.4,132.0],[557.4,144.0],[572.4,158.9],[582.7,176.1],[586.2,198.2],[585.6,223.8],[584.8,249.7],[587.6,273.2],[596.7,292.8],[609.8,311.2],[625.5,327.7],[642.6,341.0],[660.0,350.0],[679.6,353.0],[701.9,350.8],[723.7,346.1],[741.7,341.6],[750.0,340.0]], lights:[], block:[]},
  '8-0': {art:'map-m2-25', inside:false, artPath:true, artHouse:false, pathW:46, pts:[[-30.0,340.0],[-8.7,344.4],[21.8,351.4],[56.5,357.9],[90.3,361.2],[119.0,358.3],[146.2,350.1],[172.5,338.1],[196.0,323.1],[215.0,306.0],[227.0,286.5],[230.9,262.4],[231.3,236.3],[232.7,211.2],[240.0,190.0],[254.5,172.0],[273.1,155.5],[294.2,142.0],[316.0,132.9],[337.0,129.6],[360.5,132.1],[385.0,139.4],[407.7,150.6],[425.6,164.8],[435.5,182.3],[437.3,205.3],[435.5,231.3],[434.9,257.2],[440.0,280.0],[452.2,301.3],[468.3,322.7],[487.1,341.5],[506.9,355.1],[526.7,360.9],[548.9,358.2],[572.5,349.4],[595.2,337.1],[614.7,324.1],[628.4,311.0],[636.7,294.8],[642.5,277.4],[649.2,261.6],[660.0,250.0],[677.6,243.7],[699.8,241.0],[722.4,240.4],[741.4,240.4],[750.0,240.0]], lights:[], block:[]},
  '8-1': {art:'map-m2-26', inside:false, artPath:true, artHouse:false, pathW:46, pts:[[-30.0,240.0],[-11.9,235.6],[14.1,228.6],[43.7,222.1],[72.9,218.8],[97.9,221.8],[122.1,230.4],[145.6,243.1],[167.1,258.3],[185.1,274.6],[197.3,292.0],[202.6,313.2],[205.2,335.5],[209.5,355.5],[220.0,370.0],[239.4,379.2],[264.7,385.1],[291.9,387.1],[316.7,384.5],[335.6,376.7],[351.0,361.9],[363.8,341.9],[373.3,319.4],[379.0,297.0],[378.9,275.9],[370.3,253.4],[358.7,230.6],[349.9,209.0],[350.0,190.0],[361.2,172.9],[379.7,156.8],[402.2,143.1],[425.6,133.5],[447.0,129.2],[470.2,129.7],[494.4,134.4],[517.0,143.0],[535.3,155.2],[546.5,172.0],[550.6,195.4],[551.4,222.2],[553.2,248.3],[560.0,270.0],[572.6,287.4],[588.5,302.9],[606.8,315.8],[626.5,325.5],[647.2,331.4],[672.4,332.0],[700.0,328.8],[725.7,324.2],[745.5,320.6],[750.0,320.0]], lights:[], block:[]},
  '8-2': {art:'map-m2-27', inside:false, artPath:true, artHouse:false, pathW:46, pts:[[-30.0,320.0],[-9.5,323.3],[20.3,328.8],[53.4,333.4],[84.0,333.7],[106.6,326.7],[124.3,311.6],[138.8,291.2],[150.0,268.6],[158.0,246.7],[161.3,226.6],[157.1,205.4],[150.3,184.4],[146.1,165.3],[150.0,150.0],[164.5,138.0],[186.2,128.2],[211.3,121.6],[235.8,119.0],[256.6,121.4],[277.2,129.1],[297.5,141.2],[315.0,156.6],[327.4,174.0],[331.5,193.4],[326.1,216.8],[316.8,242.3],[309.5,267.5],[310.0,290.0],[320.0,310.8],[335.7,331.1],[355.1,349.3],[376.1,363.6],[397.1,372.3],[421.9,376.6],[448.8,376.9],[474.3,372.8],[494.8,364.0],[508.1,349.4],[516.2,327.3],[520.3,301.0],[521.3,274.1],[520.0,250.0],[513.1,228.5],[500.2,207.4],[487.2,187.6],[479.4,170.1],[482.5,155.4],[496.8,142.0],[518.1,130.6],[542.0,122.7],[563.9,119.7],[581.6,122.9],[598.9,132.0],[615.2,145.5],[629.3,162.0],[640.0,180.0],[644.5,201.5],[643.8,227.3],[642.2,253.8],[644.4,277.5],[654.6,295.1],[674.9,307.7],[700.6,316.9],[726.1,323.5],[745.7,328.5],[750.0,330.0]], lights:[], block:[]},
  '9-0': {art:'map-m2-28', inside:false, artPath:true, artHouse:false, pathW:46, pts:[[-30.0,330.0],[-7.1,334.2],[25.9,340.8],[63.2,347.2],[99.4,350.6],[129.3,348.7],[157.0,342.6],[183.1,333.1],[206.3,320.7],[225.0,305.6],[236.9,286.9],[240.5,262.7],[240.6,236.1],[242.0,210.7],[250.0,190.0],[266.1,173.5],[287.3,159.1],[311.0,148.0],[335.0,141.4],[357.4,140.3],[381.5,145.2],[406.2,155.0],[428.7,168.4],[445.9,184.3],[454.5,203.0],[453.7,226.9],[449.0,253.2],[445.9,278.7],[450.0,300.0],[463.2,318.0],[481.7,334.5],[503.4,348.0],[525.8,357.1],[547.0,360.3],[569.9,357.0],[593.8,348.8],[616.2,337.3],[635.0,324.3],[647.5,309.9],[653.8,290.7],[657.3,270.1],[661.5,251.9],[670.0,240.0],[685.3,236.4],[705.0,238.5],[725.3,243.5],[742.3,248.3],[750.0,250.0]], lights:[], block:[]},
  '9-1': {art:'map-m2-29', inside:false, artPath:true, artHouse:false, pathW:46, pts:[[-30.0,250.0],[-9.8,245.4],[19.2,238.1],[51.9,231.3],[82.9,228.3],[107.4,232.2],[128.3,243.1],[146.9,258.8],[163.0,276.6],[176.3,294.5],[185.0,311.6],[187.1,331.1],[186.9,350.8],[189.5,368.0],[200.0,380.0],[222.4,387.1],[253.3,390.8],[286.4,390.7],[315.7,385.9],[335.4,375.9],[347.9,358.7],[355.6,336.2],[359.4,311.5],[360.2,287.4],[356.8,265.3],[345.6,242.2],[331.7,219.4],[321.2,198.1],[320.0,180.0],[330.5,164.5],[349.0,150.9],[371.8,139.9],[395.5,132.5],[417.0,129.5],[439.9,130.7],[463.8,135.6],[486.2,144.0],[505.0,155.5],[517.5,170.8],[523.8,191.4],[527.3,214.9],[531.5,238.6],[540.0,260.0],[552.9,280.1],[568.2,300.4],[585.7,318.9],[605.5,333.5],[628.1,342.0],[657.3,343.4],[690.0,340.0],[720.9,334.8],[744.6,330.6],[750.0,330.0]], lights:[], block:[]},
  '9-2': {art:'map-m2-30', inside:true, artPath:true, artHouse:false, pathW:46, pts:[[360.0,95.0],[361.4,103.2],[364.2,115.0],[365.9,128.5],[364.2,141.9],[356.8,153.8],[343.8,165.5],[326.9,177.2],[307.4,188.0],[286.8,197.4],[265.4,203.9],[240.9,206.9],[215.2,208.8],[190.8,212.3],[170.0,220.0],[151.7,233.4],[134.5,250.6],[120.5,269.7],[111.8,288.6],[110.4,305.5],[116.4,322.5],[128.1,339.4],[144.3,354.7],[163.3,366.9],[185.2,375.2],[212.5,380.9],[242.7,383.8],[272.9,383.6],[300.0,380.0],[324.1,372.3],[347.1,360.8],[368.5,346.5],[388.1,330.8],[405.4,314.4],[418.9,294.7],[430.0,273.1],[441.1,252.2],[454.6,234.7],[472.5,221.7],[494.4,210.8],[517.8,202.7],[540.5,198.7],[560.0,200.0],[576.2,208.4],[590.6,223.0],[603.2,240.9],[613.9,259.1],[622.4,275.2],[626.0,292.0],[626.9,309.4],[628.9,325.1],[635.9,337.2],[652.0,343.7],[677.2,345.2],[705.8,343.7],[732.1,341.3],[750.0,340.0],[750.0,340.0]], lights:[], block:[]},
};
