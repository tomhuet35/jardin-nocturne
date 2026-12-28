/* Sons de Lumi TD : tous les bruitages dans un seul fichier (avec la table de leurs positions)
   et cinq musiques en boucle, joués avec Web Audio. Rien ne sonne avant le premier geste
   (règle des navigateurs, surtout sur iPhone). Sons et musiques sont calculés par tools/sons/. */
const SND = (() => {
  const DIR = 'assets/audio/';
  const SPRITE_FILE = /*FICHIER*/'sons-v2.mp3'/*FIN*/;
  const SPRITE = /*SONS*/{"marker":0.2,"sounds":{"tap":[0.42,0.08],"back":[0.62,0.1],"open":[0.84,1.0],"error":[1.96,0.45],"pick":[2.53,0.45],"toggle":[3.1,0.2],"plant":[3.42,1.0],"move":[4.54,0.35],"upgrade":[5.01,1.2],"upgradeMax":[6.33,2.2],"sell":[8.65,0.8],"buy":[9.57,0.9],"waveStart":[10.59,1.4],"waveDone":[12.11,1.8],"dew":[14.03,0.7],"heal":[14.85,1.4],"leak":[16.37,0.7],"luciole":[17.19,0.18],"lanterne":[17.49,0.7],"lotus":[18.31,0.09],"bubble":[18.52,0.25],"gland":[18.89,0.35],"sniper":[19.36,0.2],"seedHit":[19.68,0.08],"nuage":[19.88,0.7],"prisme":[20.7,0.5],"etoile":[21.32,0.45],"starHit":[21.89,0.6],"thorn":[22.61,0.15],"frost":[22.88,0.9],"hit":[23.9,0.03],"pop":[24.05,0.4],"popBig":[24.57,0.8],"bark":[25.49,0.45],"split":[26.06,0.3],"gel":[26.48,1.2],"dim":[27.8,1.3],"bossAppear":[29.22,3.2],"bossDie":[32.54,3.0],"win":[35.66,3.4],"lose":[39.18,3.0],"star":[42.3,1.1],"reward":[43.52,0.9],"gift":[44.54,2.4],"mission":[47.06,1.5],"trophy":[48.68,1.8],"blip":[50.6,0.035],"rise":[50.755,2.4],"thunder":[53.275,3.0],"flash":[56.395,1.8],"smoke":[58.315,2.0],"joy":[60.435,3.4],"grillon":[63.955,0.7]}}/*FIN*/;
  const MUSIC = /*MUSIQUES*/{"menu":["musique-menu-v1.mp3",68.571429],"jardin":["musique-jardin-v1.mp3",73.846145],"etoiles":["musique-etoiles-v1.mp3",80.0],"boss":["musique-boss-v1.mp3",30.47619],"histoire":["musique-histoire-v1.mp3",53.333333]}/*FIN*/;   // nom : [fichier, durée exacte de la boucle en secondes]
  const XF = 2;          // chaque musique se termine par 2 s qui reprennent son début : on enchaîne en fondu dessus
  const VOL_SFX = .9, VOL_MUS = .3;
  // par son : écart minimum entre deux départs (s), voix en même temps, variation de hauteur (±), volume
  const RULE = {
    luciole: [.09, 2, .08, .75], hit: [.08, 2, .15, .65], thorn: [.06, 2, .1, 1], lotus: [.07, 2, .1, 1], bubble: [.07, 2, .12, 1],
    seedHit: [.06, 2, .1, 1], starHit: [.07, 2, .08, 1], lanterne: [.12, 2, .05, 1], gland: [.12, 2, .08, 1], sniper: [.08, 2, .06, 1],
    nuage: [.2, 2, .06, 1], prisme: [.08, 2, .06, 1], etoile: [.1, 2, .05, 1], frost: [.25, 1, .05, 1],
    pop: [.05, 4, .12, 1], popBig: [.12, 2, .08, 1], bark: [.15, 2, .1, 1], split: [.15, 2, .1, 1], gel: [.3, 1, 0, 1], dim: [1, 1, 0, 1], leak: [.2, 2, .05, 1],
    blip: [.06, 1, .12, .8], tap: [.04, 2, .03, 1], back: [.04, 2, .03, 1], toggle: [.05, 1, 0, 1], error: [.3, 1, 0, 1], pick: [.05, 1, .05, 1],
    plant: [.08, 2, .04, 1], move: [.08, 1, .05, 1], dew: [.06, 3, .1, 1], heal: [.2, 1, 0, 1], star: [0, 3, 0, 1], waveStart: [.5, 1, 0, 1],
  };
  const AC = window.AudioContext || window.webkitAudioContext;
  const opt = {sfx: true, music: true};
  let ctx = null, out = null, sfxBus = null, musBus = null, sprite = null, D = 0, loadP = null, unlocked = false;
  let want = null, playing = null, timer = null, ducked = false;
  const last = {}, live = {}, bufs = {}, pending = {}, used = [];

  function init(){
    if (ctx) return true;
    if (!AC) return false;
    try { ctx = new AC({latencyHint: 'interactive'}); } catch (e) { try { ctx = new AC(); } catch (e2) { return false; } }
    out = ctx.createDynamicsCompressor();   // garde-fou : beaucoup de sons d'un coup ne saturent pas
    out.threshold.value = -8; out.knee.value = 10; out.ratio.value = 4; out.attack.value = .003; out.release.value = .25;
    out.connect(ctx.destination);
    sfxBus = ctx.createGain(); sfxBus.gain.value = opt.sfx ? VOL_SFX : 0; sfxBus.connect(out);
    musBus = ctx.createGain(); musBus.gain.value = opt.music ? VOL_MUS : 0; musBus.connect(out);
    loadSprite();
    return true;
  }
  const decode = ab => new Promise((ok, ko) => { const p = ctx.decodeAudioData(ab, ok, ko); if (p && p.then) p.then(ok, ko); });
  const fetchBuf = f => fetch(DIR + f).then(r => { if (!r.ok) throw new Error(f); return r.arrayBuffer(); }).then(decode);
  function loadSprite(){
    if (loadP) return loadP;
    loadP = fetchBuf(SPRITE_FILE).then(b => {
      // repère placé au début du fichier : corrige le petit silence que certains décodeurs ajoutent devant
      const x = b.getChannelData(0), n = Math.min(x.length, Math.round(b.sampleRate*.6));
      for (let i = 0; i < n; i++) if (Math.abs(x[i]) > .45){ D = Math.max(0, Math.min(.1, i/b.sampleRate - SPRITE.marker)); break; }
      sprite = b;
    }).catch(() => { loadP = null; });
    return loadP;
  }
  function unlock(){
    if (!init()) return;
    if (ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => {});
    if (!unlocked){
      unlocked = true;
      const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, 22050); s.connect(ctx.destination); s.start(0);   // réveille la sortie audio (iPhone)
      if (want) setMusic(want, true);
    }
  }
  for (const ev of ['pointerdown', 'touchend', 'keydown', 'click']) addEventListener(ev, unlock, {capture: true, passive: true});
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend().catch(() => {}); else if (unlocked) ctx.resume().catch(() => {});
  });

  function play(name, o = {}){
    if (!opt.sfx || !ctx || !sprite || ctx.state !== 'running') return;
    const s = SPRITE.sounds[name]; if (!s) return;
    const R = RULE[name] || [.03, 4, 0, 1], now = ctx.currentTime;
    if (now - (last[name] ?? -9) < R[0]) return;
    const L = (live[name] || []).filter(e => e > now); if (L.length >= R[1]) return;
    last[name] = now;
    const rate = (o.rate || 1)*(1 + R[2]*(Math.random()*2 - 1));
    const src = ctx.createBufferSource(); src.buffer = sprite; src.playbackRate.value = rate;
    const g = ctx.createGain(); g.gain.value = (o.vol ?? 1)*R[3];
    src.connect(g);
    if (o.pan && ctx.createStereoPanner){ const p = ctx.createStereoPanner(); p.pan.value = Math.max(-.8, Math.min(.8, o.pan)); g.connect(p); p.connect(sfxBus); }
    else g.connect(sfxBus);
    const t = now + (o.delay || 0);
    src.start(t, s[0] + D, s[1]);
    L.push(t + s[1]/rate); live[name] = L;
  }

  // ——— musiques ———
  function touch(n){
    // pas plus de deux musiques décodées en mémoire (jamais celle qui joue)
    const i = used.indexOf(n); if (i >= 0) used.splice(i, 1); used.push(n);
    while (used.length > 2){
      const k = used.find(u => u !== n && !(playing && playing.name === u)); if (k === undefined) break;
      used.splice(used.indexOf(k), 1); delete bufs[k];
    }
  }
  function getTrack(n){
    if (bufs[n]){ touch(n); return Promise.resolve(bufs[n]); }
    return pending[n] || (pending[n] = fetchBuf(MUSIC[n][0]).then(b => { delete pending[n]; bufs[n] = b; touch(n); return b; })
      .catch(() => { delete pending[n]; return null; }));
  }
  function stopCur(fadeT){
    if (!playing) return;
    const p = playing, now = ctx.currentTime; playing = null; clearTimeout(timer);
    for (const v of p.voices){ try { v.g.gain.cancelScheduledValues(now); v.g.gain.setValueAtTime(v.g.gain.value, now); v.g.gain.linearRampToValueAtTime(0, now + fadeT); v.s.stop(now + fadeT + .05); } catch (e) {} }
  }
  function voice(p, t0){
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = bufs[p.name]; s.connect(g); g.connect(p.bus);
    s.start(t0); const v = {s, g, t0}; p.voices.push(v);
    p.voices = p.voices.filter(q => q.t0 > t0 - MUSIC[p.name][1] - XF - 1);
    return v;
  }
  function schedule(p){
    if (playing !== p) return;
    const L = MUSIC[p.name][1], now = ctx.currentTime;
    while (p.next - now < 4){
      // la boucle suivante part pile à la fin de la précédente ; les 2 s de recouvrement sont identiques, on les fond
      const prev = p.voices[p.voices.length - 1], t = p.next, v = voice(p, t);
      v.g.gain.setValueAtTime(0, t); v.g.gain.linearRampToValueAtTime(1, t + XF*.9);
      prev.g.gain.setValueAtTime(1, t); prev.g.gain.linearRampToValueAtTime(0, t + XF*.9); prev.s.stop(t + XF + .05);
      p.next = t + L;
    }
    timer = setTimeout(() => schedule(p), 1500);
  }
  function setMusic(name, force){
    if (!force && want === name) return;
    want = name;
    if (!ctx || !unlocked) return;
    if (playing && playing.name === name) return;
    stopCur(name ? 1.2 : .7);
    if (!name || !opt.music || !MUSIC[name]) return;
    getTrack(name).then(b => {
      if (!b || want !== name || (playing && playing.name === name) || !opt.music) return;
      const bus = ctx.createGain(); bus.connect(musBus);
      const p = {name, bus, voices: [], next: 0}; playing = p;
      const t0 = ctx.currentTime + .06, v = voice(p, t0);
      v.g.gain.setValueAtTime(0, t0); v.g.gain.linearRampToValueAtTime(1, t0 + 1.2);
      p.next = t0 + MUSIC[name][1];
      schedule(p);
    });
  }
  const musVol = () => opt.music ? VOL_MUS*(ducked ? .4 : 1) : 0;
  function duck(on){ ducked = !!on; if (ctx) musBus.gain.setTargetAtTime(musVol(), ctx.currentTime, .2); }
  function setOpts(o){
    Object.assign(opt, o);
    if (!ctx) return;
    sfxBus.gain.setTargetAtTime(opt.sfx ? VOL_SFX : 0, ctx.currentTime, .05);
    musBus.gain.setTargetAtTime(musVol(), ctx.currentTime, .15);
    if (!opt.music) stopCur(.4); else if (want && !playing) setMusic(want, true);
  }
  function preload(name){ if (ctx && unlocked && MUSIC[name] && opt.music) getTrack(name); }
  const state = () => ({ctx: ctx && ctx.state, sprite: !!sprite, delay: D, want, playing: playing && playing.name, loaded: Object.keys(bufs), voices: playing ? playing.voices.length : 0});
  return {play, music: setMusic, duck, setOpts, preload, unlock, state};
})();
