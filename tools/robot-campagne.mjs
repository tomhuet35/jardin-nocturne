// Robot joueur : joue des niveaux de campagne en accéléré et compte les cœurs perdus.
// usage : node bot.mjs '[[g,l],...]'   (sans argument : les 30 niveaux)
import { chromium } from '/home/claude/.npm-global/lib/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await b.newPage({ viewport: { width: 852, height: 393 } }); const errs = []; p.on('pageerror', e => errs.push(String(e)));
await p.addInitScript(() => { const seen = {}; for (let g = 0; g < 10; g++){ seen[g + '-intro'] = 1; } seen.tuto = 1; const _d = new Date(), _t = `${_d.getFullYear()}-${_d.getMonth() + 1}-${_d.getDate()}`; localStorage.setItem('jardin-nocturne-v1', JSON.stringify({gift:{n:1, last:_t}, camp:{}, best:{}, seen, stats:{}, trophies:{}, opts:{}, tips:{}})); });
await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(1500);
const TRACE = +(process.argv[3] || 0), SAVE = !!process.argv[4];
const levels = process.argv[2] ? JSON.parse(process.argv[2]) : Array.from({length:30}, (_, i) => [Math.floor(i/3), i%3]);

await p.evaluate(() => {
  const B = window.BOT = {};
  const dps = (t, L) => {
    if (!L) return 0;
    const hit = L.dmg || L.thorn || 0, bk = B.bark ? .5 + .5*Math.max(.5, 1 - 1/Math.max(hit, 1)) : 1;
    return dps0(t, L)*bk;
  };
  const dps0 = (t, L) => {
    if (t === 'tournesol') return 0;
    if (t === 'ronce') return L.thorn ? L.thorn*(L.thorns || 1)/(L.rate || 1) : 0;
    if (t === 'gland') return L.dmg ? L.dmg*3/L.rate : 0;
    if (t === 'nuage') return (L.dmg || 0)*2/L.rate;
    if (t === 'lanterne') return L.dmg*Math.min(L.max, 3)/L.rate;
    if (t === 'etoile') return L.dmg*L.stars*(L.splash ? 1.5 : 1)/L.rate;
    if (t === 'prisme') return L.dmg*L.beams/L.rate;
    if (t === 'lotus') return L.dmg*(L.splash ? 1.6 : 1)/L.rate;
    if (t === 'sniper') return L.dmg/L.rate;
    return L.dmg*(L.shots || 1)*(L.chain ? 1 + L.chain*.5 : 1)/L.rate;
  };
  B.init = () => {
    const S = JN.S, M = JN.MAP, W = JN.W, H = JN.H;
    B.smp = [];
    M.routes.forEach((r, ri) => { for (let d = 0; d < r.len; d += 6){ const [x, y] = JN.posAt(d, ri); if (x > 0 && x < W && y > -10 && y < H + 10) B.smp.push({x, y, w: ri === M.airI ? .6 : 1}); } });
    B.grid = []; for (let x = 18; x < W - 16; x += 9) for (let y = 6; y < H + 10; y += 9) B.grid.push([x, y]);
    B.veil = S.pool.includes('voilee'); B.bark = S.pool.includes('ecorce');
  };
  const lit = s => JN.S.plants.some(q => q.type === 'lanterne' && Math.hypot(q.x - s.x, q.y - s.y) <= JN.lv(q).range);
  const cov = (x, y, r, t) => { let c = 0; for (const s of B.smp){ const d = Math.hypot(s.x - x, s.y - y); if (d <= r && (t !== 'sniper' || d >= 85)) c += s.w*(B.veil && t !== 'lanterne' && lit(s) ? 1.6 : 1); } return t === 'sniper' ? Math.min(c, 70) : c; };
  const best = (t, r) => { let bx = null, bc = 0; for (const [x, y] of B.grid){ if (JN.invalid(x, y, t)) continue; const c = cov(x, y, r, t); if (c > bc){ bc = c; bx = [x, y]; } } return bx && {x:bx[0], y:bx[1], c:bc}; };
  B.build = () => {
    const S = JN.S;
    for (let guard = 0; guard < 40; guard++){
      const opts = [];
      const has = t => S.plants.some(q => q.type === t);
      for (const t of S.allowed){
        const cost = JN.plantCost(t), L = PLANTS[t].base[0];
        if ((!B.save && cost > S.gold) || t === 'tournesol') continue;
        let v;
        if ((t === 'etoile' || t === 'sniper') && S.plants.length < 6) continue; if (t === 'lanterne' && B.veil) v = has('lanterne') ? (S.plants.length >= 5 && S.plants.filter(q => q.type === 'lanterne').length < 2 ? 50 : null) : 1e9;
        else if (t === 'ronce') v = !has('ronce') && S.plants.length >= 2 ? 1e8 : (S.plants.filter(q => q.type === 'ronce').length < 2 && S.plants.length >= 7 ? 1e7 : null);
        else if (t === 'gland') v = null;
        else v = 'dps';
        if (v === null) continue;
        const pos = best(t, L.range); if (!pos) continue;
        opts.push({k:'new', t, pos, cost, v: v === 'dps' ? dps(t, L)*pos.c/cost : v});
      }
      for (const q of S.plants){
        const cards = JN.cards(q); const cur = JN.lv(q);
        cards.forEach((o, i) => {
          if (!o || o.state !== 'buy' || (!B.save && o.L.cost > S.gold)) return;
          const c0 = cov(q.x, q.y, cur.range, q.type), c1 = cov(q.x, q.y, o.L.range, q.type);
          let v = (dps(q.type, o.L)*c1 - dps(q.type, cur)*c0)/o.L.cost;
          if (q.type === 'ronce') v = .4*c1/o.L.cost;
          if (q.type === 'lanterne') v = Math.max(v, .3*c1/o.L.cost);
          opts.push({k:'up', q, i, cost:o.L.cost, v});
        });
      }
      if (!opts.length) return;
      opts.sort((a, b) => b.v - a.v); const o = opts[0];
      if (B.trace && S.wave === B.trace) B.log.push(opts.slice(0, 4).map(o => (o.k === 'new' ? 'new ' + o.t : 'up ' + o.q.type + o.q.level + '/' + o.i) + ' ' + o.cost + ' v' + o.v.toFixed(3)).join(' | ') + ' || or ' + S.gold);
      if (o.v <= 0 || o.cost > S.gold) return;
      if (o.k === 'new'){ if (!JN.place(o.t, o.pos.x, o.pos.y)) return; }
      else if (!JN.up(o.q, o.i)) return;
    }
  };
  // joue une vague complète ; renvoie l'état
  B.wave = () => {
    const S = JN.S; B.build(); JN.startWave();
    let t = 0, tb = 0;
    while (S.state === 'wave' && !S.over && t < 400){ JN.step(.05); t += .05; tb += .05; if (tb > 1){ tb = 0; B.build(); } }
    return {wave:S.wave, lives:S.lives, over:S.over, gold:S.gold, plants:S.plants.length};
  };
});

for (const [g, l] of levels){
  await p.evaluate(([g, l]) => { JN.play(g, l); }, [g, l]); await p.waitForTimeout(400);
  await p.evaluate(t => { JN.S.speed = 1; BOT.init(); BOT.trace = t[0]; BOT.save = t[1]; BOT.log = []; }, [TRACE, SAVE]);
  const total = await p.evaluate(() => JN.S.total);
  const log = [];
  let r;
  for (let w = 0; w < total + 2; w++){
    r = await p.evaluate(() => BOT.wave());
    log.push(20 - r.lives);
    if (r.over || r.wave >= total) break;
  }
  const S = await p.evaluate(() => ({lives:JN.S.lives, max:JN.S.maxLives, wave:JN.S.wave, total:JN.S.total, won:JN.S.lives > 0 && JN.S.wave >= JN.S.total, plants:JN.S.plants.map(q => q.type.slice(0, 2) + q.level).join(' ')}));
  // vague où chaque cœur a été perdu
  const lost = []; let prev = 0; log.forEach((v, i) => { if (v > prev) lost.push(`v${i + 1}:-${v - prev}`); prev = v; });
  if (TRACE) console.log((await p.evaluate(() => BOT.log)).slice(0, 12).join('\n'));
  console.log(`niveau ${g*3 + l + 1}`.padEnd(10), S.won ? 'gagné' : 'PERDU', `cœurs ${S.lives}/${S.max}`, `vagues ${S.wave}/${S.total}`, lost.join(' ') || '—', '|', S.plants);
}
console.log('erreurs', errs.length ? errs.slice(0, 3) : 0); await b.close();
