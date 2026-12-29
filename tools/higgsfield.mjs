// higgsfield.mjs : crée les images et vidéos listées dans tools/hf-assets.json avec l'API Higgsfield.
// (relance après ajout des clés, 2)
// Lancé par .github/workflows/higgsfield.yml. Les clés viennent des secrets GitHub HIGGSFIELD_KEY_ID et HIGGSFIELD_KEY_SECRET.
// Chaque entrée : {name, model, prompt, refs:[fichiers du dépôt], aspect, res, extra:{…}} → assets/hf/{name}.png|.jpg|.mp4
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

let ID = (process.env.HIGGSFIELD_KEY_ID || '').trim(), SECRET = (process.env.HIGGSFIELD_KEY_SECRET || '').trim();
// clé collée en entier (« identifiant:secret ») dans un seul secret
if (!SECRET && ID.includes(':')) [ID, SECRET] = [ID.slice(0, ID.indexOf(':')), ID.slice(ID.indexOf(':') + 1)];
if (!ID && SECRET.includes(':')) [ID, SECRET] = [SECRET.slice(0, SECRET.indexOf(':')), SECRET.slice(SECRET.indexOf(':') + 1)];
const API = 'https://api.higgsfield.ai';
const OUT = 'assets/hf';
const ONLY = (process.env.ONLY || '').split(',').map(s => s.trim()).filter(Boolean);
const FORCE = process.env.FORCE === 'true';

// modèle → point d'entrée et champs propres
const MODELS = {
  grok: {path: 'xai/grok-imagine-image-2.0', body: e => ({prompt: e.prompt, ...(e.urls.length ? {image_urls: e.urls} : {}), quality: 'medium', resolution: e.res || '2k', aspect_ratio: e.aspect || 'auto'})},
  'qwen-edit': {path: 'alibaba/qwen-image-3/edit', body: e => ({prompt: e.prompt, image_urls: e.urls.slice(0, 3), resolution: e.res || '2k', aspect_ratio: e.aspect || '16:9', ...(e.negative ? {negative_prompt: e.negative} : {})})},
  qwen: {path: 'alibaba/qwen-image-3/text-to-image', body: e => ({prompt: e.prompt, resolution: e.res || '2k', aspect_ratio: e.aspect || '16:9', ...(e.negative ? {negative_prompt: e.negative} : {})})},
  kling: {path: 'kling-video/v2.5-turbo/pro/image-to-video', body: e => ({prompt: e.prompt, image_url: e.urls[0], ...(e.urls[1] ? {tail_image_url: e.urls[1]} : {}), duration: e.duration || 5, ...(e.negative ? {negative_prompt: e.negative} : {})})},
  raw: {path: null, body: e => ({prompt: e.prompt, ...(e.urls.length ? {image_urls: e.urls} : {})})},   // e.endpoint + e.extra
};

const auth = {Authorization: `Key ${ID}:${SECRET}`, 'Content-Type': 'application/json'};
const sleep = ms => new Promise(r => setTimeout(r, ms));
const mime = f => /\.png$/i.test(f) ? 'image/png' : /\.webp$/i.test(f) ? 'image/webp' : /\.mp4$/i.test(f) ? 'video/mp4' : 'image/jpeg';
const uploaded = new Map();

async function upload(file){
  if (uploaded.has(file)) return uploaded.get(file);
  const content_type = mime(file);
  const r = await fetch(`${API}/files/generate-upload-url`, {method: 'POST', headers: auth, body: JSON.stringify({content_type})});
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`envoi de ${file} refusé : ${r.status} ${JSON.stringify(j).slice(0, 300)}`);
  const put = await fetch(j.upload_url, {method: 'PUT', headers: {'Content-Type': content_type, ...(j.upload_headers || {})}, body: await fs.readFile(file)});
  if (!put.ok) throw new Error(`dépôt de ${file} refusé : ${put.status} ${(await put.text()).slice(0, 200)}`);
  uploaded.set(file, j.public_url); return j.public_url;
}

async function run(e){
  const M = MODELS[e.model]; if (!M) throw new Error(`modèle inconnu : ${e.model}`);
  e.urls = [];
  for (const f of e.refs || []) e.urls.push(await upload(f));
  const body = {...M.body(e), ...(e.extra || {})};
  const endpoint = e.endpoint || M.path;
  const r = await fetch(`${API}/${endpoint}`, {method: 'POST', headers: {...auth, 'Idempotency-Key': crypto.randomUUID()}, body: JSON.stringify(body)});
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`demande refusée : ${r.status} ${JSON.stringify(j).slice(0, 400)}`);
  const status = j.status_url || `${API}/requests/${j.request_id}/status`;
  for (let i = 0; i < 360; i++){
    await sleep(i < 6 ? 4000 : 8000);
    const s = await (await fetch(status, {headers: auth})).json().catch(() => ({}));
    if (s.status === 'completed'){
      const url = s.video?.url || s.images?.[0]?.url;
      if (!url) throw new Error(`terminé mais sans fichier : ${JSON.stringify(s).slice(0, 300)}`);
      const d = await fetch(url); const buf = Buffer.from(await d.arrayBuffer());
      const ct = d.headers.get('content-type') || '';
      const ext = s.video ? 'mp4' : /png/.test(ct) ? 'png' : /webp/.test(ct) ? 'webp' : 'jpg';
      await fs.writeFile(path.join(OUT, `${e.name}.${ext}`), buf);
      return `${ext}, ${Math.round(buf.length/1024)} Ko`;
    }
    if (['failed', 'nsfw', 'canceled'].includes(s.status)) throw new Error(`${s.status} : ${JSON.stringify(s.error || s).slice(0, 300)}`);
  }
  throw new Error('trop long, abandon');
}

if (!ID || !SECRET){
  console.log(`Clés Higgsfield incomplètes : HIGGSFIELD_KEY_ID ${ID ? 'présent' : 'ABSENT'} (${(ID || '').length} caractères), HIGGSFIELD_KEY_SECRET ${SECRET ? 'présent' : 'ABSENT'} (${(SECRET || '').length} caractères).`);
  process.exit(0);
}
await fs.mkdir(OUT, {recursive: true});
const list = JSON.parse(await fs.readFile('tools/hf-assets.json', 'utf8'));
const have = new Set((await fs.readdir(OUT)).map(f => f.replace(/\.[a-z0-9]+$/i, '')));
const todo = list.filter(e => (!ONLY.length || ONLY.includes(e.name)) && (FORCE || !have.has(e.name)));
console.log(`${todo.length} fichier(s) à créer`);
let fails = 0;
// plusieurs à la fois
const PAR = +process.env.PAR || 8;
for (let i = 0; i < todo.length; i += PAR){
  await Promise.all(todo.slice(i, i + PAR).map(async e => {
    try { console.log(`${e.name} : ok (${await run(e)})`); }
    catch (err){ fails++; console.log(`${e.name} : ÉCHEC — ${err.message}`); }
  }));
}
console.log(`Terminé, ${fails} échec(s).`);
