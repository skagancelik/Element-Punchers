// Ekranlar, girdi, oyun döngüsü ve dövüş çizimi.
(function (g) {
  const EP = g.EP, B = EP.B, INK = EP.INK, G = EP.GROUND, TAU = Math.PI * 2, S = Math.sin;
  const $ = (id) => document.getElementById(id), game = $('game'), cv = $('cv'), cx = cv.getContext('2d');
  const calm = g.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (q) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[q]);

  // --- kayıt ---
  let save = { book: [], lv: 1, snd: true, mus: true };
  try { save = Object.assign(save, JSON.parse(localStorage.getItem('element-punchers') || '{}')); } catch (e) { /* kayıt yoksa varsayılan */ }
  const store = () => { try { localStorage.setItem('element-punchers', JSON.stringify(save)); } catch (e) { /* gizli pencerede olmayabilir */ } };

  // --- girdi ---
  const LEFT = { KeyW: B.U, KeyA: B.L, KeyS: B.D, KeyD: B.R, KeyF: B.P, KeyG: B.K, KeyH: B.E, KeyR: B.S };
  const RIGHT = { ArrowUp: B.U, ArrowLeft: B.L, ArrowDown: B.D, ArrowRight: B.R, KeyJ: B.P, KeyK: B.K, KeyL: B.E, KeyU: B.S, Numpad1: B.P, Numpad2: B.K, Numpad3: B.E, Numpad0: B.S };
  const down = new Set(); let tap = [0, 0], touch = 0;
  addEventListener('keydown', (e) => {
    EP.audio.init();
    if (state.mode === 'fight' && !state.paused) {
      if (LEFT[e.code] || RIGHT[e.code] || e.code === 'Space') e.preventDefault();
      if (!e.repeat) { down.add(e.code); tap[0] |= LEFT[e.code] || 0; tap[1] |= RIGHT[e.code] || 0; if (e.code === 'Space') tap[0] |= B.S; }
      if (e.code === 'Escape' || e.code === 'KeyP') pause();
    } else if (e.code === 'Escape') { state.paused && show.cur === 'pause' ? go('resume') : go(show.cur === 'select' || show.cur === 'result' ? 'title' : 'back'); }
    else if (e.code.startsWith('Arrow')) arrows(e);
  });
  addEventListener('keyup', (e) => down.delete(e.code));
  addEventListener('blur', () => { down.clear(); if (state.mode === 'fight' && !state.paused && state.kind !== 'demo') pause(); });
  function pads(i) {
    const p = navigator.getGamepads ? navigator.getGamepads()[i] : null; if (!p) return 0;
    const b = (n) => p.buttons[n] && p.buttons[n].pressed, x = p.axes[0] || 0, y = p.axes[1] || 0;
    return (x < -0.4 || b(14) ? B.L : 0) | (x > 0.4 || b(15) ? B.R : 0) | (y < -0.5 || b(12) ? B.U : 0) | (y > 0.5 || b(13) ? B.D : 0) | (b(2) ? B.P : 0) | (b(0) ? B.K : 0) | (b(3) || b(1) ? B.E : 0) | (b(5) || b(7) ? B.S : 0);
  }
  function inputs(two) {
    let l = tap[0], r = tap[1]; tap = [0, 0];
    for (const k of down) { l |= LEFT[k] || 0; r |= RIGHT[k] || 0; if (k === 'Space') l |= B.S; }
    return two ? [l | pads(0) | touch, r | pads(1)] : [l | r | pads(0) | touch, 0];
  }
  // dokunmatik: parmağın yakınındaki her tuş basılır, iki tuşun arasına dokununca ikisi birden çıkar
  const pad = $('pad'), fingers = new Map(), coarse = g.matchMedia && matchMedia('(pointer: coarse)').matches;
  function padUpdate() {
    touch = 0;
    for (const el of pad.querySelectorAll('i')) {
      const q = el.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2; let on = false;
      for (const f of fingers.values()) if (Math.hypot(f.x - x, f.y - y) < (el.dataset.b === '128' ? 30 : 42)) on = true;
      el.classList.toggle('on', on); if (on) touch |= +el.dataset.b;
    }
    tap[0] |= touch; // iki kare arasına sığan kısa dokunuşlar kaybolmasın
  }
  for (const t of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) pad.addEventListener(t, (e) => {
    e.preventDefault(); if (t === 'pointerdown') { EP.audio.init(); fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); } else if (t === 'pointermove') { if (fingers.has(e.pointerId)) fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); } else fingers.delete(e.pointerId);
    padUpdate();
  });

  // --- ekranlar ---
  const state = (EP.state = { mode: 'menu', kind: 'cpu', sel: ['O', 'He'], turn: 0, stage: 0, paused: false, t: 0 });
  const show = (id) => { for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== id; show.prev = show.cur; show.cur = id; };
  let trail = [];
  const open = (id) => { trail.push(show.cur); show(id); const b = $(id).querySelector('button'); if (b && !coarse) b.focus({ preventScroll: true }); };
  function arrows(e) {
    const L = [...$(show.cur).querySelectorAll('button')].filter((b) => b.offsetParent), a = document.activeElement; if (!L.length) return; e.preventDefault();
    if (!L.includes(a)) { L[0].focus(); return; }
    const r = a.getBoundingClientRect(), dx = e.code === 'ArrowRight' ? 1 : e.code === 'ArrowLeft' ? -1 : 0, dy = e.code === 'ArrowDown' ? 1 : e.code === 'ArrowUp' ? -1 : 0; let best = null, bd = 1e9;
    for (const b of L) { if (b === a) continue; const q = b.getBoundingClientRect(), x = q.left + q.width / 2 - r.left - r.width / 2, y = q.top + q.height / 2 - r.top - r.height / 2, f = x * dx + y * dy, s = Math.abs(x * dy) + Math.abs(y * dx); if (f > 8 && f + s * 2 < bd) { bd = f + s * 2; best = b; } }
    if (best) { best.focus(); EP.audio.play('ui'); }
  }
  function go(id) {
    switch (id) {
      case 'title': trail = []; state.mode = 'menu'; state.paused = false; game.classList.remove('fight'); pad.hidden = true; $('pauseBtn').hidden = true; EP.fx.clear(); buildMenu(); EP.audio.song(0); show('title'); break;
      case 'cpu': case 'cup': case 'two': state.kind = id; state.turn = 0; openSelect(); break;
      case 'select': openSelect(); break;
      case 'book': renderBook(); open('book'); break;
      case 'help': renderHelp(); open('help'); break;
      case 'moves': renderMoves(state.sel[0]); open('moves'); break;
      case 'back': show(trail.pop() || 'title'); break;
      case 'resume': state.paused = false; show(''); tap = [0, 0]; last = performance.now(); break;
      case 'restart': startFight(); break;
    }
  }
  document.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; EP.audio.init(); EP.audio.play(b.classList.contains('big') ? 'ok' : 'ui'); if (!b.closest('#tools')) EP.audio.song(state.mode === 'fight' ? 1 : 0); if (b.dataset.go) go(b.dataset.go); });
  function pause() { state.paused = true; down.clear(); fingers.clear(); padUpdate(); trail = []; open('pause'); }
  $('pauseBtn').onclick = () => (state.paused ? go('resume') : pause());
  function toggles() { $('sndBtn').setAttribute('aria-pressed', save.snd); $('musBtn').setAttribute('aria-pressed', save.mus); EP.audio.setOn(save.snd); EP.audio.music = save.mus; }
  $('sndBtn').onclick = () => { save.snd = !save.snd; toggles(); store(); }; $('musBtn').onclick = () => { save.mus = !save.mus; toggles(); store(); };

  // --- portre ---
  const doll = (id, i, st) => ({ id, i: i || 0, st: st || 'idle', t: 0, x: 0, y: 0, vx: 0, vy: 0, face: i ? -1 : 1, bar: 40, stored: 40, move: null, charge: 0, float: 0 });
  function portrait(c2, id, o) {
    o = o || {}; const c = c2.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c2.width, c2.height); const k = c2.height / (o.h || 150);
    c.setTransform(k, 0, 0, k, c2.width / 2, c2.height * (o.foot || 0.93)); const f = doll(id, o.i, o.st); f.t = o.t || 0; f.vy = 0; if (o.el) EP.drawElectrons(c, f, o.t || 0, false); EP.drawFighter(c, f, o.t || 0, { alt: o.alt, e: o.e }); if (o.el) EP.drawElectrons(c, f, o.t || 0, true);
  }

  // --- seçim ---
  const tint = { H: '#ffc4d5', He: '#ffe9ab', C: '#c3cbe6', O: '#c4e6ff', Ne: '#ffc3ae', Na: '#fff1b0', Cl: '#e6f3a5', Fe: '#d3dbe8' };
  $('grid').innerHTML = EP.order.map((id) => `<button data-el="${id}" style="--c:${tint[id]}"><canvas width="220" height="200"></canvas><b>${id}</b><small>${EP.info[id].z}</small><em>${EP.info[id].name}</em></button>`).join('');
  $('grid').onclick = (e) => {
    const b = e.target.closest('[data-el]'); if (!b) return; state.sel[state.turn] = b.dataset.el;
    if (state.kind !== 'cup') state.turn = 1 - state.turn; renderSelect();
  };
  function openSelect() { state.mode = 'menu'; state.paused = false; game.classList.remove('fight'); pad.hidden = true; $('pauseBtn').hidden = true; state.turn = 0; state.cup = null; trail = []; show('select'); drawGrid(); renderSelect(); const b = $('grid').querySelector(`[data-el="${state.sel[0]}"]`); if (b && !coarse) b.focus({ preventScroll: true }); }
  function drawGrid() { for (const b of $('grid').children) portrait(b.querySelector('canvas'), b.dataset.el, { h: 148, foot: 0.82 }); }
  function card(i) {
    const id = state.sel[i], alt = i && id === state.sel[0], I = EP.info[id], who = state.kind === 'two' ? `${i + 1}. oyuncu` : i ? 'Rakip' : 'Sen';
    if (i && state.kind === 'cup') return `<span class="who">Turnuva</span><h3>7 rakip, tek kupa</h3><p>Kalan yedi elementin hepsini sırayla yen. Rakipler giderek ustalaşır.</p><p>Kaybedersen aynı rakibi yeniden deneyebilirsin.</p>`;
    return `<span class="who">${who}</span><canvas width="360" height="300"></canvas><h3>${alt ? `${I.alt.name}` : I.name}</h3><p class="style">${I.style}</p><p>${I.line}</p><p class="weak">Açığı: ${I.weak.toLocaleLowerCase('tr')}</p><button data-mv="${id}">Hamleleri</button>`;
  }
  function renderSelect() {
    const two = state.kind === 'two', cup = state.kind === 'cup';
    $('selTitle').textContent = cup ? 'Turnuva için dövüşçünü seç' : two ? `${state.turn + 1}. oyuncu seçiyor` : state.turn ? 'Şimdi rakibini seç' : 'Dövüşçünü seç';
    for (const i of [0, 1]) { const el = $('card' + i); el.innerHTML = card(i); }
    for (const b of $('grid').children) { b.classList.toggle('p0', b.dataset.el === state.sel[0]); b.classList.toggle('p1', !cup && b.dataset.el === state.sel[1]); }
    $('opts').innerHTML = two || cup ? '' : ['Kolay', 'Normal', 'Zor'].map((n, i) => `<button class="opt" data-lv="${i}" aria-pressed="${save.lv === i}">${n}</button>`).join('');
    $('stages').innerHTML = cup ? '' : EP.stages.map((s, i) => `<button class="opt" data-st="${i}" aria-pressed="${state.stage === i}">${s.name}</button>`).join('');
    $('startBtn').textContent = cup ? 'Turnuvaya başla' : 'Dövüş!';
  }
  $('select').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.lv) { save.lv = +b.dataset.lv; store(); renderSelect(); } else if (b.dataset.st) { state.stage = +b.dataset.st; renderSelect(); } else if (b.dataset.mv) { renderMoves(b.dataset.mv); open('moves'); }
  });
  $('startBtn').onclick = () => {
    if (state.kind === 'cup') { const r = EP.order.filter((x) => x !== state.sel[0]).sort(() => Math.random() - 0.5); state.cup = { r, n: 0 }; }
    startFight();
  };

  // --- yardım, hamleler, defter ---
  const kb = (n) => `<kbd class="${{ Yumruk: 'y', Tekme: 't', Element: 'e' }[n] || ''}">${n}</kbd>`;
  function renderMoves(id) {
    const I = EP.info[id]; $('movesTitle').textContent = I.name;
    $('movesPick').innerHTML = EP.order.map((k) => `<button class="opt" data-m="${k}" aria-pressed="${k === id}">${k}</button>`).join('');
    $('movesBody').innerHTML = Object.keys(EP.slots).map((s) => { const m = EP.moves[id][s]; if (!m) return `<div class="mv"><div><h3>Hava savarı yok</h3></div><p>Bu onun açığı. Üstüne zıplayana karşı gard al ya da kaç.</p></div>`; const [a, b] = EP.moveText[id][s]; return `<div class="mv"><div><h3>${m.n}</h3><div class="keys">${EP.slots[s].map(kb).join('+')}</div></div><div><p>${s === 'super' ? 'Bar doluyken. ' : ''}${a}</p><p class="f">${b}</p></div></div>`; }).join('');
  }
  $('movesPick').onclick = (e) => { const b = e.target.closest('[data-m]'); if (b) renderMoves(b.dataset.m); };
  function renderHelp() {
    const row = (n, k) => `<dt>${n}</dt><dd>${k.map((x) => `<kbd>${x}</kbd>`).join('')}</dd>`;
    $('helpBody').innerHTML = `<div class="cols">
      <div><h3>Tek başına ya da 1. oyuncu</h3><dl>${row('Yürü, zıpla, eğil', ['A', 'D', 'W', 'S'])}${row('Yumruk', ['F'])}${row('Tekme', ['G'])}${row('Element', ['H'])}${row('Süper', ['R', 'Boşluk'])}</dl></div>
      <div><h3>2. oyuncu</h3><dl>${row('Yürü, zıpla, eğil', ['←', '→', '↑', '↓'])}${row('Yumruk', ['J'])}${row('Tekme', ['K'])}${row('Element', ['L'])}${row('Süper', ['U'])}</dl><p class="note">Tek başına oynarken iki takım da çalışır. Oyun kolu da takabilirsin.</p></div>
      <div><h3>İki tuş bir hamle</h3><dl><dt>Atış ya da ana saldırı</dt><dd>${kb('Yumruk')}${kb('Tekme')}</dd><dt>Hava savar</dt><dd>${kb('Aşağı')}${kb('Yumruk')}${kb('Tekme')}</dd><dt>Bağ hamlesi</dt><dd>${kb('Element')}${kb('Yumruk')}</dd><dt>Özel hareket</dt><dd>${kb('Element')}${kb('Tekme')}</dd><dt>Süper</dt><dd>${kb('Yumruk')}${kb('Tekme')}${kb('Element')}</dd></dl></div>
      <div><h3>Bilmen gerekenler</h3><ul><li>Gard almak için rakipten uzağa doğru bas.</li><li>Tutma gardı deler. Tutulduğun an Element ve Yumruk’a birlikte basarsan kurtulursun.</li><li>Element Vuruşu yavaştır ama gardı çabuk kırar.</li><li>Etrafındaki elektronlar parladıkça süper yaklaşır.</li><li>Son vuruşu bir Element hamlesiyle yaparsan tepkime olur ve deftere yeni bir maskot girer.</li></ul></div></div>`;
  }
  function renderBook() {
    const K = Object.keys(EP.compounds), n = save.book.length; $('bookCount').textContent = `${n} / ${K.length} maskot`;
    $('bookNote').textContent = n ? 'Hakkında bir şey öğrenmek için maskota dokun.' : 'Defter henüz boş. Bir maçı Element hamlesiyle ya da süperle bitir, iki elementin bileşiği buraya gelsin.'; $('detail').innerHTML = '';
    $('mascots').innerHTML = K.map((k) => { const ok = save.book.includes(k), [a, b] = k.split('-'); return `<button data-k="${k}" class="${ok ? '' : 'no'}"><canvas width="168" height="168"></canvas>${ok ? EP.compounds[k].f : `${a} + ${b}`}</button>`; }).join('');
    for (const b of $('mascots').children) { const c = b.querySelector('canvas').getContext('2d'); c.setTransform(1.32, 0, 0, 1.32, 84, 94); EP.drawMascot(c, b.dataset.k, 0, b.classList.contains('no')); }
  }
  $('mascots').onclick = (e) => { const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k, m = EP.compounds[k], [x, y] = k.split('-'); $('detail').innerHTML = save.book.includes(k) ? `<h3>${m.f}, ${m.n}</h3><p>${m.t}</p>` : `<h3>Henüz bulunmadı</h3><p>${EP.info[x].name} ile ${EP.info[y].name} maçını bir Element hamlesiyle bitir.</p>`; $('detail').scrollIntoView({ block: 'nearest' }); };

  // --- dövüş ---
  let s = null, ai = null, stage = null, cam = { x: 0, z: 1 }, last = performance.now(), acc = 0, combo = [null, null], say = null, big = null, fin = null, ghost = [0, 0], blackout = 0, flash = 0;
  const scale = Math.min(2, Math.max(1, (g.devicePixelRatio || 1) * Math.max(innerWidth / 960, 0.6)));
  cv.width = Math.round(960 * scale); cv.height = Math.round(540 * scale);
  const useStage = (i) => { if (!stage || stage.i !== i) stage = EP.buildStage(i, scale); };

  function buildMenu() { useStage(0); }
  function startFight() {
    let lv = save.lv;
    if (state.kind === 'cup') { state.sel[1] = state.cup.r[state.cup.n]; lv = [0, 0, 1, 1, 1, 2, 2][state.cup.n]; state.stage = state.cup.n % 3; }
    s = state.s = EP.create(state.sel[0], state.sel[1]); ai = state.kind === 'two' ? null : EP.makeAI(1, lv, (Math.random() * 1e9) | 0);
    useStage(state.stage); EP.fx.clear(); combo = [null, null]; fin = null; blackout = flash = 0; ghost = [EP.HP, EP.HP]; tap = [0, 0]; down.clear();
    state.mode = 'fight'; state.paused = false; trail = []; show(''); game.classList.add('fight'); $('pauseBtn').hidden = false; pad.hidden = !coarse; if (document.activeElement) document.activeElement.blur();
    say = { s: pick(EP.spiker.intro), t: 0, life: 130 }; big = null; EP.audio.song(1); cam = { x: 220, z: 1.3 }; acc = 0; last = performance.now();
  }
  const label = (i) => { const id = s.f[i].id, I = EP.info[id]; return i && id === s.f[0].id ? I.alt : { name: I.name, sym: id }; };

  function tick() {
    const [a, b] = inputs(state.kind === 'two'); EP.step(s, EP.debug.auto ? EP.debug.auto(s) : a, ai ? ai(s) : b);
    for (const e of s.ev) {
      EP.onFx(s, e); EP.audio.onEvent(s, e);
      if (e.type === 'hit' && e.combo > 1) combo[e.i] = { n: e.combo, t: 70 };
      if (e.type === 'super') { big = { s: e.n.toLocaleUpperCase('tr') + '!', t: 0, life: 50, y: 165, size: 54, col: EP.info[s.f[e.i].id].pal[2] }; blackout = 26; }
      if (e.type === 'go') big = { s: 'DÖVÜŞ!', t: 0, life: 40, y: 210, size: 92, col: '#ffd13b' };
      if (e.type === 'ko') {
        flash = 1; const P = EP.pair(s.f[0].id, s.f[1].id), el = s.last && s.last.el && !e.time;
        big = { s: e.time ? 'SÜRE BİTTİ!' : e.w < 0 ? 'BERABERE!' : 'NAKAVT!', t: 0, life: 75, y: 200, size: 88, col: '#ff5d6c' };
        say = { s: pick(e.time ? EP.spiker.time : EP.spiker.ko), t: -40, life: 130 };
        if (e.final && el && e.w >= 0) fin = { P, t: 0, w: e.w };
      }
    }
    EP.fx.step(); if (calm) EP.fx.shake = 0;
    for (const i of [0, 1]) { if (combo[i] && --combo[i].t <= 0) combo[i] = null; if (ghost[i] > s.f[i].hp && !combo[1 - i]) ghost[i] = Math.max(s.f[i].hp, ghost[i] - 9); if (ghost[i] < s.f[i].hp) ghost[i] = s.f[i].hp; }
    if (blackout) blackout--; flash *= 0.88;
    for (const q of [say, big]) if (q) q.t++; if (say && say.t > say.life) say = null; if (big && big.t > big.life) big = null;
    if (s.phase === 'intro' && s.pt === 2) big = { s: s.wins[0] + s.wins[1] >= 2 || s.round >= 3 ? 'SON RAUNT' : `${s.round}. RAUNT`, t: 0, life: 84, y: 205, size: 76, col: '#fff' };
    if (fin && s.phase === 'ko' && s.pt > 95) {
      fin.t++; const L = s.f[1 - fin.w];
      if (fin.t === 1) { flash = 1; fin.x = L.x; EP.audio.play('magic'); say = { s: pick(fin.P.c ? EP.spiker.react : EP.spiker.noble), t: 0, life: 190 }; if (fin.P.c) { EP.fx.burst(L.x, G - 50, 30, ['#ffe14d', '#ff8fb1', '#7dfff0', '#fff'], 12, { k: 'star', r: 11, life: 50 }); if (won()) learn(fin.P.key); } }
    }
    if (s.phase === 'ko') { if (!s.over && s.pt > 165) { EP.nextRound(s); EP.fx.clear(); ghost = [EP.HP, EP.HP]; say = null; } else if (s.over && s.pt > (fin ? 330 : 190)) finish(); }
  }
  const won = () => state.kind === 'two' || s.winner === 0;
  function learn(k) { fin.isNew = !save.book.includes(k); if (fin.isNew) { save.book.push(k); store(); } }

  function finish() {
    state.mode = 'result'; pad.hidden = true; $('pauseBtn').hidden = true; EP.audio.play(won() ? 'win' : 'ui');
    const w = s.winner, W = s.f[w], n = label(w).name, cup = state.kind === 'cup', P = EP.pair(s.f[0].id, s.f[1].id), champ = cup && w === 0 && state.cup.n === 6;
    $('resTitle').textContent = champ ? `Şampiyon ${n}!` : state.kind === 'two' ? `${n} kazandı!` : w === 0 ? 'Kazandın!' : 'Kaybettin!'; $('resLine').textContent = `${n}: “${EP.info[W.id].win}”`;
    const c = $('resCv'); let head, fact;
    if (fin && fin.P.c) { head = `${P.c.f}, ${P.c.n}${fin.isNew ? ' (yeni maskot!)' : ''}`; fact = P.c.t; const q = c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, 240, 240); q.setTransform(1.9, 0, 0, 1.9, 120, 136); EP.drawMascot(q, P.key, 0); }
    else { head = 'Biliyor muydun?'; fact = fin ? P.no : EP.info[W.id].fact; portrait(c, W.id, { st: 'win', t: 8, h: 185, alt: w === 1 && s.f[0].id === s.f[1].id }); }
    $('resHead').textContent = head; $('resFact').textContent = fact; const b = $('resMain');
    b.textContent = !cup ? 'Rövanş' : champ ? 'Yeni turnuva' : w === 0 ? `Sıradaki rakip (${state.cup.n + 2}/7)` : 'Yeniden dene';
    b.onclick = () => { if (cup && w === 0) { if (champ) return openSelect(); state.cup.n++; } startFight(); };
    trail = []; open('result'); b.focus({ preventScroll: true });
  }

  // --- çizim ---
  const T = (str, x, y, size, col, al, st) => { cx.font = `800 ${size}px "Baloo 2", "Trebuchet MS", sans-serif`; cx.textAlign = al || 'center'; cx.textBaseline = 'middle'; cx.lineJoin = 'round'; if (st !== 0) { cx.lineWidth = st || size * 0.22; cx.strokeStyle = INK; cx.strokeText(str, x, y); } cx.fillStyle = col; cx.fillText(str, x, y); };
  const rr = EP.draw.rr;
  function hud() {
    for (const i of [0, 1]) {
      const f = s.f[i], L = label(i), m = i ? -1 : 1, X = (x) => (i ? 960 - x : x), bx = (x, y, w, h, r, col, lw) => rr(cx, i ? 960 - x - w : x, y, w, h, r, col, lw);
      bx(76, 20, 340, 27, 8, '#4b2350', 4);
      const gw = 334 * (ghost[i] / EP.HP), hw = 334 * (f.hp / EP.HP);
      // can çubuğu ortaya yapışık: dıştan içe doğru azalır
      const fill = (w, col) => { if (w <= 1) return; cx.fillStyle = col; cx.beginPath(); cx.roundRect(i ? 547 : 413 - w, 23, w, 21, 5); cx.fill(); };
      fill(gw, '#ffffff'); fill(hw, f.hp < 250 ? (state.t % 20 < 10 ? '#ff5d6c' : '#ff9a2e') : '#5fe07a'); if (hw > 8) { cx.fillStyle = 'rgba(255,255,255,.4)'; cx.fillRect(i ? 551 : 413 - hw + 4, 26, hw - 8, 5); }
      cx.fillStyle = INK; cx.fillRect(i ? 547 : 283, 50, 130, 8); cx.fillStyle = f.st === 'broken' ? '#ff5d6c' : '#9fe8ff'; const g2 = 126 * (f.guard / 100); cx.fillRect(i ? 549 : 411 - g2, 52, g2, 4);
      bx(14, 14, 54, 58, 10, tint[f.id], 4); T(L.sym, X(41), 46, L.sym.length > 2 ? 21 : 28, INK, 'center', 0); T(String(EP.info[f.id].z), X(26), 26, 12, INK, 'center', 0);
      T(L.name, X(80), 63, 21, '#fff', i ? 'right' : 'left', 5);
      for (let k = 0; k < 2; k++) { const x = X(270 - k * 24); EP.star(cx, x, 63, 9, s.wins[i] > k ? '#ffd13b' : '#6b5a86'); }
      // süper barı: herkeste dört eşit kademe
      for (let k = 0; k < 4; k++) { const v = Math.max(0, Math.min(1, (f.bar - k * 25) / 25)), x0 = 18 + k * 58; bx(x0, 505, 54, 18, 6, '#3a2a5e', 3); if (v > 0) { cx.fillStyle = f.bar >= 100 ? (state.t % 16 < 8 ? '#fff06a' : '#ffb52e') : f.bleach ? '#d8d2e8' : '#6fe3ff'; cx.beginPath(); cx.roundRect(i ? 960 - x0 - 2 - 50 * v : x0 + 2, 507, 50 * v, 14, 4); cx.fill(); } }
      if (f.bar >= 100) T('SÜPER HAZIR!', X(134), 488, 20, '#fff06a', 'center', 5);
      if (f.id === 'Ne' && f.stored > 1) { bx(256, 505, 90, 18, 6, '#3a2a5e', 3); cx.fillStyle = '#ff6a3d'; const w = 86 * (f.stored / 100); cx.fillRect(i ? 960 - 258 - w : 258, 508, w, 12); }
      const q = combo[i]; if (q) { const z = 1 + Math.max(0, q.t - 62) * 0.05; cx.save(); cx.translate(X(92), 150); cx.rotate(-0.08 * m); cx.scale(z, z); T(String(q.n), 0, 0, 58, '#ffd13b'); T('KOMBO', 0, 38, 23, '#fff'); cx.restore(); }
    }
    rr(cx, 444, 12, 72, 58, 14, '#fff7e6', 4); const sec = Math.ceil(s.time / 60); T(String(sec), 480, 43, 36, sec <= 10 ? '#ff3d5e' : INK, 'center', 0);
  }
  function speaker() {
    if (!say || say.t < 0) return; const k = Math.min(1, say.t / 8, (say.life - say.t) / 8); cx.save(); cx.globalAlpha = Math.max(0, k); cx.translate(480, 470 + (1 - k) * 30); cx.font = '700 19px "Baloo 2", sans-serif'; const w = cx.measureText(say.s).width + 34;
    rr(cx, -w / 2 + 24, -19, w, 38, 14, '#fff', 4); T(say.s, 24, 1, 19, INK, 'center', 0);
    cx.translate(-w / 2 - 4, 0); EP.draw.ball(cx, 0, 2, 21, '#ffd9b8'); for (const a of [-1, 1]) EP.draw.ball(cx, a * 19, -8, 9, '#fff', 3); for (const a of [-1, 1]) EP.draw.ball(cx, a * 8, 0, 7, '#d8f5ff', 3); cx.fillStyle = INK; cx.fillRect(-9, -1, 3, 4); cx.fillRect(7, -1, 3, 4); cx.fillRect(-5, 11, 10, 2 + (say.t % 10 < 5 && say.t < 80 ? 4 : 0)); cx.restore();
  }
  function camera() {
    const [a, b] = s.f, d = Math.abs(a.x - b.x), up = Math.max(a.y > 400 ? 0 : a.y, b.y > 400 ? 0 : b.y); let z = Math.max(1, Math.min(1.5, 960 / (d + 360))); z = Math.min(z, Math.max(1, 1.5 - up / 300));
    if (s.phase === 'ko') z = Math.min(1.6, z + 0.1); cam.z += (z - cam.z) * 0.07; const vw = 960 / cam.z; cam.x += (Math.max(0, Math.min(EP.STAGE - vw, (a.x + b.x) / 2 - vw / 2)) - cam.x) * 0.13; cam.x = Math.max(0, Math.min(EP.STAGE - vw, cam.x));
  }
  function fighterAt(f, t, rival) {
    cx.save(); cx.translate(f.x, G - f.y);
    const alt = f.i === 1 && s && f.id === s.f[0].id; EP.drawElectrons(cx, f, t, false);
    cx.save(); cx.scale(f.face, 1); EP.drawMoveFx(cx, f, rival, t, false); cx.restore();
    const jit = f.flash > 0 && s.stop > 0 ? S(t * 3) * 4 : 0; cx.translate(jit, 0); if (f.bleach) cx.globalAlpha = 0.55; if (f.flash > 3) cx.globalAlpha = 0.72; EP.drawFighter(cx, f, t, { alt }); cx.globalAlpha = 1; cx.translate(-jit, 0);
    cx.save(); cx.scale(f.face, 1); EP.drawMoveFx(cx, f, rival, t, true); cx.restore(); EP.drawElectrons(cx, f, t, true);
    if (f.squeak && f.st !== 'ko') { cx.globalAlpha = 0.9; EP.text(cx, t % 60 < 30 ? 'ciyk' : 'viyk', 34, -128, 18, '#ff9ec4', false, 5); cx.globalAlpha = 1; } cx.restore();
  }
  const shadow = (f) => { const k = Math.max(0.3, 1 - f.y / 260); cx.fillStyle = `rgba(34,22,64,${0.32 * k})`; cx.beginPath(); cx.ellipse(f.x, G + 4, 42 * k + 6, 9 * k + 2, 0, 0, TAU); cx.fill(); };
  function drawFight() {
    const t = state.t; camera(); const sh = EP.fx.shake, ox = sh > 0.4 ? S(t * 2.1) * sh : 0, oy = sh > 0.4 ? S(t * 2.9) * sh * 0.6 : 0, z = cam.z;
    cx.setTransform(scale * z, 0, 0, scale * z, (-cam.x * z + ox) * scale, (540 - 540 * z + oy + (z - 1) * 34) * scale);
    EP.drawStage(cx, stage, cam, t); if (blackout) { cx.fillStyle = `rgba(20,10,50,${0.6 * Math.min(1, blackout / 6)})`; cx.fillRect(cam.x - 40, -200, 1100, 900); }
    for (const q of s.fires) EP.drawFire(cx, q, t); const [a, b] = s.f; for (const f of s.f) { EP.drawMeteorMark(cx, f, t); }
    const gone = fin && fin.t > 0 && fin.P.c ? s.f[1 - fin.w] : null; for (const f of s.f) if (f !== gone) shadow(f);
    const front = ['attack', 'grab', 'lock'].includes(b.st) || a.hp <= 0 ? b : a; for (const f of [front === a ? b : a, front]) {
      if (f === gone) continue;
      if (fin && fin.t > 0 && !fin.P.c && f === s.f[1 - fin.w] && f.id === 'He') { cx.save(); cx.translate(f.x + S(fin.t / 5) * 60, G - fin.t * 4.2); cx.rotate(fin.t / 7); EP.drawFighter(cx, doll('He', f.i, 'held'), t, { alt: a.id === b.id }); cx.restore(); continue; } // balon gibi söner, kaçar
      fighterAt(f, t, s.f[1 - f.i]);
    }
    for (const p of s.proj) EP.drawProj(cx, p, t); EP.fx.draw(cx);
    if (gone) { const k = Math.min(1, fin.t / 16), e = 1 + S(k * Math.PI) * 0.35; cx.save(); cx.translate(fin.x, G - 62); cx.fillStyle = 'rgba(255,240,150,.5)'; for (let i = 0; i < 10; i++) { cx.save(); cx.rotate(t / 50 + (i * TAU) / 10); cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(-15, -150 * k); cx.lineTo(15, -150 * k); cx.fill(); cx.restore(); } cx.scale(k * e * 1.35, k * e * 1.35); EP.drawMascot(cx, fin.P.key, t); cx.restore(); }
    cx.setTransform(scale, 0, 0, scale, 0, 0); hud();
    if (big) { const k = Math.min(1, big.t / 7), o = Math.min(1, (big.life - big.t) / 8); cx.save(); cx.globalAlpha = Math.max(0, o); cx.translate(480, big.y); cx.rotate(-0.04); const q = 1.9 - 0.9 * k + (k === 1 ? S(big.t / 9) * 0.015 : 0); cx.scale(q, q); T(big.s, 0, 0, big.size, big.col); cx.restore(); }
    if (fin && fin.t > 4) { const k = Math.min(1, (fin.t - 4) / 12), c = fin.P.c; cx.save(); cx.translate(480, 142); cx.rotate(-0.04); cx.scale(k * (1 + S(k * 3.14) * 0.3), k * (1 + S(k * 3.14) * 0.3)); T(c ? c.f + '!' : 'TEPKİME YOK', 0, 0, c ? 112 : 78, c ? '#ffd13b' : '#fff'); if (c) T(c.n, 0, 70, 32, '#fff'); cx.restore(); }
    speaker(); if (flash > 0.04 && !calm) { cx.fillStyle = `rgba(255,255,255,${flash * 0.8})`; cx.fillRect(0, 0, 960, 540); }
  }
  const crew = EP.order.map((id, i) => Object.assign(doll(id, i > 3 ? 1 : 0), { x: 0, i }));
  function drawMenu() {
    const t = state.t; if (show.cur !== 'title' && !(show.cur === 'book' && trail[0] === 'title')) { if (show.cur === 'select' && t % 3 === 0) for (const i of [0, 1]) { const c = $('card' + i).querySelector('canvas'); if (c) portrait(c, state.sel[i], { i, t, el: 1, h: 172, foot: 0.9, alt: i && state.sel[0] === state.sel[1] }); } return; }
    cx.setTransform(scale, 0, 0, scale, -140 * scale, 0); EP.drawStage(cx, stage, { x: 140 }, t); cx.setTransform(scale, 0, 0, scale, 0, 0);
    crew.forEach((f, i) => { const x = 112 + i * 105, hop = Math.max(0, S(t / 13 - i * 0.8)) * 12; f.bar = 60; f.st = Math.floor(t / 90) % 8 === i ? 'win' : 'idle'; f.t = t; cx.save(); cx.translate(x, 402 - (i % 2) * 16 - (f.st === 'idle' ? hop * 0.4 : 0)); cx.fillStyle = 'rgba(34,22,64,.3)'; cx.beginPath(); cx.ellipse(0, 4, 38, 8, 0, 0, TAU); cx.fill(); EP.drawElectrons(cx, f, t, false); EP.drawFighter(cx, f, t); EP.drawElectrons(cx, f, t, true); cx.restore(); });
  }

  function frame(now) {
    requestAnimationFrame(frame); let dt = Math.min(80, now - last); last = now;
    if (state.mode === 'fight' && !state.paused) {
      const slow = s.phase === 'ko' && s.pt < 34 ? 0.35 : 1; acc += dt * slow; let n = 0;
      while (acc >= 1000 / 60 && n++ < 5 && state.mode === 'fight') { acc -= 1000 / 60; state.t++; tick(); } if (n >= 5) acc = 0;
      drawFight();
    } else if (state.mode === 'menu') { acc += dt; while (acc >= 1000 / 60) { acc -= 1000 / 60; state.t++; } drawMenu(); }
  }
  // testler ve ekran görüntüleri için elle ilerletme
  EP.debug = { start(a, b, kind, st) { state.sel = [a, b]; state.kind = kind || 'two'; state.stage = st || 0; startFight(); state.paused = true; return s; }, step(n) { for (let i = 0; i < n && state.mode === 'fight'; i++) { state.t++; tick(); } if (state.mode === 'fight') drawFight(); }, tick, draw: drawFight, go };
  toggles(); go('title'); requestAnimationFrame(frame);
})(globalThis);
