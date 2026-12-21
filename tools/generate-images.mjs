// Génère les images du jeu avec l'API d'OpenAI, dans le style de assets/reference.png.
// Lancé par l'action GitHub « Générer les images » (.github/workflows/generate-images.yml).
// La clé vient du secret GitHub OPENAI_API_KEY : elle n'est jamais écrite dans le dépôt.
//
// Variables d'environnement :
//   OPENAI_API_KEY  (obligatoire)
//   IMAGE_MODEL     modèle d'image préféré (sinon essais automatiques)
//   QUALITY         low | medium | high (par défaut medium)
//   ONLY            liste de noms séparés par des virgules, pour ne générer que ceux-là
//   FORCE           "true" pour regénérer même les images déjà présentes

import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const KEY = process.env.OPENAI_API_KEY;
const MODEL = process.env.IMAGE_MODEL || 'gpt-image-2';
const QUALITY = process.env.QUALITY || 'medium';
const ONLY = (process.env.ONLY || '').split(',').map(s => s.trim()).filter(Boolean);
const FORCE = process.env.FORCE === 'true';

if (!KEY) {
  console.error('Il manque le secret OPENAI_API_KEY (Settings > Secrets and variables > Actions).');
  process.exit(1);
}

const STYLE = 'Same art style as the reference image: bright cartoon mobile game art, clean shapes, thick dark outlines, ' +
  'glossy highlights, soft gradients, cute and friendly, night palette. Single character, centered, full body, ' +
  '3/4 top-down view, transparent background, no ground, no shadow, no text, no logo. Square image.';
const ICON = 'Same art style as the reference image: cute glossy cartoon game icon, thick dark outline, centered, transparent background, no text, no letters, no numbers. Square image.';
const LOGO = 'Same art style and colors as the reference image. Game title logo, wide landscape layout, centered, transparent background, nothing else around it.';
const DECO = 'Same art style and colors as the reference image: cartoon game scenery prop, thick dark outline, glossy highlights, seen from slightly above, centered, transparent background. It is a piece of scenery, NOT a character: no face, no eyes, no mouth, no animals, no insects, no fireflies, no text.';
const HOME = 'Same art style and characters as the reference image. Wide title screen background for a children game, landscape. No text, no buttons, no logo.';
const UI = 'Same art style and colors as the reference image: glossy cartoon mobile game user interface element, thick dark outline, bright saturated colors, transparent background, centered. Completely blank: no text, no letters, no icon, no symbol in the middle.';
const SCENE = 'Same art style and colors as the reference image. Wide landscape background illustration for a story scene in a children game. No characters, no animals, no creatures, no faces, no text. Keep the lower third simple and calm so characters can stand there.';
const TEXTURE = 'Same cartoon art style and colors as the reference image. Seamless tileable texture seen straight from above, ' +
  'fills the whole square, no characters, no text, no border.';

// size : taille finale dans le jeu (pixels du fichier)
const ASSETS = [
  // Luciole
  ['luciole-1', 'The smiling yellow firefly from the reference image.'],
  ['luciole-2', 'The same smiling firefly in golden orange, slightly bigger, with a brighter glow.'],
  ['luciole-etoile', 'The same smiling firefly in sky blue, with small star sparkles around it.'],
  ['luciole-comete', 'The same smiling firefly glowing white and cyan, with a short comet trail and a tiny gold crown.'],
  ['luciole-feu', 'The same smiling firefly in warm red, with little flame-shaped wings.'],
  ['luciole-essaim', 'Three tiny pink smiling fireflies flying around a bigger pink firefly wearing a tiny gold crown.'],
  // Fleur-Lanterne
  ['lanterne-1', 'The pink lantern-shaped flower with a smiling glowing face from the reference image.'],
  ['lanterne-2', 'The same smiling lantern-flower with golden orange petals and a bigger glow.'],
  ['lanterne-soleil', 'The same smiling lantern-flower in bright yellow, petals shaped like sun rays.'],
  ['lanterne-aurore', 'The same smiling lantern-flower in pale cream with soft pink and orange light rays, wearing a tiny gold crown.'],
  ['lanterne-lune', 'The same smiling lantern-flower in light lavender, with a small crescent moon floating above it.'],
  ['lanterne-pleine-lune', 'The same smiling lantern-flower in deep violet, with a glowing full moon above it, wearing a tiny gold crown.'],
  // Ronce
  ['ronce-1', 'The round green thorny bush with a happy face from the reference image.'],
  ['ronce-2', 'The same happy round thorny bush in turquoise green.'],
  ['ronce-givree', 'The same happy round thorny bush in ice blue, with frost and small icicles on the thorns.'],
  ['ronce-glacier', 'The same happy round bush made of shiny ice crystals, with snowflakes around it, wearing a tiny gold crown.'],
  ['ronce-epineuse', 'The same happy round thorny bush in magenta pink, with longer sharp thorns.'],
  ['ronce-royale', 'The same happy round bush in royal purple with golden thorns, wearing a tiny gold crown.'],
  // Lotus (plante d'eau)
  ['lotus-1', 'A cute smiling pink lotus flower character with a happy face, sitting on a round green lily pad floating on a little water, glowing softly.'],
  ['lotus-2', 'The same smiling lotus character in bright magenta with a golden glow, on a bigger lily pad.'],
  ['lotus-geant', 'The same smiling lotus character with very big white and pink petals, water splash droplets jumping around it.'],
  ['lotus-royal', 'The same smiling lotus character in glowing golden-white petals with a tiny gold crown, a sparkling ring of water around the lily pad.'],
  ['lotus-tourbillon', 'The same smiling lotus character in turquoise blue petals, a small swirling water whirl around its lily pad.'],
  ['lotus-maelstrom', 'The same smiling lotus character in deep blue-violet petals with a tiny gold crown, a strong spiral water vortex around it.'],
  // Ombres
  ['ombre-brume', 'The small round purple shadow blob with glowing eyes and a wavy flame tail from the reference image.'],
  ['ombre-furtive', 'A slimmer blue shadow blob leaning forward as if running fast, glowing eyes, wavy tail, speed lines.'],
  ['ombre-nuee', 'A cluster of three tiny pink shadow blobs with glowing eyes and small wavy tails.'],
  ['ombre-voilee', 'A pale, half-transparent grey-lavender shadow blob like a ghostly veil, glowing eyes, wavy tail.'],
  ['ombre-eclipse', 'A giant round black shadow blob boss with a glowing golden eclipse ring around it, big glowing golden eyes, wavy tail, a bit grumpy but still cute.'],
  ['ombre-colosse', 'A huge round dark indigo shadow blob with sleepy glowing eyes and a big wavy tail, heavy and slow, still cute.'],
  // Décors des scènes de l'histoire
  ['histoire-lune', 'A peaceful night sky over rolling gardens and a tiny village of cozy houses, a huge round glowing full moon in the upper middle, many stars, soft clouds.', 'scene'],
  ['histoire-1', 'Grandma vegetable garden at night: rows of cabbages, carrots and lettuces, a wooden fence, a watering can, a cozy little stone house with a pink roof and glowing windows on the right.', 'scene'],
  ['histoire-2', 'An orchard at night with round apple and pear trees, fallen fruits in the grass, a wooden ladder against a tree, warm glowing dots in the leaves.', 'scene'],
  ['histoire-3', 'A water garden at night: calm ponds with water lilies and lotus flowers, a small wooden bridge, reeds, reflections of stars on the water.', 'scene'],
  ['histoire-4', 'Inside a crystal greenhouse at night: glass walls with frost, icy blue plants, crystal flowers, falling snowflakes, cold blue light.', 'scene'],
  ['histoire-5', 'A mystical violet moon garden on a hill at night with silver flowers, stone arches and glowing moonstones; in the dark sky the moon is hidden behind a black eclipse with a thin golden ring.', 'scene'],
  ['histoire-fin', 'A joyful magical night: a huge full moon shines brightly again over all the gardens, sparkles and light rays everywhere, warm glowing colors.', 'scene'],
  // Éléments de décor des parcours (vus de 3/4 dessus, fond transparent)
  ['deco-arbre', 'A round leafy tree seen from slightly above, dark green rounded canopy with soft highlights, short brown trunk.', 'deco'],
  ['deco-pommier', 'A round apple tree seen from slightly above, rounded green canopy with a few small red apples, short brown trunk.', 'deco'],
  ['deco-sapin-givre', 'A small round frosty pine tree seen from slightly above, icy blue needles covered with snow and little icicles.', 'deco'],
  ['deco-arbre-lune', 'A magical round tree seen from slightly above with silver-violet glowing leaves and tiny sparkles, short dark trunk.', 'deco'],
  ['deco-buisson', 'A small round dark green bush seen from slightly above.', 'deco'],
  ['deco-rocher', 'A small cluster of two or three grey-violet rounded rocks with a little moss, seen from slightly above.', 'deco'],
  ['deco-flaque', 'A small flat water puddle on the ground seen from above, irregular rounded shape, reflecting the night sky and two tiny stars.', 'deco'],
  ['deco-mare', 'A small round pond seen from above, dark blue water with soft reflections, two lily pads with a pink lotus flower, a few reeds on one edge.', 'deco'],
  ['deco-colline', 'A small rounded grassy hill mound seen from slightly above, soft green grass, gentle shading on its sides, flat top, no objects on it.', 'deco'],
  ['deco-tunnel', 'A short stone tunnel seen from slightly above, a rounded arch of grey-violet stones covered with grass and moss on top, both openings dark, one opening facing left and one facing right, the tunnel goes horizontally.', 'deco'],
  ['deco-lampe', 'A small wooden lamp post with a glowing warm yellow lantern hanging from it, a bit of ivy on the post.', 'deco'],
  ['deco-champignon', 'A small cluster of two glowing pink and violet mushrooms with light spots, softly glowing.', 'deco'],
  // Accueil
  ['accueil-fond', 'Magical night garden. LEFT side: a big old tree with a glowing hanging lantern, a wooden fence, the smiling glowing yellow firefly character flying, purple hydrangea flowers, a small lamp post with a glowing lantern at the bottom left. RIGHT side: the cozy stone house with a pink roof and glowing windows at the top right, the smiling pink lantern flower character, a lilac path coming down with three small purple shadow blobs, the smiling round green thorny bush character at the bottom right, a full moon in the top right sky. The CENTER of the image, from top to bottom, must stay an empty calm dark garden background with only soft grass and a few tiny sparkles, so a title and buttons can be placed there.', 'home'],
  ['icone-carte', 'Icon: a small rolled parchment treasure map with two tiny green trees and a red X mark.', 'icon'],
  ['icone-infini', 'Icon: a glossy violet gem shaped like a heart with a white infinity symbol on it.', 'icon'],
  ['icone-reglages', 'Icon: a white cog wheel gear, simple and bold.', 'icon'],
  ['icone-stats', 'Icon: a simple bold white bar chart with three rounded bars of growing height, flat, no background.', 'icon'],
  ['icone-trophee', 'Icon: a simple bold golden trophy cup with two handles, flat shading, no background.', 'icon'],
  // Fonds de boutons de l'accueil (sans texte)
  ['bouton-campagne', 'A wide horizontal pill-shaped button, glossy bright golden yellow with a soft orange bottom edge and a thin dark brown outline, shiny highlight on top. A small cluster of fresh green leaves sticks out of the top-left end and another cluster from the bottom-right end. The center of the button is an empty smooth golden surface.', 'ui'],
  ['bouton-survie', 'A wide horizontal pill-shaped button, glossy bright lavender violet with a deeper purple bottom edge and a thin golden outline, shiny highlight on top. A small cluster of shiny purple crystals sticks out of the left end and a few small crystals from the bottom-right end. The center of the button is an empty smooth lavender surface.', 'ui'],
  ['bouton-petit', 'A small square button with very rounded corners, glossy deep violet-plum inside with a thick shiny golden border, and a few small green leaves peeking out under its bottom edge. The center is empty.', 'ui'],
  // Écran de jeu, comme la maquette (fonds sans texte)
  ['btn-play', 'A round glossy game button: bright golden yellow disc with a thick shiny golden rim, a big white-yellow play triangle in the center, a few green leaves and a tiny pink flower on its top-left edge.', 'ui'],
  ['btn-vitesse', 'A round glossy game button: bright sky blue disc with a thick shiny golden rim, a white double arrow fast-forward symbol in the center.', 'ui'],
  ['btn-pause', 'A round glossy game button: deep violet disc with a thick shiny golden rim, two white rounded pause bars in the center.', 'ui'],
  ['btn-auto', 'A round glossy game button: bright mint green disc with a thick shiny golden rim, a white circular repeat arrow in the center.', 'ui'],
  ['pill-large', 'A wide horizontal pill-shaped label frame, deep violet inside with a thick shiny golden border, a few green leaves on its left end. The inside is empty.', 'ui'],
  ['pill', 'A horizontal pill-shaped label frame, deep violet inside with a thick shiny golden border. The inside is empty.', 'ui'],
  ['banniere', 'A wide horizontal glossy golden yellow pill banner with a thick orange-brown outline, clusters of green leaves and two pink five-petal flowers on its left and right ends. The center is empty.', 'ui'],
  ['panneau-cadre', 'A tall vertical game side panel: deep violet inside, a thick shiny golden rounded border all around, curly green vines with leaves climbing up the left and right sides of the border, a few small pink flowers. The whole inside is empty plain violet.', 'ui'],
  ['case-plante', 'A square game inventory slot with rounded corners: violet inside with a soft inner glow, a thick shiny golden border. The inside is empty.', 'ui'],
  ['pastille-prix', 'A small horizontal pill-shaped price tag: dark violet inside with a shiny golden border. The inside is empty.', 'ui'],
  ['liane', 'A single curly green vine growing upward with fresh bright green leaves, thin stem, vertical, elegant, no flowers.', 'ui'],
  ['bulle-verte', 'This exact round level button from the input image, isolated on a fully transparent background: the glossy light green dome on its golden round base. Remove the black number on the dome and the three stars on the base, so the dome and the base are plain and empty. Remove all the grass, trail lights and anything around it. Keep the exact same shape, colors, shine and style, centered.', 'ui', 'assets/ref-bulle-verte.png'],
  ['bulle-verrou', 'This exact round locked level button from the input image, isolated on a fully transparent background: the glossy purple dome with the golden padlock, on its grey stone round base. Remove all the grass, trail lights and anything around it. Keep the exact same shape, colors, padlock, shine and style, centered.', 'ui', 'assets/ref-bulle-verrou.png'],
  ['monde-g', 'Edit this exact image, which is one part of a wide night garden world map for a kids game. Remove only these things: every round level button (the green numbered buttons with stars and the purple buttons with golden padlocks, together with their stone bases), the little yellow firefly character, the round back arrow button and the Campagne title at the top left, the star counter at the top right, and the whole purple bar at the bottom with its text, tabs, stars and Jouer button. Where the level buttons were, continue the glowing dotted trail of round light dots and the grass naturally. Where the bottom bar was, extend the garden scene downward naturally (grass, flowers, rocks, water, crystals matching what is just above). Keep EVERYTHING else exactly identical and in the same place: the glowing dotted trail, the bridges, the cottage, trees, ponds, waterfalls, greenhouse, crystals, the big purple tree, the moon gate, the stairs, the moon and the colors. No text.', 'mapedit', 'assets/ref-monde-g.png'],
  ['monde-m', 'Edit this exact image, which is one part of a wide night garden world map for a kids game. Remove only these things: every round level button (the green numbered buttons with stars and the purple buttons with golden padlocks, together with their stone bases), the little yellow firefly character, the round back arrow button and the Campagne title at the top left, the star counter at the top right, and the whole purple bar at the bottom with its text, tabs, stars and Jouer button. Where the level buttons were, continue the glowing dotted trail of round light dots and the grass naturally. Where the bottom bar was, extend the garden scene downward naturally (grass, flowers, rocks, water, crystals matching what is just above). Keep EVERYTHING else exactly identical and in the same place: the glowing dotted trail, the bridges, the cottage, trees, ponds, waterfalls, greenhouse, crystals, the big purple tree, the moon gate, the stairs, the moon and the colors. No text.', 'mapedit', 'assets/ref-monde-m.png'],
  ['monde-d', 'Edit this exact image, which is one part of a wide night garden world map for a kids game. Remove only these things: every round level button (the green numbered buttons with stars and the purple buttons with golden padlocks, together with their stone bases), the little yellow firefly character, the round back arrow button and the Campagne title at the top left, the star counter at the top right, and the whole purple bar at the bottom with its text, tabs, stars and Jouer button. Where the level buttons were, continue the glowing dotted trail of round light dots and the grass naturally. Where the bottom bar was, extend the garden scene downward naturally (grass, flowers, rocks, water, crystals matching what is just above). Keep EVERYTHING else exactly identical and in the same place: the glowing dotted trail, the bridges, the cottage, trees, ponds, waterfalls, greenhouse, crystals, the big purple tree, the moon gate, the stairs, the moon and the colors. No text.', 'mapedit', 'assets/ref-monde-d.png'],
  ['carte-monde', 'Wide top-down view of a whole magical night garden world for a kids game world map, seen from above like a board game map. Five clearly different areas side by side from LEFT to RIGHT, blending softly into each other: 1) a cozy vegetable garden with pumpkins, carrots rows and a little cottage with warm windows; 2) an orchard with round fruit trees, apples and many tiny glowing fireflies; 3) a water garden with several blue ponds, lily pads, pink lotus and small wooden footbridges; 4) a frosty crystal greenhouse area with pale blue ice crystals, frosted pine trees and a small glass greenhouse; 5) a mystical moon garden on a hill with a huge silver glowing tree and purple flowers under a big full moon. Deep blue night sky only in a thin strip at the very top. Keep a wide band of open soft grass running through the middle of all five areas, left to right, without objects, so a trail can be drawn on it later. No paths, no roads, no text, no letters, no numbers, no characters, no creatures.', 'home'],
  ['campagne-fond', 'Edit this exact image into an empty background for a game menu. Remove ALL interface elements: the round back arrow button, the "Campagne" title banner, the big rounded purple panel, all four garden cards with their pictures, names and level buttons, the arrows and the dots at the bottom. Where they were, paint the dark purple night garden background naturally: deep violet night sky with soft clouds and a few stars at the top, dark purple foliage and soft darkness lower down. Keep exactly as they are: the full moon, the clouds, the green leaves in the top right corner, the purple flowers and leaves in the bottom left and bottom right corners, the small glowing fireflies, the colors and the style. Also extend the scene naturally into the blurry bands at the top and bottom. No text, no frames, no buttons.', 'mapedit', 'assets/ref-campagne.png'],
  ['banniere-titre', 'UI element: one wide empty horizontal title banner, rounded pill shape, filled with deep dark purple, with a thin glossy golden border, and a small bunch of green leaves with two little round yellow-green berries on each end. Front view, centered, absolutely no text.', 'ui'],
  ['icone-fleur', 'Icon: a single cute pink and orange daisy flower with a yellow center, simple and bold.', 'icon'],
  ['icone-luciole', 'Icon: a tiny cute yellow firefly with a glowing round bottom and little wings, simple and bold.', 'icon'],
  ['icone-lotus', 'Icon: a single small pink lotus flower on a green lily pad, simple and bold.', 'icon'],
  ['icone-feuille', 'Icon: a single glossy green leaf, simple and bold.', 'icon'],
  ['icone-croissant', 'Icon: a glowing golden crescent moon with a tiny star, simple and bold.', 'icon'],
  ['pont-bois', 'This exact wooden footbridge from the input image, isolated on a fully transparent background, seen from straight above: a wooden deck of planks with a log post at each corner and a side rail along the top and bottom edges. Make it longer: the bridge is horizontal, about two and a half times wider than tall, the planks run from top to bottom. Same style, colors and shading. Nothing else, no path, no grass.', 'ui', 'assets/ref-pont-bois.png'],
  ['pont-pierre', 'This exact stone bridge from the input image, isolated on a fully transparent background, seen from straight above: a pale purple stone deck with stone side rails along the top and bottom edges and a stone pillar with a burning torch at each of the four corners. Make it longer: the bridge is horizontal, about two and a half times wider than tall. Same style, colors and glow. Nothing else, no path, no grass.', 'ui', 'assets/ref-pont-pierre.png'],
  ['map-0-1', 'Edit this exact image of a night garden game map. Remove only these things: the score labels at the top left (wave, drops and hearts counters), the three round buttons at the top right (play, fast forward x3, pause) and the small yellow firefly character flying in the sky. Fill those spots with the matching tree leaves, bushes, rocks, night sky or grass so it looks untouched. Also extend the scene naturally into the blurry areas on the far left and far right. Keep EVERYTHING else exactly identical and in the same place: the purple winding path from the glowing hollow of the big tree to the door of the cottage, the cottage with its lantern and barrels, the pond with lily pads, the pink mushroom, the lantern flower, the lamp post, the fence, the rocks, the flowers, the moon and the colors.', 'mapedit', 'assets/ref-map-0-1.png'],
  ['map-0-2', 'The first image is a rough layout sketch of a game map. The second image is a finished map from the same game. Paint a NEW finished map that copies exactly the art style, colors, textures, lighting and level of detail of the second image, using the layout of the first image: the path must follow exactly the band drawn in the first image, same place, same width, same curves, same start and same end. It is one single continuous path from start to end: no branches, no extra loops, no dead ends, no gaps, and no bridges at all. The house must be exactly where the sketch shows it, at the very end of the path. In this style include: the purple winding path, the dark green grass, the big old tree with a warm glowing hollow where the path starts, the cozy stone cottage with pink roof, glowing lantern and wooden barrels where the path ends, a glowing pink lantern flower, iron lamp posts, a wooden fence, rocks, a pink glowing mushroom, tufts of grass, tiny fireflies, dark trees and a full moon in the night sky at the very top. Put the decorations only on the grass, never on the path and never in the water. Top-down game map view, no text, no letters, no numbers, no characters, no creatures, no interface.', 'mapedit', 'assets/guide-0-2.png|assets/img/map-1.jpg'],
  ['map-1-1', 'The first image is a rough layout sketch of a game map. The second image is a finished map from the same game. Paint a NEW finished map that copies exactly the art style, colors, textures, lighting and level of detail of the second image, using the layout of the first image: the path must follow exactly the band drawn in the first image, same place, same width, same curves, same start and same end. It is one single continuous path from start to end: no branches, no extra loops, no dead ends, no gaps, and no bridges at all. The house must be exactly where the sketch shows it, at the very end of the path. In this style include: the pink-brown dirt path with soft green grassy edges, the dark green night grass, iron lantern posts with warm light, round green trees, a wooden fence, rocks, tufts of grass, the cozy stone cottage with pink roof, lantern and barrel where the path ends, a full moon in the night sky at the very top. Absolutely no water, no pond, no lake. Put the decorations only on the grass, never on the path and never in the water. Top-down game map view, no text, no letters, no numbers, no characters, no creatures, no interface.', 'mapedit', 'assets/guide-1-1.png|assets/img/map-2.jpg'],
  ['map-1-2', 'The first image is a rough layout sketch of a game map. The second image is a finished map from the same game. Paint a NEW finished map that copies exactly the art style, colors, textures, lighting and level of detail of the second image, using the layout of the first image: the path must follow exactly the band drawn in the first image, same place, same width, same curves, same start and same end. It is one single continuous path from start to end: no branches, no extra loops, no dead ends, no gaps, and no bridges at all. The house must be exactly where the sketch shows it, at the very end of the path. In this style include: the pink-brown dirt path with soft green grassy edges, the dark green night grass, iron lantern posts with warm light, round green trees, a wooden fence, rocks, tufts of grass, the cozy stone cottage with pink roof, lantern and barrel where the path ends, a full moon in the night sky at the very top. Absolutely no water, no pond, no lake. Put the decorations only on the grass, never on the path and never in the water. Top-down game map view, no text, no letters, no numbers, no characters, no creatures, no interface.', 'mapedit', 'assets/guide-1-2.png|assets/img/map-2.jpg'],
  ['map-2-1', 'The first image is a rough layout sketch of a game map. The second image is a finished map from the same game. Paint a NEW finished map that copies exactly the art style, colors, textures, lighting and level of detail of the second image, using the layout of the first image: the path must follow exactly the band drawn in the first image, same place, same width, same curves, same start and same end. It is one single continuous path from start to end: no branches, no extra loops, no dead ends, no gaps, and no bridges at all. The house must be exactly where the sketch shows it, at the very end of the path. The dark blue shapes are ponds: paint water exactly there with the same size and shape. In this style include: the purple cobblestone path with stone edges, round ponds of glowing blue water with grey stone borders and pink lotus flowers, a big tree, rocks, tufts of grass, a wooden fence, a lantern post, the cozy stone cottage with pink roof and lantern where the path ends, a full moon in the night sky at the very top. Put the decorations only on the grass, never on the path and never in the water. Top-down game map view, no text, no letters, no numbers, no characters, no creatures, no interface.', 'mapedit', 'assets/guide-2-1.png|assets/img/map-3.jpg'],
  ['map-2-2', 'The first image is a rough layout sketch of a game map. The second image is a finished map from the same game. Paint a NEW finished map that copies exactly the art style, colors, textures, lighting and level of detail of the second image, using the layout of the first image: the path must follow exactly the band drawn in the first image, same place, same width, same curves, same start and same end. It is one single continuous path from start to end: no branches, no extra loops, no dead ends, no gaps, and no bridges at all. The house must be exactly where the sketch shows it, at the very end of the path. The dark blue shapes are ponds: paint water exactly there with the same size and shape. In this style include: the purple cobblestone path with stone edges, round ponds of glowing blue water with grey stone borders and pink lotus flowers, a big tree, rocks, tufts of grass, a wooden fence, a lantern post, the cozy stone cottage with pink roof and lantern where the path ends, a full moon in the night sky at the very top. Put the decorations only on the grass, never on the path and never in the water. Top-down game map view, no text, no letters, no numbers, no characters, no creatures, no interface.', 'mapedit', 'assets/guide-2-2.png|assets/img/map-3.jpg'],
  ['map-3-1', 'The first image is a rough layout sketch of a game map. The second image is a finished map from the same game. Paint a NEW finished map that copies exactly the art style, colors, textures, lighting and level of detail of the second image, using the layout of the first image: the path must follow exactly the band drawn in the first image, same place, same width, same curves, same start and same end. It is one single continuous path from start to end: no branches, no extra loops, no dead ends, no gaps, and no bridges at all. The house must be exactly where the sketch shows it, at the very end of the path. The dark blue shapes are ponds: paint water exactly there with the same size and shape. In this style include: the dark purple cobblestone path, the very dark green night grass, frosty blue pine trees, two campfires with stone rings, a pond with lily pads and cattails, rocks, tufts of grass, tiny fireflies. The path leaves the picture at the right edge. No house. Put the decorations only on the grass, never on the path and never in the water. Top-down game map view, no text, no letters, no numbers, no characters, no creatures, no interface.', 'mapedit', 'assets/guide-3-1.png|assets/img/map-4.jpg'],
  ['map-3-2', 'The first image is a rough layout sketch of a game map. The second image is a finished map from the same game. Paint a NEW finished map that copies exactly the art style, colors, textures, lighting and level of detail of the second image, using the layout of the first image: the path must follow exactly the band drawn in the first image, same place, same width, same curves, same start and same end. It is one single continuous path from start to end: no branches, no extra loops, no dead ends, no gaps, and no bridges at all. The house must be exactly where the sketch shows it, at the very end of the path. The dark blue shapes are ponds: paint water exactly there with the same size and shape. In this style include: the dark purple cobblestone path, the very dark green night grass, frosty blue pine trees, two campfires with stone rings, a pond with lily pads and cattails, rocks, tufts of grass, tiny fireflies. The path leaves the picture at the right edge. No house. Put the decorations only on the grass, never on the path and never in the water. Top-down game map view, no text, no letters, no numbers, no characters, no creatures, no interface.', 'mapedit', 'assets/guide-3-2.png|assets/img/map-4.jpg'],
  ['map-4-0', 'Edit this exact image of a night moon garden game map. Remove only these things: the score labels at the top left (wave, drops and hearts counters) and the three round buttons at the top right (play, fast forward x3, pause). Fill those spots with the matching dark ground, tufts of grass, night sky with stars or tree so it looks untouched. Also extend the scene naturally into the blurry areas on the far left and far right. Keep EVERYTHING else exactly identical and in the same place: the glowing purple cobblestone path ending at the stone moon gate with its golden crescent moon, the big tree with pink-purple blossoms and hanging lanterns, the glowing purple crystals, the ponds with pink lotus flowers, the rocks, the tufts of grass, the little hanging stars and the colors. Keep it sparse and clean like the input.', 'mapedit', 'assets/ref-map-4-0.png'],
  ['da-ref', 'Edit this exact image of a magical night garden game map. Remove only these things: the score labels at the top left (wave, drops and hearts counters) and the three round buttons at the top right (play, fast forward x3, pause). Where they were, continue the scene naturally: the big blossom tree, the night sky with stars, the distant mountains and hills and the glowing path that leaves the picture on the right. Also extend the scene naturally into the blurry areas on the far left and far right. Keep EVERYTHING else exactly identical and in the same place: the glowing purple cobblestone path, the big tree with pink-purple blossoms and lanterns, the glowing crystals, the lotus ponds, the rocks, the little flowers and lights, the distant mountains with the soft violet glow and the starry sky.', 'mapedit', 'assets/ref-da-ref.png'],
  ['da-arche', 'Edit this exact image of a magical night garden game map. Remove only these things: the score labels at the top left (wave, drops and hearts counters) and the three round buttons at the top right (play, fast forward x3, pause). Where they were, continue the scene naturally (dark ground, stars, tree). Also extend the scene naturally into the blurry areas on the far left and far right. Keep EVERYTHING else exactly identical and in the same place, especially the stone arch with the glowing golden crescent moon at the end of the path.', 'mapedit', 'assets/ref-da-arche.png'],
  ['map-4-1', 'The first image is a rough layout sketch of a game map. The second image is a finished map from the same game. Paint a NEW finished map that copies exactly the art style, colors, textures, lighting and level of detail of the second image, using the layout of the first image: the path must follow exactly the band drawn in the first image, same place, same width, same curves, same start and same end. It is one single continuous path from start to end: no branches, no extra loops, no dead ends, no gaps, no bridges at all. The moon gate must be exactly where the sketch shows it, at the very end of the path. The dark blue shapes are ponds: paint water exactly there with the same size and shape. In this style include: a glowing purple cobblestone path on a dark navy night ground, sparse and clean like the second image: lots of empty dark ground with small tufts of grass, a few grey rocks, a few glowing purple crystal clusters, one or two small ponds with stone borders and pink lotus flowers, the big tree with pink-purple blossoms and hanging lanterns in a corner, a few little golden stars hanging from threads, the stone moon gate arch with a glowing golden crescent moon where the path ends, starry night sky at the very top. Put the decorations only on the ground, never on the path and never in the water. Top-down game map view, no text, no letters, no numbers, no characters, no creatures, no interface.', 'mapedit', 'assets/guide-4-1.png|assets/img/map-4-0.jpg'],
  ['map-4-2', 'The first image is a rough layout sketch of a game map. The second image is a finished map from the same game. Paint a NEW finished map that copies exactly the art style, colors, textures, lighting and level of detail of the second image, using the layout of the first image: the path must follow exactly the band drawn in the first image, same place, same width, same curves, same start and same end. It is one single continuous path from start to end: no branches, no extra loops, no dead ends, no gaps, no bridges at all. The moon gate must be exactly where the sketch shows it, at the very end of the path. The dark blue shapes are ponds: paint water exactly there with the same size and shape. In this style include: a glowing purple cobblestone path on a dark navy night ground, sparse and clean like the second image: lots of empty dark ground with small tufts of grass, a few grey rocks, a few glowing purple crystal clusters, one or two small ponds with stone borders and pink lotus flowers, the big tree with pink-purple blossoms and hanging lanterns in a corner, a few little golden stars hanging from threads, the stone moon gate arch with a glowing golden crescent moon where the path ends, starry night sky at the very top. Put the decorations only on the ground, never on the path and never in the water. Top-down game map view, no text, no letters, no numbers, no characters, no creatures, no interface.', 'mapedit', 'assets/guide-4-2.png|assets/img/map-4-0.jpg'],
  ['map-4', 'Edit this exact image of a night garden game map. Remove only these things: the score labels at the top left (wave, drops and hearts counters) and the three round buttons at the top right (play, fast forward x3, pause). Fill those spots with the matching dark grass, path or pine tree so it looks untouched. Keep EVERYTHING else exactly identical and in the same place: the purple cobblestone winding path that splits in two around the pond and joins again, its two wooden bridges, the pond with lily pads and cattails, the two campfires, the frosty blue pine trees, the rocks, the tufts of grass, the tiny fireflies and the colors. The path still leaves the picture at the bottom right edge. Keep it simple and clean like the input, do not add any new objects, no house.', 'mapedit', 'assets/ref-map4.png'],
  ['map-3', 'Edit this exact image of a night garden game map. Remove only these things: the score labels at the top left (wave, drops and hearts counters), the three round buttons at the top right (play, fast forward x3, pause), and any part of the purple plant panel on the right. Fill those spots with the matching tree, grass, bushes or ground so it looks untouched. Also extend the scene naturally into the blurry areas on the far left and far right: on the left the purple cobblestone path simply continues off the edge. Keep EVERYTHING else exactly identical: the purple cobblestone winding path with its three stone bridges with flaming torches, the house, the two round ponds with stone borders, the tree, the rocks, the tufts of grass, the fence, the lantern, the moon and the colors. Keep it simple and clean like the input, do not add any new objects.', 'mapedit', 'assets/ref-map3.png'],
  ['map-2', 'Edit this exact image of a night garden game map. Remove only these things: the score labels at the top left (wave, drops and hearts counters), the three round buttons at the top right (play, fast forward, pause), and the whole purple plant panel on the right if any part is visible. Fill those spots with the matching tree leaves, grass, bushes, night sky or path so it looks untouched. Also extend the scene naturally into the blurry areas on the far left and far right: on the left the pink path simply continues off the edge. Keep EVERYTHING else exactly identical: the pink winding path with its two wooden bridges, the house, the round pond with its stone border, the lantern posts, the fence, the rocks, the tufts of grass, the tree, the moon and the colors. Keep it simple and clean like the input, do not add any new objects.', 'mapedit', 'assets/ref-map2.png'],
  ['map-1', 'Edit this exact image of a night garden game map. Remove only these things: the score labels at the top left (wave, drops and hearts counters), the three round buttons at the top right (play, fast forward, pause), the small yellow firefly character on the grass, and the four small dark shadow creatures with their yellow health bars on the purple path near the house. Fill those spots with the matching grass, path, sky or tree so it looks untouched. Also extend the scene naturally into the blurry areas on the far left and far right. Keep EVERYTHING else exactly identical: the winding purple path, the house, the pond, the mushroom, the lantern flower, the fence, the lanterns, the hollow tree, the rocks, the flowers, the moon and the colors.', 'mapedit', 'assets/ref-map1.png'],
  // Logo du jeu
  ['logo', 'The two words "Jardin Nocturne" written exactly like this, on two lines: "Jardin" on top in big bold rounded playful letters in glowing golden yellow, "Nocturne" below in bold rounded lavender-white letters. Thick dark violet outline, glossy highlights, slight 3D depth. A small smiling crescent moon resting on the letter J, two tiny glowing fireflies and a few leaves and pink flowers around the letters. Spelling must be exact: J-a-r-d-i-n N-o-c-t-u-r-n-e.', 'logo'],
  // Décor
  ['maison', 'This exact cozy stone cottage from the input image, isolated on a transparent background: pink tiled roof, chimney with a little smoke, glowing wall lantern, warm glowing door and window, small wooden barrels. Same style, same colors, nothing else around it.', undefined, 'assets/ref-maison.png'],
  ['lumi', 'Portrait of the smiling yellow firefly from the reference image, waving hello with one little arm, big friendly eyes, a storyteller character.'],
  // Sols des 5 jardins (textures qui se répètent)
  ['sol-1', 'Calm vegetable garden lawn at night: soft dark green grass with gentle shading, almost plain, only a very few tiny clover leaves. No flowers, no stones, no objects, low detail.', 'texture'],
  ['sol-2', 'Calm orchard lawn at night: soft dark green grass with gentle shading, almost plain, only a very few fallen leaves. No flowers, no stones, no objects, low detail.', 'texture'],
  ['sol-3', 'Calm damp lawn at night: soft blue-green grass with gentle shading, almost plain, only a very few tiny clover leaves. No flowers, no stones, no objects, low detail.', 'texture'],
  ['sol-4', 'Calm frosted lawn at night: soft pale blue grass with a light dusting of frost, almost plain. No flowers, no stones, no objects, low detail.', 'texture'],
  ['sol-5', 'Calm moon garden moss at night: soft deep violet moss with gentle shading, almost plain, a very few tiny silver specks. No flowers, no stones, no objects, low detail.', 'texture'],
  // Chemins des 5 jardins
  ['chemin-1', 'Lilac packed dirt with small flat grey-violet stones. Only this ground surface, filling the whole square edge to edge: no grass, no border, no winding path shape.', 'texture'],
  ['chemin-2', 'Warm brown packed earth with small round wooden stepping logs and pebbles. Only this ground surface, filling the whole square edge to edge: no grass, no border, no winding path shape.', 'texture'],
  ['chemin-3', 'Wet grey-blue cobblestone path with tiny puddles reflecting the moon.', 'texture'],
  ['chemin-4', 'Pale icy crystal floor tiles with frost. Only this ground surface, filling the whole square edge to edge: no grass, no border, no winding path shape.', 'texture'],
  ['chemin-5', 'Glowing violet moonstone floor tiles with little star dust. Only this ground surface, filling the whole square edge to edge: no grass, no border, no winding path shape.', 'texture'],
  // Ressources et icônes (fond transparent, sans texte)
  ['rosee', 'Icon: a small shiny blue dew drop with a sparkle.', 'icon'],
  ['icone-coeur', 'Icon: a cute glossy pink heart.', 'icon'],
  ['icone-lune', 'Icon: a cute glossy golden crescent moon.', 'icon'],
  ['icone-etoile', 'Icon: a cute glossy golden star.', 'icon'],
  ['icone-eclat', 'Icon: a glowing pale blue moon crystal shard.', 'icon'],
  ['icone-cadenas', 'Icon: a cute small purple padlock, closed.', 'icon'],
  // Icônes de boutons (fond transparent, sans texte)
  ['icone-play', 'Icon: a round glossy yellow play button with a white triangle.', 'icon'],
  ['icone-pause', 'Icon: a round glossy violet pause button with two white bars.', 'icon'],
  ['icone-vitesse', 'Icon: a round glossy sky blue button with a white double arrow meaning fast forward.', 'icon'],
  ['icone-auto', 'Icon: a round glossy golden button with a white circular arrow meaning repeat.', 'icon'],
  ['icone-retour', 'Icon: a round glossy violet button with a white arrow pointing left.', 'icon'],
];

// taille demandée à OpenAI et largeur finale des éléments d'interface
const UI_SIZE = {
  'bouton-petit':['1024x1024', 240], 'btn-play':['1024x1024', 200], 'btn-vitesse':['1024x1024', 200], 'btn-pause':['1024x1024', 200], 'btn-auto':['1024x1024', 200],
  'case-plante':['1024x1024', 240], 'panneau-cadre':['1024x1536', 480], 'banniere':['1536x1024', 560], 'pill-large':['1536x1024', 560],
  'pill':['1536x1024', 400], 'pastille-prix':['1536x1024', 220], 'liane':['1024x1536', 140], 'banniere-titre':['1536x1024', 640], 'bulle-verte':['1024x1024', 260], 'bulle-verrou':['1024x1024', 260], 'pont-bois':['1536x1024', 360], 'pont-pierre':['1536x1024', 360],
};
const SIZE = { texture: 512, icon: 128, deco: 256, default: 256, maison: 320, lumi: 384 };

// Modèles essayés dans l'ordre : le premier qui existe pour ce compte est gardé.
const MODELS = [...new Set([MODEL, 'gpt-image-2', 'gpt-image-2.6-sunburst', 'gpt-image-2.5-sunburst', 'gpt-image-1.5', 'gpt-image-1'])];
let modelIdx = 0, noTransparent = false, modelLocked = false;
const dropped = new Set();

async function callApi(prompt, transparent, size = '1024x1024', input = 'assets/reference.png'){
  const inputs = input.split('|');
  const params = {model:MODELS[modelIdx], prompt, size, quality:QUALITY,
    background: transparent && !noTransparent ? 'transparent' : 'opaque', output_format:'png'};
  const form = new FormData();
  for (const [i, f] of inputs.entries()){
    const jpg = /\.jpe?g$/i.test(f);
    form.append('image[]', new Blob([await fs.readFile(f)], { type: jpg ? 'image/jpeg' : 'image/png' }), `image${i}.${jpg ? 'jpg' : 'png'}`);
  }
  for (const [k, v] of Object.entries(params)) if (!dropped.has(k)) form.append(k, v);
  const res = await fetch('https://api.openai.com/v1/images/edits', { method:'POST', headers:{ Authorization:`Bearer ${KEY}` }, body:form });
  const json = await res.json().catch(() => ({}));
  if (res.ok){ modelLocked = true; return Buffer.from(json.data[0].b64_json, 'base64'); }
  const msg = json?.error?.message || `HTTP ${res.status}`;
  // modèle inconnu : on passe au suivant
  if (!modelLocked && params.model === MODELS[modelIdx] && /model.*(does not exist|not found|invalid)|unknown model|not supported.*model/i.test(msg) && modelIdx < MODELS.length - 1){
    console.log(`Modèle ${MODELS[modelIdx]} indisponible, essai avec ${MODELS[modelIdx+1]}`);
    modelIdx++; return callApi(prompt, transparent, size, input);
  }
  // fond transparent refusé : fond magenta qu'on retire ensuite
  if (/transparen|background/i.test(msg) && !noTransparent){
    console.log('Fond transparent non pris en charge : passage au fond magenta.');
    noTransparent = true; return callApi(prompt, transparent, size, input);
  }
  // paramètre inconnu : on l'enlève
  const unk = msg.match(/(?:unknown|unrecognized|unsupported|invalid)[^']*'([a-z_]+)'/i);
  if (unk && params[unk[1]] !== undefined && unk[1] !== 'prompt' && unk[1] !== 'model' && !dropped.has(unk[1])){
    console.log(`Paramètre ${unk[1]} refusé, on l'enlève.`);
    dropped.add(unk[1]); return callApi(prompt, transparent, size, input);
  }
  throw new Error(msg);
}

// Enlève un fond magenta uni (#FF00FF) et ses bords.
async function removeMagenta(buf){
  const { data, info } = await sharp(buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4){
    const r = data[i], g = data[i+1], b = data[i+2];
    const m = Math.min(r, b) - g;           // « magenta-ité »
    if (m > 90 && r > 150 && b > 150) data[i+3] = 0;
    else if (m > 40 && r > 120 && b > 120){ data[i+3] = Math.round(data[i+3] * (1 - (m - 40)/50)); data[i] = data[i+2] = g; }
  }
  return sharp(data, { raw: info }).png().toBuffer();
}

async function generate(name, desc, kind, input) {
  const transparent = !['texture', 'scene', 'home', 'mapedit'].includes(kind);
  const base = kind === 'texture' ? `${TEXTURE} ${desc}` : kind === 'icon' ? `${ICON} ${desc}` : kind === 'mapedit' ? desc : kind === 'logo' ? `${LOGO} ${desc}` : kind === 'ui' ? `${UI} ${desc}` : kind === 'scene' ? `${SCENE} ${desc}` : kind === 'home' ? `${HOME} ${desc}` : kind === 'deco' ? `${DECO} ${desc}` : `${STYLE} ${desc}`;
  const prompt = () => transparent && noTransparent
    ? base.replace('transparent background', 'solid flat pure magenta #FF00FF background, no magenta anywhere on the subject')
    : base;
  let buf = await callApi(prompt(), transparent, UI_SIZE[name] ? UI_SIZE[name][0] : ['logo', 'scene', 'home', 'ui', 'mapedit'].includes(kind) ? '1536x1024' : '1024x1024', input || 'assets/reference.png');
  if (transparent && noTransparent) buf = await removeMagenta(buf);

  await fs.writeFile(path.join('assets/originals', `${name}.png`), buf);
  if (kind === 'scene' || kind === 'home' || kind === 'mapedit'){
    await sharp(buf).resize({ width: kind === 'home' || kind === 'mapedit' ? 1536 : 1280 }).jpeg({ quality: 78, mozjpeg: true }).toFile(path.join('assets/img', `${name}.jpg`));
    return;
  }
  if (kind === 'ui'){
    await sharp(buf).trim().resize({ width: UI_SIZE[name] ? UI_SIZE[name][1] : 760, withoutEnlargement: true }).png({ compressionLevel: 9, palette: true }).toFile(path.join('assets/img', `${name}.png`));
    return;
  }
  if (kind === 'logo'){
    await sharp(buf).trim().resize({ width: 1000, withoutEnlargement: true }).png({ compressionLevel: 9 }).toFile(path.join('assets/img', 'logo.png'));
    return;
  }
  const px = kind ? SIZE[kind] : (SIZE[name] || SIZE.default);
  const img = sharp(buf).resize(px, px, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } });
  if (kind === 'texture') await img.jpeg({ quality: 80, mozjpeg: true }).toFile(path.join('assets/img', `${name}.jpg`));
  else await img.png({ compressionLevel: 9, palette: true }).toFile(path.join('assets/img', `${name}.png`));
}

await fs.mkdir('assets/img', { recursive: true });
await fs.mkdir('assets/originals', { recursive: true });

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function withRetry(name, desc, kind, input){
  for (let a = 1; ; a++){
    try { return await generate(name, desc, kind, input); }
    catch (e){
      if (a >= 4 || !/rate|limit|429|5\d\d|timeout|overloaded|fetch failed/i.test(e.message)) throw e;
      console.log(`${name} : nouvel essai dans ${a*20} s (${e.message})`);
      await sleep(a*20000);
    }
  }
}
let ok = 0, skipped = 0;
const failed = [], todo = [];
for (const [name, desc, kind, input] of ASSETS){
  if (ONLY.length && !ONLY.includes(name)) continue;
  const exists = await fs.access(path.join('assets/img', `${name}.${['texture', 'scene', 'home', 'mapedit'].includes(kind) ? 'jpg' : 'png'}`)).then(() => true, () => false);
  if (exists && !FORCE){ skipped++; continue; }
  todo.push([name, desc, kind, input]);
}
console.log(`${todo.length} image(s) à générer…`);
if (todo.length){
  const [name, desc, kind, input] = todo.shift();
  try { await withRetry(name, desc, kind, input); ok++; console.log(`${name} : ok (modèle ${MODELS[modelIdx]})`); }
  catch (e){ failed.push(name); console.log(`${name} : échec (${e.message})`); if (/model/i.test(e.message)) { console.log('Aucun modèle disponible.'); process.exit(1); } }
}
await Promise.all([0, 1, 2].map(async () => {
  while (todo.length){
    const [name, desc, kind, input] = todo.shift();
    try { await withRetry(name, desc, kind, input); ok++; console.log(`${name} : ok`); }
    catch (e){ failed.push(name); console.log(`${name} : échec (${e.message})`); }
  }
}));
console.log(`\n${ok} image(s) générée(s), ${skipped} déjà présente(s), ${failed.length} en échec.`);
if (failed.length) console.log('En échec : ' + failed.join(', '));
if (failed.length && !ok) process.exit(1);
