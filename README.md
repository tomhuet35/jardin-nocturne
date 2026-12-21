# Jardin Nocturne

Tower defense au style enfantin, en format paysage : des plantes lumineuses défendent des jardins contre de petites ombres.

- **Campagne** : 5 jardins avec leur histoire (racontée par Lumi la luciole), 3 niveaux chacun, à débloquer. Étoiles selon les cœurs restants.
- **Survie** : 100 vagues sur le jardin de ton choix (Facile, Normal, Difficile), une Grande Éclipse toutes les 25 vagues, puis mode infini. Record enregistré.
- La progression est sauvegardée dans le navigateur.

Code : `index.html` (mise en page), `js/data.js` (plantes, ombres, jardins, histoire, vagues), `js/game.js` (moteur).

## Générer les images avec OpenAI
1. Dans GitHub : Settings > Secrets and variables > Actions > New repository secret,
   nom `OPENAI_API_KEY`, valeur : ta clé OpenAI.
2. Onglet Actions > « Générer les images » > Run workflow.
3. Les images arrivent dans `assets/img` (taille jeu) et `assets/originals` (1024 px).
   Le jeu les utilise automatiquement ; sans elles, il garde ses dessins.

Options du workflow : ne générer que certaines images (`luciole-1,ombre-brume`),
forcer la regénération, qualité (low, medium, high), modèle.
Le style vient de `assets/reference.png`.

## Jouer en local
Sers le dossier avec un petit serveur (par exemple `npx serve .`) puis ouvre la page.

## Mettre en ligne sur Render
`render.yaml` configure un Static Site. Chaque push sur `main` redéploie le jeu.
