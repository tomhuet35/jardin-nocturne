// Génère les images du jeu avec l'API d'OpenAI, dans le style de assets/reference.png.
// Lancé par l'action GitHub « Générer les images » (.github/workflows/generate-images.yml).
// La clé vient du secret GitHub OPENAI_API_KEY : elle n'est jamais écrite dans le dépôt.
//
// Variables d'environnement :
//   OPENAI_API_KEY  (obligatoire)
//   IMAGE_MODEL     modèle d'image, par défaut gpt-image-1
//   QUALITY         low | medium | high (par défaut medium)
//   ONLY            liste de noms séparés par des virgules, pour ne générer que ceux-là
//   FORCE           "true" pour regénérer même les images déjà présentes

import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const KEY = process.env.OPENAI_API_KEY;
const MODEL = process.env.IMAGE_MODEL || 'gpt-image-1';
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
  // Ombres
  ['ombre-brume', 'The small round purple shadow blob with glowing eyes and a wavy flame tail from the reference image.'],
  ['ombre-furtive', 'A slimmer blue shadow blob leaning forward as if running fast, glowing eyes, wavy tail, speed lines.'],
  ['ombre-nuee', 'A cluster of three tiny pink shadow blobs with glowing eyes and small wavy tails.'],
  ['ombre-voilee', 'A pale, half-transparent grey-lavender shadow blob like a ghostly veil, glowing eyes, wavy tail.'],
  ['ombre-eclipse', 'A giant round black shadow blob boss with a glowing golden eclipse ring around it, big glowing golden eyes, wavy tail, a bit grumpy but still cute.'],
  ['ombre-colosse', 'A huge round dark indigo shadow blob with sleepy glowing eyes and a big wavy tail, heavy and slow, still cute.'],
  // Décor
  ['maison', 'The cozy little stone house with a pink roof and glowing windows from the reference image, seen alone.'],
  ['rosee', 'A small shiny blue dew drop icon with a sparkle.'],
  ['herbe', 'Night garden lawn: dark green and blue grass with a few tiny pink flowers and small pebbles.', 'texture'],
  ['chemin', 'Lilac dirt path ground with small flat grey-violet stones.', 'texture'],
];

const SIZE = { texture: 512, default: 256, maison: 320 };

async function generate(name, desc, kind) {
  const ref = await fs.readFile('assets/reference.png');
  const form = new FormData();
  form.append('model', MODEL);
  form.append('image[]', new Blob([ref], { type: 'image/png' }), 'reference.png');
  form.append('prompt', kind === 'texture' ? `${TEXTURE} ${desc}` : `${STYLE} ${desc}`);
  form.append('size', '1024x1024');
  form.append('quality', QUALITY);
  form.append('background', kind === 'texture' ? 'opaque' : 'transparent');
  form.append('output_format', 'png');

  const res = await fetch('https://api.openai.com/v1/images/edits', {
    method: 'POST',
    headers: { Authorization: `Bearer ${KEY}` },
    body: form,
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json?.error?.message || `HTTP ${res.status}`);
  const buf = Buffer.from(json.data[0].b64_json, 'base64');

  await fs.writeFile(path.join('assets/originals', `${name}.png`), buf);
  const px = kind === 'texture' ? SIZE.texture : (SIZE[name] || SIZE.default);
  await sharp(buf).resize(px, px, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png({ compressionLevel: 9, palette: kind !== 'texture' })
    .toFile(path.join('assets/img', `${name}.png`));
}

await fs.mkdir('assets/img', { recursive: true });
await fs.mkdir('assets/originals', { recursive: true });

let ok = 0, skipped = 0, failed = [];
for (const [name, desc, kind] of ASSETS) {
  if (ONLY.length && !ONLY.includes(name)) continue;
  const exists = await fs.access(path.join('assets/img', `${name}.png`)).then(() => true, () => false);
  if (exists && !FORCE) { skipped++; continue; }
  process.stdout.write(`${name}… `);
  try {
    await generate(name, desc, kind);
    ok++; console.log('ok');
  } catch (e) {
    failed.push(name); console.log(`échec : ${e.message}`);
  }
}
console.log(`\n${ok} image(s) générée(s), ${skipped} déjà présente(s), ${failed.length} en échec.`);
if (failed.length) console.log('En échec : ' + failed.join(', '));
if (failed.length && !ok) process.exit(1);
