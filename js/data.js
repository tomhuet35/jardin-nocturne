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

// Améliorations permanentes de chaque plante, achetées avec les Graines d'étoile (3 niveaux chacune)
const UPG_PRICE = [50, 100, 200];
const UPG_PRIX = {name:'Moins chère', v:k => `−${k*8} %`, u:'sur le prix'};
// 2e amélioration : plus rapide pour la plupart, adaptée pour la Ronce (ralentit) et le Tournesol (récolte)
const SPD = [0, 8, 18, 29];
const UPG_VITE = {
  ronce:    {name:'Ralentit plus', v:k => `+${k*4} %`, u:'de ralentissement'},
  tournesol:{name:'Récolte plus', v:k => `+${k*15} %`, u:'de rosée'},
  lanterne: {name:'Brille plus vite', v:k => `+${SPD[k]} %`, u:'de vitesse'},
  gland:    {name:'Agit plus vite', v:k => `+${SPD[k]} %`, u:'de vitesse'},
  nuage:    {name:'Souffle plus vite', v:k => `+${SPD[k]} %`, u:'de vitesse'},
  def:      {name:'Tire plus vite', v:k => `+${SPD[k]} %`, u:'de tirs'},
};

// ——— revenir chaque jour : cadeau, missions, défi ———
// cadeau quotidien : 7 cases, une par jour où l'on vient (rater un jour ne fait rien perdre)
const GIFTS = [5, 10, 10, 15, 15, 20, 50];
// missions du jour : 3 tirées chaque jour dans cette liste
const MISSIONS = [
  {id:'kill100', txt:'Dissipe 100 ombres', ev:'kill', n:100, r:15},
  {id:'kill250', txt:'Dissipe 250 ombres', ev:'kill', n:250, r:25},
  {id:'win2', txt:'Gagne 2 niveaux', ev:'win', n:2, r:15},
  {id:'win3s', txt:'Gagne un niveau avec 3 étoiles', ev:'win3', n:1, r:15},
  {id:'noluc', txt:'Gagne un niveau sans planter de Luciole', ev:'winNoLuc', n:1, r:20},
  {id:'few', txt:'Gagne un niveau avec 5 plantes ou moins', ev:'winFew', n:1, r:20},
  {id:'plant15', txt:'Plante 15 plantes', ev:'plant', n:15, r:10},
  {id:'up8', txt:'Améliore tes plantes 8 fois en jouant', ev:'upgrade', n:8, r:10},
  {id:'surv15', txt:'Tiens 15 vagues en Survie', ev:'survWave', n:15, r:20, max:true},
  {id:'defi', txt:'Réussis le défi du jour', ev:'defi', n:1, r:15},
];
// défi du jour : un niveau déjà débloqué avec une règle amusante
const DEFIS = [
  {id:'vite',   name:'Ombres pressées', desc:'Les ombres vont deux fois plus vite, mais elles sont un peu plus fragiles.'},
  {id:'ronces', name:'Jardin de ronces', desc:'Seulement des Ronces et des Lucioles pour défendre le jardin.'},
  {id:'riche',  name:'Pluie de rosée', desc:'Tu commences avec deux fois plus de rosée, mais les ombres sont plus solides.'},
  {id:'petit',  name:'Petit jardin', desc:'Pas plus de 5 plantes en même temps.'},
  {id:'coeurs', name:'Trois cœurs', desc:'Tu n’as que 3 cœurs : aucune ombre ne doit passer !'},
  {id:'givre',  name:'Nuit glacée', desc:'Des Givrées arrivent à chaque vague. Protège tes meilleures plantes !'},
];
const DEFI_GAIN = 30;

const IMGS = {
  luciole:  {base:['luciole-1-da3','luciole-2-da3'], a:['luciole-etoile-da3','luciole-comete-da3'], b:['luciole-feu-da3','luciole-essaim-da3']},
  lanterne: {base:['lanterne-1-da3','lanterne-2-da3'], a:['lanterne-soleil-da3','lanterne-aurore-da3'], b:['lanterne-lune-da3','lanterne-pleine-lune-da3']},
  ronce:    {base:['ronce-1-da3','ronce-2-da3'], a:['ronce-givree-da3','ronce-glacier-da3'], b:['ronce-epineuse-da3','ronce-royale-da3']},
  lotus:    {base:['lotus-1-da3','lotus-2-da3'], a:['lotus-geant-da3','lotus-royal-da3'], b:['lotus-tourbillon-da3','lotus-maelstrom-da3']},
  tournesol:{base:['tournesol-1-da3','tournesol-p1-2-da3'], a:['tournesol-p1-soleil-da3','tournesol-p1-astre-da3'], b:['tournesol-p1-gueri-da3','tournesol-p1-coeur-da3']},
  prisme:   {base:['prisme-1-da3','prisme-2-da3'], a:['prisme-arcenciel-da3','prisme-aurore-da3'], b:['prisme-eclats-da3','prisme-diamant-da3']},
  gland:    {base:['gland-1-da3','gland-q1-2-da3'], a:['gland-q1-a1-da3','gland-q1-a2-da3'], b:['gland-q1-b1-da3','gland-q1-b2-da3']},
  sniper:   {base:['sniper-1-da3','sniper-2-da3'], a:['sniper-percant-da3','sniper-royal-da3'], b:['sniper-rafale-da3','sniper-eclair-da3']},
  nuage:    {base:['nuage-1-da3','nuage-2-da3'], a:['nuage-orage-da3','nuage-tempete-da3'], b:['nuage-doux-da3','nuage-arcenciel-da3']},
  etoile:   {base:['fleur-etoile-1-da3','fleur-etoile-2-da3'], a:['fleur-etoile-pluie-da3','fleur-etoile-meteore-da3'], b:['fleur-etoile-nova-da3','fleur-etoile-supernova-da3']},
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
  brume:   {name:'Brume',   hp:3,   speed:40, reward:4,   r:12, eye:'#ffffff', body:'#5b4bb8', img2:'ombre-brume-da3'},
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
  eclipse_r:  {name:'Éclipse des Racines', hp:520, speed:13, reward:280, r:30, eye:'#ffd23f', body:'#2e140b', lives:25, boss:true, dim:true, img2:'ombre-eclipse-racines-da3'},
  eclipse_g:  {name:'Éclipse de Givre',   hp:600, speed:13, reward:300, r:30, eye:'#bff3ff', body:'#0b1a2e', lives:25, boss:true, dim:true, img2:'ombre-eclipse-givre-da3'},
  eclipse_m:  {name:'Éclipse des Brumes', hp:680, speed:13, reward:320, r:30, eye:'#7df0b4', body:'#0b2e24', lives:25, boss:true, dim:true, img2:'ombre-eclipse-brume-da3'},
  eclipse_n:  {name:'Éclipse des Nuages', hp:760, speed:14, reward:340, r:30, eye:'#ffc2e8', body:'#2e0b24', lives:25, boss:true, dim:true, img2:'ombre-eclipse-nuage-da3'},
  roi:        {name:'Roi Cauchemar', hp:900, speed:11, reward:500, r:34, eye:'#ff5f8f', body:'#1a0b30', lives:30, boss:true, split:['mere', 4]},
};
// art:false : dessin pas encore fait (le jeu dessine alors une ombre simple)
for (const k in SHADOWS) SHADOWS[k].img = SHADOWS[k].img2 || (SHADOWS[k].art === false ? null : 'ombre-' + k + '-da3');   // -da2 : dessins de la nouvelle DA
const NEW_SHADOW = {
  ecorce:'Une Ombre Écorce ! Sa carapace encaisse les coups : les petits tirs l’égratignent à peine. Quand l’écorce casse, elle court plus vite.',
  givree:'Une Givrée ! Elle saute sur la première plante qu’elle croise et la gèle 5 secondes, puis disparaît. Mets une petite plante en première ligne pour qu’elle se sacrifie dessus !',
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
const TIER_IMGS = ['brume', 'furtive', 'nuee', 'voilee', 'colosse'].flatMap(t => [2, 3, 4, 5, 6].map(k => `${SHADOWS[t].img}-${k}`));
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
  art:'map-survie-da3-v1', mask:'mask-map-survie-v3', inside:true, artPath:true, artHouse:true, pathW:36, W:900, H:600, pace:1.2,
  pts:[[760.4,142.8],[740.1,167.4],[721.6,170.5],[709.3,169.9],[689.0,177.3],[665.0,182.8],[594.3,192.7],[561.7,192.7],[486.0,185.3],[426.3,172.4],[383.9,160.0],[365.4,157.0],[350.4,153.5],[339.2,157.8],[328.7,164.5],[319.1,171.8],[309.3,179.2],[299.1,186.0],[288.5,192.3],[277.6,197.6],[266.1,201.8],[254.0,205.0],[241.8,207.2],[229.9,208.6],[217.7,209.6],[205.3,210.2],[193.1,210.5],[180.6,210.5],[168.4,210.2],[156.1,209.7],[143.7,209.2],[131.5,208.8],[119.2,208.5],[106.8,208.6],[94.8,209.7],[82.5,212.0],[70.8,216.2],[60.7,222.9],[52.9,232.4],[49.1,244.0],[51.7,255.9],[59.1,265.9],[68.7,273.1],[79.5,278.7],[91.2,282.7],[103.4,285.1],[115.5,286.5],[132.3,286.8],[191.3,283.1],[199.9,280.6],[249.8,275.1],[287.3,275.1],[337.1,278.8],[368.5,284.9],[418.3,300.9],[448.5,318.8],[463.2,334.1],[467.5,342.1],[475.5,371.1],[473.1,384.0],[466.9,396.9],[456.5,408.0],[434.9,420.9],[417.7,426.4],[372.8,435.6],[340.8,436.9],[273.8,432.6],[242.4,427.0],[199.9,416.6],[155.0,409.8],[140.3,409.2],[108.9,412.3],[85.5,419.7],[71.4,427.6],[57.2,441.8],[52.3,452.3],[48.6,468.9],[51.7,488.6],[56.0,497.8],[72.6,513.2],[83.7,519.3],[108.9,527.9],[145.8,534.1],[172.2,536.5],[227.0,537.1],[307.0,531.0],[454.6,510.1],[518.6,504.5],[590.6,503.3],[612.1,505.2],[629.9,510.1],[641.6,509.5],[649.0,512.5],[701.3,515.6]],
  lights:[[661,62,55],[751,117,70],[667,477,55],[837,511,60],[480,102,45],[738,252,45]], artPonds:[[303,351,116,39]] };

/* ---------- Niveaux de campagne : 5 jardins × 3 niveaux ---------- */
// réglages à la main pour les niveaux jugés trop durs (clé : jardin-niveau)
const EASE = { '2-2': {waves:-2, gold:120}, '8-1': {hp:.8}, '9-0': {hp:.8} };   // niveaux 9, 26 et 28
function levelDef(g, l){
  const startN = 1 + g*3 + l*2, E = EASE[`${g}-${l}`] || {};
  return {
    g, l, startN,
    waves: (g === 0 ? 6 + l*2 : g >= 5 ? 14 + (g-5) + l*2 : 8 + g*2 + l*2) + (E.waves || 0),
    gold: g >= 5 ? 1200 : g >= 3 ? 850 : Math.round(250 + (startN-1)*40) + (g === 0 ? 60 : 0) + (E.gold || 0),   // à partir du niveau 10 : 850 de départ, Monde 2 : 1200
    ramp: g >= 1,   // à partir du niveau 4 : les 5 premières vagues montent en douceur (la pression monte ensuite vague après vague)
    hp: (g === 0 ? .7 : g >= 5 ? .8 : g >= 3 ? 1.1 : 1) * (E.hp || 1),   // niveaux 10-15 un peu plus solides ; Monde 2 un peu moins
    lives: 20,
    rw: g >= 8 ? 1.5 : g >= 5 ? 1.25 : 1,   // Monde 2 : les ombres, plus solides, rapportent plus de rosée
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
const COST = {brume:1, furtive:1.4, nuee:.5, voilee:2.4, ecorce:2.6, givree:2.2, mere:3.4, volante:1.6};
const GAP  = {brume:.6, furtive:.45, nuee:.2, voilee:.9, ecorce:.75, givree:.85, mere:1.2, volante:.6};
// n : numéro de difficulté de la vague. gate : n'autorise un type qu'à partir de son numéro (Survie).
// w : numéro de la vague dans le niveau (campagne) : les 2 premières vagues n'ont que des ombres déjà connues,
// les plus nouvelles du jardin arrivent à partir de la 3e vague
const MAXN = {nuee:30, volante:8, voilee:8, mere:6};
// campagne : à partir de la 3e vague, chaque vague a des ombres un peu plus solides et plus nombreuses
// (le jardin du joueur grandit pendant le niveau : sans ça, la fin des niveaux devient trop facile)
const PRESS = {hp:.03, n:.02};
const pressAt = w => Math.max(0, w - 2);   // nombre maximal par vague
function makeWave(n, pool, seed, colosses, gate, w, bm = 1){
  const r = rng(n*7919 + seed*131 + 17);
  let avail = pool.filter(t => t !== 'colosse' && (!gate || n >= UNLOCK[t]));
  if (w && w <= 2 && avail.length > 1) avail = avail.slice(0, Math.max(1, avail.length - 2));
  if (!avail.length) avail = ['brume'];
  const groups = [];
  const budget = (6 + n*2.5)*bm;
  const parts = 1 + Math.min(4, Math.floor(n/6));
  let start = 0, gelDone = false;
  const used = {}, room = t => (MAXN[t] || 99) - (used[t] || 0);
  for (let i = 0; i < parts; i++){
    let type = i === 0 ? avail[avail.length-1 - Math.floor(r()*Math.min(2, avail.length))] : avail[Math.floor(r()*avail.length)];
    if (room(type) < 3){ const o = avail.filter(t => t !== 'givree' && room(t) >= 3); type = o.length ? o[Math.floor(r()*o.length)] : 'brume'; }
    if (type === 'givree' && gelDone){ const o = avail.filter(t => t !== 'givree'); type = o.length ? o[Math.floor(r()*o.length)] : 'brume'; }   // un seul petit groupe de Givrées par vague
    if (type === 'givree'){
      gelDone = true;
      // peu de Givrées (1 à 3), bien espacées, accompagnées d'autres ombres qui prennent le reste de la vague
      const gc = Math.min(3, 1 + Math.floor(Math.max(0, n - 14)/12));
      groups.push(['givree', gc, 3.2, start + 1.5]);
      const others = avail.filter(t => t !== 'givree'), esc = others.length ? others[Math.floor(r()*others.length)] : 'brume';
      const ec = Math.max(3, Math.min(room(esc), Math.round(budget/parts/COST[esc]))); used[esc] = (used[esc] || 0) + ec;
      groups.push([esc, ec, GAP[esc]*Math.max(.4, 1 - n*.006), start]);
      start += Math.max(gc*3.2, ec*GAP[esc]*.55) + 1;
      continue;
    }
    const count = Math.max(3, Math.min(room(type), Math.round(budget/parts/COST[type]))); used[type] = (used[type] || 0) + count;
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
    {t:'Bonsoir ! Moi, c’est Lumi, la luciole du jardin.', bg:'histoire-lune-da2',
      a:[L(30), {i:'icone-etoile', x:70, y:22, h:9, e:'pop', l:'pulse', d:.6}, {i:'icone-etoile', x:86, y:34, h:6, e:'pop', l:'pulse', d:.9}]},
    {t:'Cette nuit, la Grande Éclipse a avalé la lumière de la Lune… et ses petites ombres envahissent nos jardins !', bg:'histoire-lune-da2', dark:true,
      a:[{i:'ombre-eclipse-da3', x:52, y:24, h:40, e:'grow', l:'float'}, L(14, 'shake', .2),
         {i:'ombre-brume-da3', x:40, y:74, h:16, e:'top', l:'bob', d:.8}, {i:'ombre-brume-da3', x:62, y:78, h:14, e:'top', l:'bob', d:1.1}, {i:'ombre-furtive-da3', x:82, y:72, h:16, e:'right', l:'shake', d:1.4}]},
    {t:'Les ombres détestent la lumière. Aide-moi à planter des lumières pour protéger la maison de Mamie !', bg:'histoire-1-da2',
      a:[L(16, 'jump'), {i:'luciole-1-da3', x:42, y:70, h:22, e:'pop', l:'float', d:.5}, {i:'ronce-1-da3', x:60, y:76, h:22, e:'pop', l:'sway', d:.8}, {i:'lanterne-1-da3', x:78, y:70, h:26, e:'pop', l:'sway', d:1.1}]},
  ],
  '0-outro': [
    {t:'Le potager est sauvé ! Regarde : une ombre a laissé tomber un éclat de lune.', bg:'histoire-1-da2',
      a:[L(22, 'jump'), {i:'icone-eclat', x:58, y:50, h:30, e:'top', l:'pulse', d:.4, glow:true}]},
    {t:'Il en reste quatre, cachés dans d’autres jardins. En route !', bg:'histoire-1-da2',
      a:[L(14), ...[0, 1, 2, 3, 4].map(k => ({i:'icone-eclat', x:34 + k*14, y:46, h:16, e:'pop', l:k ? 'float' : 'pulse', d:.2 + k*.25, g:k > 0, glow:!k}))]},
  ],
  '1-intro': [
    {t:'Bienvenue au Verger ! Ici vivent toutes mes cousines lucioles.', bg:'histoire-2-da2',
      a:[L(18), {i:'luciole-2-da3', x:46, y:34, h:18, e:'right', l:'fly', d:.4}, {i:'luciole-etoile-da3', x:66, y:46, h:18, e:'right', l:'fly', d:.7}, {i:'luciole-feu-da3', x:84, y:30, h:18, e:'right', l:'fly', d:1}]},
    {t:'Attention aux Nuées : de toutes petites ombres qui arrivent en groupe.', bg:'histoire-2-da2', dark:true,
      a:[L(14, 'shake'), {i:'ombre-nuee-da3', x:48, y:72, h:20, e:'right', l:'bob', d:.3}, {i:'ombre-nuee-da3', x:66, y:62, h:18, e:'right', l:'bob', d:.6}, {i:'ombre-nuee-da3', x:84, y:76, h:20, e:'right', l:'bob', d:.9}]},
    {t:'Bonne nouvelle : tes plantes peuvent maintenant choisir un pouvoir au niveau 3 !', bg:'histoire-2-da2',
      a:[L(16, 'jump'), {i:'luciole-comete-da3', x:44, y:62, h:26, e:'pop', l:'float', d:.4, glow:true}, {i:'lanterne-soleil-da3', x:64, y:64, h:30, e:'pop', l:'sway', d:.7, glow:true}, {i:'ronce-glacier-da3', x:84, y:70, h:24, e:'pop', l:'pulse', d:1, glow:true}]},
  ],
  '1-outro': [
    {t:'Deuxième éclat de lune ! Les lucioles du Verger brillent de nouveau.', bg:'histoire-2-da2',
      a:[L(18, 'jump'), ...[0, 1].map(k => ({i:'icone-eclat', x:52 + k*16, y:46, h:22, e:'top', l:'pulse', d:.3 + k*.3, glow:true})),
         {i:'luciole-1-da3', x:86, y:26, h:14, e:'right', l:'fly', d:.9}]},
  ],
  '2-intro': [
    {t:'Bienvenue au Jardin d’Eau ! Voici le Lotus : il ne pousse que dans les mares, et ses bulles repoussent les ombres en arrière.', bg:'histoire-3-da2',
      a:[L(18, 'float'), {i:'lotus-1-da3', x:60, y:72, h:26, e:'rise', l:'bob', d:.5, glow:true}, {i:'lotus-tourbillon-da3', x:80, y:76, h:22, e:'rise', l:'bob', d:.8}]},
    {t:'Et méfie-toi des Voilées : elles sont invisibles dans le noir. Seul le halo d’une Fleur-Lanterne les montre !', bg:'histoire-3-da2', dark:true,
      a:[L(14), {i:'lanterne-2-da3', x:44, y:66, h:30, e:'pop', l:'sway', d:.3, glow:true}, {i:'ombre-voilee-da3', x:66, y:62, h:24, e:'fade', l:'ghost', d:.8}, {i:'ombre-voilee-da3', x:84, y:70, h:20, e:'fade', l:'ghost', d:1.3}]},
  ],
  '2-outro': [
    {t:'Troisième éclat ! Les grenouilles chantent pour te remercier.', bg:'histoire-3-da2',
      a:[L(18, 'jump'), ...[0, 1, 2].map(k => ({i:'icone-eclat', x:46 + k*15, y:46, h:20, e:'top', l:'pulse', d:.3 + k*.3, glow:true}))]},
  ],
  '3-intro': [
    {t:'Brrr, il fait froid dans la Serre de Cristal !', bg:'histoire-4-da2',
      a:[L(30, 'shake'), {i:'ronce-givree-da3', x:66, y:72, h:24, e:'pop', l:'sway', d:.5}, {i:'ronce-glacier-da3', x:84, y:66, h:22, e:'pop', l:'pulse', d:.8}]},
    {t:'On raconte qu’un Colosse se cache ici. Il est lent, mais très costaud : prépare beaucoup de lumière.', bg:'histoire-4-da2', dark:true, quake:true,
      a:[L(14, 'shake'), {i:'ombre-colosse-da3', x:64, y:62, h:58, e:'right', l:'stomp', d:.3}]},
  ],
  '3-outro': [
    {t:'Quatrième éclat ! Il n’en reste qu’un… et c’est la Grande Éclipse qui l’a.', bg:'histoire-4-da2',
      a:[L(16), ...[0, 1, 2, 3].map(k => ({i:'icone-eclat', x:34 + k*12, y:56, h:16, e:'top', l:'pulse', d:.2 + k*.25, glow:true})),
         {i:'ombre-eclipse-da3', x:84, y:30, h:34, e:'fade', l:'float', d:1.4}]},
  ],
  '4-intro': [
    {t:'Nous y sommes : le Jardin de la Lune.', bg:'histoire-5-da2',
      a:[L(24, 'float'), {i:'icone-lune', x:76, y:26, h:18, e:'fade', l:'pulse', d:.5, g:true}]},
    {t:'La Grande Éclipse va venir en personne. Quand elle approche, tout s’assombrit et tes plantes voient moins loin.', bg:'histoire-5-da2', dark:true, quake:true,
      a:[L(12, 'shake'), {i:'ombre-eclipse-da3', x:60, y:46, h:66, e:'grow', l:'float', d:.2}]},
    {t:'Tiens bon jusqu’au bout. Je crois en toi !', bg:'histoire-5-da2',
      a:[L(16, 'jump'), {i:'luciole-comete-da3', x:40, y:64, h:24, e:'left', l:'float', d:.3, glow:true}, {i:'lanterne-pleine-lune-da3', x:60, y:62, h:30, e:'rise', l:'sway', d:.6, glow:true}, {i:'ronce-royale-da3', x:80, y:70, h:24, e:'right', l:'pulse', d:.9, glow:true}]},
  ],
  '4-outro': [
    {t:'Tu as réussi ! La Grande Éclipse s’est dissipée et la Lune brille de nouveau !', bg:'histoire-fin-da2',
      a:[L(18, 'jump'), ...[0, 1, 2, 3, 4].map(k => ({i:'icone-eclat', x:36 + k*12, y:76, h:14, e:'fade', l:'up', d:.2 + k*.2, glow:true}))]},
    {t:'Tous les jardins sont sauvés. Merci, petit jardinier de la nuit !', bg:'histoire-fin-da2',
      a:[L(10, 'jump'), {i:'luciole-1-da3', x:24, y:68, h:18, e:'pop', l:'jump', d:.3}, {i:'lanterne-1-da3', x:35, y:66, h:22, e:'pop', l:'jump', d:.4}, {i:'ronce-1-da3', x:46, y:72, h:18, e:'pop', l:'jump', d:.5},
         {i:'tournesol-1-da3', x:57, y:68, h:22, e:'pop', l:'jump', d:.6}, {i:'prisme-1-da3', x:68, y:66, h:24, e:'pop', l:'jump', d:.7}, {i:'fleur-etoile-1-da3', x:79, y:64, h:28, e:'pop', l:'jump', d:.8}, {i:'maison-v2', x:92, y:62, h:30, e:'rise', l:'bob', d:1}]},
    {t:'Mais… tout au bout du ciel, une voix ricane. Le Roi Cauchemar vient de voler les étoiles ! Notre voyage ne fait que commencer…', bg:'histoire-fin-da2', dark:true, quake:true,
      a:[L(16, 'shake'), {i:'ombre-roi-da3', x:68, y:48, h:46, e:'top', l:'float', d:.4}]},
  ],
  // ——— Monde 2 : Les Étoiles volées ———
  '5-intro': [
    {t:'La Grande Éclipse n’était qu’une servante… Son maître, le Roi Cauchemar, a volé les cinq Étoiles-Gardiennes du ciel !', bg:'histoire-m2-1-da2', dark:true,
      a:[L(16, 'shake'), {i:'ombre-roi-da3', x:68, y:46, h:44, e:'top', l:'float', d:.4}]},
    {t:'Sans elles, la nuit devient de plus en plus noire. Le Roi les a confiées à ses Éclipses… et la première se cache dans la Forêt des Racines !', bg:'histoire-m2-1-da2',
      a:[L(18, 'jump'), ...['racines', 'givre', 'brumes', 'nuages', 'lune'].map((n, k) => ({i:'etoile-gardienne-' + n, x:40 + k*12, y:26 + (k % 2)*8, h:21, e:'pop', l:'float', d:.3 + k*.15, g:'pale'}))]},
    {t:'Attention aux Ombres Écorces : leur carapace d’écorce encaisse les petits tirs. Quand elle casse, elles courent plus vite !', bg:'histoire-m2-1-da2',
      a:[L(16), {i:'ombre-ecorce-da3', x:62, y:66, h:26, e:'rise', l:'bob', d:.4}]},
  ],
  '5-boss': [
    {t:'Le sol tremble… L’Éclipse des Racines arrive, et elle tient la première étoile !', bg:'histoire-m2-1-da2', fx:{k:'boss', i:'ombre-eclipse-racines-da2-hd', x:66, y:52, h:46, star:{i:'etoile-gardienne-racines', x:84, y:28, h:20}},
      a:[L(16, 'shake')]},
  ],
  '5-outro': [
    {t:'L’Éclipse des Racines s’est dissipée… et la première étoile remonte dans le ciel ! Plus que quatre.', bg:'histoire-m2-1-da2', fx:{k:'rise', s:[{i:'etoile-gardienne-racines', x:64, y:26, h:32}]},
      a:[L(20, 'jump')]},
    {t:'Avant de disparaître, elle a murmuré : « Le Roi n’a pas toujours été un cauchemar… » Au loin, il commence à neiger.', bg:'histoire-m2-2-da2', a:[L(20, 'float')]},
  ],
  '6-intro': [
    {t:'Brrr ! Bienvenue dans l’Hiver des Étoiles. Depuis qu’on a volé son étoile, la neige ne s’arrête plus.', bg:'histoire-m2-2-da2',
      a:[L(18, 'shake'), {i:'etoile-gardienne-givre', x:70, y:26, h:22, e:'top', l:'float', d:0.4, g:'pale'}]},
    {t:'Les Givrées sautent sur la première plante qu’elles croisent et la gèlent. Mets une petite plante en première ligne pour les piéger !', bg:'histoire-m2-2-da2',
      a:[L(16), {i:'ombre-givree-da3', x:64, y:64, h:26, e:'right', l:'bob', d:.4}]},
  ],
  '6-boss': [
    {t:'Tout gèle d’un coup… Voici l’Éclipse de Givre ! C’est elle qui garde la deuxième étoile.', bg:'histoire-m2-2-da2', fx:{k:'boss', i:'ombre-eclipse-givre-da2-hd', x:66, y:52, h:46, star:{i:'etoile-gardienne-givre', x:84, y:28, h:20}},
      a:[L(16, 'shake')]},
  ],
  '6-outro': [
    {t:'Deuxième étoile ! Elle file rejoindre la première dans le ciel.', bg:'histoire-m2-2-da2', fx:{k:'rise', s:[{i:'etoile-gardienne-givre', x:58, y:24, h:30}]},
      a:[L(20, 'jump'), {i:'etoile-gardienne-racines', x:80, y:28, h:20, e:'fade', l:'float', d:.2, glow:true}]},
    {t:'Dans la glace, j’ai trouvé un vieux dessin : une toute petite étoile, toute seule au bout du ciel…', bg:'histoire-m2-2-da2',
      a:[L(18), {i:'vieux-dessin-etoile', x:64, y:56, h:46, e:'pop', l:'bob', d:.4}]},
    {t:'La neige fond… et un grand marais apparaît dans la brume.', bg:'histoire-m2-3-da2', a:[L(20, 'float')]},
  ],
  '7-intro': [
    {t:'Voici le Marais Brumeux. Tes Lotus vont adorer toutes ces mares !', bg:'histoire-m2-3-da2',
      a:[L(18, 'jump'), {i:'lotus-1-da3', x:66, y:70, h:22, e:'pop', l:'bob', d:.4}]},
    {t:'L’Éclipse des Brumes cache la troisième étoile quelque part dans le brouillard.', bg:'histoire-m2-3-da2', dark:true,
      a:[L(18, 'shake'), {i:'etoile-gardienne-brumes', x:70, y:30, h:22, e:'fade', l:'float', d:0.4, g:'pale'}]},
    {t:'Méfie-toi des Ombres Mères : quand on les dissipe, elles se divisent en trois petites ombres !', bg:'histoire-m2-3-da2',
      a:[L(16), {i:'ombre-mere-da3', x:64, y:64, h:30, e:'right', l:'bob', d:.4}]},
  ],
  '7-boss': [
    {t:'Le brouillard s’épaissit… L’Éclipse des Brumes sort du marais avec la troisième étoile !', bg:'histoire-m2-3-da2', fx:{k:'boss', i:'ombre-eclipse-brume-da2-hd', x:66, y:52, h:46, star:{i:'etoile-gardienne-brumes', x:84, y:28, h:20}},
      a:[L(16, 'shake')]},
  ],
  '7-outro': [
    {t:'Troisième étoile ! Les grenouilles du marais chantent de joie.', bg:'histoire-m2-3-da2', fx:{k:'rise', s:[{i:'etoile-gardienne-brumes', x:56, y:26, h:30}]},
      a:[L(20, 'jump'), {i:'etoile-gardienne-racines', x:76, y:22, h:18, e:'fade', l:'float', d:.2, glow:true}, {i:'etoile-gardienne-givre', x:88, y:32, h:18, e:'fade', l:'float', d:.3, glow:true}]},
    {t:'Elles racontent une légende : il y a très longtemps, la plus petite étoile du ciel est tombée… et personne n’est venu la chercher.', bg:'histoire-m2-3-da2',
      a:[L(18), {i:'petite-etoile-triste', x:68, y:40, h:20, e:'top', l:'float', d:.5}]},
    {t:'Maintenant, il faut grimper tout là-haut, dans les nuages…', bg:'histoire-m2-4-da2', a:[L(20, 'float')]},
  ],
  '8-intro': [
    {t:'Bienvenue dans le Royaume des Nuages ! Ici, on marche sur une route de nuage.', bg:'histoire-m2-4-da2',
      a:[L(18, 'float'), {i:'etoile-gardienne-nuages', x:72, y:26, h:22, e:'top', l:'float', d:0.4, g:'pale'}]},
    {t:'La quatrième étoile est là-haut, gardée par l’Éclipse des Nuages.', bg:'histoire-m2-4-da2', a:[L(18, 'jump'), {i:'etoile-gardienne-nuages', x:70, y:24, h:22, e:'pop', l:'float', d:0.4, g:'pale'}]},
    {t:'Les Volantes ne suivent pas le chemin : elles volent tout droit vers la fin. Garde des plantes au milieu !', bg:'histoire-m2-4-da2',
      a:[L(16), {i:'ombre-volante-da3', x:66, y:40, h:24, e:'right', l:'float', d:.4}]},
  ],
  '8-boss': [
    {t:'Le vent se lève… L’Éclipse des Nuages fonce sur nous avec la quatrième étoile !', bg:'histoire-m2-4-da2', fx:{k:'boss', i:'ombre-eclipse-nuage-da2-hd', x:66, y:46, h:46, star:{i:'etoile-gardienne-nuages', x:84, y:24, h:20}},
      a:[L(16, 'shake')]},
  ],
  '8-outro': [
    {t:'Quatrième étoile ! Il n’en manque plus qu’une.', bg:'histoire-m2-4-da2', fx:{k:'rise', s:[{i:'etoile-gardienne-nuages', x:52, y:26, h:30}]},
      a:[L(20, 'jump'), ...['racines', 'givre', 'brumes'].map((n, k) => ({i:'etoile-gardienne-' + n, x:68 + k*11, y:22 + (k % 2)*9, h:18, e:'fade', l:'float', d:.2 + k*.1, glow:true}))]},
    {t:'Regarde, au loin : le Palais de la Nuit. La dernière étoile est entre les mains du Roi Cauchemar…', bg:'histoire-m2-5-da2', dark:true, a:[L(20, 'shake')]},
  ],
  '9-intro': [
    {t:'Nous voilà devant le Palais de la Nuit. Toutes les ombres sont là pour le protéger.', bg:'histoire-m2-5-da2', dark:true,
      a:[L(18, 'shake'), {i:'ombre-givree-da3', x:56, y:70, h:18, e:'right', l:'bob', d:.3}, {i:'ombre-mere-da3', x:70, y:70, h:22, e:'right', l:'bob', d:.5}, {i:'ombre-volante-da3', x:84, y:46, h:16, e:'right', l:'float', d:.7}]},
    {t:'J’ai compris ! Le Roi Cauchemar, c’est la petite étoile tombée. Elle était si seule qu’elle est devenue toute noire.', bg:'histoire-m2-5-da2', dark:true,
      a:[L(18), {i:'petite-etoile-triste', x:64, y:40, h:26, e:'fade', l:'float', d:.4}]},
    {t:'Pour la sauver, montre-lui qu’elle n’est plus seule : allume tout ton jardin ! Je crois en toi !', bg:'histoire-m2-5-da2',
      a:[L(14, 'jump'), {i:'fleur-etoile-1-da3', x:46, y:62, h:30, e:'pop', l:'pulse', d:.3}, {i:'sniper-1-da3', x:64, y:62, h:30, e:'pop', l:'pulse', d:.5}, {i:'nuage-1-da3', x:82, y:64, h:28, e:'pop', l:'pulse', d:.7}]},
  ],
  '9-boss': [
    {t:'Le Palais tremble… Le Roi Cauchemar sort en personne, avec la dernière étoile !', bg:'histoire-m2-5-da2', fx:{k:'boss', i:'ombre-roi-da2-hd', x:66, y:48, h:50, star:{i:'etoile-gardienne-lune', x:86, y:24, h:20}},
      a:[L(16, 'shake')]},
  ],
  '9-outro': [
    {t:'Le Roi Cauchemar s’est dissipé… et regarde : à sa place, une toute petite étoile brille !', bg:'histoire-m2-fin-da2', fx:{k:'finale', x:62, y:50, h:62},
      a:[L(16, 'bob')]},
    {t:'« Pardon… J’avais si peur d’être oubliée. » Les cinq Étoiles-Gardiennes l’emmènent avec elles dans le ciel.', bg:'histoire-m2-fin-da2', fx:{k:'rise', s:[{i:'etoile-gardienne-lune', x:84, y:26, h:24, d:.1}, {i:'petite-etoile-joie', x:62, y:40, h:24, d:.6}]},
      a:[L(18, 'float'), ...['racines', 'givre', 'brumes', 'nuages'].map((n, k) => ({i:'etoile-gardienne-' + n, x:30 + k*12, y:22 + (k % 2)*6, h:20, e:'fade', l:'float', d:.1 + k*.1, glow:true}))]},
    {t:'Désormais, chaque nuit, elle clignote au-dessus du jardin pour te dire merci. Bravo, grand jardinier !', bg:'histoire-m2-fin-da2',
      a:[L(10, 'jump'), {i:'petite-etoile-joie', x:52, y:20, h:14, e:'fade', l:'pulse', d:.2, glow:true}, {i:'luciole-1-da3', x:24, y:68, h:18, e:'pop', l:'jump', d:.3}, {i:'lanterne-1-da3', x:35, y:66, h:22, e:'pop', l:'jump', d:.4}, {i:'gland-1-da3', x:46, y:70, h:20, e:'pop', l:'jump', d:.5},
         {i:'sniper-1-da3', x:57, y:66, h:24, e:'pop', l:'jump', d:.6}, {i:'nuage-1-da3', x:68, y:66, h:22, e:'pop', l:'jump', d:.7}, {i:'fleur-etoile-1-da3', x:80, y:62, h:28, e:'pop', l:'jump', d:.8}]},
    {t:'Si tu veux encore jouer, le mode Survie t’attend…', bg:'histoire-m2-fin-da2',
      a:[L(30, 'bob'), {i:'icone-lune', x:70, y:46, h:26, e:'pop', l:'spin', d:.4, glow:true}]},
  ],
  'p-gland': [
    {t:'Un Gland-Gardien s’est réveillé dans la forêt ! Il ralentit toutes les ombres autour de lui.', bg:'histoire-m2-1-da2',
      a:[L(18, 'jump'), {i:'gland-1-da3', x:62, y:64, h:32, e:'rise', l:'bob', d:.4}]},
    {t:'Plus tard, il deviendra un vieux chêne dont les racines bloquent les ombres… ou un paladin qui les frappe toutes d’un coup !', bg:'histoire-m2-1-da2',
      a:[L(14), {i:'gland-q1-a2-da3', x:52, y:62, h:36, e:'pop', l:'bob', d:.3}, {i:'gland-q1-b2-da3', x:78, y:64, h:32, e:'pop', l:'bob', d:.6}]},
  ],
  'p-sniper': [
    {t:'Voici l’Iris Chasseur ! Il vise de très loin : n’importe où sur la carte… sauf juste à côté de lui.', bg:'histoire-m2-2-da2',
      a:[L(18, 'jump'), {i:'sniper-1-da3', x:62, y:62, h:36, e:'rise', l:'pulse', d:.4}]},
    {t:'Place-le un peu à l’écart du chemin : il protégera tout ton jardin.', bg:'histoire-m2-2-da2',
      a:[L(14), {i:'sniper-royal-da3', x:52, y:60, h:36, e:'pop', l:'pulse', d:.3}, {i:'sniper-eclair-da3', x:78, y:62, h:34, e:'pop', l:'pulse', d:.6}]},
  ],
  'p-nuage': [
    {t:'Une Fleur-Nuage ! Elle souffle si fort qu’elle repousse les ombres en arrière sur le chemin.', bg:'histoire-m2-4-da2',
      a:[L(18, 'float'), {i:'nuage-1-da3', x:62, y:62, h:34, e:'rise', l:'bob', d:.4}]},
    {t:'En Tempête, elle foudroie les ombres. En Arc-en-ciel, elle les ralentit longtemps.', bg:'histoire-m2-4-da2',
      a:[L(14), {i:'nuage-tempete-da3', x:52, y:60, h:34, e:'pop', l:'bob', d:.3}, {i:'nuage-arcenciel-da3', x:78, y:62, h:32, e:'pop', l:'bob', d:.6}]},
  ],
  // ——— arrivée des nouvelles plantes ———
  'p-tournesol': [
    {t:'Oh ! Un Tournesol-Rosée vient de se réveiller dans le Verger.', bg:'histoire-2-da2',
      a:[L(18, 'jump'), {i:'tournesol-1-da3', x:62, y:66, h:36, e:'rise', l:'sway', d:.4}]},
    {t:'Il n’attaque pas les ombres, mais après chaque vague il te donne de la rosée. Plante-le tôt pour être riche !', bg:'histoire-2-da2',
      a:[L(16), {i:'tournesol-p1-2-da3', x:50, y:68, h:32, e:'pop', l:'sway', d:.3}, {i:'rosee', x:72, y:40, h:12, e:'top', l:'float', d:.7}, {i:'rosee', x:84, y:54, h:10, e:'top', l:'float', d:1}]},
    {t:'Plus tard, il deviendra un Astre plein de rosée… ou un Cœur d’or qui soigne la maison.', bg:'histoire-2-da2',
      a:[L(14), {i:'tournesol-p1-astre-da3', x:52, y:64, h:34, e:'pop', l:'sway', d:.3}, {i:'tournesol-p1-coeur-da3', x:78, y:66, h:32, e:'pop', l:'sway', d:.6}]},
  ],
  'p-prisme': [
    {t:'Chut… Au fond de la Serre dort un gardien : le Prisme de Cristal.', bg:'histoire-4-da2', dark:true,
      a:[L(16, 'shake'), {i:'prisme-1-da3', x:64, y:62, h:48, e:'rise', l:'pulse', d:.4}]},
    {t:'Son rayon traverse toutes les ombres alignées. Place-le face à une longue ligne droite du chemin !', bg:'histoire-4-da2',
      a:[L(14), {i:'prisme-2-da3', x:42, y:62, h:42, e:'pop', l:'pulse', d:.3}, {i:'ombre-brume-da3', x:64, y:72, h:15, e:'right', l:'bob', d:.6}, {i:'ombre-brume-da3', x:76, y:72, h:15, e:'right', l:'bob', d:.8}, {i:'ombre-furtive-da3', x:88, y:70, h:15, e:'right', l:'bob', d:1}]},
    {t:'En Arc-en-ciel, il voit même les Voilées. En Éclats, son rayon se divise en trois !', bg:'histoire-4-da2',
      a:[L(14), {i:'prisme-aurore-da3', x:50, y:60, h:46, e:'pop', l:'pulse', d:.3}, {i:'prisme-diamant-da3', x:78, y:62, h:44, e:'pop', l:'pulse', d:.6}]},
  ],
  'p-etoile': [
    {t:'Regarde là-haut ! Une étoile est tombée dans le Jardin de la Lune…', bg:'histoire-5-da2', dark:true,
      a:[L(16, 'float'), {i:'icone-etoile', x:70, y:22, h:14, e:'top', l:'spin', d:.3}]},
    {t:'C’est la Fleur d’Étoile, la plus puissante de toutes les plantes. Elle tire de très loin et vise toujours l’ombre la plus forte.', bg:'histoire-5-da2', quake:true,
      a:[L(12, 'jump'), {i:'fleur-etoile-1-da3', x:60, y:58, h:60, e:'grow', l:'pulse', d:.3}]},
    {t:'Elle coûte cher… mais en Météores ou en Supernova, même la Grande Éclipse va trembler !', bg:'histoire-5-da2',
      a:[L(12), {i:'fleur-etoile-meteore-da3', x:46, y:60, h:46, e:'pop', l:'pulse', d:.3}, {i:'fleur-etoile-supernova-da3', x:75, y:58, h:50, e:'pop', l:'pulse', d:.6}]},
  ],
};

/* ---------- Une carte par niveau : un seul chemin continu, de la maison de Mamie (niveau 1) à l'arche de la Lune (niveau 15) ---------- */
const LEVEL_MAPS = {
  '0-0': {leaves:[[1170,20,400,70],[150,15,170,50]], pace:0.55, art:'map-n1-da3-v3', mask:'mask-map-n1-da2-v1', smoke:[56, 80], inside:true, artPath:true, artHouse:true, pathW:34, pts:[[124.5,208.2],[156.6,220.1],[181.9,237.8],[204.8,246.3],[242.3,250.1],[282.7,245.0],[299.6,235.0],[317.3,229.1],[337.3,208.1],[342.0,200.2],[356.6,162.7],[363.6,152.3],[372.7,143.2],[384.4,135.6],[397.5,130.4],[426.1,126.3],[450.5,128.3],[470.6,135.4],[484.7,143.7],[519.4,170.2],[531.6,176.4],[546.6,181.2],[563.0,184.0],[594.4,185.9],[720.0,185.9],[752.0,185.9]], lights:[[53,169,55],[124,170,72],[167,140,72],[134,201,55],[72,276,72],[341,4,72],[293,51,30]], block:[]},
  '0-1': {view:[57.2,643.8], leaves:[[1260,0,320,60]], pace:1, art:'map-n2-da3-v1', mask:'mask-map-n2-da2-v1', inside:false, artPath:true, artHouse:true, pathW:30, pts:[[-30.0,166.4],[-21.3,166.4],[52.6,167.5],[74.7,172.9],[87.7,181.8],[96.9,193.5],[110.3,234.9],[116.8,245.3],[125.5,254.1],[141.1,264.3],[159.5,271.8],[182.6,277.1],[206.7,279.2],[243.3,276.8],[279.0,267.8],[306.0,254.2],[315.4,246.4],[323.1,236.9],[328.6,224.1],[329.6,216.8],[328.7,208.2],[324.9,199.1],[314.0,186.4],[283.6,165.0],[272.9,152.2],[269.6,142.1],[270.7,131.4],[281.2,117.7],[292.8,109.8],[310.1,104.3],[328.8,102.3],[349.5,104.0],[367.9,109.5],[381.5,117.9],[389.5,127.7],[391.8,138.4],[388.9,149.1],[376.2,177.4],[377.5,181.4],[390.8,197.5],[408.3,211.7],[453.9,225.2],[472.3,224.9],[487.8,222.0],[546.1,200.1],[590.5,189.4],[669.2,184.8],[719.4,177.7],[743.5,176.7],[752.0,176.7]], lights:[[576,70,55],[507,101,55],[45,112,55],[196,193,55],[222,197,55],[206,201,72],[230,215,55],[249,215,55],[240,220,55],[197,229,55],[177,229,55],[187,232,55],[517,261,55],[539,261,55],[527,266,55],[51,291,72],[537,280,55],[560,281,55],[548,286,55],[315,299,55],[258,314,72],[263,324,55],[571,325,55],[552,325,55],[331,334,55],[103,337,55],[343,338,55],[318,338,55],[331,342,55],[90,353,55],[115,353,55],[343,346,55],[319,346,55],[547,355,72],[102,355,72],[51,357,72],[331,348,55],[405,354,55],[19,359,55],[415,361,55],[405,361,55],[553,380,72],[77,378,72],[520,379,72],[131,379,55],[263,381,55],[107,390,55],[602,394,55],[598,402,55],[585,405,55],[484,416,55],[175,424,55],[470,424,55],[165,425,55]], block:[]},
  '0-2': {view:[46.3,671.5], leaves:[[40,30,150,110],[1285,250,130,105],[1225,670,130,100]], pace:1, art:'map-n3-da3-v1', mask:'mask-map-m2-3-v2-r', inside:false, artPath:true, artHouse:true, pathW:33, pts:[[-30.0,195.9],[36.1,195.9],[66.6,199.1],[87.2,205.3],[116.7,221.6],[132.1,228.0],[147.7,231.1],[164.0,230.4],[179.9,225.0],[193.0,214.6],[200.9,202.2],[212.9,170.6],[227.9,154.6],[239.9,147.8],[254.3,143.2],[269.0,141.5],[284.8,142.6],[307.3,150.7],[317.2,158.5],[323.5,167.2],[327.2,181.7],[325.3,217.3],[328.6,228.4],[333.4,236.1],[342.4,244.4],[351.9,249.8],[364.0,253.7],[378.2,255.5],[389.6,253.9],[401.1,249.6],[417.7,235.3],[424.6,218.7],[423.1,186.1],[426.7,171.8],[432.2,163.8],[440.9,156.4],[451.0,151.5],[463.1,148.4],[475.7,147.6],[488.5,149.3],[500.9,153.5],[511.1,159.7],[523.3,175.2],[532.1,202.5],[537.7,213.0],[550.5,224.8],[567.6,230.6],[592.7,231.0],[611.8,227.6],[648.0,208.4],[674.7,199.4],[700.4,196.8],[743.4,196.4],[752.0,196.4]], lights:[[630,77,55],[570,90,55],[394,100,55],[637,108,55],[596,116,55],[126,158,55],[479,248,55],[598,273,55],[195,277,55],[68,302,72],[542,287,55],[40,294,55],[611,302,55],[572,313,55],[671,324,55],[690,329,55],[299,342,55],[133,343,55],[644,356,72],[372,347,55],[117,360,72],[147,361,55],[132,363,72],[373,356,55],[70,369,72],[382,364,55],[35,370,55],[399,369,55],[650,385,72],[414,371,55],[221,378,55],[714,374,55],[612,382,72],[205,384,55],[708,383,55],[112,393,72],[167,388,55],[217,390,55],[333,392,55],[679,392,55],[716,392,55],[226,398,55],[701,395,55],[207,398,55],[717,402,55],[710,405,55],[696,408,55],[365,407,55],[684,414,55],[538,428,55],[517,431,55],[575,433,55],[530,437,55]], block:[]},
  '1-0': {view:[40.0,655.6], leaves:[[516,140,108,85],[1092,240,108,80],[378,615,112,85],[996,660,108,80]], art:'map-n4-da3-v1', mask:'mask-map-n4-da2-v2', inside:false, artPath:true, artHouse:true, pathW:34, pts:[[-30,212.5],[70.2,212.5],[92.8,208.1],[101.9,202.9],[109.8,196.1],[115.5,187.5],[119.9,178.2],[124.2,169],[129,160.3],[135.5,152.9],[144.1,148.1],[153.4,144.1],[163.9,142.6],[174.4,141.9],[185,142.3],[195.5,143.2],[205.2,147.2],[214,152.4],[220.9,160.2],[225.8,169.1],[230.6,178.2],[236.8,186.5],[244,193.9],[253.1,197.5],[261.5,198.3],[288.2,193.2],[374.6,190.6],[375.9,177],[369.4,157.1],[368.6,147.5],[377.9,136.4],[387.1,129.4],[397.5,125.6],[409.9,124.7],[425.7,128.1],[439.1,136.7],[446.3,146.3],[461.1,177.8],[470.2,187.3],[479.9,193.3],[501.6,198.4],[555.8,196.3],[565.9,198],[576.8,203.1],[589.1,216.2],[605.2,246.4],[612.5,253.4],[622.5,259.2],[634.9,262.6],[650.3,263.8],[752,263.8]], lights:[[272,45,55],[53,56,55],[218,56,55],[512,68,55],[173,73,55],[586,74,55],[540,94,55],[484,96,55],[79,145,72],[93,145,55],[178,242,55],[401,242,55],[455,252,55],[470,256,55],[437,266,55],[208,269,55],[260,269,55],[148,274,55],[495,281,55],[439,290,55],[79,302,72],[96,300,55],[17,334,55],[571,339,55],[124,344,55],[133,348,55],[325,349,55],[43,359,55],[518,356,55],[124,355,55],[73,357,55],[136,378,55],[103,382,55],[36,400,55],[170,406,55],[24,409,55],[48,412,55],[675,411,55],[619,416,55],[665,416,55],[36,420,55],[605,419,55],[624,427,55],[602,430,55],[614,434,55]], block:[]},
  '1-1': {view:[40.0,660.8], leaves:[[492,146,100,75],[1068,236,108,80],[354,609,105,80],[930,686,112,75]], art:'map-n5-da3-v1', mask:'mask-map-n5-da2-v2', inside:false, artPath:true, artHouse:true, pathW:39, pts:[[-30,224.9],[27.2,224.9],[71.3,219.4],[83.6,215.6],[94.4,209.1],[102.1,202.1],[108.5,194.1],[113.3,184.9],[118.1,176],[122.9,167.3],[129.1,159.8],[136.2,153.2],[145.3,149],[154.4,144.8],[165.2,144.3],[175.9,143.1],[186.2,144.1],[195.7,146.8],[204,151.8],[210.4,158.8],[216.6,166],[221.4,174.2],[226.3,182.6],[232.6,190.3],[240.3,197],[250.4,200],[278.8,198.1],[367.6,200.4],[419.1,213.1],[460.5,233.5],[485.9,240.6],[518.1,241.5],[578.3,232.2],[604.7,229.9],[660.7,231.7],[752,231.7]], lights:[[502,63,55],[476,98,55],[524,98,55],[72,139,72],[393,144,55],[283,166,55],[364,166,55],[531,174,55],[173,182,55],[173,237,55],[143,250,55],[203,257,55],[597,273,55],[198,274,55],[146,274,55],[438,275,55],[466,296,55],[69,315,72],[253,309,55],[412,310,55],[462,313,55],[668,320,55],[16,338,55],[233,344,55],[43,363,55],[73,362,55],[315,366,55],[306,373,55],[100,387,55],[131,386,55],[159,412,55]], block:[]},
  '1-2': {view:[58.5,658.1], leaves:[[264,92,120,80],[1140,218,88,72],[637,738,127,98],[1122,692,80,68]], art:'map-n6-da3-v1', mask:'mask-map-n6-da2-v3', inside:false, artPath:true, artHouse:true, pathW:35, pts:[[-30,206.1],[29.6,206.1],[73.7,211.7],[86.7,219.1],[116.1,244.9],[125.9,255.8],[136.8,275.6],[152.9,290.9],[162.2,295.3],[175.5,297.3],[187.1,296.1],[196.5,292.8],[205.2,287.1],[212.2,279.1],[216.9,267.5],[221.5,256.1],[226.2,244.7],[230.8,233.4],[235.4,222.3],[240,211.1],[244.5,199.9],[248.8,188.6],[252.9,177],[256.9,165.4],[260.6,153.8],[264,142.1],[267.6,130.5],[271.4,118.9],[275.5,107.3],[280.1,96.2],[285.6,85.2],[292.4,75.1],[301.2,66.5],[315,62.6],[333.2,67.5],[350.7,77.2],[363,88.7],[370.5,100.4],[375,113],[377,154.4],[382,173.2],[390.2,185.4],[403.9,193.3],[418.3,195.8],[504.4,196],[557.5,199.3],[579,202.9],[619.7,214],[643.8,216.2],[672.9,214.9],[716.4,202.2],[752,202.2]], lights:[[539,63,55],[515,81,55],[563,84,55],[308,276,47],[78,121,55],[299,302,61],[77,137,72],[271,319,47],[327,321,47],[102,164,55],[464,164,55],[505,167,55],[279,339,47],[334,347,47],[303,386,47],[541,279,55],[622,278,55],[629,282,55],[619,285,55],[68,292,55],[515,296,55],[563,299,55],[67,310,72],[536,336,55],[202,355,55],[209,361,55],[195,360,55],[116,385,55],[170,414,55],[503,414,55]], block:[]},
  '2-0': {view:[40.0,649.9], leaves:[[1128,160,80,70]], art:'map-n7-da3-v1', mask:'mask-map-n7-da2-v4', falls:[607,673,110,616,678,192], inside:false, artPath:true, artHouse:true, pathW:37, pts:[[-30,223],[-18,223],[-6,223],[7,222],[19,223],[31,221],[43,222],[55,222],[68,222],[80,222],[91,219],[102,213],[114,214],[125,217],[137,222],[142,233],[145,245],[147,257],[150,269],[154,280],[160,291],[168,300],[178,306],[188,314],[199,316],[211,316],[222,313],[233,307],[243,300],[251,291],[256,280],[258,268],[258,256],[257,244],[258,232],[260,220],[265,209],[279,199],[302,204],[442,208],[510,203],[533,204],[551,210],[565,220],[573,230],[582,256],[588,264],[598,274],[610,280],[638,285],[752,285]], lights:[[516,55,55],[72,127,72],[355,167,72],[312,170,55],[397,170,55],[19,356,55],[561,371,55],[47,381,55],[80,380,55],[172,388,72],[110,408,55],[143,410,55]], block:[]},
  '2-1': {view:[44.4,651.8], art:'map-n8-da3-v1', mask:'mask-map-n8-da2-v2', falls:[622,690,110,636,698,192], inside:false, artPath:true, artHouse:true, pathW:37, pts:[[-30.0,274.2],[1.9,274.2],[19.9,276.8],[36.7,274.0],[60.8,249.8],[85.7,213.9],[97.5,205.6],[109.8,202.2],[127.4,208.7],[156.0,229.8],[167.8,233.4],[180.8,234.0],[190.8,232.0],[201.8,226.8],[233.1,196.7],[243.2,190.5],[260.6,184.4],[290.4,182.0],[382.9,182.1],[409.5,187.2],[433.7,196.7],[447.3,205.7],[471.1,226.3],[486.4,235.2],[503.5,240.5],[521.2,241.8],[538.9,239.0],[554.1,231.8],[564.6,222.6],[587.8,194.7],[596.6,188.6],[608.0,183.9],[632.0,181.3],[752.0,181.3]], lights:[[343,156,55],[507,168,55],[224,317,55],[511,316,55],[12,356,55],[38,358,55],[149,368,72],[58,379,55],[83,380,55],[106,402,55],[133,405,55]], block:[]},
  '2-2': {view:[48.4,668.2], leaves:[[60,0,160,70],[1500,0,120,60]], art:'map-n9-da3-v1', mask:'mask-map-n9-da2-v3', falls:[697,741,160,722,757,244], inside:false, artPath:true, artHouse:true, pathW:39, pts:[[-30,181],[-18,181],[-6,181],[6,181],[18,182],[31,184],[42,187],[54,188],[66,192],[77,197],[86,205],[94,214],[100,224],[105,235],[111,246],[118,256],[127,264],[137,271],[148,276],[160,280],[172,282],[184,284],[196,286],[209,286],[221,285],[233,283],[244,280],[256,276],[267,271],[277,265],[287,257],[294,248],[300,237],[305,226],[310,215],[318,205],[327,198],[338,192],[354,184],[446,192],[486,193],[526,203],[563,204],[585,202],[608,196],[672,170],[692,164],[717,159],[752,159]], lights:[[48,368,55],[103,390,55],[74,392,55],[164,408,55],[216,418,72],[131,413,55]], block:[]},
  '3-0': {view:[40.0,663.3], leaves:[[180,0,150,50],[1380,0,170,55]], art:'map-n10-da3-v1', mask:'mask-map-n10-da2-v2', inside:false, artPath:true, artHouse:true, pathW:39, pts:[[-30,140.9],[-14.2,141.1],[-3.4,141.4],[7.4,142.2],[18.1,143.6],[28.9,145.4],[39.5,147.4],[49.7,147.7],[59.8,147.7],[70,147.1],[80.1,146.4],[90.4,145.6],[101,144.4],[111.5,143.2],[122,143.2],[132.6,143.3],[143.3,143.4],[153.7,145.1],[163.8,147.1],[173.7,148.6],[183.1,151.2],[192.4,154],[201.8,157.1],[211.1,160.5],[220.4,164],[230.3,167],[240.6,169.6],[250.9,172.6],[261.3,174.7],[283.6,177],[315.6,174.7],[348.9,179.8],[389.9,176.6],[399.7,180.9],[416.3,191.9],[427.8,205.9],[433.4,219.5],[439.6,249.1],[448.3,265.4],[464.2,279.2],[485.6,288.2],[511,291.7],[535.1,289.8],[558.1,283.6],[599.8,266.6],[630.8,262.3],[650.1,262.4],[688.3,271.3],[700.6,278.4],[717.5,284.5],[752,284.5]], lights:[[341,44,55],[363,44,55],[383,42,55],[393,56,72],[314,56,72],[338,64,72],[366,65,72],[303,62,55],[512,108,72],[335,94,55],[370,94,55],[345,117,55],[359,116,55],[345,129,55],[359,129,55],[354,148,72],[129,184,55],[154,224,55],[335,213,55],[366,222,55],[57,303,55],[243,344,55],[518,365,72],[13,362,55],[58,386,55],[33,386,55],[79,411,55],[107,411,55]], block:[]},
  '3-1': {art:'map-n11-da3-v1', mask:'mask-map-m2-11-v4-r', falls:[919,933,117,919,933,142,913,939,153,913,939,176], inside:false, artPath:true, artHouse:true, pathW:32, pts:[[-30,222.7],[0.5,222.7],[189.8,222.6],[235.8,213.9],[241.4,211.7],[248.9,206.2],[291.1,165.6],[306.1,154.0],[311.7,151.4],[325.8,147.5],[348.3,144.1],[392.3,144.1],[399.8,145.8],[419.5,154.0],[446.7,154.3],[472.0,157.8],[494.5,158.2],[499.2,159.8],[507.7,166.1],[512.3,167.2],[610.8,164.5],[701.7,164.5],[752,164.5]], lights:[[205,76,72],[510,52,55],[395,55,55],[443,62,55],[399,72,55],[453,79,55],[418,106,55],[468,108,55],[474,122,55],[415,209,55],[473,216,55],[405,226,55],[459,236,55],[395,242,55],[377,252,55],[457,255,55],[361,261,55],[478,265,55],[343,269,55],[324,286,55],[526,286,55],[145,311,72],[533,303,55],[313,306,55],[538,320,55],[315,329,55],[239,335,55],[533,336,55],[146,339,55],[328,347,55],[517,349,55],[350,360,55],[496,365,55],[378,372,55],[467,374,55],[407,377,55],[438,378,55]], block:[]},
  '3-2': {art:'map-n12-da3-v1', mask:'mask-map-m2-12-v3-r', inside:false, artPath:true, artHouse:true, pathW:44, pts:[[-30,191.7],[0.5,191.7],[38.9,193.6],[78.3,193.6],[100.8,189.7],[117.7,184.1],[124.2,180.7],[143.0,162.9],[163.6,146.0],[173.9,140.9],[206.7,130.9],[215.2,126.3],[228.3,115.6],[234.8,111.8],[247.0,107.9],[273.3,102.9],[318.3,102.7],[347.3,104.8],[354.8,106.1],[360.5,108.2],[370.8,115.0],[378.3,118.5],[387.7,125.4],[415.8,136.1],[426.1,141.4],[436.4,148.5],[459.8,167.5],[498.3,193.5],[507.7,197.4],[518.9,199.2],[560.2,199.2],[635.2,193.7],[689.5,193.6],[701.7,192.7],[752,192.7]], routes:[[[-30,191.7],[0.5,191.7],[38.9,193.6],[78.3,193.6],[100.8,189.7],[117.7,184.1],[124.2,180.7],[143.0,162.9],[163.6,146.0],[173.9,140.9],[206.7,130.9],[215.2,126.3],[228.3,115.6],[234.8,111.8],[247.0,107.9],[273.3,102.9],[318.3,102.7],[347.3,104.8],[354.8,106.1],[360.5,108.2],[370.8,115.0],[378.3,118.5],[387.7,125.4],[415.8,136.1],[426.1,141.4],[436.4,148.5],[459.8,167.5],[498.3,193.5],[507.7,197.4],[518.9,199.2],[560.2,199.2],[635.2,193.7],[689.5,193.6],[701.7,192.7],[752,192.7]],[[-30,191.7],[0.5,191.7],[29.5,192.8],[46.4,195.4],[74.5,195.7],[85.8,198.0],[102.7,199.6],[119.5,203.7],[125.2,205.9],[138.3,214.1],[157.0,230.9],[171.1,239.5],[188.9,247.9],[220.8,259.6],[265.8,263.9],[359.5,263.8],[372.7,259.7],[386.7,257.2],[423.3,242.9],[430.8,239.1],[472.0,206.5],[480.5,202.4],[501.1,200.2],[553.6,200.1],[635.2,193.7],[689.5,193.6],[701.7,192.7],[752,192.7]]], lights:[[448,66,72],[612,58,55],[602,65,55],[207,69,55],[436,91,55],[456,92,55],[69,95,55],[79,102,55],[67,107,55],[312,138,55],[283,138,55],[405,177,55],[258,179,55],[193,181,55],[390,187,55],[418,191,55],[374,222,55],[255,227,55],[616,262,55],[615,271,55],[585,281,72],[625,272,55],[600,282,55],[148,305,72],[591,293,55],[551,300,55],[350,303,55],[260,311,55],[356,312,55],[577,329,55],[136,331,55],[157,332,55],[250,335,55],[364,336,55],[598,352,55],[522,353,55],[241,365,55],[509,363,55],[375,367,72],[522,368,55],[78,371,55],[86,378,55],[75,383,55],[382,386,55],[383,401,55]], block:[]},
  '4-0': {view:[40.0,645.3], leaves:[[276,120,270,150]], art:'map-n13-da3-v1', mask:'mask-map-n13-da2-v1', inside:false, artPath:true, artHouse:true, pathW:38, pts:[[-30.0,217.3],[28.5,217.3],[71.5,215.8],[88.8,217.4],[114.7,223.6],[162.8,241.9],[178.4,243.8],[194.7,242.9],[210.7,237.5],[224.3,227.9],[233.3,217.9],[257.1,183.5],[275.7,166.6],[300.7,155.1],[316.9,151.4],[331.5,150.5],[359.4,154.2],[387.3,166.8],[406.3,183.7],[430.1,218.8],[441.7,230.9],[460.7,242.9],[487.8,250.9],[504.8,251.0],[519.3,248.4],[558.1,232.7],[580.6,227.7],[736.2,229.5],[752.0,229.5]], lights:[[455,58,72],[547,48,72],[434,70,72],[474,71,72],[485,81,55],[428,86,55],[414,85,55],[266,83,55],[494,86,55],[193,96,72],[70,103,72],[126,118,72],[606,128,55],[147,149,55],[420,154,55],[539,153,55],[344,194,72],[325,207,72],[363,208,72],[308,222,55],[586,278,72],[101,279,55],[567,290,72],[604,291,72],[91,285,55],[102,290,55],[351,287,55],[215,320,72],[561,305,55],[622,306,55],[193,336,72],[237,335,72],[505,334,55],[516,338,55],[495,340,55],[506,345,55],[244,350,55],[186,353,55],[172,350,55],[573,350,55],[259,351,55],[583,353,55],[563,355,55],[574,361,55],[75,359,55],[354,362,55],[683,369,55],[81,389,55],[240,422,55],[613,430,55]], block:[]},
  '4-1': {view:[40.0,669.3], leaves:[[210,100,270,140]], art:'map-n14-da3-v1', mask:'mask-map-n14-da2-v2', inside:false, artPath:true, artHouse:true, pathW:40, pts:[[-30.0,212.2],[43.6,212.2],[177.5,212.0],[211.5,207.0],[231.2,199.4],[249.7,187.1],[259.6,176.8],[285.5,142.1],[307.2,124.8],[321.4,117.9],[341.4,111.6],[362.3,108.7],[384.7,108.1],[418.6,113.1],[444.8,124.0],[463.9,139.4],[472.0,150.1],[477.2,161.2],[479.3,180.7],[472.1,201.1],[460.2,215.0],[431.8,238.3],[425.0,247.3],[421.7,255.4],[421.5,264.1],[426.8,275.1],[434.2,282.2],[446.1,289.4],[469.5,293.8],[496.7,291.0],[518.6,283.3],[573.1,256.5],[588.1,252.4],[627.2,246.3],[702.0,245.4],[752.0,245.4]], lights:[[165,42,55],[223,43,55],[465,48,72],[185,48,55],[444,53,72],[200,46,55],[484,54,72],[169,51,55],[432,66,55],[496,68,55],[178,103,72],[61,112,72],[111,129,72],[101,124,55],[95,149,55],[47,149,55],[378,173,55],[315,249,72],[294,264,72],[335,265,72],[280,277,55],[347,277,55],[113,285,55],[607,300,72],[587,314,72],[625,315,55],[206,329,72],[571,326,55],[636,327,55],[184,344,72],[226,344,72],[239,358,55],[168,358,55],[517,361,55],[581,365,55],[581,378,55],[359,376,55]], block:[]},
  '4-2': {view:[56.0,677.6], leaves:[[270,105,260,145]], art:'map-n15-da3-v2', mask:'mask-map-n15-da2-v2', inside:false, artPath:true, artHouse:true, pathW:43, pts:[[-30.0,256.5],[1.8,256.5],[17.4,255.0],[58.6,230.2],[79.3,221.4],[129.2,213.7],[159.1,212.7],[201.5,214.3],[216.9,212.9],[229.1,209.5],[242.4,203.5],[257.1,192.3],[285.3,153.2],[303.0,137.3],[334.0,121.9],[350.6,117.6],[369.0,115.5],[398.7,116.9],[422.2,124.4],[443.4,139.4],[454.6,157.0],[458.1,176.6],[452.8,196.5],[441.4,213.0],[416.4,238.5],[407.9,251.5],[404.7,260.6],[405.4,268.1],[408.5,274.7],[419.5,285.0],[430.6,292.0],[443.3,296.4],[462.0,298.8],[481.3,296.7],[497.8,291.5],[515.2,282.2],[527.2,272.9],[538.4,259.6],[551.1,238.8],[581.0,224.8]], lights:[[229,45,55],[442,51,72],[462,47,72],[482,51,72],[204,48,55],[195,52,55],[209,57,55],[374,57,55],[428,63,55],[580,62,55],[202,64,55],[494,64,55],[192,65,55],[533,83,55],[613,85,72],[572,77,55],[440,77,55],[206,104,72],[140,122,72],[94,110,72],[567,140,72],[514,119,55],[678,141,55],[533,151,55],[170,148,55],[519,152,55],[621,162,55],[362,174,72],[344,187,55],[379,187,55],[557,196,72],[331,199,55],[389,199,55],[664,243,55],[633,281,72],[245,267,55],[156,276,55],[140,277,55],[151,281,55],[614,295,72],[652,296,72],[229,324,72],[600,308,55],[661,310,55],[207,340,72],[251,339,72],[434,339,55],[539,343,55],[555,348,55],[544,349,55],[193,353,55],[264,353,55],[612,364,72],[127,374,55],[625,370,55],[599,372,55],[95,397,55],[226,402,55],[236,406,55],[216,407,55],[233,416,55],[220,417,55]], block:[]},
  // ——— Monde 2 ———
  '5-0': {view:[42.5,629.1], leaves:[[882,170,190,105],[414,640,175,105]], art:'map-n16-da3-v1', mask:'mask-map-n16-da2-v2', inside:false, artPath:true, artHouse:true, pathW:31, pts:[[-30,235.8],[44.4,235.8],[66.1,231.3],[79.9,224.8],[88,218.3],[95.2,210.8],[101.3,202.4],[106.6,194],[111.9,186.1],[117.2,178.8],[122.5,172.4],[127.8,166.7],[133.9,162.3],[140.8,159.1],[147.7,156.4],[154.6,153.7],[162.1,149.8],[170.1,145],[180.6,144.9],[191.1,144.4],[201.1,146],[210.8,146.9],[220,149.2],[228.3,151.4],[236.2,153.5],[244.1,155.4],[251.6,157.8],[257.6,162.2],[263.6,167.6],[269.6,173.9],[274.7,181.6],[279.5,190.2],[284.2,199.3],[289,208.7],[308.6,248.5],[324.8,275.8],[335.7,289.1],[347,299],[358.1,305.7],[370,310.2],[383.7,313.1],[400.2,313.3],[412.6,310.8],[427.5,304.4],[447.5,288.5],[480.4,246.4],[496.5,230.2],[513.3,219.9],[533.8,214.3],[548.6,214],[563.5,216.7],[608.1,234.9],[690.5,260.1],[752,260.1]], lights:[], block:[]},
  '5-1': {view:[40.8,660.4], leaves:[[1210,0,330,80],[882,470,200,105],[70,0,150,60]], art:'map-n17-da3-v1', mask:'mask-map-n17-da2-v2', inside:false, artPath:true, artHouse:true, pathW:33, pts:[[-30,206.4],[10,206.4],[66.2,193.3],[85,184.9],[94.9,180.7],[104.7,176.7],[113.8,171.7],[122.6,166.6],[131.3,162],[140.1,158],[148.9,154.5],[157.9,151.9],[167.1,149.5],[176.2,146.5],[185.4,143.5],[195.2,142],[205.5,140],[216.3,140.3],[227.2,140.3],[236.7,143.9],[246.2,146.4],[254.7,149.4],[262.9,152.6],[269.8,157.3],[275.3,163.6],[277.5,172],[277.6,181.1],[275.9,190.7],[271.4,200],[232.9,247.3],[222.9,265.6],[220.5,276.5],[221,287.4],[224.1,297.3],[230.5,308.4],[241.1,320.4],[252.3,329.5],[267.3,338.5],[287.3,347.1],[306.8,353.2],[359,364.8],[387.3,369.4],[405.1,370],[440.7,367.7],[495.7,353.4],[521.4,342.1],[545.8,323.9],[559.2,305.9],[564.6,293.2],[567.2,281.3],[566.9,262.6],[557.6,225.5],[559,205.1],[565.7,192.9],[575.1,182.6],[601.7,167.6],[611.8,163.9],[635.4,167.4],[668.5,186.1],[700.8,211],[719.6,218.8],[752,218.8]], lights:[], block:[]},
  '5-2': {view:[93.6,647.6], leaves:[[850,0,220,55],[1182,676,190,100],[40,0,110,50]], art:'map-n18-da3-v1', mask:'mask-map-n18-da2-v3', inside:false, artPath:true, artHouse:true, pathW:33, pts:[[-30,285.8],[-18,286],[-6,287],[6,287],[18,288],[30,290],[42,292],[54,292],[67,293],[79,293],[91,292],[103,291],[115,289],[127,285],[137,278],[146,270],[152,260],[156,248.1],[158,236.1],[158.8,226.2],[159.7,216.3],[160,206.2],[160.5,196.5],[161.3,187.6],[162.3,179.2],[164,171.1],[167.7,163.2],[174.2,157],[182.8,152.8],[192.5,150.8],[202.7,150.5],[212.5,152],[221,156.4],[227.8,162.4],[232.5,170],[235.8,178],[239.3,186.2],[243.5,194.6],[247.3,203.1],[249,212.7],[251.5,222.5],[252,224.3],[256,236.1],[261,247],[266,258],[273,268],[281,276],[291,284],[301,290],[312,296],[324,299],[336,302],[348,303],[360,304],[372,304],[384,302],[396,299],[407,295],[418,289],[428,282],[437,274],[445,265],[450,254],[454,243],[457,231],[457,219],[456,207],[452,195],[447,183],[444,172],[443,160],[444,148],[449,136],[455,126],[463,117],[474,110],[485,105],[497,102],[509,101],[521,102],[532,105],[544,110],[554,117],[562,125],[570,135],[575,146],[579,157],[584,168],[591,178],[599,187],[609,194],[620,200],[632,203],[644,206],[656,207],[668,207],[680,208],[692,207],[704,208],[717,207],[729,207],[741,207],[752,205.8]], lights:[], block:[]},
  '6-0': {view:[78.2,654.8], leaves:[[130,30,170,110]], art:'map-n19-da3-v1', mask:'mask-map-n19-da2-v2', inside:false, artPath:true, artHouse:true, pathW:34, pts:[[-30,276],[-14.1,276],[18.5,287.9],[65.9,288.2],[108.5,296.3],[175.9,300.1],[200.2,300.3],[231.3,293],[253,283.5],[261,277.3],[273.4,262.1],[290.5,226],[289.7,215.6],[287.4,205.4],[284.5,195.8],[279.4,187.7],[272.8,180.8],[268.5,172.9],[265.2,164.5],[261.8,156],[260.9,147],[263.4,137.2],[268.3,127.9],[276.9,121.2],[287,116.2],[297.1,110.7],[307.3,105.5],[317.7,102.8],[328.4,101.6],[339.2,101],[349.9,100.7],[360.5,101],[376.6,103.3],[402.2,110.2],[415.1,115.5],[424.5,123.1],[441.3,141.2],[446.6,149.9],[447.5,160.9],[445.4,163.3],[445.2,176],[450.2,218],[458,237.1],[470.3,255],[481.4,266.9],[514.7,282.5],[537.3,289.3],[561.6,293.7],[642.3,297.6],[660,292.6],[708.9,272.6],[724.2,269.3],[752,269.3]], lights:[], block:[]},
  '6-1': {view:[55.3,680.0], leaves:[[170,25,220,95]], art:'map-n20-da3-v1', mask:'mask-map-n20-da2-v2', inside:false, artPath:true, artHouse:true, pathW:37, pts:[[-30,246.6],[40.5,246.6],[62.9,242.4],[79.6,237.6],[89,232.6],[98,227],[106.1,220.2],[113.9,213.3],[119.8,205.3],[125.7,197.6],[130.5,189.5],[135,181.7],[139.5,174.3],[144.3,167.6],[151.4,163],[158.6,158.3],[165.7,153.4],[173.8,149.6],[182.5,146.7],[191.9,144.8],[201.7,143.7],[211.9,143.1],[222.5,141.9],[233.2,141.2],[244.1,140],[254.8,138.8],[265.3,138],[275.8,136.2],[285.7,135.8],[295.4,135.5],[302.7,137.8],[310.8,139.8],[314.2,145.8],[317.3,152.7],[321.4,159.9],[320.2,168.6],[321.6,177.7],[319.4,187.4],[317.2,197.3],[316.3,207.9],[315.5,220.7],[316.2,231.8],[319.6,245.5],[323.7,256.9],[334.4,277.1],[350,295.2],[361.1,301.4],[386.7,310.7],[420.9,316.2],[441.9,317.6],[470.6,315.3],[509.7,301.8],[524.2,292.9],[537.1,281],[583.7,230.4],[599.9,221],[617.6,215.1],[637.1,211.8],[654.9,212],[674.4,216],[695.5,225.7],[707.5,229.8],[752,229.8]], lights:[], block:[]},
  '6-2': {view:[50.1,670.6], leaves:[[130,25,170,95]], art:'map-n21-da3-v1', mask:'mask-map-n21-da2-v1', inside:false, artPath:true, artHouse:true, pathW:36, pts:[[-30.0,220.2],[81.5,220.2],[104.2,222.9],[120.6,232.6],[133.7,248.5],[147.1,269.9],[178.1,298.8],[196.9,311.2],[215.6,320.0],[234.4,326.6],[253.1,331.8],[271.9,334.2],[290.6,334.0],[309.4,331.0],[328.1,325.6],[346.9,317.9],[365.6,304.9],[382.1,295.8],[390.2,283.3],[395.3,272.3],[396.3,260.4],[398.8,250.2],[399.4,223.9],[390.7,203.7],[374.0,178.6],[345.8,150.1],[338.2,136.4],[338.8,127.6],[343.5,117.9],[360.9,98.3],[383.0,83.9],[419.5,74.4],[440.2,76.2],[461.1,79.8],[479.3,87.0],[493.0,96.4],[505.4,108.9],[514.9,127.2],[514.7,137.2],[518.0,152.7],[519.6,177.0],[523.7,194.1],[524.0,207.3],[528.3,214.9],[535.5,233.4],[540.7,242.3],[550.1,253.2],[560.8,261.7],[569.0,270.9],[587.9,284.1],[609.3,292.7],[650.8,296.3],[688.1,301.7],[723.2,303.9],[752.0,303.9]], lights:[], block:[]},
  '7-0': {view:[45.6,655.3], leaves:[[220,0,280,75]], art:'map-n22-da3-v1', mask:'mask-map-n22-da2-v1', inside:false, artPath:true, artHouse:true, pathW:35, pts:[[-30.0,256.4],[74.5,256.4],[115.5,258.9],[143.1,256.2],[162.5,250.2],[186.9,236.2],[199.5,224.3],[207.6,211.5],[228.1,166.9],[244.8,145.7],[259.0,135.4],[274.2,128.6],[288.6,124.6],[307.0,123.1],[327.3,125.0],[344.0,129.9],[358.0,138.3],[368.9,150.3],[373.9,161.6],[375.5,173.3],[368.9,225.2],[369.4,240.5],[372.6,255.8],[379.4,269.1],[390.2,281.2],[403.1,290.2],[418.9,296.5],[439.9,300.0],[459.6,299.0],[477.5,293.6],[490.7,285.7],[501.9,272.4],[509.4,256.2],[512.3,243.0],[514.4,210.3],[520.8,191.9],[528.8,182.1],[537.7,175.1],[548.6,169.8],[561.7,166.7],[584.3,167.6],[602.4,174.2],[612.1,181.1],[640.0,207.5],[667.1,223.0],[680.5,234.7],[702.0,249.3],[719.1,253.1],[752.0,253.1]], lights:[], block:[]},
  '7-1': {view:[74.2,666.6], leaves:[[90,0,130,70]], art:'map-n23-da3-v1', mask:'mask-map-n23-da2-v2', inside:false, artPath:true, artHouse:true, pathW:34, pts:[[-30.0,254.0],[45.0,254.0],[83.3,263.5],[106.6,265.3],[120.4,268.3],[151.7,283.8],[180.7,313.2],[193.2,323.3],[208.8,331.6],[225.6,337.0],[243.3,340.0],[268.5,340.3],[293.0,336.5],[310.7,330.6],[335.3,316.1],[352.2,298.6],[362.1,279.3],[365.2,257.8],[361.3,238.8],[352.9,223.1],[343.3,212.0],[315.7,187.8],[304.4,172.5],[299.6,155.8],[302.4,135.4],[308.1,123.3],[316.9,111.5],[339.3,93.2],[366.6,81.4],[399.0,77.1],[419.3,78.4],[438.9,83.4],[456.4,92.6],[470.8,105.9],[482.1,127.1],[494.9,188.4],[507.2,219.6],[517.5,235.6],[528.0,247.8],[542.3,260.1],[558.5,270.0],[581.9,278.4],[608.2,282.8],[689.8,279.3],[711.8,274.2],[736.0,254.5],[752.0,254.5]], lights:[], block:[]},
  '7-2': {view:[40.1,668.6], leaves:[[120,10,160,80]], art:'map-n24-da3-v1', mask:'mask-map-n24-da2-v2', inside:false, artPath:true, artHouse:true, pathW:41, pts:[[-30,226.4],[7.8,226.6],[17.4,223.3],[23.4,215],[29.1,206.3],[34.7,197.8],[42.6,192.5],[52.8,189.7],[62.1,186.2],[71,182.3],[78.1,176.6],[84.1,170.3],[90,164.4],[96.6,159.1],[104.1,155],[112.7,151.9],[121.9,149.7],[131.6,148.2],[141.6,146.8],[151.6,145.2],[161.7,144.4],[171.9,143.9],[182,146.2],[192.1,146.9],[202.2,147.3],[211.5,148.9],[220.5,151.3],[228.5,155.5],[235,160.6],[240.2,166.6],[242.8,173.8],[243.6,181.7],[242.4,190],[238.7,198.1],[234.9,206.7],[231.1,215.7],[227.4,225],[224.9,235],[223.1,245.4],[222.9,255.8],[223.3,262.3],[226.8,275.3],[238.8,295.5],[259.8,312.5],[289.1,323.5],[323.5,326.7],[357.1,321.6],[383.2,310.5],[405.1,292.7],[420.8,270.7],[429.4,246.4],[430.7,224.3],[426.1,202.6],[418.2,185.7],[398.2,155.6],[392.5,140.2],[392.4,123.8],[398.4,108.6],[405.7,99.3],[416.7,90],[443.6,77.1],[477.1,71],[513.8,71.8],[537.7,77.1],[559.1,87],[574,99.2],[586,116.3],[590,130.3],[590.2,143.2],[586.8,160.8],[576,193.9],[574.1,213.9],[579.7,238],[585.8,249.8],[594.8,261.5],[611.1,276.1],[630.2,287.1],[648,293.4],[681.1,301.3],[708.1,310.8],[736.2,327.7],[752,327.7]], lights:[], block:[]},
  '8-0': {view:[52.2,639.3], leaves:[[60,20,120,80]], art:'map-n25-da3-v2', mask:'mask-map-n25-da2-v1', inside:false, artPath:true, artHouse:true, pathW:35, pts:[[-30.0,315.5],[-15.3,315.5],[23.4,305.8],[42.4,305.1],[95.3,316.9],[140.2,315.7],[163.2,310.8],[187.5,298.9],[207.3,278.9],[221.9,249.1],[225.4,230.4],[223.3,203.4],[226.6,176.9],[230.0,162.2],[235.9,150.8],[251.5,132.5],[270.0,118.9],[288.3,110.2],[312.8,104.3],[337.4,103.9],[360.7,108.4],[380.5,116.0],[391.1,123.5],[401.8,139.0],[413.9,172.2],[417.0,191.3],[419.7,238.7],[422.0,250.5],[426.4,259.2],[445.7,285.8],[455.2,294.9],[481.9,309.8],[505.4,318.2],[536.1,318.4],[558.6,312.2],[575.3,298.9],[597.8,274.7],[618.3,238.7],[624.4,233.8],[647.3,222.3],[695.6,205.5],[752.0,205.5]], lights:[], block:[]},
  '8-1': {view:[52.9,680.0], leaves:[[60,100,90,130]], art:'map-n26-da3-v2', mask:'mask-map-n26-da2-v1', inside:false, artPath:true, artHouse:true, pathW:35, pts:[[-30.0,201.0],[-3.9,201.0],[28.2,190.8],[51.6,189.1],[82.3,190.3],[114.0,198.2],[150.5,216.6],[172.9,236.7],[191.4,265.7],[207.3,308.4],[224.3,326.6],[239.7,336.4],[258.5,342.6],[282.9,345.7],[306.5,344.8],[330.8,337.7],[353.9,322.0],[369.4,306.0],[379.7,286.9],[381.8,269.5],[378.0,251.5],[368.5,234.7],[352.0,211.6],[346.0,196.2],[346.8,178.8],[356.3,160.2],[365.6,149.9],[379.3,139.8],[410.0,124.9],[429.5,119.3],[448.3,116.6],[479.7,117.6],[507.0,123.4],[523.9,130.5],[542.0,142.4],[552.9,154.4],[558.5,164.7],[561.4,176.5],[559.5,200.2],[555.3,216.4],[561.5,238.3],[569.8,255.3],[576.8,264.3],[590.1,277.8],[606.6,289.4],[619.1,295.7],[639.0,302.2],[664.4,307.2],[685.1,308.6],[701.1,305.7],[736.3,293.0],[752.0,293.0]], lights:[], block:[]},
  '8-2': {view:[46.2,680.0], leaves:[[150,40,190,100]], art:'map-n27-da3-v2', mask:'mask-map-n27-da2-v2', inside:false, artPath:true, artHouse:true, pathW:34, pts:[[-30,320.1],[18.3,320.1],[44.3,322.6],[57.2,321.6],[81.7,313.4],[110.8,306.4],[134.9,289.9],[150.6,273.2],[160.5,257.8],[164.2,249.9],[167.9,242],[171.6,234],[175.4,226.1],[174.8,218],[171.8,210.3],[167,202.6],[162.3,194.9],[157.5,187.2],[153.4,179.4],[152.6,171.2],[154.7,163.1],[161.1,156.1],[169.1,150.7],[178.2,146.4],[187.9,142.7],[198.3,140.2],[209,138.6],[219.8,138.1],[230.5,138.8],[241.2,139.4],[251.7,141.3],[262.1,143.7],[271.7,147.5],[281,151.7],[289.2,157.1],[296.9,162.9],[303.1,169.6],[308.1,177.1],[313.1,184.6],[315.3,192.9],[314.4,201.2],[311.3,209.3],[308.2,217.5],[305.1,225.7],[302,233.8],[298.9,242],[298.4,250.6],[298.3,257.6],[302.2,271.2],[314.2,290],[336.6,311.9],[354.2,323.8],[387.8,339.5],[406,344.4],[424.9,346],[448.5,345.6],[471.7,342.1],[486,336.6],[512.6,321],[531.7,302.9],[539.1,290],[545.5,270.7],[545.5,249.1],[542.6,238],[533.6,218.8],[509,189.1],[502.7,178],[500.4,171.2],[501,160.8],[506.5,144.4],[516.2,135.2],[534.9,124.9],[566.2,118.1],[586.3,121],[610,129.8],[634.7,190.2],[640.8,242.5],[647.3,255.3],[656.1,265.4],[672.9,277.2],[698.5,287.7],[717.9,292],[752,292]], lights:[], block:[]},
  '9-0': {view:[40.0,680.0], leaves:[[50,70,110,120]], art:'map-n28-da3-v2', mask:'mask-map-n28-da2-v1', inside:false, artPath:true, artHouse:true, pathW:44, pts:[[-30.0,324.4],[23.0,324.4],[59.5,329.7],[95.2,327.3],[133.6,318.4],[165.0,302.5],[184.0,284.7],[194.7,266.7],[197.8,259.1],[204.0,239.2],[202.6,206.1],[205.1,188.5],[211.5,170.8],[219.6,158.8],[227.8,149.8],[252.7,131.4],[278.0,120.6],[303.3,114.1],[365.2,111.6],[403.1,115.5],[433.7,125.2],[457.0,140.4],[462.7,151.1],[471.2,178.0],[462.6,215.2],[455.3,238.4],[451.1,257.1],[450.7,271.9],[452.3,281.4],[456.2,292.0],[467.3,306.4],[484.2,318.3],[505.8,326.9],[539.5,331.3],[560.6,330.4],[582.7,327.2],[610.7,318.0],[622.9,308.5],[641.6,280.8],[650.6,256.4],[659.6,242.4],[682.1,227.0],[700.1,221.2],[707.3,211.7],[729.1,209.4],[752.0,209.4]], lights:[], block:[]},
  '9-1': {view:[46.7,680.0], leaves:[[170,40,200,90],[1430,40,150,110]], art:'map-n29-da3-v2', mask:'mask-map-n29-da2-v1', inside:false, artPath:true, artHouse:true, pathW:44, pts:[[-30.0,212.5],[40.8,212.5],[83.1,209.9],[101.2,210.9],[120.9,216.9],[138.2,227.0],[149.7,239.3],[168.0,266.0],[171.7,275.7],[174.5,287.4],[180.0,332.0],[186.5,342.5],[197.5,354.7],[218.3,365.0],[240.4,369.9],[259.8,371.5],[285.9,370.5],[313.0,364.4],[334.2,354.3],[349.2,341.0],[361.0,322.1],[365.4,307.2],[366.6,298.8],[365.8,272.3],[360.3,248.9],[353.0,231.9],[335.8,206.2],[336.4,184.6],[343.6,168.1],[358.7,152.6],[380.9,142.2],[408.8,135.4],[442.0,135.7],[478.9,147.4],[494.4,157.9],[504.3,168.5],[511.8,183.5],[515.5,200.0],[516.5,215.6],[519.1,229.3],[525.3,249.3],[532.2,264.7],[543.5,278.7],[570.1,301.7],[584.2,309.6],[623.7,320.4],[650.0,322.0],[690.3,319.6],[720.7,321.3],[752.0,321.3]], lights:[], block:[]},
  '9-2': {view:[44.2,680.0], leaves:[[140,50,190,110],[1440,60,150,120]], art:'map-n30-da3-v2', mask:'mask-map-n30-da2-v1', inside:true, artPath:true, artHouse:true, pathW:44, pts:[[367.1,60.0],[373.3,72.0],[382.0,93.5],[385.5,117.1],[384.8,124.8],[382.4,132.9],[375.8,144.3],[367.6,153.3],[343.0,170.1],[312.8,179.7],[282.7,183.5],[227.9,187.0],[191.2,193.3],[157.9,206.7],[135.2,222.6],[122.8,235.3],[112.6,250.7],[103.4,283.0],[103.8,295.6],[106.7,307.1],[124.9,330.7],[142.0,344.7],[166.4,357.3],[224.5,373.6],[243.2,377.4],[272.8,378.2],[292.3,375.4],[323.9,373.1],[348.3,368.4],[375.1,359.4],[394.9,347.6],[411.2,335.8],[431.1,312.6],[454.7,273.8],[479.5,245.0],[492.0,234.7],[519.0,221.0],[545.6,217.4],[557.8,217.7],[577.9,220.9],[602.2,236.6],[612.1,247.8],[621.8,263.6],[635.0,299.3],[645.9,316.8],[663.5,333.6],[680.5,341.9],[705.5,351.0],[710.0,355.5],[752.0,355.5]], lights:[], block:[]},
};
const CAMP_WATER = {"g":[3508,789,3284,822,738,751,3380,613,1472,757,3567,762,909,735,3757,406,644,729,962,776,1412,701,778,602,3455,811,3495,729,939,662,1150,661,937,769,1034,666,3435,748,837,705,3256,734,1499,736,837,525,3509,696,3438,817,3776,387,1354,777,1464,769,1559,620,3775,449,3597,798,3785,572,3431,766,1045,633,821,609,3404,694,1073,714,3827,461,710,559,3271,724,619,778,3466,743,3608,706,3827,613,900,666,3846,471,3392,682,3456,769,1161,716,3627,785,843,670,870,657,1493,673,3408,696,1348,796,913,708,1561,742,1326,758,675,775,1130,690,3475,780,3493,574,3398,784,1342,769,3286,801,3446,775,961,714,3511,762,3542,813,841,724,1174,689,3404,588,3296,807,871,683,849,571,3511,697,3473,666,974,694,1117,694,1185,691,622,766,3639,771,752,579,3415,723,1041,738,875,765,3292,807,708,474,3583,804,3614,819,3405,806,3500,760,3565,633,3559,739,1491,687,1567,576,1406,696,1449,764,1019,664,3497,718,624,711,3551,746,1493,687,3970,468,637,761,3845,566,794,550,1108,647,1574,646,931,688,717,477,856,704,3398,710,3557,763,3455,816,3553,732,729,596,3558,724,1143,701,3535,719,965,609,3353,682,892,741,1523,608,3352,717,3763,397,1569,627,944,742,3366,681,3408,695,3531,702,1403,775,3524,707,3832,574,3616,668,3427,538,3294,807,757,596,1554,720,699,538,979,672,1472,681,3376,697,3545,639,3388,674,3818,622,1389,712,1247,652,1086,623,3585,793,3512,795,3799,452,3652,802,1041,624,1580,638,3379,782,987,690,608,704,3568,715,1109,652,661,777,3479,530,3261,721,3485,731,1173,667,3500,555,3447,717,1255,646,3829,681,3504,666,734,567,749,478,3811,458,3789,392,3276,851,3381,706,977,709,885,688,918,708,1455,692,954,657,597,705,3444,753,1537,729,3545,806,1540,672,3512,709,1143,641,3751,411,3509,591],"r":[1064,619,728,551,3540,761,3448,768,3558,609,1325,656,3848,575,3546,624,3290,808,958,595,3524,781,714,582,3539,724,977,717,3406,707,725,556,1548,728,639,710,3821,453,1147,649,836,721,1307,771,818,554,3874,646,3266,798,968,708,3811,454,3391,592,934,681,3592,802,1536,712,3358,759,1035,733,1082,651,1171,702,1019,648,3426,793,3798,470,678,751,856,709,1051,619,3526,622,670,507,992,688,685,772,773,564,974,666,1216,685,3732,424,3815,413],"c":[640,700,232,632,706,330,704,732,410,700,738,498,1172,1196,574,1168,1200,618,1716,1790,438,1706,1800,582]};
const CAMP_LEAVES = [];   // feuillages de la carte qui bougent au vent (aucun sur la carte peinte v6)
