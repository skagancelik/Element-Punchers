// Ekranlar, girdi, oyun döngüsü, dövüş göstergeleri ve kamera sahneleri.
(function (g) {
  const EP = g.EP, B = EP.B, V = EP.view, TAU = Math.PI * 2, S = Math.sin, C = Math.cos, PX = EP.PX, wx = EP.wx;
  const $ = (id) => document.getElementById(id), game = $('game'), ui = $('ui'), cx = ui.getContext('2d');
  const calm = g.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), up = (s) => s.toLocaleUpperCase('tr'), out3 = (k) => 1 - Math.pow(1 - cl(k), 3);

  // --- kayıt ---
  let save = { lv: 1, snd: true, mus: true, keys: true, q: 1, vol: { m: 1, e: 1, s: 1 }, ders: {} };
  try { save = Object.assign(save, JSON.parse(localStorage.getItem('element-punchers') || '{}')); } catch (e) { /* kayıt yoksa varsayılan */ }
  const store = () => { try { localStorage.setItem('element-punchers', JSON.stringify(save)); } catch (e) { /* gizli pencerede olmayabilir */ } };

  // --- girdi ---
  // Üst sıra normal vuruşlar, altı tek tuşla özel hareketler. Tek başına oynarken yön okları sağ elde, iki kişide 1. oyuncu WASD kullanır
  const ACTS = [B.P, B.K, B.E, B.SIG, B.BOND, B.MOVE, B.ANTI, B.S, B.TUT], MOVE4 = [B.U, B.L, B.D, B.R], ARROWS = ['ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'], WASD = ['KeyW', 'KeyA', 'KeyS', 'KeyD'];
  const layout = (dir, acts) => ({ dir, acts: [...acts], map: Object.fromEntries([...dir.map((k, i) => [k, MOVE4[i]]), ...[...acts].map((k, i) => ['Key' + k, ACTS[i]])]) });
  const SOLO = [layout(ARROWS, 'QWEASDZXC')], DUO = [layout(WASD, 'RTYFGHVBC'), layout(ARROWS, 'IOPJKLNMU')];
  SOLO[0].map.Space = DUO[0].map.Space = B.S; [4, 5, 6, 1, 2, 3, 'Decimal', 0, 7].forEach((k, i) => (DUO[1].map['Numpad' + k] = ACTS[i]));
  const hands = () => (state.kind === 'two' ? DUO : SOLO), bit = (i, k) => (hands()[i] && hands()[i].map[k]) || 0;
  const down = new Set(); let tap = [0, 0], touch = 0, click = [0, 0];
  addEventListener('keydown', (e) => {
    EP.audio.init();
    if (state.mode === 'load') return;
    if (state.mode === 'fight' && !state.paused) {
      const two = state.kind === 'two'; if (bit(0, e.code) || bit(1, e.code)) e.preventDefault();
      if (!e.repeat) { down.add(e.code); tap[0] |= bit(0, e.code); tap[1] |= bit(1, e.code); }
      if (e.code === 'Escape' || (e.code === 'KeyP' && !two)) pause(); else if (e.code === 'KeyT' && !two && !e.repeat) { if (keyable()) $('keysBtn').click(); } else if (state.kind === 'demo' && e.code === 'Enter' && !e.repeat) go('restart');
    } else if (e.code === 'Escape') { state.paused && show.cur === 'pause' ? go('resume') : go(show.cur === 'result' ? 'select' : show.cur === 'select' ? 'title' : show.cur === 'title' ? '' : 'back'); }
    else if (e.code.startsWith('Arrow')) arrows(e);
  });
  addEventListener('keyup', (e) => down.delete(e.code));
  addEventListener('blur', () => { down.clear(); if (state.mode === 'fight' && !state.paused && state.kind !== 'demo') pause(); });
  function pads(i) {
    const p = navigator.getGamepads ? navigator.getGamepads()[i] : null; if (!p) return 0;
    const b = (n) => p.buttons[n] && p.buttons[n].pressed, x = p.axes[0] || 0, y = p.axes[1] || 0;
    return (x < -0.4 || b(14) ? B.L : 0) | (x > 0.4 || b(15) ? B.R : 0) | (y < -0.5 || b(12) ? B.U : 0) | (y > 0.5 || b(13) ? B.D : 0) | (b(2) ? B.P : 0) | (b(0) ? B.K : 0) | (b(3) || b(1) ? B.E : 0) | (b(5) ? B.S : 0) | (b(7) ? B.TUT : 0) | (b(10) || b(11) ? B.ANTI : 0) | (b(4) ? B.SIG : 0) | (b(6) ? B.BOND : 0);
  }
  function inputs(two) {
    let l = tap[0], r = tap[1]; tap = [0, 0];
    for (const k of down) { l |= bit(0, k); r |= bit(1, k); }
    l |= click[0]; r |= click[1]; return two ? [l | pads(0) | touch, r | pads(1)] : [l | pads(0) | touch, 0];
  }
  // dokunmatik: parmağın yakınındaki her tuş basılır, iki tuşun arasına dokununca ikisi birden çıkar
  const pad = $('pad'), fingers = new Map(), coarse = (V.dokun = !!(g.matchMedia && matchMedia('(pointer: coarse)').matches));
  game.classList.toggle('touch', coarse);
  function padUpdate(lift) {
    touch = 0; const hit = new Set(), L = [...pad.querySelectorAll('i')].map((el) => ({ el, q: el.getBoundingClientRect(), duo: el.parentNode.id === 'duo' }));
    for (const f of fingers.values()) {
      const D = L.map((k) => ({ ...k, d: Math.hypot(f.x - k.q.left - k.q.width / 2, f.y - k.q.top - k.q.height / 2) })).sort((a, b) => a.d - b.d), n = D[0]; if (!n || n.d > 46) continue;
      if (n.duo || n.el.dataset.b === '128') { hit.add(n.el); continue; } // özel hareket ve süper tek başına basılır
      for (const k of D) if (!k.duo && k.el.dataset.b !== '128' && k.d < 42) hit.add(k.el);
    }
    for (const { el } of L) { const on = hit.has(el); el.classList.toggle('on', on); if (on) touch |= +el.dataset.b; }
    if (!lift) tap[0] |= touch; // iki kare arasına sığan kısa dokunuşlar kaybolmasın
  }
  for (const t of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) pad.addEventListener(t, (e) => {
    e.preventDefault(); if (t === 'pointerdown') { EP.audio.init(); fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); } else if (t === 'pointermove') { if (fingers.has(e.pointerId)) fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); } else fingers.delete(e.pointerId);
    padUpdate(t === 'pointerup' || t === 'pointercancel');
  });

  // Ekrandaki tuşlar: masaüstünde hangi tuşun ne yaptığını gösterir, fareyle de basılır
  const keys = $('keys'), mice = new Map(), keyable = () => !coarse && state.mode === 'fight' && state.kind !== 'demo';
  // özel hareketler: [ad, tuş], olmayan yuva atlanır
  const pairs = (i) => [['sig', B.SIG], ['bond', B.BOND], ['move', B.MOVE], ['anti', B.ANTI]].flatMap(([k, b]) => { const m = EP.moves[state.sel[i]][k]; return m ? [[m.n, b]] : []; });
  function buildKeys() {
    $('keysBtn').textContent = state.kind === 'two' ? 'Tuşlar' : 'Tuşlar (T)';
    $('keysBtn').hidden = !keyable(); keys.hidden = !keyable() || !save.keys; releaseKeys(); if (keys.hidden) { keys.innerHTML = ''; return; }
    const NAME = { KeyW: 'W', KeyA: 'A', KeyS: 'S', KeyD: 'D', ArrowUp: '↑', ArrowLeft: '←', ArrowDown: '↓', ArrowRight: '→' };
    keys.innerHTML = hands().map((H, i) => {
      const key = (b, k, n, c) => `<i data-p="${i}" data-b="${b}" class="${c || ''}"><b>${k}</b>${n ? `<small>${n}</small>` : ''}</i>`, at = (b) => H.acts[ACTS.indexOf(b)], L = pairs(i);
      const dir = `<div class="dir">${H.dir.map((k, n) => key(MOVE4[n], NAME[k])).join('')}</div>`;
      const act = `<div class="act">${key(B.P, at(B.P), 'Yumruk', 'y')}${key(B.K, at(B.K), 'Tekme', 't')}${key(B.E, at(B.E), 'Taş', 'e')}${L.map(([n, b]) => key(b, at(b), n, 'cb')).join('')}${key(B.S, at(B.S), 'Süper', 's')}${key(B.TUT, at(B.TUT), 'Karşılama', 'k')}</div>`;
      return `<div class="set${i ? ' p2' : ''}">${H.dir === WASD ? dir + act : act + dir}</div>`;
    }).join('');
  }
  function mouseKeys() { click = [0, 0]; for (const el of mice.values()) if (el) click[el.dataset.p] |= +el.dataset.b; tap[0] |= click[0]; tap[1] |= click[1]; }
  function releaseKeys() { mice.clear(); click = [0, 0]; }
  keys.addEventListener('pointerdown', (e) => { const el = e.target.closest('[data-b]'); if (!el || e.button) return; e.preventDefault(); EP.audio.init(); if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId); mice.set(e.pointerId, el); mouseKeys(); });
  // basılı tutarken yandaki yön tuşuna kaydırılabilir
  addEventListener('pointermove', (e) => { if (!mice.has(e.pointerId)) return; const t = document.elementFromPoint(e.clientX, e.clientY), el = t && t.closest('#keys [data-b]'); if (el !== mice.get(e.pointerId)) { mice.set(e.pointerId, el); mouseKeys(); } });
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, (e) => { if (mice.delete(e.pointerId)) { const old = tap.slice(); mouseKeys(); tap = old; } });
  function lightKeys(m) { for (const el of keys.querySelectorAll('i')) { const b = +el.dataset.b, i = +el.dataset.p; el.classList.toggle('on', (m[i] & b) === b); if (b === B.S) el.classList.toggle('full', s.f[i].bar >= 100); } }

  pad.addEventListener('contextmenu', (e) => e.preventDefault());
  const showPad = () => { pad.hidden = !coarse || state.kind === 'demo'; $('duo').innerHTML = [...pairs(0), ['Karşıla', B.TUT]].map(([n, b], i) => `<i data-b="${b}" style="--x:${i}"><span>${n}</span></i>`).join(''); };
  const full = $('fullBtn'); full.hidden = !coarse || !document.fullscreenEnabled; full.onclick = () => { const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); if (p) p.catch(() => (full.hidden = true)); };

  // --- ekranlar ---
  const state = (EP.state = { mode: 'load', kind: 'cpu', sel: ['C', 'O'], turn: 0, stage: 0, paused: false, t: 0 });
  const show = (id) => { for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== id; show.cur = id; game.dataset.screen = id; };
  let trail = [], busy = false;
  const open = (id) => { trail.push(show.cur); show(id); const b = $(id).querySelector('button.main, button'); if (b && !coarse) b.focus({ preventScroll: true }); };
  // Çapraz perde: ekran değişirken kapanır, iş bitince açılır
  const wait = (ms) => new Promise((r) => setTimeout(r, ms)), paint = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
  let perde = false; // perde kapalıyken sahne çizilmez, bütün güç yüklemeye kalır
  async function wipe(fn) { if (busy) return; busy = true; const w = $('wipe'); EP.audio.play('whiffBig'); w.className = 'in'; await wait(calm ? 60 : 340); perde = true; if (fn !== openTitle) { const im = setTimeout(() => w.classList.add('bekle'), 500); await EP.hepsi; await Promise.race([EP.mekanYukle(fn === startFight ? state.stage : 0).catch(() => {}), wait(12000)]); clearTimeout(im); } perde = false; await paint(); try { fn(); } finally { await paint(); await paint(); w.className = 'out'; busy = false; } await wait(420); if (!busy) w.className = ''; }
  function arrows(e) {
    const L = [...$(show.cur).querySelectorAll('button')].filter((b) => b.offsetParent), a = document.activeElement; if (!L.length) return; e.preventDefault();
    if (!L.includes(a)) { L[0].focus(); return; }
    const r = a.getBoundingClientRect(), dx = e.code === 'ArrowRight' ? 1 : e.code === 'ArrowLeft' ? -1 : 0, dy = e.code === 'ArrowDown' ? 1 : e.code === 'ArrowUp' ? -1 : 0; let best = null, bd = 1e9;
    for (const b of L) { if (b === a) continue; const q = b.getBoundingClientRect(), x = q.left + q.width / 2 - r.left - r.width / 2, y = q.top + q.height / 2 - r.top - r.height / 2, f = x * dx + y * dy, s = Math.abs(x * dy) + Math.abs(y * dx); if (f > 8 && f + s * 2 < bd) { bd = f + s * 2; best = b; } }
    if (best) { best.focus(); EP.audio.play('ui'); }
  }
  function go(id) {
    switch (id) {
      case 'title': wipe(openTitle); break;
      case 'cpu': case 'cup': case 'two': case 'train': state.kind = id; wipe(openSelect); break;
      case 'demo': state.kind = id; wipe(nextDemo); break;
      case 'select': wipe(openSelect); break;
      case 'help': renderHelp(); open('help'); break;
      case 'sound': renderSound(); open('sound'); break;
      case 'moves': renderMoves(state.sel[0]); open('moves'); break;
      case 'back': show(trail.pop() || 'title'); break;
      case 'resume': state.paused = false; show(''); $('ant').hidden = state.kind !== 'train'; showPad(); buildKeys(); tap = [0, 0]; last = performance.now(); break;
      case 'restart': wipe(state.kind === 'demo' ? nextDemo : startFight); break;
    }
  }
  document.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; EP.audio.init(); EP.audio.play(b.classList.contains('main') ? 'ok' : b.dataset.el ? 'pick' : 'ui'); if (b.dataset.go) go(b.dataset.go); });
  document.addEventListener('pointerover', (e) => { const b = e.target.closest && e.target.closest('button'); if (b && b !== document.activeElement && e.pointerType === 'mouse' && !b.closest('#tools')) EP.audio.play('ui'); });
  function pause() { state.paused = true; down.clear(); fingers.clear(); padUpdate(true); releaseKeys(); keys.hidden = pad.hidden = true; trail = []; $('ant').hidden = true; $('againBtn').textContent = state.kind === 'demo' ? 'Sıradaki maç' : 'Baştan başla'; open('pause'); }
  $('pauseBtn').onclick = () => (state.paused ? go('resume') : pause());
  function toggles() { $('sndBtn').setAttribute('aria-pressed', save.snd); $('musBtn').setAttribute('aria-pressed', save.mus); $('keysBtn').setAttribute('aria-pressed', save.keys); EP.audio.setOn(save.snd); EP.audio.music = save.mus; Object.assign(EP.audio.vol, save.vol); }
  $('sndBtn').onclick = () => { save.snd = !save.snd; toggles(); store(); }; $('musBtn').onclick = () => { save.mus = !save.mus; toggles(); store(); };
  $('keysBtn').onclick = () => { save.keys = !save.keys; toggles(); store(); buildKeys(); $('keysBtn').blur(); };
  // ses düzeyleri: her kaydırmada o türden kısa bir örnek çalar
  const SES = [['m', 'Müzik'], ['e', 'Vuruş ve efektler'], ['s', 'Dövüşçülerin sesi']];
  function renderSound() { $('soundBody').innerHTML = SES.map(([k, n]) => `<label><span>${n}</span><input type="range" min="0" max="100" step="5" data-vol="${k}" value="${Math.round(save.vol[k] * 100)}"><output>${Math.round(save.vol[k] * 100)}</output></label>`).join('') + '<small>Pirit modelindeki atlet Elvaerwyn, bot Mindfront (CC BY 4.0, creativecommons.org/licenses/by/4.0), ikisi de değiştirildi. Gövde: MakeHuman (CC0).</small>'; }
  $('soundBody').addEventListener('input', (e) => { const k = e.target.dataset.vol; if (!k) return; save.vol[k] = EP.audio.vol[k] = e.target.value / 100; e.target.nextElementSibling.textContent = e.target.value; store(); });
  $('soundBody').addEventListener('change', (e) => { const k = e.target.dataset.vol; if (k === 'e') EP.audio.play('jab', 0); else if (k === 's') EP.audio.sample(state.sel[0]); });
  const leaveFight = () => { $('ant').hidden = true; keys.hidden = $('keysBtn').hidden = true; releaseKeys(); trail = []; state.paused = false; game.classList.remove('fight'); pad.hidden = true; $('pauseBtn').hidden = true; V.superBy = null; V.fx.clear(); EP.audio.song('menu'); };

  // --- menülerdeki dövüşçüler ---
  const doll = (id, i, x) => ({ id, i, x: 620 + x / PX, y: 0, vx: 0, vy: 0, face: i ? -1 : 1, st: 'idle', t: 0, bar: 70, stored: 0, move: null, charge: 0, float: 0, hideE: false });
  let dolls = [], port = {}, titleT = 0, pairN = 0;
  const cast = (a, b, gap) => { dolls = [doll(a, 0, -gap), doll(b, 1, gap)]; V.setActors([{ id: a }, { id: b, alt: a === b }]); };
  const PAIRS = [['C', 'Ne'], ['Fe', 'O'], ['H', 'Cl'], ['Na', 'He']];
  // Açılış ekranı: her çift için üç kamera planı, sonra sıradaki çift
  const wide = () => cv.clientWidth > cv.clientHeight * 1.15, cv = $('gl');
  const SHOTS = [
    (k) => ({ x: 0.6 - k * 0.5, y: 0.62, z: 4.7 - k * 0.35, tx: -1.0, ty: 1.02, tz: 0, fov: 30, roll: -0.035 }),
    (k) => ({ x: -1.35 + k * 0.4, y: 1.5, z: 2.1, tx: -1.35, ty: 1.42, tz: 0, fov: 30, roll: 0.04 }),
    (k) => ({ x: 0.3 + k * 0.45, y: 1.36, z: 2.15, tx: -0.02, ty: 1.4, tz: 0, fov: 30, roll: -0.04 }),
  ];
  function openTitle() { leaveFight(); state.mode = 'title'; V.setArena(2); nextPair(0); show('title'); if (!coarse) $('title').querySelector('.main').focus({ preventScroll: true }); }
  function nextPair(n) { pairN = n % PAIRS.length; if (!EP.ready) pairN = 0; // ötekiler daha yükleniyor
    const [a, b] = PAIRS[pairN]; cast(a, b, 0.82); titleT = 0; accent(a); }
  let hot = '#ff3b2f'; const accent = (id) => { hot = EP.cast[id].glow; game.style.setProperty('--c', hot); };
  function titleShot() {
    const L = 330, n = Math.floor(titleT / L), k = (titleT % L) / L; if (n > 2) { nextPair(pairN + 1); V.flash(0.5, '#ffffff'); return titleShot(); }
    const q = SHOTS[n](k); if (!wide()) { q.tx += n === 0 ? 0.62 : n === 1 ? 0.55 : 0.85; q.x += 0.5; q.z *= n ? 2.2 : 2.3; q.ty -= 0.35; } return q;
  }

  // --- seçim ---
  $('grid').innerHTML = EP.order.map((id) => `<button data-el="${id}" style="--g:${EP.cast[id].glow}" aria-label="${EP.info[id].name}"><canvas width="240" height="300"></canvas><b>${EP.info[id].name}</b></button>`).join('');
  $('grid').onclick = (e) => {
    const b = e.target.closest('[data-el]'); if (!b) return; const i = state.turn; state.sel[i] = b.dataset.el; if (state.kind !== 'cup') state.turn = 1 - i; renderSelect(); dolls[i].st = 'win'; dolls[i].t = 0; const q = V.actors[i], x = q.root.position.x; V.fx.ring(x || dolls[i].x, 1, -0.3, EP.cast[dolls[i].id].glow, 0.3, 2.2, 24); V.fx.gring(wx(dolls[i].x), EP.cast[dolls[i].id].glow, 2, 26);
  };
  function openSelect() { leaveFight(); state.mode = 'select'; state.turn = 0; state.cup = null; V.setArena(state.stage); show('select'); renderSelect(); V.snap(selShot()); const b = $('grid').querySelector(`[data-el="${state.sel[0]}"]`); if (b && !coarse) b.focus({ preventScroll: true }); }
  const selShot = () => { const a = cv.clientWidth / Math.max(1, cv.clientHeight), z = a > 1.15 ? 5.2 : 8.6, w = S(state.t * 0.006) * 0.16; return { x: w, y: 1.12, z, tx: 0, ty: a > 1.15 ? 0.62 : 0.15, tz: 0, fov: 30, roll: 0 }; };
  function card(i) {
    const id = state.sel[i], alt = i && id === state.sel[0], I = EP.info[id], who = state.kind === 'two' ? `${i + 1}. oyuncu` : i ? (state.kind === 'train' ? 'Eş' : 'Rakip') : 'Sen';
    if (i && state.kind === 'cup') return `<span class="who">Turnuva</span><h3>Yedi rakip</h3><p class="ttl">Tek kupa</p><p>Kalan yedi taşı sırayla yen. Her rakip bir öncekinden ustadır.</p>`;
    return `<span class="who">${who}</span><h3>${alt ? I.alt : I.name}</h3><p class="ttl">${I.title}</p><dl>${['Hız', 'Güç', 'Menzil', 'Gard'].map((n, k) => `<dt>${n}</dt><dd style="--v:${I.pw[k]}"><i></i></dd>`).join('')}</dl><p>${I.style}. ${I.weak}.</p><button data-mv="${id}">Hamleleri</button>`;
  }
  function renderSelect() {
    const two = state.kind === 'two', cup = state.kind === 'cup', w = wide(), gap = w ? Math.min(0.98, 0.58 * cv.clientWidth / Math.max(1, cv.clientHeight)) : 0.86;
    $('selTitle').textContent = cup ? 'Dövüşçünü seç' : two ? `${state.turn + 1}. oyuncu seçiyor` : state.turn ? 'Rakibini seç' : 'Dövüşçünü seç'; cast(state.sel[0], state.sel[1], gap); if (cup) { V.actors[1].visible(false); dolls[1].hideE = true; } accent(state.sel[0]); game.style.setProperty('--c2', cup ? '#ffffff' : EP.cast[state.sel[1]].glow);
    for (const i of [0, 1]) $('card' + i).innerHTML = card(i);
    for (const b of $('grid').children) { b.classList.toggle('p0', b.dataset.el === state.sel[0]); b.classList.toggle('p1', !cup && b.dataset.el === state.sel[1]); }
    $('opts').innerHTML = two || cup || state.kind === 'train' ? '' : ['Kolay', 'Normal', 'Zor'].map((n, i) => `<button class="opt" data-lv="${i}" aria-pressed="${save.lv === i}">${n}</button>`).join('');
    $('stages').innerHTML = cup ? '' : EP.stages.map((s, i) => `<button class="opt" data-st="${i}" aria-pressed="${state.stage === i}">${s.name}</button>`).join('');
    $('startBtn').textContent = cup ? 'Turnuvaya başla' : state.kind === 'train' ? 'Antrenmana başla' : 'Dövüş';
  }
  $('select').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.lv) { save.lv = +b.dataset.lv; store(); renderSelect(); } else if (b.dataset.st) { state.stage = +b.dataset.st; V.flash(0.6, '#ffffff'); V.setArena(state.stage); renderSelect(); } else if (b.dataset.mv) { renderMoves(b.dataset.mv); open('moves'); }
  });
  $('startBtn').onclick = () => {
    if (state.kind === 'cup') { const r = EP.order.filter((x) => x !== state.sel[0]).sort(() => Math.random() - 0.5); state.cup = { r, n: 0 }; }
    wipe(startFight);
  };

  // --- yardım ve hamleler ---
  const keyOf = (slot) => (coarse ? [] : (state.kind === 'two' ? DUO : SOLO).map((H) => H.acts[{ sig: 3, bond: 4, move: 5, anti: 6, super: 7, tut: 8, P: 0, K: 1, E: 2 }[slot]])).map((k) => `<kbd>${k}</kbd>`).join(' ');
  function renderMoves(id) {
    const I = EP.info[id], ek = { sig: 'Hikaye hareketi', move: 'Hikaye hareketi' }; $('movesTitle').textContent = I.name;
    $('movesPick').innerHTML = EP.order.map((k) => `<button class="opt" data-m="${k}" aria-pressed="${k === id}">${EP.info[k].name}</button>`).join('');
    $('movesBody').innerHTML = `<p class="hik">${I.hikaye}</p>` + ['sig', 'bond', 'move', 'anti', 'super'].map((s) => { const m = EP.moves[id][s]; const [a, b] = EP.moveText[id][s]; return `<div class="mv ${s}"><div><h3>${m.n}</h3><div class="keys">${keyOf(s)}</div>${ek[s] ? `<small>${ek[s]}</small>` : ''}</div><div><p>${s === 'super' ? 'Bar doluyken. ' : ''}${a}</p><p class="f">${b}</p></div></div>`; }).join('') + `<h3 class="ara">Herkesin yapabildikleri</h3>` + EP.herkes.map(([n, t, a]) => `<div class="mv"><div><h3>${n}</h3><div class="keys">${t.map((k) => (k === 'hava' ? '<em>Zıplarken</em>' : coarse ? `<em>${{ sig: 'Atış', E: 'Taş', bond: 'Tutuş', tut: 'Karşıla' }[k]}</em>` : keyOf(k))).join(' ')}</div></div><div><p>${a}</p></div></div>`).join('');
  }
  $('movesPick').onclick = (e) => { const b = e.target.closest('[data-m]'); if (b) renderMoves(b.dataset.m); };
  function renderHelp() {
    const row = (n, k) => `<dt>${n}</dt><dd>${k.map((x) => `<kbd>${x}</kbd>`).join('')}</dd>`;
    const cols = coarse ? `<div><h3>Dokunarak oyna</h3><ul class="thumbs"><li>Sol başparmak yön tuşlarında: yürü, zıpla, eğil. İki okun arasına basınca çapraz gider.</li><li>Sağ başparmak Yumruk, Tekme, Taş ve Süper’de.</li><li>Özel hareketlerin her birinin adı yazan düğmesi var, tek dokunuşla çıkar.</li><li>Süper düğmesi barın dolunca kırmızı yanar.</li><li>Telefon dik de yan da tutulabilir.</li></ul></div>` : `
      <div><h3>Tek başına</h3><dl>${row('Yürü, zıpla, eğil', ['←', '→', '↑', '↓'])}${row('Yumruk, Tekme, Taş', ['Q', 'W', 'E'])}${row('Atış', ['A'])}${row('Tutup fırlatma', ['S'])}${row('Hikaye hareketi', ['D'])}${row('Yükselen vuruş', ['Z'])}${row('Karşılama', ['C'])}${row('Süper', ['X', 'Boşluk'])}</dl><p class="note">Dövüşte T tuşu ekrandaki tuşları açıp kapatır, onlara fareyle de basabilirsin. Oyun kolu da takabilirsin.</p></div>
      <div><h3>İki kişi</h3><dl>${row('1. yürü, zıpla, eğil', ['A', 'D', 'W', 'S'])}${row('1. normal vuruşlar', ['R', 'T', 'Y'])}${row('1. özel hareketler', ['F', 'G', 'H', 'V'])}${row('1. süper, karşılama', ['B', 'C'])}${row('2. yürü, zıpla, eğil', ['←', '→', '↑', '↓'])}${row('2. normal vuruşlar', ['I', 'O', 'P'])}${row('2. özel hareketler', ['J', 'K', 'L', 'N'])}${row('2. süper, karşılama', ['M', 'U'])}</dl></div>`;
    $('helpBody').innerHTML = `<div class="cols">${cols}
      <div><h3>Ayakta kalmak için</h3><ul><li>Gard almak için rakipten uzağa doğru bas.</li><li>Tutma gardı deler. Tutulduğun an Tutuş tuşuna basarsan kurtulursun.</li><li>Çelme gibi alçak vuruşlar yalnızca eğilerek, havadan gelenler yalnızca ayakta durdurulur.</li><li>Zıplarken de her tuş çalışır: atış çapraz iner, Taş Vuruşu dalar, Tutuş havada kapar.</li><li>Karşılama vuruşu ve atışı geri çevirir, ama tutuşa açıktır.</li><li>Rakibin tepesine inersen üstünde durursun. Senin tepene çıkarsa Tutuşla yakala.</li><li>Taş Vuruşu yavaştır ama gardı çabuk kırar.</li><li>Vurdukça ve darbe yedikçe alttaki süper barı dolar. Dolunca bir kez kullanabileceğin en güçlü hamlen hazırdır: ${coarse ? 'Süper düğmesine' : 'X tuşuna'} bas.</li></ul></div></div>`;
  }

  // --- dövüş ---
  let s = null, ai = null, ai0 = null, demo = { L: [], n: 0 }, last = performance.now(), acc = 0, combo = [null, null], big = null, fin = null, ghost = [0, 0], tags = [];
  // Demo: bilgisayar iki tarafı da oynatır. Hipnoz ve duman sık görünsün diye üç maçın ikisinde Obsidyen ya da Kehribar vardır, art arda iki maçta aynı dövüşçü olmamasına bakılır
  function nextDemo() {
    const buyulu = (q) => q.includes('Ne') || q.includes('He'), ister = demo.n % 3 < 2, uyan = (q) => buyulu(q) === ister;
    if (!demo.L.some(uyan)) { const Y = []; for (const [i, a] of EP.order.entries()) for (const b of EP.order.slice(i + 1)) Y.push(Math.random() < 0.5 ? [a, b] : [b, a]); demo.L.push(...Y.filter(uyan).sort(() => Math.random() - 0.5)); }
    let k = demo.L.findIndex((q) => uyan(q) && !q.some((x) => state.sel.includes(x))); if (k < 0) k = demo.L.findIndex(uyan); state.sel = demo.L.splice(k, 1)[0]; state.stage = demo.n++ % EP.stages.length; startFight();
  }
  function startFight() {
    let lv = save.lv; if (state.kind === 'demo') lv = 1 + (demo.n % 2);
    if (state.kind === 'cup') { state.sel[1] = state.cup.r[state.cup.n]; lv = [0, 0, 1, 1, 1, 2, 2][state.cup.n]; state.stage = state.cup.n % EP.stages.length; }
    s = state.s = EP.create(state.sel[0], state.sel[1]); ai = state.kind === 'two' ? null : state.kind === 'train' ? esAI() : EP.makeAI(1, lv, (Math.random() * 1e9) | 0, state.kind === 'demo'); ai0 = state.kind === 'demo' ? EP.makeAI(0, lv, (Math.random() * 1e9) | 0, true) : null;
    V.setArena(state.stage); V.fx.clear(); V.setActors([{ id: state.sel[0] }, { id: state.sel[1], alt: state.sel[0] === state.sel[1] }]); combo = [null, null]; fin = null; ghost = [EP.HP, EP.HP]; tap = [0, 0]; down.clear(); tags = [];
    state.mode = 'fight'; state.paused = false; trail = []; show(''); game.classList.add('fight'); $('pauseBtn').hidden = false; showPad(); buildKeys(); if (document.activeElement) document.activeElement.blur();
    antBasla(); big = null; EP.audio.song(EP.stages[state.stage].song); V.derle(); roundIntro(true); acc = 0; last = performance.now();
  }
  // --- antrenman: karşıdaki eşin ne yapacağını oyuncu seçer, süper hep hazırdır, can kombodan sonra dolar ---
  const ES = [['dur', 'Durur'], ['gard', 'Gard alır'], ['zipla', 'Zıplar'], ['dovus', 'Dövüşür']], ant = { es: 'dur', son: 0, en: [0, 0], n: 0, h: 0, bit: new Set(), zip: 0 };
  function esAI() {
    const z = EP.makeAI(1, 1, (Math.random() * 1e9) | 0);
    return (s) => { const f = s.f[1], o = s.f[0], uzak = o.x >= f.x ? B.L : B.R; if (ant.es === 'dovus') return z(s); if (ant.es === 'gard') return o.st === 'attack' || f.st === 'block' || s.proj.some((p) => p.o === 0) ? uzak | (o.st === 'attack' && o.move.low ? B.D : 0) : 0; if (ant.es === 'zipla') return ++ant.zip % 70 < 4 ? B.U | (Math.abs(o.x - f.x) > 90 ? (uzak === B.L ? B.R : B.L) : 0) : 0; return 0; };
  }
  // Görevler dövüşçünün kendi hamlelerinden kurulur: [anahtar, metin, koşul]
  function gorevler() {
    const id = state.sel[0], M = EP.moves[id], tus = (b) => (coarse ? '' : ` (${SOLO[0].acts[ACTS.indexOf(b)]})`), L = [], vur = (k) => (e) => e.type === 'hit' && e.i === 0 && e.m.slot === k;
    const atis = M.sig.proj ? (e) => e.type === 'hit' && e.i === 0 && e.m.slot === 'proj' : vur('sig'); L.push(['sig', `${M.sig.n}${tus(B.SIG)} ile vur`, atis]);
    L.push(['zincir', `Üst üste üç vuruş: Yumruk, Yumruk, Tekme`, (e) => e.type === 'hit' && e.i === 0 && e.combo >= 3]);
    L.push(['bond', `${M.bond.n}${tus(B.BOND)}: yakala, gard alan eşi de tutar`, vur('bond')]);
    L.push(['capraz', `Zıplarken atış${tus(B.SIG)} ya da dalış${tus(B.E)} ile vur`, (e) => e.type === 'hit' && e.i === 0 && (e.m.slot === 'aE' || (e.m.slot === 'proj' && e.capraz))]);
    L.push(['karsi', `Eş dövüşürken bir vuruşunu karşıla${tus(B.TUT)}`, (e) => e.type === 'karsi' && e.i === 0]);
    L.push(['tepe', 'Zıplayıp eşin tepesine çık', (e) => e.type === 'tepe' && e.i === 0]);
    L.push(['bar', 'Eşin tepesindeyken yukarı bas, can barına asılıp yumrukla', (e) => e.type === 'bar' && e.k === 'vur' && e.i === 0]); if (id === 'Ne' || id === 'He') L.push(['buyu', `${M.move.n}${tus(B.MOVE)} ile eşi ${id === 'Ne' ? 'hipnotize et' : 'uyut'}`, (e) => e.type === 'buyu' && e.i === 1]);
    L.push(['alcak', `Gard alan eşin gardını Taş Vuruşu${tus(B.E)} ile kır`, (e) => e.type === 'break' && e.i === 1]);
    L.push(['anti', `Zıplayan eşi ${M.anti.n}${tus(B.ANTI)} ile düşür`, (e) => e.type === 'hit' && e.i === 0 && e.m.slot === 'anti' && e.hava]);
    L.push(['super', `${M.super.n}${tus(B.S)}: süperini kullan`, (e) => e.type === 'super' && e.i === 0]); return L;
  }
  function antBasla() { const v = state.kind === 'train'; $('ant').hidden = !v; if (!v) return; Object.assign(ant, { g: 100, son: 0, en: [0, 0], n: 0, h: 0, bit: new Set(save.ders[state.sel[0]] || []), L: gorevler() }); antCiz(); }
  function antCiz() {
    const L = ant.L, ilk = L.findIndex((q) => !ant.bit.has(q[0])); $('antEs').innerHTML = ES.map(([k, n]) => `<button class="opt" data-es="${k}" aria-pressed="${ant.es === k}">${n}</button>`).join('');
    $('antGorev').innerHTML = ilk < 0 ? `<li class="on">${EP.info[state.sel[0]].name} görevlerinin hepsi tamam</li>` : L.map(([k, n], i) => `<li class="${ant.bit.has(k) ? 'tamam' : i === ilk ? 'on' : ''}">${n}</li>`).join(''); antSay();
  }
  const antSay = () => { $('antSay').innerHTML = `Son vuruş <b>${ant.son}</b> En iyi dizi, ${ant.en[0]} vuruş <b>${ant.en[1]}</b>`; };
  $('antEs').onclick = (e) => { const b = e.target.closest('[data-es]'); if (b) { ant.es = b.dataset.es; antCiz(); if (document.activeElement) document.activeElement.blur(); } };
  function antTick() {
    s.time = 99 * 60; const [f, d] = s.f; if (s.phase !== 'fight') return; let yeni = false;
    if (ant.es === 'gard' && d.st !== 'broken' && ant.g < d.guard && s.frame > 5) d.guard = ant.g; ant.g = d.st === 'broken' ? 100 : d.guard; // gard alan eşin gardı kendiliğinden dolmaz, kırma çalışılabilsin
    if (f.st !== 'attack' && f.st !== 'charge') f.bar = 100; for (const q of s.f) { if (q.hp < 400) q.hp = 400; if (['idle', 'walk', 'crouch', 'block'].includes(q.st) && !combo[1 - q.i]) q.hp = Math.min(EP.HP, q.hp + 12); }
    for (const e of s.ev) {
      if (e.type === 'hit' && e.i === 0) { ant.n = e.combo > 1 ? ant.n + 1 : 1; ant.h = e.combo > 1 ? ant.h + e.dmg : e.dmg; ant.son = e.dmg; if (ant.h > ant.en[1]) ant.en = [ant.n, ant.h]; e.hava = ant.y > 8; antSay(); }
      for (const [k, , ok] of ant.L) if (!ant.bit.has(k) && ok(e)) { ant.bit.add(k); yeni = true; }
    }
    ant.y = d.y; if (yeni) { save.ders[state.sel[0]] = [...ant.bit]; store(); EP.audio.play('pick'); antCiz(); }
  }
  const label = (i) => { const id = s.f[i].id, I = EP.info[id]; return { name: i && id === s.f[0].id ? I.alt : I.name, f: I.f }; };
  // Raunt açılışı: önce iki dövüşçünün yakın planı, sonra dövüş kadrajı
  function roundIntro(first) {
    for (const a of V.actors) a.r.intro = 1; if (!first) return;
    const x = [wx(s.f[0].x), wx(s.f[1].x)]; V.snap({ x: x[0] + 1.2, y: 0.7, z: 2.6, tx: x[0], ty: 1.25, tz: 0, fov: 30, roll: -0.04 });
    V.cut((t) => { const i = t < 42 ? 0 : 1, k = (t % 42) / 42, m = i ? -1 : 1; return { x: x[i] + m * (1.25 - k * 0.35), y: 0.75 + k * 0.45, z: 2.5 - k * 0.2, tx: x[i] + m * 0.28, ty: 1.29 * EP.cast[s.f[i].id].size - (EP.cast[s.f[i].id].halo ? 0 : 0.02) + (s.f[i].id === 'Fe' ? 0.08 : 0), tz: 0, fov: 30, roll: -0.04 * m, k: t === 0 || t === 42 ? 1 : 0.35 }; }, 82);
    tags = [{ i: 0, t: 0, a: 0, b: 44 }, { i: 1, t: 0, a: 42, b: 82 }];
  }
  function superShot(f) { const a = V.actors[f.i], c = a.chest, m = f.face; V.cut((t) => ({ x: c.x + m * (1.5 - t * 0.012), y: c.y - 0.42 + t * 0.004, z: 2.05 - t * 0.012, tx: c.x + m * 0.3, ty: c.y + 0.02, tz: 0, fov: 34, roll: -0.09 * m, k: t < 1 ? 1 : 0.5 }), 24); }
  function koShot(life) { // önce düşeni izler, sonra ayakta kalana döner
    const W = s.winner < 0 ? null : s.f[s.winner], L = s.f[s.winner < 0 ? 1 : 1 - s.winner], m = L.face, far = wide() ? 1 : 1.7, turn = 86;
    V.cut((t) => {
      if (W && t >= turn) { const k = out3((t - turn) / 62), x = wx(W.x) - (fin && wide() ? 1.05 : 0), up = fin && !wide() ? 0.75 : 0; return { x: x + W.face * (1.9 - k * 0.7), y: 0.62 + k * 0.2, z: (3.7 - k * 0.3) * far, tx: x, ty: 0.98 + up + (fin && wide() ? 0.16 : 0), tz: 0, fov: 31, roll: -0.04 * W.face, k: t === turn ? 1 : 0.4 }; }
      const k = out3(t / 60), y = Math.min(2.4, Math.max(0, L.y) * PX), x = wx(L.x); return { x: x + m * (1.3 - k * 0.6), y: 1.25 + y * 0.7, z: (3.9 + k * 0.5 + y * 0.35) * far, tx: x + m * 0.2, ty: 0.12 + y, tz: 0, fov: 31, roll: m * 0.06 * (1 - k), k: t < 1 ? 1 : 0.4 };
    }, life);
  }
  function winShot() { const W = s.f[s.winner], x0 = wx(W.x), m = W.face, kol = W.id === 'O' ? 0.17 : 0; // Akuamarin yumruğunu kaldırır, kadraj ona yer bırakır
    V.cut((t) => { const k = out3(t / 150), w = (wide() ? 1 : 1.75) * (1 + kol), a = 0.5 - k * 0.35 + S(t * 0.008) * 0.08; return { x: x0 + m * S(a) * 3.5 * w - (wide() ? 0.55 : 0), y: 0.72 + k * 0.4, z: C(a) * 3.5 * w, tx: x0 - (wide() ? 0.6 : 0), ty: 1.2 + kol * 0.7 - (wide() ? 0 : 0.3), tz: 0, fov: 31, roll: -0.03 * m, k: t < 1 ? 1 : 0.4 }; }, 1e9); }

  // Raunt sonu: önce ikisi birden, sonra tokuşan yumruklara yaklaşır. Herhangi bir tuş ya da dokunuş sahneyi geçer
  let gec = false; for (const n of ['keydown', 'pointerdown']) addEventListener(n, (e) => { if (!e.repeat && s && s.phase === 'dost' && s.pt > 24) gec = true; }, true);
  function dostShot() { const L = s.f[1 - s.eli], m = L.face, x = wx(L.x + m * EP.DOST.ARA * 0.5), w = (wide() ? 1 : 1.5) * Math.max(...s.f.map((f) => EP.cast[f.id].size || 1), 1); V.cut(() => { const n = s.pt, a = out3(cl(n / 60)), b = cl((n - 74) / 40), k = b * b * (3 - 2 * b), z = (4.6 - a * 0.2 - k * 0.95) * w, y = Math.sin(0.35 - 0.2 * k) * m; return { x: x + z * 0.5 * y, y: 0.95 + 0.3 * k, z, tx: x + m * 0.12 * (1 - k), ty: 0.72 + 0.23 * a + 0.29 * k, tz: 0, fov: 31, roll: 0.02 * m * (1 - k), k: n < 2 ? 1 : 0.4 }; }, 1e9); }
  function dostBitti() { for (const f of s.f) { if (f.i === s.winner) { f.st = 'win'; f.t = 0; } else { f.son = 1; f.x -= f.face * 46; } } // yenilen yarım adım geri çekilip ayakta durur
    winShot(); }

  const shout = (t, o) => (big = Object.assign({ s: t, t: 0, life: 60, size: 118, col: '#ffffff', y: 0.42 }, o));
  function tick() {
    const [a, b] = inputs(state.kind === 'two'), frozen = s.stop > 0; [a, b].forEach((v, i) => { if (v & B.S && !(s.f[i].prev & B.S) && s.f[i].bar < 100 && s.phase === 'fight') deny[i] = 45; }); if (!keys.hidden) lightKeys([a, b]); if (!pad.hidden) pad.querySelector('.s').classList.toggle('full', s.f[0].bar >= 100); EP.step(s, EP.debug.auto ? EP.debug.auto(s) : ai0 ? ai0(s) : a, ai ? ai(s) : b); if (!frozen) V.superBy = null;
    if (s.phase === 'intro') for (const q of V.actors) q.r.intro = cl(1 - (s.pt - 62) / 30);
    if (state.kind === 'train') antTick();
    for (const e of s.ev) {
      V.fx.on(s, e); EP.audio.onEvent(s, e);
      if (e.type === 'hit') { if (e.combo > 1) { const c = combo[e.i]; combo[e.i] = { n: e.combo, d: (e.combo > 2 && c ? c.d : c && c.last ? c.last : 0) + e.dmg, t: 80 }; } else combo[e.i] = { n: 1, d: e.dmg, last: e.dmg, t: 40 }; }
      if (e.type === 'super') { V.superBy = e.i; superShot(s.f[e.i]); big = null; shout(up(e.n), { life: 54, size: 84, col: EP.cast[s.f[e.i].id].glow, y: 0.76, sup: 1 }); }
      if (e.type === 'break') shout('GARD KIRILDI', { life: 40, size: 62, col: '#9fe0ff', y: 0.3 });
      if (e.type === 'go') shout('DÖVÜŞ', { life: 42, size: 168 });
      if (e.type === 'ko') {
        koShot(e.final ? 198 : 148); shout(e.time ? 'SÜRE BİTTİ' : e.w < 0 ? 'BERABERE' : 'NAKAVT', { life: 84, size: 150, col: '#ff3b2f', bar: 1, y: 0.8 });
        if (e.final && s.last && s.last.el && !e.time && e.w >= 0) fin = { L: label(e.w), t: 0, w: e.w };
      }
    }
    V.tick(s, frozen); EP.audio.moves(s, frozen);
    for (const i of [0, 1]) { if (combo[i] && --combo[i].t <= 0) combo[i] = null; if (ghost[i] > s.f[i].hp && !combo[1 - i]) ghost[i] = Math.max(s.f[i].hp, ghost[i] - 11); if (ghost[i] < s.f[i].hp) ghost[i] = s.f[i].hp; }
    if (big && ++big.t > big.life) big = null; tags = tags.filter((q) => ++q.t < q.b);
    if (s.phase === 'intro' && s.pt === (s.round === 1 ? 82 : 8)) { shout(s.round >= 3 ? 'SON RAUNT' : `${s.round}. RAUNT`, { life: s.round === 1 ? 24 : 84, size: 120 }); EP.audio.play('round'); }
    if (fin && s.phase === 'ko' && s.pt > 80) { fin.t++; const L = s.f[1 - fin.w]; if (fin.t === 1) { big = null; EP.audio.play('react'); V.fx.react(wx(L.x), EP.cast[s.f[0].id].glow, EP.cast[s.f[1].id].glow); } }
    if (s.phase === 'ko') { if (s.pt === (!s.over ? 90 : fin ? 200 : 120)) { EP.dost(s); V.fx.clear(); gec = false; dostShot(); } }
    else if (s.phase === 'dost') { const D = EP.DOST.SON; if (!s.over) { if (gec || s.pt >= D) { EP.nextRound(s); V.fx.clear(); ghost = [EP.HP, EP.HP]; roundIntro(false); V.yeniRaunt(s); } } else if (state.kind === 'demo') { if (s.pt === D) { tags = [{ i: s.winner, t: 0, a: 0, b: 150, win: 1 }]; dostBitti(); } else if (s.pt > D + 150 && !busy) wipe(() => { if (state.kind === 'demo' && state.mode === 'fight' && !state.paused) nextDemo(); }); } else if (gec || s.pt >= D) { dostBitti(); finish(); } }
  }
  const won = () => state.kind === 'two' || s.winner === 0;

  function finish() {
    state.mode = 'result'; keys.hidden = $('keysBtn').hidden = pad.hidden = true; releaseKeys(); $('pauseBtn').hidden = true; game.classList.remove('fight'); EP.audio.play(won() ? 'win' : 'round'); if (!won()) EP.audio.song('menu');
    const w = s.winner, W = s.f[w], n = label(w).name, cup = state.kind === 'cup', champ = cup && w === 0 && state.cup.n === 6; accent(W.id);
    $('resTag').textContent = champ ? 'Turnuva şampiyonu' : state.kind === 'two' ? `${w + 1}. oyuncu kazandı` : w === 0 ? 'Zafer' : 'Yenildin'; $('resTitle').textContent = n; $('resLine').textContent = `“${EP.info[W.id].win}”`; const b = $('resMain');
    b.textContent = !cup ? 'Rövanş' : champ ? 'Yeni turnuva' : w === 0 ? `Sıradaki rakip ${state.cup.n + 2}/7` : 'Yeniden dene';
    b.onclick = () => { if (cup && w === 0) { if (champ) return wipe(openSelect); state.cup.n++; } wipe(startFight); };
    trail = []; open('result'); b.focus({ preventScroll: true });
  }

  // --- göstergeler: 2B üst katman, 540 birim yükseklikte çizilir ---
  let VW = 960, VH = 540, sc = 1; const hudScale = () => fit.k || 1;
  function fit() { const w = ui.clientWidth, h = ui.clientHeight, pr = Math.min(GRADES[grade].ui, g.devicePixelRatio || 1); sc = Math.min(h / 540, w / (w < h ? 620 : 900)); VW = w / sc; VH = h / sc; if (fit.k !== sc) { fit.k = sc; game.style.setProperty('--hs', sc); } sc *= pr; const W = Math.round(w * pr), H = Math.round(h * pr); if (ui.width !== W || ui.height !== H) { ui.width = W; ui.height = H; } }
  const mix2 = (c) => { const n = parseInt(c.slice(1), 16), f = (v) => Math.round(v * 0.62).toString(16).padStart(2, '0'); return '#' + f(n >> 16) + f((n >> 8) & 255) + f(n & 255); };
  const H = EP.makeHud(cx), Y = (H.yazi = EP.makeYazi($('yazi'))), T = H.text, mix = H.mix; if (Y) game.classList.add('yazi3'); const STEEL = ['#4a5266', '#1b1f2b', '#0d1019'], cut = {}, was = [EP.HP, EP.HP], kick = [0, 0], deny = [0, 0];
  // Bir oyuncunun göstergeleri. Sol taraf için ölçülür, sağ taraf izdüşümde aynalanır
  function side(i) {
    const f = s.f[i], L = label(i), G = EP.cast[f.id].glow, W = Math.min(400, VW / 2 - 118), x0 = 84, m = i ? -1 : 1, X = (x) => (i ? VW - x : x), al = i ? 'right' : 'left', low = f.hp < 250, t = state.t;
    if (f.hp < was[i]) kick[i] = Math.min(1, 0.35 + (was[i] - f.hp) / 160); was[i] = f.hp; const j = calm ? 0 : (kick[i] *= 0.88), sway = calm ? 0 : S(t * 0.018 + i * 2) * 0.02, top = H.plane({ px: 24, py: 34, yaw: 0.4 + sway + j * 0.1, pitch: 0.42 + j * 0.25, vy: 96, dx: S(t * 1.9) * j * 5, dy: S(t * 2.7) * j * 4, mir: i }), q4 = H.quad;
    // bar baskınında barın kendisi buradan sökülüp sahneye iner (vfx.js, baskin), burada boş yuvası kalır
    const sok = V.sokuk[i], kay = V.kay[i], ust = kay ? (x, y, z) => { const p = top(x, y, z); return [p[0] + kay[0] * VW / 2, p[1] + kay[1] * VH / 2, p[2]]; } : top; { const a = top(x0 - 8, 33, 0), b = top(x0 + W + 8, 33, 0), n = (p) => [(p[0] / VW) * 2 - 1, 1 - (p[1] / VH) * 2], A = n(i ? b : a), C = n(i ? a : b); V.yuva[i] = { x0: A[0], y0: A[1], x1: C[0], y1: C[1], W }; }
    if (sok || kay) { H.hole(top, q4(x0 - 6, 18, W + 12, 30, -0.35), -6); cx.strokeStyle = 'rgba(190,200,220,.35)'; cx.lineWidth = 1.2; H.path(q4(x0 - 6, 18, W + 12, 30, -0.35).map((p) => top(p[0], p[1], -6))); cx.stroke(); for (const u of [0.08, 0.92]) { const p = top(x0 + W * u, 33, -4); cx.fillStyle = '#8f98ab'; cx.beginPath(); cx.arc(p[0], p[1], 4.5, 0, 7); cx.fill(); cx.fillStyle = '#14171f'; cx.beginPath(); cx.arc(p[0], p[1], 2.2, 0, 7); cx.fill(); } }
    if (!sok) {
    // can barı: çelik yuva, içinde kabarık cam çubuk. Dıştan ortaya doğru azalır
    H.slab(ust, q4(x0 - 8, 16, W + 16, 34, -0.35), 0, 20, STEEL, '#2b3040', { drop: 12 }); H.hole(ust, q4(x0 - 1, 21, W + 3, 24, -0.35), 0.5);
    const bar = (v, z, d, c, sd, o) => { const w = W * v; if (w >= 2) return H.slab(ust, q4(x0 + W - w, 22.5, w, 21, -0.35), z, d, c, sd, o); };
    const gc = combo[1 - i] ? '#ff2d2d' : '#e8ecf6'; if (ghost[i] > f.hp) bar(ghost[i] / EP.HP, 3, 3, [mix(gc, 0.3), gc, mix(gc, -0.2)], gc); const c = low ? (t % 24 < 12 ? '#ff3b2f' : '#ff7a2a') : '#ffae17';
    if (bar(f.hp / EP.HP, 9, 9, [mix(c, 0.75), mix(c, 0.12), mix(c, -0.14)], mix2(c), low ? { glow: '#ff3b2f' } : 0)) { const w = (W * f.hp) / EP.HP, a = x0 + W - w; cx.fillStyle = 'rgba(255,255,255,.34)'; H.path(q4(a + 3, 24.5, Math.max(0, w - 6), 4.5, -0.35).map((p) => ust(p[0], p[1], 9))); cx.fill(); const u = ((t * 3.2) % (W * 2.4)) + x0; if (!calm && u > a + 8 && u < x0 + W - 46) { cx.fillStyle = 'rgba(255,255,255,.3)'; H.path(q4(u, 22.5, 34, 21, -0.35).map((p) => ust(p[0], p[1], 9))); cx.fill(); } }
    }
    // gard
    const gx = x0 + W * 0.5, gw = W * 0.5 - 4; H.slab(top, q4(gx - 4, 56, gw + 8, 12, -0.35), 0, 9, STEEL, '#232838', { rim: 'rgba(255,255,255,.3)' }); const gn = (gw * f.guard) / 100, gd = f.st === 'broken' ? '#ff3b2f' : f.guard < 35 ? '#ff9a3a' : '#62cdff'; if (gn > 2) H.slab(top, q4(gx + gw - gn, 58.5, gn, 7, -0.35), 5, 5, [mix(gd, 0.7), gd, mix(gd, -0.2)], gd);
    for (let k = 0; k < 2; k++) { const p = top(x0 + W - 18 - k * 27, 84, 4); H.gem(p[0], p[1], 9.5 * p[2], s.wins[i] > k, t); }
    // portre: kalın çerçeve, dövüşçünün başı çerçevenin önüne taşar
    const fr = H.plane({ px: 50, py: 48, yaw: -0.34 - sway * 2 - j * 0.25, pitch: 0.3 + j * 0.2, vy: 110, vx: 160, dx: 4 + S(t * 2.3) * j * 6, dy: j * 5, mir: i }), box = q4(24, 18, 62, 68, -0.2), P = H.slab(fr, box, 0, 18, [mix(G, 0.1), mix(G, -0.45), mix(G, -0.75)], mix2(G), { drop: 14, rim: '#ffffff', rw: 1.6, glow: kick[i] > 0.3 ? '#ff3b2f' : 0 });
    if (cut[f.id]) { const at = (x, y, z) => fr(x, y, z), draw = (z) => H.image(cut[f.id], 96, 0, 350, 400, at(6, 4, z), at(92, 4, z), at(6, 102, z)); cx.save(); H.path(P); cx.clip(); cx.globalAlpha = 0.35; cx.fillStyle = '#05060b'; cx.fill(); cx.globalAlpha = 1; draw(4); cx.restore(); cx.save(); H.path([at(-20, -40, 14), at(120, -40, 14), at(120, 46, 14), at(-20, 46, 14)]); cx.clip(); cx.shadowColor = 'rgba(0,0,0,.55)'; cx.shadowBlur = 6 * sc; draw(4); cx.restore(); }
    cx.lineWidth = 2.4; cx.strokeStyle = G; cx.beginPath(); cx.moveTo(P[3][0], P[3][1]); cx.lineTo(P[2][0], P[2][1]); cx.stroke(); T(up(L.name), X(94), 82, 26, '#ffffff', al, 800);
    // süper barı: dört eşit kristal, dolunca basılacak tuş yazar
    const by = VH - 40, bw = Math.min(290, VW / 2 - 90), full = f.bar >= 100, bot = H.plane({ px: 24, py: by + 6, yaw: 0.4 + sway, pitch: -0.46, vy: by - 40, mir: i }); H.slab(bot, q4(22, by - 5, bw + 12, 25, 0.35), 0, 18, STEEL, '#2b3040', { drop: 10 });
    for (let k = 0; k < 4; k++) { const q = (bw - 9) / 4, xx = 27 + k * (q + 3), v = cl((f.bar - k * 25) / 25), cc = f.bleach ? '#8b8f9a' : G; H.hole(bot, q4(xx, by, q, 15, 0.35), 0.5); if (v > 0.02) { const h = full ? 11 + S(t * 0.16 - k * 0.7) * 3 : 7; H.slab(bot, q4(xx, by, q * v, 15, 0.35), h, h, full ? ['#ffffff', mix(cc, 0.45), mix(cc, 0.1)] : [mix(cc, 0.6), cc, mix(cc, -0.25)], mix2(cc), full ? { glow: G } : v === 1 ? 0 : { rim: 'rgba(255,255,255,.35)' }); } }
    if (f.id === 'Ne') { H.hole(bot, q4(27, by - 15, bw * 0.6, 7, 0.35), 0.5); if (f.stored > 1) H.slab(bot, q4(27, by - 15, (bw * 0.6 * f.stored) / 100, 7, 0.35), 5, 5, ['#ffb08a', '#ff5a2a', '#d83a10'], '#ff5a2a'); }
    const ty = by - (f.id === 'Ne' ? 26 : 13), me = !coarse && state.kind !== 'demo' && (i === 0 || state.kind === 'two');
    if (deny[i] > 0) { deny[i]--; T('BAR DAHA DOLMADI', X(34 + S(deny[i] * 1.6) * Math.min(4, deny[i] * 0.2)), ty, 21, '#ff5a4a', al, 800); }
    else if (coarse && i === 0) { /* dokunmatik ekranda Süper düğmesi kendisi yanar */ }
    else if (!full) T('SÜPER', X(34), ty, 18, '#aeb6c8', al, 800);
    else { const z = 1 + (calm ? 0 : S(t * 0.2) * 0.04), a = me ? 34 : 0; if (me) { const kp = H.plane({ px: 48, py: ty - 8, yaw: 0.2, pitch: -0.5, vy: ty + 30, mir: i }), dn = t % 40 < 8 ? 2 : 8; H.slab(kp, q4(34, ty - 21, 27, 25, 0), dn, dn + 4, ['#ffffff', '#e4e8f2', '#c6ccda'], '#8b93a8', { glow: G }); const p = kp(47.5, ty - 1.5, dn); cx.font = 'normal 800 21px "Barlow Condensed","Arial Narrow",sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'alphabetic'; cx.fillStyle = '#05060b'; cx.fillText(hands()[i].acts[7], p[0], p[1]); } cx.save(); cx.translate(X(34 + a), ty); cx.scale(z, z); T(me ? up(EP.moves[f.id].super.n) : 'SÜPER HAZIR', 0, 0, 25, t % 30 < 15 ? '#ffffff' : G, al, 900); cx.restore(); }
    // kombo sayacı
    const q = combo[i]; if (q && q.n > 1) { const z = 1 + Math.max(0, q.t - 70) * 0.05, a = cl(q.t / 10); cx.save(); cx.globalAlpha = a; cx.translate(X(40), keys.hidden ? 184 : s.round > 1 ? 262 : 312); cx.transform(1, -0.05 * m, 0, 1, 0, 0); cx.scale(z, z); const nw = T(String(q.n), 0, 0, 96, '#ffffff', al, 900, { rx: 0.22, ry: -0.42 * m, d: 1.2 }) + 14; T('VURUŞ', m * nw, -28, 34, G, al, 900, { rx: 0.22, ry: -0.42 * m }); T(q.d + ' hasar', m * nw, 0, 22, '#ffffff', al, 800, { rx: 0.22, ry: -0.42 * m }); cx.restore(); }
  }
  function nameTag(q) { // açılıştaki isim şeridi
    const k = q.t - q.a; if (k < 0) return; const f = s.f[q.i], I = EP.info[f.id], L = label(q.i), G = EP.cast[f.id].glow, e = out3(k / 12), o = cl((q.b - q.t) / 6), i = q.i, x = i ? VW - 60 + (1 - e) * 500 : 60 - (1 - e) * 500, al = i ? 'right' : 'left'; cx.save(); cx.globalAlpha = o; const y = VH * 0.74, z = Math.min(150, VW * 0.15); T(L.f, i ? VW - 40 : 40, y - z * 0.62, 36, G, al, 800); T(up(L.name), x, y + z * 0.22, z, '#ffffff', al, 900, { rx: 0.26, ry: (i ? 1 : -1) * (0.34 + (1 - e) * 1.1 - k * 0.0012), d: 1.25 }); T(q.win ? 'Kazandı' : I.title, x, y + z * 0.36 + 36, 30, '#ffffff', al, 700); cx.restore();
  }
  function banner() {
    const q = big, a = out3(q.t / 7), o = cl((q.life - q.t) / 9), y = VH * q.y, z = Math.min(q.size, (VW * 0.9) / Math.max(4, q.s.length) * 2.1); cx.save(); cx.globalAlpha = o;
    cx.translate(VW / 2 + (1 - a) * (q.sup ? -400 : 0) + (q.t - 10) * 0.25, y + z * 0.22); cx.rotate(-0.028); const k = q.sup ? 1 : 2.4 - 1.4 * a; cx.scale(k, k); T(q.s, 0, 0, z, q.col, 'center', 900, { rx: 0.3 - (1 - a) * 0.9, ry: calm ? 0.18 : 0.42 - q.t * 0.0085 + (1 - a) * (q.sup ? 1.2 : 0), d: 1.35 }); cx.restore();
  }
  function hud() {
    fit(); cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, ui.width, ui.height); cx.setTransform(sc, 0, 0, sc, 0, 0); H.sc = sc; H.W = VW; H.H = VH; if (Y) Y.begin(ui.width, ui.height, sc, state.t);
    if (state.mode === 'fight') { if (s) gauges(); } else if (Y) heads(); if (Y) Y.end();
  }
  // Oyun adı ve maç sonu adı: sayfadaki yazının yerine aynı yerde üç boyutlusu çizilir
  function heads() {
    const L = state.mode === 'title' ? [...document.querySelectorAll('h1 span')] : state.mode === 'result' ? [$('resTitle')] : [], b = ui.getBoundingClientRect(), k = VW / b.width; if (heads.m !== state.mode) { heads.m = state.mode; heads.t = state.t; }
    L.forEach((q, i) => { const r = q.getBoundingClientRect(); if (!r.width) return; const c = getComputedStyle(q), z = parseFloat(c.fontSize), e = calm ? 1 : out3((state.t - heads.t - i * 7) / 26), a = cl((state.t - heads.t - i * 7) / 8), t = state.t * 0.012 + i * 0.5; cx.save(); cx.globalAlpha = a; T(up(q.textContent), (r.left - b.left) * k - (1 - e) * 160, (r.top - b.top + r.height * 0.5 + z * 0.35) * k, z * k, i ? hot : '#ffffff', 'left', 900, { rx: 0.2 + (calm ? 0 : S(t * 0.8) * 0.06), ry: 0.3 + (1 - e) * 1.3 + (calm ? 0 : S(t) * 0.09), d: 1.3 }); cx.restore(); });
  }
  function gauges() {
    const cine = tags.length > 0 || s.phase === 'dost' || (s.over && s.phase === 'ko' && s.pt > 60), film = cine || s.phase === 'ko'; if (film !== gauges.f) game.classList.toggle('film', (gauges.f = film)); game.classList.toggle('cine', cine); keys.classList.toggle('off', film); keys.classList.toggle('mini', s.round > 1); // son sahnelerde ekranda düğme kalmaz, ikinci rauntta tuş paneli küçülür
    if (!cine) { side(0); side(1); const sec = Math.ceil(s.time / 60); { const tp = H.plane({ px: VW / 2, py: 44, yaw: calm ? 0 : S(state.t * 0.015) * 0.12, pitch: 0.42, vy: 100 }), a = VW / 2; H.slab(tp, [[a - 30, 10], [a + 30, 10], [a + 43, 42], [a + 26, 76], [a - 26, 76], [a - 43, 42]], 0, 20, STEEL, '#2b3040', { drop: 14, rim: sec <= 10 ? '#ff3b2f' : 'rgba(255,255,255,.7)', rw: 2 }); } T(String(sec), VW / 2 - 2, 63, 55, sec <= 10 ? '#ff3b2f' : '#ffffff', 'center', 900, { rx: -0.26, ry: calm ? 0 : S(state.t * 0.015) * 0.2 }); }
    if (!keys.hidden) { keys.classList.toggle('baskin', V.sokuk[0] || V.sokuk[1]); keys.classList.toggle('thin', V.actors.some((a, i) => { const p = a.head.clone().project(V.cam), x = ((p.x + 1) / 2) * innerWidth, y = ((1 - p.y) / 2) * innerHeight - 24 * hudScale(); return y < 205 * hudScale() && (x < 410 * hudScale() || (state.kind === 'two' && x > innerWidth - 410 * hudScale())); })); } // panel dövüşçünün başını örtmesin
    if (state.kind === 'demo' && !cine) { const r = $('pauseBtn').getBoundingClientRect(), y = r.width && r.top < innerHeight / 2 ? Math.max(112, (r.bottom / innerHeight) * VH + 28) : 112; T('DEMO', VW / 2 - 2, y, 22, state.t % 90 < 60 ? '#ffb31a' : '#ffffff', 'center', 800); }
    for (const q of tags) nameTag(q); if (big) banner();
    if (fin && fin.t > 6 && fin.t < 116) { const k = out3((fin.t - 6) / 12), o = cl((116 - fin.t) / 12), z = Math.min(150, (VW * (wide() ? 0.95 : 1.5)) / fin.L.name.length); cx.save(); cx.globalAlpha = o; cx.translate(VW * (wide() ? 0.33 : 0.5), VH * (wide() ? 0.52 : 0.3)); cx.scale(2 - k, 2 - k); T(up(fin.L.name), 0, 0, z, EP.cast[s.f[fin.w].id].glow, 'center', 900, { rx: 0.26, ry: calm ? 0.2 : 0.5 - fin.t * 0.008, d: 1.3 }); T(fin.L.f, 0, 58, 44, '#ffffff', 'center', 800, { rx: 0.26, ry: calm ? 0.2 : 0.5 - fin.t * 0.008 }); cx.restore(); }
  }

  // --- döngü ---
  let cizim = 0, son = ''; const drawFight = (k) => { V.draw(state.t / 60, k); if (cizim++ % GRADES[grade].uk === 0 || EP.debug.hold) hud(); };
  function menuTick() {
    state.t++; for (const f of dolls) { f.t++; if (f.st === 'win' && f.t > 110 && state.mode === 'select') { f.st = 'idle'; f.t = 0; } }
    if (state.mode === 'title') { const q = titleShot(); titleT++; V.menu(dolls, q, 1); } else V.menu(dolls, selShot(), 0.08);
  }
  // Kare hızına göre kalite: önce yansıma ve kenar yumuşatma hafifler, çözünürlük en son ve ekranın kendi noktasının altına pek inmeden düşer. Makine rahatlayınca geri yükselir
  // ui: göstergelerin çözünürlük sınırı, uk: kaç karede bir çizildikleri. Ötekiler view.js içinde
  const D0 = { q: 1, ms: 4, ay: 1, ab: 1, gol: 1536, gk: 1, bl: 1, yak: 1, ui: 2, uk: 1 }, D1 = { ...D0, ms: 2, ay: 2, gol: 1024, bl: 2, ui: 1.5 }, D2 = { ...D1, ab: 2, gk: 2, yak: 0, ui: 1.25, uk: 2 };
  const GRADES = [D0, D1, D2, { ...D2, q: 0.85 }, { ...D2, q: 0.72 }, { ...D2, q: 0.6, ui: 1 }, { ...D2, q: 0.5, ui: 1 }].filter(({ q }) => q * V_pr() >= 0.7), hiz = { L: [], at: 0, rest: 0, ok: 0, wait: 12000, up: 0 };
  function V_pr() { return Math.min(g.devicePixelRatio || 1, 2); }
  let grade = Math.min(GRADES.length - 1, save.kalite ?? (coarse ? 2 : 0));
  const setGrade = (n) => { grade = Math.max(0, Math.min(GRADES.length - 1, n)); V.setQuality(GRADES[grade]); hiz.L = []; hiz.rest = 1500; hiz.ok = 0; save.kalite = grade; store(); };
  function pace(dt) {
    const key = state.mode + state.stage; if (hiz.key !== key) { hiz.key = key; hiz.rest = 2500; hiz.L = []; } if (dt > 250) return; if (hiz.rest > 0) { hiz.rest -= dt; return; }
    hiz.L.push(dt); if (hiz.L.length < 60) return; const L = hiz.L.sort((x, y) => x - y), m = L[30], sum = L.reduce((x, y) => x + y, 0); hiz.L = []; // ortanca, tek tük takılma kaliteyi düşürmez
    if (m > 21.5) { if (hiz.up) { hiz.up = 0; hiz.wait *= 3; } if (grade < GRADES.length - 1) setGrade(grade + (m > 38 ? 2 : 1)); else hiz.ok = 0; return; }
    hiz.ok = m < 18.5 ? hiz.ok + sum : 0; if (hiz.up && hiz.ok > 8000) hiz.up = 0; if (grade > 0 && hiz.ok > hiz.wait) { setGrade(grade - 1); hiz.up = 1; }
  }
  function frame(now) {
    requestAnimationFrame(frame); const raw = now - last, dt = Math.min(80, raw); last = now; let slow = 1; if (state.mode === 'load' || perde || EP.debug.hold) return;
    if (!busy && !document.hidden) pace(raw);
    if (state.mode === 'fight') { if (state.paused) return; slow = s.phase === 'ko' && s.pt < 30 ? 0.3 : 1; acc += dt * slow; let n = 0; while (acc >= 1000 / 60 && n++ < 5 && state.mode === 'fight') { acc -= 1000 / 60; state.t++; tick(); } if (n >= 5) acc = 0; }
    else { acc += dt; let n = 0; while (acc >= 1000 / 60 && n++ < 5) { acc -= 1000 / 60; if (state.mode === 'result') { state.t++; EP.step(s, 0, 0); s.ev.length = 0; V.tick(s, false); } else menuTick(); } if (n >= 5) acc = 0; }
    const ara = slow < 1 && !calm ? Math.min(1, acc * 0.06) : 1, k = [state.t, state.mode, innerWidth, innerHeight, grade, ara.toFixed(2)].join(); if (k === son) return; son = k; drawFight(ara); // 120 Hz ekranda aynı kare iki kez çizilmez
  }
  // testler ve ekran görüntüleri için elle ilerletme
  EP.debug = { start(a, b, kind, st) { state.sel = [a, b]; state.kind = kind || 'two'; state.stage = st || 0; EP.debug.hold = true; startFight(); return s; }, step(n) { for (let i = 0; i < n && state.mode === 'fight'; i++) { state.t++; tick(); } drawFight(); }, menu(n) { EP.debug.hold = true; for (let i = 0; i < n; i++) menuTick(); drawFight(); }, open: { title: openTitle, select: openSelect }, tick, draw: drawFight, go, get port() { return port; } };

  // --- yükleme: dövüşçüler sırayla kurulur, ekran donmaz ---
  async function portrait(cv, id) {
    const q = cv.getContext('2d'), im = new Image(), w = cv.width, h = cv.height, r = q.createRadialGradient(w * 0.6, h * 0.35, 10, w * 0.6, h * 0.35, h * 0.85); im.src = EP.portre[id]; try { await im.decode(); } catch (e) { return; } cut[id] = im;
    q.fillStyle = '#07080d'; q.fillRect(0, 0, w, h); q.globalAlpha = 0.6; r.addColorStop(0, EP.cast[id].glow); r.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = r; q.fillRect(0, 0, w, h); q.globalAlpha = 1; q.drawImage(im, 0, 0, w, h);
  }
  document.title = EP.ad.join(' '); document.querySelectorAll('h1 span').forEach((q, i) => (q.textContent = EP.ad[i]));
  async function boot() {
    toggles(); const bar = $('loadBar'), sym = $('loadSym');
    try { V.init($('gl')); } catch (e) { $('loadMsg').textContent = 'Bu tarayıcıda 3B çizim (WebGL) açılamadı. Güncel Chrome, Safari, Edge ya da Firefox ile dener misin?'; return; }
    setGrade(grade); try { await Promise.race([Promise.all([document.fonts.load('italic 900 40px "Barlow Condensed"'), document.fonts.load('italic 700 40px "Barlow Condensed"')]), wait(2500)]); } catch (e) { /* yazı tipi gelmezse yedeği kullanılır */ }
    // önce açılıştaki iki dövüşçü ve portreler, sonra oyun açılır. Ötekiler arkada yüklenir, seçim ve dövüş onları bekler
    await paint(); let n = 0; const adim = (p) => p.then(() => { bar.style.transform = `scaleX(${++n / 11})`; }), ilk = PAIRS[0]; sym.textContent = EP.info[ilk[0]].name;
    await Promise.all([adim(Promise.race([EP.mekanYukle(2), wait(20000)]).catch(() => {})), ...ilk.map((id) => adim(EP.dovuscuYukle(id))), ...EP.order.map((id) => { const c = (port[id] = $('grid').querySelector(`[data-el="${id}"] canvas`)); return adim(portrait(c, id)); })]);
    V.setArena(2); await paint(); EP.audio.song('menu'); openTitle(); V.derle(); requestAnimationFrame(frame);
    EP.hepsi = (async () => { const L = EP.order.filter((id) => !ilk.includes(id)); while (L.length) { await Promise.all(L.splice(0, 3).map(EP.dovuscuYukle)); await wait(30); } })(); await EP.hepsi; EP.ready = true;
    EP.mekanlar = (async () => { for (const i of [0, 3, 1]) { await wait(300); await EP.mekanYukle(i).catch(() => {}); } })();
  }
  boot();
})(globalThis);
