const test = require('node:test'), assert = require('node:assert/strict');
require('../js/moves.js'); require('../js/engine.js'); require('../js/ai.js'); require('../js/data.js');
const EP = globalThis.EP, B = EP.B, ids = Object.keys(EP.moves);

function fight(a, b, dist) {
  const s = EP.create(a, b); while (s.phase === 'intro') EP.step(s, 0, 0);
  if (dist) { s.f[0].x = 600; s.f[1].x = 600 + dist; } return s;
}
const run = (s, n, a, b, log) => { for (let i = 0; i < n; i++) { EP.step(s, typeof a === 'function' ? a(i) : a || 0, typeof b === 'function' ? b(i) : b || 0); if (log) log.push(...s.ev.map((e) => ({ ...e }))); } return s; };
const tapAt = (m, at = 0, len = 3) => (i) => (i >= at && i < at + len ? m : 0);

test('can herkeste eşit', () => { for (const id of ids) { const s = EP.create(id, 'C'); assert.equal(s.f[0].hp, 1000); assert.equal(s.f[0].bar, 0); } });

test('yumruk vurur, uzaktan vurmaz', () => {
  let s = run(fight('C', 'O', 60), 20, tapAt(B.P)); assert.ok(s.f[1].hp < 1000);
  s = run(fight('C', 'O', 300), 20, tapAt(B.P)); assert.equal(s.f[1].hp, 1000);
});

test('geri basmak vuruşu durdurur', () => { const s = run(fight('C', 'O', 60), 20, tapAt(B.P), B.R); assert.equal(s.f[1].hp, 1000); assert.ok(s.f[1].guard < 100); });

test('tutma gardı deler', () => { const s = run(fight('C', 'O', 55), 70, tapAt(B.E | B.P), B.R); assert.ok(s.f[1].hp < 1000); });

test('tutulan dövüşçü doğru anda basarsa kurtulur', () => {
  const L = []; run(fight('C', 'O', 55), 60, tapAt(B.E | B.P), (i) => (i > 16 && i < 19 ? B.E | B.P : 0), L);
  assert.ok(L.some((e) => e.type === 'grab')); assert.ok(L.some((e) => e.type === 'escape'));
});

test('iki tuş birkaç kare arayla basılsa da özel hamle çıkar', () => {
  for (const gap of [0, 1, 2, 3, 4]) { const L = []; run(fight('C', 'O', 400), 30, (i) => (i < 8 ? B.P : 0) | (i >= gap && i < 8 ? B.K : 0), 0, L); assert.ok(L.some((e) => e.type === 'move' && e.m.slot === 'sig'), 'ara ' + gap); }
});

test('özel hareketler tek tuşla çıkar', () => {
  const one = { sig: B.SIG, bond: B.BOND, move: B.MOVE, anti: B.ANTI }, first = (id, a) => { const L = []; run(fight(id, 'C', 400), 30, a, 0, L); const e = L.find((q) => q.type === 'move' && q.i === 0 && q.m.special); return e && e.m.slot; };
  for (const id of ids) for (const k in one) assert.equal(first(id, tapAt(one[k])), EP.moves[id][k] ? k : undefined, id + ' ' + k);
  assert.equal(first('C', (i) => B.D | tapAt(B.SIG, 5)(i)), 'sig'); // eğilirken de atış çıkar
  assert.equal(first('C', (i) => B.P | tapAt(B.SIG, 25)(i)), 'sig'); // yumruk basılı kalsa da çıkar
  const L = []; run(fight('C', 'O', 55), 60, tapAt(B.BOND), tapAt(B.BOND, 17), L); assert.ok(L.some((e) => e.type === 'escape'));
  const hit = (n) => { const s = run(fight('Na', 'C', 200), 120, tapAt(B.MOVE, 0, n)); return 1000 - s.f[1].hp; }; assert.ok(hit(45) > hit(3));
});

test('süper yalnızca bar doluyken çıkar ve barı boşaltır', () => {
  let L = []; let s = fight('H', 'O', 100); run(s, 10, tapAt(B.S), 0, L); assert.ok(!L.some((e) => e.type === 'super'));
  L = []; s = fight('H', 'O', 100); s.f[0].bar = 100; run(s, 10, tapAt(B.P | B.K | B.E), 0, L); assert.ok(L.some((e) => e.type === 'super')); assert.equal(s.f[0].bar, 0);
});

test('her hamle her rakibe aynı hasarı verir', () => {
  const press = { sig: B.P | B.K, anti: B.D | B.P | B.K, bond: B.E | B.P, move: B.E | B.K };
  for (const a of ids) for (const slot in press) {
    if (!EP.moves[a][slot]) continue;
    const got = ids.map((d) => { const L = []; const s = fight(a, d, 58); run(s, 110, tapAt(press[slot]), 0, L); const h = L.find((e) => e.type === 'hit'); return h ? h.dmg : 0; });
    assert.equal(new Set(got).size, 1, `${a} ${slot}: ${got}`);
  }
});

test('herkeste atış, tutuş, hikaye hareketi, yükselen vuruş ve süper var', () => {
  for (const id of ids) { const m = EP.moves[id]; assert.deepEqual(Object.keys(m).sort(), ['anti', 'bond', 'move', 'sig', 'super'], id); assert.ok(m.bond.grab, id); assert.ok(m.sig.proj || m.sig.beam, id); assert.ok(m.anti.box[3] >= 60, id); }
});

test('Pirit tuttukça güçlenir', () => {
  const d = (n) => { const L = []; run(fight('Na', 'O', 90), 100, tapAt(B.E | B.K, 0, n), 0, L); return L.find((e) => e.type === 'hit').dmg; }; assert.ok(d(45) > d(5));
});

test('Obsidyen karşıladığı vuruşun gücünü saklar, enerji zamanla söner', () => {
  const s = fight('Ne', 'O', 60); run(s, 14, tapAt(B.TUT), tapAt(B.P, 3)); assert.equal(s.f[0].hp, 1000); const v = s.f[0].stored; assert.ok(v > 0); run(s, 120); assert.ok(s.f[0].stored < v);
});

test('aynı girdiler aynı maçı verir', () => {
  const go = () => { const s = EP.create('Na', 'Cl'), a = EP.makeAI(0, 2, 3), b = EP.makeAI(1, 2, 9); run(s, 1500, () => a(s), () => b(s)); return JSON.stringify(s.f.map((f) => [f.hp, f.x, f.bar])); }; assert.equal(go(), go());
});

test('bütün eşleşmeler hatasız biter, sayılar bozulmaz', () => {
  for (const a of ids) for (const b of ids) for (const lv of [0, 2]) {
    const s = EP.create(a, b), A = EP.makeAI(0, lv, 11), Z = EP.makeAI(1, lv, 23); let n = 0;
    while (!s.over) { EP.step(s, A(s), Z(s)); if (s.phase === 'ko' && s.pt > 5 && !s.over) EP.nextRound(s); for (const f of s.f) assert.ok(Number.isFinite(f.x + f.y + f.hp + f.bar) && f.x >= 40 && f.x <= EP.STAGE - 40 && f.hp >= 0 && f.bar <= 100, a + b); assert.ok(++n < 40000, a + b); }
    assert.ok(s.winner === 0 || s.winner === 1);
  }
});

test('rastgele tuşlar motoru kilitlemez', () => {
  let r = 7; const rnd = () => (r = (r * 16807) % 2147483647);
  for (const a of ids) { const s = fight(a, ids[(ids.indexOf(a) + 3) % 8]); let x = 0, y = 0; for (let i = 0; i < 4000; i++) { if (i % 5 === 0) { x = rnd() % 8192; y = rnd() % 8192; } EP.step(s, x, y); if (s.phase === 'ko' && s.pt > 5 && !s.over) EP.nextRound(s); } if (!s.over) { s.stop = 0; run(s, 400); for (const f of s.f) assert.ok(!['held', 'grab', 'lock', 'launched', 'tepe'].includes(f.st), a + ' ' + f.st); } }
});

test('her taşın bilgisi, her hamlenin adı ve metni var', () => {
  assert.deepEqual([...EP.order].sort(), [...ids].sort()); assert.equal(new Set(ids.map((k) => EP.info[k].name)).size, ids.length);
  for (const a of ids) { const I = EP.info[a]; assert.ok(I.name && I.f && I.title && I.alt && I.win && I.hikaye, a); for (const k in EP.moves[a]) assert.equal(EP.moveText[a][k].length, 2, a + k); }
  const ad = ids.flatMap((a) => Object.values(EP.moves[a]).map((m) => m.n)); assert.equal(new Set(ad).size, ad.length); // aynı ad iki hamleye verilmez
});

test('alçak vuruş eğilerek, hava vuruşu ayakta durdurulur', () => {
  const son = (a, d, air) => { const s = fight('C', 'O', 70), L = []; if (air) { s.f[0].y = 60; s.f[0].vy = -1; } run(s, 26, tapAt(a), d, L); return L.find((e) => e.type === 'hit' || e.type === 'block').type; };
  assert.equal(son(B.D | B.K, B.R), 'hit'); assert.equal(son(B.D | B.K, B.R | B.D), 'block');
  assert.equal(son(B.K, B.R), 'block'); assert.equal(son(B.K, B.R, 1), 'block'); assert.equal(son(B.K, B.R | B.D, 1), 'hit');
});

test('aynı tuşa basıp durmak zor rakibi yenmez', () => {
  for (const [id, k] of [['O', B.P], ['Na', B.MOVE], ['Fe', B.K], ['Ne', B.SIG]]) {
    let win = 0, n = 0; for (const o of ids) if (o !== id) for (const sd of [3, 17, 41]) {
      const s = EP.create(id, o), ai = EP.makeAI(1, 2, sd); let i = 0; while (s.phase !== 'ko' && i++ < 5000) { const far = Math.abs(s.f[0].x - s.f[1].x) > 80; EP.step(s, (far ? (s.f[0].x < s.f[1].x ? B.R : B.L) : 0) | (i % 6 < 3 ? k : 0), ai(s)); } win += s.winner === 0; n++;
    } assert.ok(win / n < 0.45, `${id}: ${win}/${n}`);
  }
});

test('art arda yumruk sonsuz zincir kurmaz', () => {
  for (const id of ids) { const p = EP.kit[id].P; assert.ok(p.hs - (p.a - 1 + p.r) < p.s + 1, id); }
});

test('raunt sonunda dövüşçüler buluşur ve yumruk tokuşturur, süre bitince selamlaşırlar', () => {
  for (const [a, b] of [['C', 'Cl'], ['Fe', 'He'], ['Ne', 'O']]) for (const [x, y] of [[560, 640], [60, 120], [1180, 1100], [300, 900]]) {
    const s = EP.create(a, b); Object.assign(s, { winner: 0, over: true, phase: 'ko' }); s.f[0].x = x; s.f[1].x = y; s.f[1].hp = 0; EP.dost(s); const ses = [];
    for (let i = 0; i < EP.DOST.SON; i++) { EP.step(s, 0, 0); ses.push(...s.ev.filter((e) => e.type === 'dost').map((e) => e.k)); }
    assert.equal(s.phase, 'dost'); assert.ok(Math.abs(Math.abs(s.f[0].x - s.f[1].x) - EP.DOST.ARA) < 1); assert.equal(s.f[0].face, -s.f[1].face);
    assert.deepEqual(ses, ['tut', 'tok']);
  }
  for (const [h0, h1, beklenen] of [[700, 300, ['selam']], [300, 300, ['selam']], [0, 0, ['tut', 'tok']]]) { // berabere rauntta kazanan yoktur
    const s = EP.create('C', 'O'); Object.assign(s, { winner: h0 > h1 ? 0 : -1, phase: 'ko' }); s.f[0].hp = h0; s.f[1].hp = h1; EP.dost(s); const ses = [];
    while (s.pt < EP.DOST.SON) { EP.step(s, 0, 0); ses.push(...s.ev.filter((e) => e.type === 'dost').map((e) => e.k)); }
    assert.deepEqual(ses, beklenen);
  }
});

test('her dövüşçünün atışı, tutuşu ve vuruş duruşları kendine özgü', () => {
  const tek = (f) => { const v = ids.map(f).filter(Boolean); assert.equal(new Set(v).size, v.length, v.join()); };
  tek((k) => Object.values(EP.moves[k]).map((m) => m.proj).find(Boolean)); tek((k) => EP.moves[k].bond.grab && EP.moves[k].bond.grab.poz);
  for (const n of ['P', 'K', 'E']) tek((k) => EP.kit[k][n].pose);
  for (const id of ids) assert.ok(Object.values(EP.moves[id]).some((m) => m.proj || m.uza || (m.beam && m.box[1] > 300)), id + ' uzaktan bir şey atmalı');
});

test('atışlar kendi davranışını gösterir', () => {
  const at = (id, k, n, hold = 3) => { const s = fight(id, 'C', 500), L = []; s.f[0].x = 200; s.f[1].x = 1100; run(s, n, tapAt(B[k], 0, hold), 0, L); return [s, L]; };
  assert.ok(at('C', 'SIG', 120)[1].filter((e) => e.type === 'sek').length >= 2); assert.equal(at('H', 'SIG', 40)[0].proj.length, 3);
  const [, p] = at('Na', 'SIG', 120), [, q] = at('Na', 'SIG', 160, 50), yer = (L) => L.find((e) => e.type === 'patla').x; assert.ok(yer(q) > yer(p) + 100); // tuttukça uzağa düşer
  const s = fight('He', 'C', 160), L = []; run(s, 70, tapAt(B.SIG), 0, L); assert.ok(L.some((e) => e.type === 'balon')); assert.ok(s.f[1].y > 30);
  const h = fight('H', 'C', 200); h.f[0].y = 120; h.f[0].st = 'jump'; const M = []; run(h, 60, tapAt(B.MOVE), 0, M); assert.ok(M.some((e) => e.type === 'hit' && e.m.slot === 'move'));
});

test('tutuşlar rakibi doğru yere bırakır, duvarda bile sahneden çıkarmaz', () => {
  for (const id of ids) { if (!EP.moves[id].bond.grab) continue;
    for (const x of [60, 600, 1170]) { const s = fight(id, 'Ne', 60), L = []; s.f[0].x = x; s.f[1].x = x + 56; run(s, 45, tapAt(B.BOND), 0, L); assert.ok(L.some((e) => e.type === 'grab'), id); const yan = s.f[0].face; run(s, 200, 0, 0, L); const e = L.find((q) => q.type === 'firlat'); assert.ok(e, id); for (const f of s.f) assert.ok(f.x >= 48 && f.x <= EP.STAGE - 48 && f.y === 0 && EP.isFree(f), id + x + f.st); if (x === 600) assert.equal((s.f[1].x - s.f[0].x) * yan < 0, id === 'C', id); }
  }
});

const havada = (id, d, dist, y = 130) => { const s = fight(id, d, dist); Object.assign(s.f[0], { y, vy: 1, vx: 3, st: 'jump' }); return s; };

test('zıplarken atış tuşu çapraz atar, Taş Vuruşu tuşu çapraz dalar', () => {
  for (const id of ids) {
    const s = havada(id, 'C', 260), L = []; let iner = 0; for (let i = 0; i < 40; i++) { EP.step(s, i < 3 ? B.SIG : 0, 0); L.push(...s.ev.map((e) => ({ ...e }))); if (s.proj.some((p) => p.vy < 0 && p.vx > 0)) iner = 1; }
    assert.ok(L.some((e) => e.type === 'shoot'), id + ' havadan atmalı'); assert.ok(iner, id + ' atış aşağı ve ileri gitmeli');
    const q = havada(id, 'C', 120), M = []; run(q, 13, tapAt(B.E), 0, M); assert.ok(q.f[0].vx > 0 && q.f[0].vy < 0, id + ' çapraz iner'); run(q, 40, 0, 0, M); assert.ok(M.some((e) => e.type === 'hit' && e.m.slot === 'aE'), id + ' dalış vurmalı');
  }
});

test('havada tutuş zıplayan rakibi yakalar, yerdekini yakalamaz', () => {
  for (const id of ids) {
    const s = havada(id, 'C', 50), L = []; Object.assign(s.f[1], { y: 120, vy: 1, st: 'jump' }); run(s, 90, tapAt(B.BOND), 0, L); assert.ok(L.some((e) => e.type === 'grab' && e.m.slot === 'hava'), id); assert.ok(s.f[1].hp < 1000, id); for (const f of s.f) assert.ok(f.y >= 0, id);
  }
  const s = havada('C', 'O', 40, 60), L = []; run(s, 40, tapAt(B.BOND), 0, L); assert.ok(!L.some((e) => e.type === 'grab'));
});

test('tutuş tuşu birkaç adım öteden de yakalar', () => { for (const id of ids) { const L = []; run(fight(id, 'C', 130), 60, tapAt(B.BOND), 0, L); assert.ok(L.some((e) => e.type === 'grab'), id); } });

test('Obsidyen tuttuğu rakibi başka bir yere ışınlar', () => { const s = fight('Ne', 'C', 56), L = []; run(s, 120, tapAt(B.BOND), 0, L); assert.ok(L.some((e) => e.type === 'blink' && e.i === 1)); assert.ok(s.f[1].hp < 1000); });

test('rakibin üstüne çıkılır, üstteki basar ya da fırlatır, alttaki yakalar', () => {
  const cik = () => { const s = havada('C', 'O', 10, 150); s.f[0].vx = 0; s.f[0].vy = -1; for (let i = 0; i < 30 && s.f[0].st !== 'tepe'; i++) EP.step(s, 0, 0); assert.equal(s.f[0].st, 'tepe'); run(s, 10); return s; };
  let s = cik(), L = []; run(s, 40, tapAt(B.K), 0, L); assert.ok(L.some((e) => e.type === 'hit' && e.m.slot === 'ez')); assert.notEqual(s.f[0].st, 'tepe');
  s = cik(); L = []; run(s, 60, tapAt(B.BOND), 0, L); assert.ok(L.some((e) => e.type === 'grab' && e.i === 0 && e.m.slot === 'makas')); assert.ok(s.f[1].hp < 1000);
  s = cik(); L = []; run(s, 60, 0, tapAt(B.BOND), L); assert.ok(L.some((e) => e.type === 'grab' && e.i === 1 && e.m.slot === 'kap')); assert.ok(s.f[0].hp < 1000);
  s = cik(); run(s, 200); assert.ok(EP.isFree(s.f[0]) && s.f[0].y === 0); // kimse bir şey yapmazsa kendi iner
});

test('karşılama yumruğu, tekmeyi ve atışı geri çevirir, tutuşa yenilir', () => {
  for (const k of [B.P, B.K]) { const s = fight('C', 'O', 60), L = []; run(s, 70, tapAt(B.TUT, 1), tapAt(k), L); assert.ok(L.some((e) => e.type === 'karsi')); assert.equal(s.f[0].hp, 1000); assert.ok(s.f[1].hp < 1000); assert.ok(s.f[1].x < s.f[0].x, 'arkaya savrulur'); }
  for (const id of ids) { // her atış geri döner ve sahibini vurur
    const s = fight('C', id, id === 'Cl' ? 190 : 220), L = []; let tut = 0; for (let i = 0; i < 220 && s.f[1].hp === 1000; i++) { const p = s.proj.find((q) => q.o === 1); if (p && !tut && Math.abs(p.x - s.f[0].x) < Math.abs(p.vx) * 5 + p.w / 2 + 24) tut = i + 1; if (id === 'Ne' && i === EP.moves.Ne.sig.s - 5) tut = i + 1; EP.step(s, tut && i < tut + 3 ? B.TUT : 0, i < 3 ? B.SIG : 0); L.push(...s.ev.map((e) => ({ ...e }))); }
    assert.ok(L.some((e) => e.type === 'karsi'), id); if (id !== 'Na') assert.ok(s.f[1].hp < 1000, id + ' kendi atışını yemeli');
  }
  const s = fight('C', 'O', 60), L = []; run(s, 60, tapAt(B.TUT), tapAt(B.BOND), L); assert.ok(L.some((e) => e.type === 'grab' && e.i === 1));
});

test('dövüşçü rakip öbür yana geçer geçmez ona döner, ikisi iç içe geçmez', () => {
  const s = fight('C', 'O', 75); let gec = 0, yan = 1; // soldaki sağdakinin üstünden atlar
  for (let i = 0; i < 120; i++) { EP.step(s, i < 3 ? B.U | B.R : B.R, 0); const [a, b] = s.f, y = Math.sign(b.x - a.x); if (y && y !== yan) { gec++; yan = y; } if (y && a.st !== 'attack' && Math.abs(a.x - b.x) > 3) { assert.equal(b.face, -y, 'kare ' + i); assert.equal(a.face, y, 'kare ' + i); } }
  assert.ok(gec > 0);
  for (const id of ids) { const q = fight(id, 'Fe', 300); run(q, 200, B.R, B.L); assert.ok(Math.abs(q.f[0].x - q.f[1].x) >= EP.GOVDE - 10, id + ' ' + Math.abs(q.f[0].x - q.f[1].x)); }
});

const tepeye = (a, b) => { const s = fight(a, b, 60), f = s.f[0]; f.x = s.f[1].x; f.y = 190; f.vy = -2; f.st = 'jump'; let n = 0; while (f.st !== 'tepe' && n++ < 60) EP.step(s, 0, 0); assert.equal(f.st, 'tepe', a); return s; };
test('tepeden bara tutunulur, yumruk canı düşürür, raunt bitmez ve ikinci kez yapılamaz', () => {
  for (const id of ids) {
    const s = tepeye(id, 'C'), L = []; run(s, 12, 0, 0); run(s, 150, (i) => (i < 3 ? B.U : i > 20 && i % 18 < 2 ? B.P : 0), 0, L);
    assert.ok(L.filter((e) => e.type === 'bar' && e.k === 'vur').length >= 4, id); assert.ok(s.f[1].hp < 1000 && s.f[1].hp > 800, id + ' ' + s.f[1].hp); assert.equal(s.f[0].baskin, 1);
  }
  const s = tepeye('C', 'O'), L = []; s.f[1].hp = 5; run(s, 12, 0, 0); run(s, 170, (i) => (i < 3 ? B.U : i > 20 && i % 18 < 2 ? B.P : 0), 0, L); assert.equal(s.f[1].hp, 1); assert.equal(s.phase, 'fight');
});

test('bara asılan rakip zıplayıp vurarak indirilir, sağa sola basmak süreyi kısaltır', () => {
  const sure = (b) => { const s = tepeye('C', 'O'); run(s, 12, 0, 0); let n = 0; for (let i = 0; i < 400; i++) { EP.step(s, i < 3 ? B.U : 0, b(i)); if (s.f[0].st === 'bar') n++; } return n; };
  const bos = sure(() => 0); assert.ok(sure((i) => (i % 8 < 3 ? B.L : i % 8 > 3 && i % 8 < 7 ? B.R : 0)) < bos * 0.75); assert.ok(sure((i) => (i > 30 && i < 34 ? B.U : i > 44 && i < 48 ? B.K : 0)) < bos * 0.7);
});

test('hipnoz ayakta duranı tutar; gard alan, eğilen ve zıplayan kaçar; süresi ve vuruş sınırı vardır', () => {
  const dene = (b, son) => { const s = fight('Ne', 'O', 120), L = []; run(s, son || 40, tapAt(B.MOVE), b, L); return [L.some((e) => e.type === 'buyu'), s]; };
  assert.ok(dene(0)[0]); assert.ok(!dene(B.R)[0]); assert.ok(!dene(B.D)[0]); assert.ok(!dene((i) => (i > 8 && i < 12 ? B.U : 0))[0]);
  let [, s] = dene(0); assert.equal(s.f[1].st, 'hipno'); run(s, 200, 0, 0); assert.notEqual(s.f[1].st, 'hipno'); assert.ok(s.f[1].uyanik > 0);
  [, s] = dene(0); let n = 0, h = 0; while (s.f[1].st === 'hipno' && n++ < 200) { EP.step(s, (n % 20 < 3 ? B.P : 0) | (s.f[1].x - s.f[0].x > 72 ? B.R : 0), 0); if (s.ev.some((e) => e.type === 'hit')) h++; } assert.ok(h >= 3 && n < 200, h + ' ' + n);
});

test('tütsü dumanı içinde kalanı uyutur, içinden çıkan uyumaz, ilk vuruş uyandırır', () => {
  const s = fight('He', 'Fe', 230), L = []; run(s, 130, tapAt(B.MOVE), 0, L); assert.ok(L.some((e) => e.type === 'buyu' && e.k === 'uyku' && e.i === 1));
  const k = fight('He', 'Fe', 230), M = []; run(k, 130, tapAt(B.MOVE), (i) => (i > 30 ? B.R : 0), M); assert.ok(!M.some((e) => e.type === 'buyu'));
  const q = fight('He', 'Fe', 60); Object.assign(q.f[1], { st: 'hipno', buyu: 'uyku', stun: 90, t: 0 }); run(q, 14, tapAt(B.P), 0); assert.ok(q.f[1].hp < 1000); assert.notEqual(q.f[1].st, 'hipno');
});

test('Demo modundaki bilgisayar bar baskınını, hipnozu ve dumanı gösterir', () => {
  const say = { bar: 0, hipnoz: 0, uyku: 0 };
  for (let k = 0; k < 4; k++) {
    const s = EP.create('Ne', 'He'), A = EP.makeAI(0, 2, k * 77 + 1, true), Z = EP.makeAI(1, 2, k * 991 + 5, true), eski = ['', '']; let n = 0;
    while (!s.over && n++ < 24000) { EP.step(s, A(s), Z(s)); for (const f of s.f) { if (f.st !== eski[f.i]) { eski[f.i] = f.st; if (f.st === 'bar') say.bar++; if (f.st === 'hipno') say[f.buyu]++; } } if (s.phase === 'ko' && s.pt > 5 && !s.over) EP.nextRound(s); }
  }
  assert.ok(say.bar >= 2 && say.hipnoz >= 4 && say.uyku >= 2, JSON.stringify(say));
});
