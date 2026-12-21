# Jardin Nocturne

Petit tower defense au style enfantin : des plantes lumineuses défendent un jardin contre de petites ombres.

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
