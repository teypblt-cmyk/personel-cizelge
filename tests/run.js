/* Personel Çizelgesi kalıcı testleri.
   Uygulamanın gerçek index.html dosyasını başsız bir tarayıcıda açar (internet kapalı, sahte veri) ve
   dağıtım kurallarını, Aİ komutlarını, Görev Planlama'yı ve izin eşleşmesini denetler.
   Çalıştırma:  node tests/run.js   (playwright gerekir) */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };

const NAMES = ['Abdullah Şahin', 'Akif Balı', 'Muhammed Daşçı', 'Arif Özhan', 'Yıldıray Çobanoğlu', 'Muhammet Akıncı', 'Mustafa Kandemir', 'Aykut Karaca', 'Batuhan Pehlivan', 'Barbaros Zerey', 'Eyüp Bulut', 'Burak Gürel', 'Yusuf Yılmaz', 'Muhammed Önler', 'Emrah Ak', 'Oğuzhan Toprakçı', 'Melike Akbulut'];

/* Sayfada çalışır: temiz bir örnek veri kurar. Okullar: Bahçelievler A1..A4, Yenibosna B1..B4. Noktalar: Bahçelievler "Yaya Sokak" (1 kişi), Yenibosna "Fatih Caddesi" (3) ve "Ahmet Yesevi Mahmutbey" (3). */
function setupInPage(names) {
  authed = true; hideLogin(); VRD = '';
  document.querySelectorAll('.csov').forEach(function (x) { x.remove() });
  S.names = names.slice();
  for (var w = 0; w < S.w.length; w++) for (var p = 0; p < N; p++) for (var d = 0; d < 7; d++) S.w[w][p][d] = '';
  S.gl = {}; S.gp = {}; S.ri = {}; S.ex = {}; S.en = {}; S.evtd = {}; S.evt = ''; S.xcodes = []; S.co = {}; S.nl = {};
  S.gi = { s: [[], []], t: [[], []] }; S.nid = 0; delete S.ag; agInit();
  var T = { A: [], B: [] };
  ['A1', 'A2', 'A3', 'A4'].forEach(function (n) { var id = nid(); S.gi.s[0].push({ id: id, t: 'Bah ' + n, off: false }); T.A.push(id) });
  ['B1', 'B2', 'B3', 'B4'].forEach(function (n) { var id = nid(); S.gi.s[1].push({ id: id, t: 'Yen ' + n, off: false }); T.B.push(id) });
  T.yaya = nid(); S.gi.t[0].push({ id: T.yaya, t: 'Yaya Sokak', off: false });
  T.fatih = nid(); S.gi.t[1].push({ id: T.fatih, t: 'Fatih Caddesi', off: false });
  T.yesevi = nid(); S.gi.t[1].push({ id: T.yesevi, t: 'Ahmet Yesevi Mahmutbey', off: false });
  S.ag.pn = {}; S.ag.pn[T.yaya] = 1; S.ag.pn[T.fatih] = 3; S.ag.pn[T.yesevi] = 3;
  S.ag.ps = {}; S.ag.pairs = []; S.ag.dp = {}; S.ag.fx = {}; S.ag.au = {};
  window.T = T; window.D = 1; /* test günü: Salı (hafta içi) */
  /* Planlayıcıyı doğrudan çağırmak için yardımcı */
  window.plan = function (opt) {
    var o = Object.assign({ sef: [null, null], nB: 4, nY: 13, sefS: [true, true], sefT: [true, true], both: [true, true], mode: 'cift', fix: [], pn: S.ag.pn, ps: S.ag.ps, nos: {}, pairs: [] }, opt || {});
    var pl = agPlan(window.D, o), out = { reg: pl.reg, warn: pl.warn, sch: {}, pt: {}, B: [], Y: [] };
    Object.keys(pl.gp).forEach(function (k) { var a = k.split('|'); (a[2] === 's' ? out.sch : out.pt)[a[4]] = pl.gp[k].slice() });
    for (var q = 0; q < N; q++) { if (pl.reg[q] === '1') out.B.push(q); if (pl.reg[q] === '2') out.Y.push(q) }
    return out;
  };
  save(); show(); buildGV();
  return T;
}

const tests = [];
const test = (name, fn) => tests.push({ name, fn });
const eq = (a, b, msg) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error((msg || 'eşit değil') + ': ' + JSON.stringify(a) + ' ≠ ' + JSON.stringify(b)) };
const ok = (c, msg) => { if (!c) throw new Error(msg || 'koşul sağlanmadı') };

/* ---------- Sürüm ---------- */
test('sürüm numarası başlıkta ve önbellek dosyasında aynı', async () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const vs = [...html.matchAll(/class="(?:[\w-]+ )*appv">v([\d.]+)</g)].map(m => m[1]);
  ok(vs.length >= 1, 'başlıkta sürüm yok'); ok(vs.every(v => v === vs[0]), 'başlıktaki sürümler farklı: ' + vs);
  const m = sw.match(/cizelge-v([\d.]+)/); ok(m, 'sw.js içinde sürüm yok'); eq(m[1], vs[0], 'sw.js sürümü farklı');
});

/* ---------- Planlayıcı ---------- */
test('bölge sayıları tutar ve izinliler dağıtılmaz', async (p) => {
  const r = await p.evaluate(() => { S.w[wk][5][D] = 'I'; S.w[wk][6][D] = 'R'; return plan({ nB: 4, nY: 11 }) });
  eq(r.B.length, 4); eq(r.Y.length, 11); ok(r.B.indexOf(5) < 0 && r.Y.indexOf(5) < 0 && r.Y.indexOf(6) < 0, 'izinli dağıtılmış');
});

test('sabit noktadaki kişi okula yazılmaz; tek kişilik bölgede okullar destekle dolar', async (p) => {
  const r = await p.evaluate(() => { S.ag.ps[T.yaya] = true; var x = plan({ nB: 1, nY: 16 }); x.T = T; return x });
  eq(r.B.length, 1); const b = r.B[0];
  eq(r.pt[r.T.yaya], [b], 'sabit noktada bölgenin kişisi yok');
  r.T.A.forEach(id => { ok(r.sch[id] && r.sch[id].length === 1, 'Bahçelievler okulu boş: ' + id); ok(r.sch[id][0] !== b, 'sabit noktadaki kişi okula yazılmış') });
  eq(r.warn, [], 'uyarı çıktı');
});

test('bölgenin kendi kişileri okulu önce alır, artan okul destekle dolar', async (p) => {
  const r = await p.evaluate(() => { var x = plan({ nB: 3, nY: 14 }); x.T = T; return x });
  const own = r.T.A.filter(id => r.B.indexOf(r.sch[id][0]) > -1).length;
  eq(own, 3, 'Bahçelievler kişileri 3 okul almadı'); eq(r.T.A.filter(id => r.Y.indexOf(r.sch[id][0]) > -1).length, 1, 'destek sayısı yanlış');
});

test('çift okul işaretliyse tek kişide birleşir, işaret kalkınca ayrılır', async (p) => {
  const r = await p.evaluate(() => { var a = plan({ nB: 2, nY: 15, pairs: [[T.A[0], T.A[1]]] }), b = plan({ nB: 2, nY: 15, pairs: [] }); return { a: a, b: b, T: T } });
  eq(r.a.sch[r.T.A[0]], r.a.sch[r.T.A[1]], 'işaretli çift ayrı kişilerde');
  ok(r.b.sch[r.T.A[0]][0] !== r.b.sch[r.T.A[1]][0], 'işaretsiz çift aynı kişide');
});

test('çift okul destek gelen kişide de birlikte kalır', async (p) => {
  const r = await p.evaluate(() => { S.ag.ps[T.yaya] = true; var x = plan({ nB: 1, nY: 16, pairs: [[T.A[0], T.A[1]]] }); x.T = T; return x });
  eq(r.sch[r.T.A[0]], r.sch[r.T.A[1]], 'destekte çift ayrıldı'); ok(r.Y.indexOf(r.sch[r.T.A[0]][0]) > -1, 'çifti Yenibosna kişisi almadı');
});

test('şef "nokta Yok" ve "okul Yok" ise hiçbir göreve yazılmaz', async (p) => {
  const r = await p.evaluate(() => plan({ nB: 4, nY: 13, sef: [null, 1], fix: [{ p: 1, r: 1, s: false, sid: null, id: null, chief: true }] }));
  ok(r.Y.indexOf(1) > -1, 'şef bölgede değil');
  Object.keys(r.sch).concat(Object.keys(r.pt)).forEach(k => ok((r.sch[k] || r.pt[k]).indexOf(1) < 0, 'şef göreve yazılmış: ' + k));
});

test('elle yazılan kişi yazıldığı noktada kalır', async (p) => {
  const r = await p.evaluate(() => { var x = plan({ fix: [{ p: 7, r: 1, s: null, sid: null, id: T.yesevi, chief: false }] }); x.T = T; return x });
  ok(r.pt[r.T.yesevi].indexOf(7) > -1, 'elle yazılan noktada değil'); eq(r.pt[r.T.yesevi].length, 3, 'nokta kişi sayısı tutmadı');
});

test('"okul Yok" denen kişi okul almaz ama noktaya yazılabilir', async (p) => {
  const r = await p.evaluate(() => plan({ fix: [{ p: 8, r: 1, s: false, sid: null, id: 'auto', chief: false }] }));
  Object.keys(r.sch).forEach(k => ok(r.sch[k].indexOf(8) < 0, 'okul yazıldı'));
});

test('destek: daha önce desteğe gitmiş kişi yerine gitmemiş olan seçilir', async (p) => {
  const r = await p.evaluate(() => {
    /* Geçmiş (önceki gün): Yenibosna'dan 3..15 numaralı herkes bir kez Bahçelievler'in A1 okuluna desteğe gitmiş, yalnız 16 gitmemiş.
       Bugün destek isteyen okul A4; o okula kimse gitmediği için seçimi yalnızca destek sayısı belirler. */
    var d0 = D - 1; for (var q = 3; q < 16; q++) S.w[wk][q][d0] = '2';
    var lk = lkey(wk, d0, 's', 0); S.gl[lk] = [T.A[0]]; S.gp[pkey(wk, d0, 's', 0, T.A[0])] = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
    var fix = []; [0, 1, 2].forEach(function (q) { fix.push({ p: q, r: 0, s: null, sid: null, id: 'auto', chief: false }) });
    for (var q2 = 3; q2 < 17; q2++) fix.push({ p: q2, r: 1, s: null, sid: null, id: 'auto', chief: false });
    var x = plan({ nB: 3, nY: 14, fix: fix }); x.T = T; return x
  });
  const borrowed = r.T.A.map(id => r.sch[id][0]).filter(q => r.Y.indexOf(q) > -1);
  eq(borrowed.length, 1); eq(borrowed[0], 16, 'desteğe daha önce giden seçildi');
});

/* ---------- Aİ komutları ---------- */
test('komut: "<nokta> <isimler> çalışacak" ve "ekle"', async (p) => {
  const r = await p.evaluate(() => { var a = agPointCmd(D, 'Ahmet Yesevi Akif Aykut ve Oğuzhan çalışacak'), b = agPointCmd(D, "Akif'i de Ahmet Yesevi Mahmut Bey'e ekle"), c = agPointCmd(D, 'Yaya sokak Arif çalışacak gerisi sende'); return { a: a, b: b, c: c, rest: agRestCmd('Yaya sokak Arif çalışacak gerisi sende'), T: T } });
  eq(r.a.id, r.T.yesevi); eq(r.a.ppl, [1, 7, 15]); ok(!r.a.add);
  eq(r.b.id, r.T.yesevi); eq(r.b.ppl, [1]); ok(r.b.add, 'ekle modu algılanmadı');
  eq(r.c.id, r.T.yaya); eq(r.c.ppl, [3]); ok(r.rest, '"gerisi sende" algılanmadı');
});

test('komut: okul / nokta / görev yazma, bölge ve şef', async (p) => {
  const r = await p.evaluate(() => ({ s: agNoCmd("Eyüp'e okul yazma"), t: agNoCmd("Eyüp'e nokta yazma"), g: agNoCmd("Eyüp'e görev yazma"), c: agNoCmd('Bahçelievlerin şefi Abdullah Şahin görev verme'), n: agNoCmd("Eyüp'ün Aykut'la yerini değiştir") }));
  eq([r.s.k, r.t.k, r.g.k], ['s', 't', 'g']); eq(r.s.ppl, [10]);
  eq(r.c.k, 'g'); eq(r.c.ppl, [0]); eq(r.c.r, 0); ok(r.c.chief, 'şef algılanmadı'); eq(r.n, null, 'yer değiştir cümlesi yazma sanıldı');
});

test('komut: göreli sayı ve isim eşleştirme', async (p) => {
  const r = await p.evaluate(() => ({ c: agCountCmd("Abdullah Şahin'in yanına Bahçelievler'de en az çalışmış iki kişiyi ver"), y: agCountCmd('Yenibosnaya 2 kişi daha ekle'), abs: agCountCmd('Bahçelievler 3 kişi olsun'), two: agTwo("Muhammet Daşçı ile Aykut'un yerini değiştir"), amb: agTwo('muhammet ile aykut yer değiştir') }));
  eq([r.c.r, r.c.n], [0, 2]); eq(r.c.ppl, [0]); eq([r.y.r, r.y.n], [1, 2]); eq(r.abs, null, 'doğrudan sayı göreli sanıldı');
  eq(r.two, [2, 7]); ok(r.amb.length > 2, 'belirsiz isim tek kişiye eşlendi');
});

test('yer değiştir: bölge, okul ve nokta karşılıklı değişir', async (p) => {
  const r = await p.evaluate(() => {
    S.w[wk][2][D] = '1'; S.w[wk][7][D] = '2';
    S.gl[lkey(wk, D, 's', 0)] = [T.A[0]]; S.gp[pkey(wk, D, 's', 0, T.A[0])] = [2];
    S.gl[lkey(wk, D, 't', 1)] = [T.fatih]; S.gp[pkey(wk, D, 't', 1, T.fatih)] = [7, 5];
    agSwap(D, 2, 7);
    return { m: [S.w[wk][2][D], S.w[wk][7][D]], sch: S.gp[pkey(wk, D, 's', 0, T.A[0])], pt: S.gp[pkey(wk, D, 't', 1, T.fatih)] }
  });
  eq(r.m, ['2', '1']); eq(r.sch, [7]); eq(r.pt.slice().sort(), [2, 5]);
});

/* ---------- Aİ penceresi (uçtan uca) ---------- */
const openAi = async (p) => { await p.evaluate(() => { document.querySelectorAll('.csov').forEach(x => x.remove()); agOpen(D) }); await p.waitForTimeout(150) };
const setB = async (p, v) => { await p.evaluate((v) => { var nb = document.querySelector('#agnb'); nb.value = v; nb.dispatchEvent(new Event('input', { bubbles: true })) }, v) };
const preview = async (p) => { await p.locator('.agpv').click(); await p.waitForTimeout(200); return await p.evaluate(() => (S.ag.fx[wk + '|' + D] || []).map(f => ({ p: f.p, r: f.r, sid: f.sid || null, more: (f.more || []).map(m => m.id), id: f.id, pv: f.pv, s: f.s }))) };
const cmd = async (p, t) => { await p.fill('#agvt', t); await p.locator('.agsend').click(); await p.waitForTimeout(200) };

test('Haftaları sıfırla: yedeksiz silmez, pazartesi ister, başlangıç tarihini değiştirir, adları isteğe göre siler', async (p) => {
  const r = await p.evaluate(async () => { var a = nid(); S.gi.t[1].push({ id: a, t: 'Test Nok', off: false }); S.gl[lkey(wk, D, 't', 1)] = [a]; S.gp[pkey(wk, D, 't', 1, a)] = [3]; S.w[wk][3][D] = '2'; save();
    var items = S.gi.t[1].length, n = N; window.bkMake = function (note, cb) { cb(false) }; newPeriodAsk(); document.querySelector('.wdlg .d').click(); await new Promise(r => setTimeout(r, 50));
    var kept = S.names[3] !== '' && S.w[wk][3][D] === '2';
    var nm3 = S.names[3];
    window.bkMake = function (note, cb) { cb(true) }; newPeriodAsk(); document.querySelector('#npd').value = '2026-12-02'; document.querySelector('.wdlg .d').click();
    var badDay = !!document.querySelector('.wdlg') && /pazartesi/.test(document.querySelector('#npm').textContent); document.querySelector('.wdlg .c').click();
    newPeriodAsk(); document.querySelector('#npd').value = '2026-11-30'; document.querySelector('.wdlg .d').click(); await new Promise(r => setTimeout(r, 50));
    var keepNames = S.names[3] === nm3, b0 = S.b0, wl = S.w.length, lbl = wkRange(0), w0 = S.w[0][3][D];
    newPeriodAsk(); document.querySelector('#npn').checked = true; document.querySelector('.wdlg .d').click(); await new Promise(r => setTimeout(r, 50));
    return { kept, badDay, keepNames, b0, wl, lbl, w0, names: S.names.every(x => x === ''), gp: Object.keys(S.gp).length, items: S.gi.t[1].length === items, n: N === n, tab } });
  ok(r.kept, 'yedek alınamadan silindi'); ok(r.badDay, 'pazartesi olmayan gün kabul edildi'); ok(r.keepNames, 'adlar istenmeden silindi');
  eq(r.b0, '2026-11-30'); eq(r.lbl, '30 Kas – 6 Ara'); eq(r.w0, ''); ok(r.wl >= 1);
  ok(r.names, 'adlar silinmedi'); eq(r.gp, 0); ok(r.items, 'nokta listesi silindi'); ok(r.n); eq(r.tab, 'per');
});

test('Aİ: çift okulun birine elle seçilen kişi önizlemede iki okulu da alır', async (p) => {
  const r = await p.evaluate(() => { var s0 = agItems(D, 's', 0); if (s0.length < 2) return { skip: true }; var a = s0[0], b = s0[1];
    S.ag.pairs = [[a, b]]; S.ag.dp = {}; S.ag.dp[wk + '|' + D] = [a + '+' + b]; save(); return { a, b } });
  if (r.skip) return;
  await openAi(p);
  await p.evaluate((r) => { var L = S.ag.fx[wk + '|' + D] = S.ag.fx[wk + '|' + D] || []; L.push({ p: 4, r: 0, s: true, sid: r.a, sr: 0, more: [], id: 'auto', nk: 0, ns: 0, pv: 0, pend: 1, chief: false }); save() }, r);
  await openAi(p); const L = await preview(p);
  const y = L.find(f => f.p === 4);
  ok(y && y.sid === r.a && (y.more || []).some(m => (m.id || m) === r.b), 'çiftin eşi aynı kişiye yazılmadı: ' + JSON.stringify(y));
  ok(!L.some(f => f.p !== 4 && (f.sid === r.b || (f.more || []).some(m => (m.id || m) === r.b))), 'çiftin eşi başka birine gitti');
});

test('Aİ: okul ve nokta yoksa kişi soru sorulmadan eklenir', async (p) => {
  await p.evaluate(() => { [0, 1].forEach(r => { S.gi.s[r].forEach(it => it.off = true); S.gi.t[r].forEach(it => it.off = true); delete S.gl[lkey(wk, D, 't', r)]; delete S.gl[lkey(wk, D, 's', r)] }); save() });
  await openAi(p);
  const r = await p.evaluate(() => { var n0 = (S.ag.fx[wk + '|' + D] || []).length; document.querySelector('.agov [data-a="new"]').click(); var pk = document.querySelector('.agov .agpick [data-a="pick"]'); var q = +pk.dataset.v; pk.click();
    var L = S.ag.fx[wk + '|' + D] || []; return { asked: !!document.querySelector('.agov .agpick'), added: L.length === n0 + 1, last: L[L.length - 1] } });
  ok(!r.asked, 'yine soru soruldu'); ok(r.added, 'kişi eklenmedi'); eq(r.last.id, null);
});

test('Aİ: okullar pasifken kişi eklerken "okula gitsin mi?" sorulmaz', async (p) => {
  await p.evaluate(() => { [0, 1].forEach(r => S.gi.s[r].forEach(it => it.off = true)); save() });
  await openAi(p);
  const r = await p.evaluate(() => { var add = document.querySelector('.agov [data-a="new"]'); if (!add) return 'ekle yok'; add.click();
    var pk = document.querySelector('.agov .agpick [data-a="pick"]'); if (!pk) return 'kişi listesi yok'; pk.click();
    var b = document.querySelector('.agov .agpick b'); return b ? b.textContent : '' });
  ok(!/okula gitsin mi/.test(r), 'okul sorusu çıktı: ' + r); ok(/noktaya gitsin mi/.test(r), 'nokta sorusuna geçmedi: ' + r);
});

test('Aİ: çift okul kutusu önizlemeden sonra kaldırılınca okullar ayrılır', async (p) => {
  await p.evaluate(() => { S.ag.pairs = [[T.A[0], T.A[1]]]; S.ag.dp[wk + '|' + D] = [T.A[0] + '+' + T.A[1]]; save() });
  await openAi(p); await setB(p, 2); const a = await preview(p);
  const T = await p.evaluate(() => T);
  ok(a.some(f => [f.sid].concat(f.more).includes(T.A[0]) && [f.sid].concat(f.more).includes(T.A[1])), 'işaretliyken birleşmedi');
  await p.locator('.agpr input').first().uncheck(); await p.waitForTimeout(100); const b = await preview(p);
  ok(!b.some(f => [f.sid].concat(f.more).includes(T.A[0]) && [f.sid].concat(f.more).includes(T.A[1])), 'kutu kalkınca hâlâ aynı kişide');
});

test('Aİ: eklenen çift okul silinmedikçe sonraki günlerde işaretli gelir; o gün kaldırılırsa geri gelmez', async (p) => {
  /* Salı (D=1) çift eklenir */
  await openAi(p);
  await p.evaluate(() => { document.querySelector('#agpa').value = T.A[0]; document.querySelector('#agpb').value = T.A[1]; document.querySelector('.agpadd').click() });
  const id = await p.evaluate(() => T.A[0] + '+' + T.A[1]);
  const on = async (d) => { await p.evaluate((d) => { window.D = d }, d); await openAi(p); return await p.evaluate(() => { var c = document.querySelector('.agpr input'); return { box: !!c && c.checked, dp: (S.ag.dp[wk + '|' + D] || []).slice() } }) };
  const d0 = await p.evaluate(() => ({ box: document.querySelector('.agpr input').checked }));
  ok(d0.box, 'eklendiği gün işaretli değil');
  const d1 = await on(0); ok(!d1.box, 'önceki güne (Pazartesi) de işaretlendi');
  const d2 = await on(2); ok(d2.box && d2.dp.includes(id), 'sonraki gün (Çarşamba) işaretli gelmedi');
  /* Çarşamba önizlemede iki okul tek kişide */
  await setB(p, 2); const L = await preview(p); const T2 = await p.evaluate(() => T);
  ok(L.some(f => [f.sid].concat(f.more).includes(T2.A[0]) && [f.sid].concat(f.more).includes(T2.A[1])), 'sonraki günde okullar birleşmedi');
  /* Perşembe kutu kaldırılır; kapatıp açınca kaldırılmış kalır */
  await on(3); await p.locator('.agpr input').first().uncheck(); await p.waitForTimeout(100);
  const d3 = await on(3); ok(!d3.box, 'kaldırılan kutu yeniden işaretlendi');
  const d4 = await on(4); ok(d4.box, 'Cuma işaretli gelmedi');
  /* Çift silinince sonraki haftada gelmez */
  await p.evaluate(() => { document.querySelector('.agpr button').click() });
  const nx = await p.evaluate(() => { if (wk + 1 >= S.w.length) return null; wk = wk + 1; window.D = 0; return true });
  if (nx) { await openAi(p); const r = await p.evaluate(() => ({ n: document.querySelectorAll('.agpr input').length, dp: S.ag.dp[wk + '|' + D] || [] })); eq(r.n, 0, 'silinen çift listede'); ok(!r.dp.length, 'silinen çift işaretlendi') }
});

test('Aİ: nokta komutu tam kadro yapar, kişi sayısını eşitler', async (p) => {
  await openAi(p); await setB(p, 4); await preview(p);
  await cmd(p, 'Ahmet Yesevi Akif Aykut Batuhan Eyüp çalışacak');
  const r = await p.evaluate(() => ({ on: (S.ag.fx[wk + '|' + D] || []).filter(f => f.id === T.yesevi).map(f => f.p).sort((a, b) => a - b), pn: S.ag.pn[T.yesevi] }));
  eq(r.on, [1, 7, 8, 10]); eq(r.pn, 4, 'kişi sayısı eşitlenmedi');
});

test('Aİ: uygulanmamış elle girişler kapatıp açınca kaybolmaz', async (p) => {
  await openAi(p); await cmd(p, 'Bahçelievlerin şefi Abdullah Şahin görev verme');
  await openAi(p);
  const f = await p.evaluate(() => (S.ag.fx[wk + '|' + D] || []).filter(f => f.p === 0)[0] || null);
  ok(f, 'kayıt kayboldu'); eq([f.r, f.chief, f.s, f.id], [0, false, false, null]);
});

test('Aİ: şef seçimi yok, sistem kimseyi şef yazmaz', async (p) => {
  await openAi(p);
  const r = await p.evaluate(() => ({ sel: !!document.querySelector('.agov select[data-a="chief"]'), badge: !!document.querySelector('.agov .agsf') }));
  ok(!r.sel, 'ŞEF seçimi hâlâ var'); ok(!r.badge, 'ŞEF etiketi hâlâ var');
});

test('raporlu işaretlenen kişi o günkü okul, nokta ve Aİ listesinden çıkar', async (p) => {
  const r = await p.evaluate(() => {
    var pre = wk + '|' + D + '|';
    S.w[wk][3][D] = '2'; S.w[wk][4][D] = '2';
    S.gl[pre + 't|1'] = [T.fatih]; S.gp[pre + 't|1|' + T.fatih] = [3, 4];
    S.gl[pre + 's|1'] = [T.B[0]]; S.gp[pre + 's|1|' + T.B[0]] = [3];
    S.ag.fx[wk + '|' + D] = [{ p: 3, r: 1, s: true, sid: T.B[0], sr: 1, id: T.fatih, more: [], chief: false, nk: 0, ns: 0 }];
    tab = 'izin'; show(); lvType = 'R';
    document.querySelector('#lvt .lv[data-p="3"][data-d="' + D + '"]').click();
    return { cell: S.w[wk][3][D], pt: gpl(wk, D, 't', 1, T.fatih), sc: gpl(wk, D, 's', 1, T.B[0]), fx: S.ag.fx[wk + '|' + D].length, txt: buildText(wk, D), n3: pn(3) };
  });
  eq(r.cell, 'R'); eq(r.pt, [4], 'noktada kaldı'); eq(r.sc, [], 'okulda kaldı'); eq(r.fx, 0, 'Aİ listesinde kaldı');
  ok(r.txt.indexOf(r.n3) < 0, 'WhatsApp metninde kaldı');
});

test('izin uygulamasından gelen rapor kişiyi o günkü noktadan çıkarır', async (p) => {
  const r = await p.evaluate(() => {
    var td = new Date().toISOString().slice(0, 10);
    while (isoD(S.w.length - 1, 6) < td) S.w.push(Array(N).fill(0).map(function () { return Array(7).fill('') }));
    var last = S.w.length - 1, pre = last + '|6|';
    S.w[last][7][6] = '2'; S.gl[pre + 't|1'] = [T.fatih]; S.gp[pre + 't|1|' + T.fatih] = [7, 8];
    var staff = [{ id: 8, name: S.names[7] }], srv = {};
    for (var w = 0; w < S.w.length; w++) srv[w] = [0, 1, 2, 3, 4, 5, 6].map(function (i) { return { ds: isoD(w, i), fixed: w === last && i === 6 ? [{ staff_id: 8, type: 'R' }] : [], ok: [] } });
    izinBirlestir(staff, [], {}, srv);
    return { fut: isoD(last, 6) >= new Date().toISOString().slice(0, 10), cell: S.w[last][7][6], pt: gpl(last, 6, 't', 1, T.fatih) };
  });
  ok(r.fut, 'test haftası geçmişte');
  eq(r.cell, 'R'); eq(r.pt, [8], 'noktada kaldı');
});

test('Aİ: önizlemede isme dokununca "neden" gerekçesi açılır', async (p) => {
  await openAi(p); await setB(p, 3); await preview(p);
  const b = p.locator('.agprev .agrb').first(); ok(await b.count(), 'önizlemede satır yok');
  ok(await p.locator('.agprev .agwhy').first().isHidden(), 'gerekçe baştan açık');
  await b.click(); const w = await p.locator('.agprev .agwhy').first().innerText();
  ok(/Bölge: B \d+ · Y \d+ gün/.test(w) && /(gitti|gitmedi)/.test(w), 'gerekçe metni eksik: ' + w);
});

/* ---------- Görev Planlama ---------- */
test('Görev Planlama: P noktaları Aİ dağıtımına girmez, sayım kendi içinde, hareketli sayılmaz', async (p) => {
  const r = await p.evaluate(() => {
    var sab = nid(); S.gi.t[1].push({ id: sab, t: 'Mahmutbey Cad. No:73', off: false, ev: true });
    var mot = nid(); S.gi.t[1].push({ id: mot, t: 'Yesevi akşam', off: false, ev: true, mv: true });
    var d0 = D - 1; S.gl[lkey(wk, d0, 't', 1)] = [T.fatih]; S.gp[pkey(wk, d0, 't', 1, T.fatih)] = [9];
    S.gp[pkey(wk, d0, 'e', 1, sab)] = [9]; S.gp[pkey(wk, d0, 'e', 1, mot)] = [9]; S.gp[pkey(wk, D, 'e', 1, sab)] = [9];
    var st = evStats(D);
    return { inPlan: agItems(D, 't', 1).indexOf(sab) > -1 || agItems(D, 't', 1).indexOf(mot) > -1, C: st.C[9], Tt: st.T[9], ozet: pvFacts().filter(f => f.p === 9 && f.v.tur === 'Nokta').length }
  });
  ok(!r.inPlan, 'P noktası gündüz dağıtımına girdi'); eq(r.C, 1, 'geçmiş toplam yanlış'); eq(r.Tt, 1); eq(r.ozet, 3, 'Özet: gündüz 1 + sabit P 2 olmalı');
});

test('Görev Planlama: WhatsApp metni açıklama kalın, kodlar, not; gündüz listesine karışmaz', async (p) => {
  const r = await p.evaluate(() => {
    var a = nid(); S.gi.t[1].push({ id: a, t: 'Mahmutbey Cad. Muhtarlık', off: false, ev: true });
    S.ex = {}; S.ex[pkey(wk, D, 'e', 1, a)] = ['30/81']; S.gp[pkey(wk, D, 'e', 1, a)] = [9];
    S.evtd = {}; S.evtd[wk + '|' + D] = 'Ekipler 21:00 - 23:00'; S.en = {}; S.en[wk + '|' + D] = 'Not satırı';
    return { ev: evText(wk, D), day: buildText(wk, D) }
  });
  const L = r.ev.split('\n'); eq(L[0], '*Ekipler 21:00 - 23:00*'); ok(r.ev.includes('30/81'), 'ekip dışı kod yok'); ok(r.ev.includes(NAMES[9].split(' ')[0]) || r.ev.toLocaleUpperCase('tr').includes(NAMES[9].split(' ')[0].toLocaleUpperCase('tr')), 'personel yok');
  eq(L[L.length - 1], '*NOT:* Not satırı'); ok(!r.day.includes('30/81') && !r.day.includes('Not satırı'), 'gündüz listesine karıştı');
});

test('Görev Planlama: sayım tablosu herkesi tek ekranda, az gidenden çoğa gösterir', async (p) => {
  await p.evaluate(() => { var a = nid(); S.gi.t[1].push({ id: a, t: 'Mahmutbey Cad. No:73', off: false, ev: true }); S.gp[pkey(wk, D - 1, 'e', 1, a)] = [3, 4]; S.gp[pkey(wk, D, 'e', 1, a)] = [4]; S.w[wk][5][D] = 'I'; save(); buildGV(); evSayim(D) });
  await p.waitForTimeout(350);
  const r = await p.evaluate(() => { var ls = [...document.querySelectorAll('.evsyl li')]; var b = document.querySelector('.evsy').getBoundingClientRect(); return { n: ls.length, nums: ls.map(l => +l.querySelector('.n').textContent), last: ls[ls.length - 1].querySelector('.nm').textContent, lv: ls.filter(l => l.classList.contains('lv')).length, col: ls.length > 9 && ls[1].getBoundingClientRect().left === ls[0].getBoundingClientRect().left && ls[Math.ceil(ls.length / 2)].getBoundingClientRect().left > ls[0].getBoundingClientRect().left, fits: b.bottom <= innerHeight + 1, bb: b.top+'-'+b.bottom+'/'+innerHeight } });
  eq(r.n, 16, 'izinli görünmemeli'); ok(r.nums.every((v, i) => i === 0 || r.nums[i - 1] <= v), 'sıralı değil'); eq(r.nums[15], 2, 'bugün dahil toplam yanlış'); ok(/Yıldıray/.test(r.last)); eq(r.lv, 0); ok(r.col, 'liste sütun sütun (soldan aşağı) dizilmeli'); ok(r.fits, 'tablo tek ekrana sığmıyor '+r.bb);
});

test('Aİ: iki noktadaki kişiler yer değiştirir (adla, sesli yazım hatasıyla, adsız)', async (p) => {
  const setup = () => p.evaluate(() => { var Y = lkey(wk, D, 't', 1); S.gl[Y] = [T.fatih, T.yesevi]; S.gp[pkey(wk, D, 't', 1, T.fatih)] = [3, 4]; S.gp[pkey(wk, D, 't', 1, T.yesevi)] = [7]; [3, 4, 7].forEach(q => S.w[wk][q][D] = '2'); save() });
  const get = () => p.evaluate(() => ({ f: gpl(wk, D, 't', 1, T.fatih), y: gpl(wk, D, 't', 1, T.yesevi) }));
  const phr = ["Ahmet ismi Mahmutbey noktasındaki kişileri Fatih caddesi noktasındaki kişilerle yer değiştirelim",
    'iki noktadaki kişileri yer değiştirelim', 'noktaları takas et', 'Fatih ile Mahmutbey ekiplerini karşılıklı değiştir', 'noktaları ters çevir'];
  for (const t of phr) { await setup(); await openAi(p); await cmd(p, t); const g = await get(); eq(g, { f: [7], y: [3, 4] }, t) }
  /* kişi takası bozulmamalı */
  await setup(); await openAi(p); await cmd(p, 'Arif Özhan ile Muhammet Akıncı yer değiştirsin');
  const g = await get(); eq(g.y, [7], 'kişi takası nokta takasına dönüştü'); ok(g.f.indexOf(5) > -1 && g.f.indexOf(3) < 0, 'kişi takası yapılmadı');
  /* tek kişi söylenince ikinci kişi istenir, nokta takası yapılmaz */
  await setup(); await openAi(p); await cmd(p, 'Arif Özhan yer değiştirsin'); eq(await get(), { f: [3, 4], y: [7] });
});

test('Personel Kod: kişi eklenir; sil onay ister, kişiyi ve kayıtlarını kaydırarak siler', async (p) => {
  const r = await p.evaluate(() => { buildNames(); var n0 = N; document.querySelector('#names .padd').click(); var ok1 = N === n0 + 1 && S.w.every(w => w.length === N);
    var a = nid(); S.gi.t[1].push({ id: a, t: 'Test Nok', off: false }); S.gl[lkey(wk, D, 't', 1)] = [a]; S.gp[pkey(wk, D, 't', 1, a)] = [3, 4, 9]; S.co[wk + '|' + D + '|9'] = 'X1';
    var nm4 = S.names[4], nm9 = S.names[9]; buildNames();
    var dels = document.querySelectorAll('#names .pdel'); var rows = dels.length === N; dels[3].click(); var dlg = !!document.querySelector('.wdlg'); var still = N === n0 + 1;
    document.querySelector('.wdlg .d').click();
    return { ok1, rows, dlg, still, n: N, n0, gp: S.gp[pkey(wk, D, 't', 1, a)], nm3: S.names[3], nm4, co: S.co[wk + '|' + D + '|8'], wl: S.w.every(w => w.length === N) } });
  ok(r.ok1, 'eklenmedi'); ok(r.rows, 'her satırda sil yok'); ok(r.dlg && r.still, 'onay sormadı'); eq(r.n, r.n0); eq(r.gp, [3, 8], 'kayıtlar kaydırılmadı'); eq(r.nm3, r.nm4); eq(r.co, 'X1'); ok(r.wl);
});

test('Noktalar: personel seçimi Aİ gibi listede, az gidenden; Kodlar listesinde göz düğmesi', async (p) => {
  const r = await p.evaluate(() => { S.gl[lkey(wk, D, 't', 1)] = [T.fatih]; [3, 4, 5].forEach(q => S.w[wk][q][D] = '2'); S.gp[pkey(wk, D - 1, 't', 1, T.fatih)] = [3]; save(); buildGV();
    var day = document.querySelectorAll('.day')[D], rec = day.querySelector('.gr[data-k="t"] .rec'); var sel = !!rec.querySelector('select.add');
    rec.querySelector('.ppk').click(); var bs = [...rec.querySelectorAll('.ppl button[data-a="pick"]')]; var first = +bs[0].dataset.v, last = +bs[bs.length - 1].dataset.v; bs[0].click();
    var day2 = document.querySelectorAll('.day')[D]; var eye = day2.querySelector('.eyeb'); var cbx = day2.querySelectorAll('.cod input[type=checkbox]').length;
    return { sel, n: bs.length, first, last, gp: gpl(wk, D, 't', 1, T.fatih), eye: !!eye, cbx } });
  ok(!r.sel, 'eski açılır liste duruyor'); eq(r.n, 3); eq(r.last, 3, 'çok giden sonda değil'); eq(r.gp, [r.first]); ok(r.eye, 'göz yok'); eq(r.cbx, 0, 'onay kutusu duruyor');
});

test('Vardiya: 15:00\'e kadar olan sabahta, 15:00\'ten sonra başlayan öğlede, 15:00\'i aşan (09-17) ikisinde; saatsizler ikisinde', async (p) => {
  const r = await p.evaluate(() => { var d = 0, a = nid(), b = nid(), c = nid(), g = nid(), e = nid();
    S.gi.s[0].push({ id: a, t: 'Emlak Test\n(08:00-13:10) (13:10-18:00)', off: false }, { id: b, t: 'Sabah Okul (08:40-15:00)', off: false }, { id: c, t: 'Uzun Okul (09:00-17:00)', off: false }, { id: g, t: 'Akşam Okul (15:00-18:00)', off: false });
    S.gi.t[0].push({ id: e, t: 'Saatsiz Nokta', off: false });
    S.gl[lkey(wk, d, 's', 0)] = [a, b, c, g]; S.gl[lkey(wk, d, 't', 0)] = [e]; S.gp[pkey(wk, d, 's', 0, a)] = [1]; S.gp[pkey(wk, d, 's', 0, b)] = [2]; S.gp[pkey(wk, d, 't', 0, e)] = [3]; save();
    var out = {}; ['', 'sb', 'og'].forEach(function (v) { setVrd(v); buildGV(); var day = document.getElementById('gvd0');
      out[v] = { recs: [...day.querySelectorAll('.gr[data-k="s"] .rec .hd b')].map(x => x.textContent).filter(x => /Test|Okul/.test(x)), txt: buildText(wk, d), ai: agItems(d, 's', 0).filter(x => [a, b, c, g].indexOf(x) > -1).length,
        on: (day.closest('#p-gv').querySelector('#vrd .on') || {dataset:{}}).dataset.v, n: document.querySelectorAll('#vrd button').length } });
    setVrd(''); buildGV(); return out });
  eq(r[''].recs.length, 4);
  eq(r.sb.recs, ['Emlak Test (08:00-13:10) (13:10-18:00)', 'Sabah Okul (08:40-15:00)', 'Uzun Okul (09:00-17:00)']);
  eq(r.og.recs, ['Emlak Test (13:10-18:00)', 'Uzun Okul (09:00-17:00)', 'Akşam Okul (15:00-18:00)']);
  ok(!/Sabah Okul/.test(r.og.txt) && /Saatsiz Nokta/.test(r.og.txt) && !/08:00-13:10/.test(r.og.txt), 'öğle WhatsApp listesi yanlış:\n' + r.og.txt);
  ok(/Saatsiz Nokta/.test(r.sb.txt) && /Sabah Okul/.test(r.sb.txt) && !/Akşam Okul/.test(r.sb.txt), 'sabah listesi yanlış:\n' + r.sb.txt);
  eq(r.og.ai, 3); eq(r.sb.ai, 3); eq(r.og.on, 'og'); eq(r.og.n, 2);
});

test('Bölge sayısı (B/Y) çizelgede yazılan bölgeden: noktada olunan gün de sayılır', async (p) => {
  const r = await p.evaluate(() => { for (var w = 0; w < S.w.length; w++) for (var d = 0; d < 7; d++) { S.w[w][5][d] = ''; S.w[w][6][d] = '' }
    S.gl = {}; S.gp = {}; var a = nid(); S.gi.t[0].push({ id: a, t: 'Test Nok', off: false });
    S.w[0][5][0] = '1'; S.w[0][5][1] = '1'; S.w[0][5][2] = '2'; S.w[0][6][0] = '2';
    S.gl[lkey(0, 1, 't', 0)] = [a]; S.gp[pkey(0, 1, 't', 0, a)] = [5]; save();
    var st = agStats(6); return { b: tot(5, '1'), y: tot(5, '2'), rc: st.RC['1|5'] || 0, y6: tot(6, '2'), stat: stat(5) } });
  eq(r.b, 2); eq(r.y, 1); eq(r.rc, 2); eq(r.y6, 1);
});

test('Serbest noktalar: Data\'da ayrı liste; iki bölgeden de kişi seçilir, WhatsApp\'ta ve bölge sayısında doğru', async (p) => {
  await p.evaluate(() => { tab = 'per'; show(); buildItems(); });
  const r = await p.evaluate(async () => { var lb = [...document.querySelectorAll('#itms .lb')].map(x => x.textContent.trim());
    document.querySelector('#itms button[data-k="t"][data-r="2"]').click(); var id = S.gi.t[2][S.gi.t[2].length - 1].id; S.gi.t[2][S.gi.t[2].length - 1].t = 'Serbest Test'; 
    var d = 0; for (var q = 0; q < N; q++) S.w[wk][q][d] = ''; S.w[wk][1][d] = '1'; S.w[wk][2][d] = '2';
    S.gl[lkey(wk, d, 't', 2)] = [id]; save(); tab = 'gv'; show();
    var rec = document.querySelector('#gvd0 .reg.g3 .rec'); var names = [...rec.querySelectorAll('[data-a="pick"]')].map(b => +b.dataset.v);
    S.gp[pkey(wk, d, 't', 2, id)] = [2]; save(); buildGV();
    return { lb, names, txt: buildText(wk, d), y: cnt(wk, 2, '2'), ico: pIcons(2, d) } });
  ok(r.lb.some(x => /Serbest Noktalar/.test(x)), 'Data\'da Serbest Noktalar yok: ' + r.lb.join(','));
  ok(r.names.indexOf(1) > -1 && r.names.indexOf(2) > -1, 'iki bölgeden kişi listelenmedi: ' + r.names);
  ok(/Serbest Test/.test(r.txt), 'WhatsApp listesinde yok'); eq(r.y, 1); ok(/📍/.test(r.ico));
});

test('Aİ Noktalar: serbest noktaya kişi seçilir, Aİ o kişiyi başka noktaya göndermez', async (p) => {
  const id = await p.evaluate(() => { var id = nid(); S.gi.t[2] = S.gi.t[2] || []; S.gi.t[2].push({ id: id, t: 'Serbest A', off: false }); save(); return id });
  await openAi(p);
  const q = await p.evaluate((id) => { var o = document.querySelector('.agov .agfps [data-fo="' + id + '"]'); if (!o) return -1; o.click(); var b = document.querySelector('.agov .agfps [data-fp^="' + id + '|"]'); var q = +b.dataset.fp.split('|')[1]; b.click(); return q }, id);
  ok(q >= 0, 'Aİ\'de Noktalar bölümü yok');
  const r = await p.evaluate((a) => ({ gp: gpl(wk, D, 't', 2, a.id), chip: !!document.querySelector('.agov .agfps [data-fd]') }), { id, q });
  eq(r.gp, [q]); ok(r.chip, 'seçilen kişi görünmüyor');
  await preview(p); await p.evaluate(() => document.querySelector('.agov .agok').click()); await p.waitForTimeout(200);
  const after = await p.evaluate((a) => ({ other: [0, 1].some(r => (S.gl[lkey(wk, D, 't', r)] || []).some(i => gpl(wk, D, 't', r, i).indexOf(a.q) > -1)), kept: gpl(wk, D, 't', 2, a.id), pts: [0, 1].reduce((n, r) => n + (S.gl[lkey(wk, D, 't', r)] || []).length, 0) }), { id, q });
  ok(!after.other, 'serbest noktadaki kişi başka noktaya da yazıldı'); eq(after.kept, [q]);
});

test('Aİ: bölgede nokta yoksa kişi satırında nokta düğmesi görünmez', async (p) => {
  await p.evaluate(() => { S.gi.t[0].forEach(it => it.off = true); delete S.gl[lkey(wk, D, 't', 0)]; S.w[wk][1][D] = '1'; S.w[wk][2][D] = '2'; save() });
  await openAi(p);
  const r = await p.evaluate(() => { var L = S.ag.fx[wk + '|' + D] = []; L.push({ p: 1, r: 0, s: null, id: 'auto', more: [], chief: false, nk: 0, ns: 0 }, { p: 2, r: 1, s: null, id: 'auto', more: [], chief: false, nk: 0, ns: 0 }); save(); return agItems(D, 't', 1).length });
  await openAi(p);
  const c = await p.evaluate(() => ({ b: document.querySelectorAll('.agov .agfix[data-r="0"] .agch.pt').length, y: document.querySelectorAll('.agov .agfix[data-r="1"] .agch.pt').length }));
  eq(c.b, 0); if (r) ok(c.y > 0, 'Yenibosna nokta düğmesi kayboldu');
});

test('Bölge dengesi raporu çizelgede yazılan bölgeden sayar (noktada olan gün de dahil); Aİ noktalarında Sabit yok', async (p) => {
  const r = await p.evaluate(() => { for (var w = 0; w < S.w.length; w++) for (var d = 0; d < 7; d++) S.w[w][5][d] = '';
    var a = nid(); S.gi.t[0].push({ id: a, t: 'Test Nok', off: false }); S.w[0][5][0] = '1'; S.w[0][5][1] = '1';
    S.gl[lkey(0, 1, 't', 0)] = [a]; S.gp[pkey(0, 1, 't', 0, a)] = [5]; save();
    return pvFacts().filter(f => f.p === 5 && f.v.tur === 'Bölge çalışması').length });
  eq(r, 2);
  await openAi(p);
  const c = await p.evaluate(() => ({ ps: document.querySelectorAll('.agov .agps').length, sub: [...document.querySelectorAll('.agov .agsub')].map(x => x.textContent).join('|') }));
  eq(c.ps, 0); ok(!/Sabit|Kişi/.test(c.sub), 'başlıkta Sabit/Kişi var: ' + c.sub);
});

test('Aİ: noktaların yanında elle seçilen kişi sayısı görünür, Aİ fazladan kişi eklemez', async (p) => {
  const pt = await p.evaluate(() => { var ids = agItems(D, 't', 0); if (!ids.length) return null; S.w[wk][1][D] = '1'; S.w[wk][3][D] = '1'; S.w[wk][4][D] = '1'; save(); return ids[0] });
  if (!pt) return;
  await openAi(p);
  const c0 = await p.evaluate((pt) => document.querySelector('.agov .agpc[data-id="' + pt + '"]').textContent, pt);
  await p.evaluate((pt) => { S.ag.fx[wk + '|' + D] = [{ p: 1, r: 0, s: null, id: pt, more: [], chief: false, nk: 0, ns: 0, pend: 1 }]; save() }, pt);
  await openAi(p);
  const c1 = await p.evaluate((pt) => document.querySelector('.agov .agpc[data-id="' + pt + '"]').textContent, pt);
  await preview(p); await p.evaluate(() => document.querySelector('.agov .agok').click()); await p.waitForTimeout(200);
  const on = await p.evaluate((pt) => gpl(wk, D, 't', 0, pt), pt);
  eq(c0, '0'); eq(c1, '1'); eq(on, [1]);
});

test('Aİ: bölge kişi sayısı kutusu yok; bölgesizler iki bölgeye eşit dağıtılır, yazılanlar korunur', async (p) => {
  await p.evaluate(() => { for (var q = 0; q < N; q++) S.w[wk][q][D] = ''; S.w[wk][0][D] = '1'; S.w[wk][1][D] = '1'; S.w[wk][2][D] = '1'; save() });
  await openAi(p);
  const vis = await p.evaluate(() => !!document.querySelector('.agov .agcnt') && document.querySelector('.agov .agcnt').offsetParent !== null);
  const a = await preview(p);
  const n = await p.evaluate(() => N);
  const b = a.filter(f => f.r === 0).length, y = a.filter(f => f.r === 1).length;
  ok(!vis, 'sayı kutusu görünüyor'); eq(b + y, n); ok(Math.abs(b - y) <= 1, 'dengesiz: ' + b + '/' + y);
  ok([0, 1, 2].every(q => a.find(f => f.p === q).r === 0), 'yazılan bölge değişti');
});

test('Aİ: nokta Otomatik seçilirse en az kişisi olan noktaya atanır; seçilmeyen noktaya gitmez; gerekçe gösterilir', async (p) => {
  await openAi(p);
  const ok0 = await p.evaluate(() => { var ids = agItems(D, 't', 0); if (ids.length < 1) return false; for (var q = 0; q < N; q++) S.w[wk][q][D] = '';
    [0, 1, 2, 3].forEach(q => S.w[wk][q][D] = '1'); delete S.gl[lkey(wk, D, 't', 0)]; S.ag.sig[wk + '|' + D] = agSig(D);
    S.ag.fx[wk + '|' + D] = [{ p: 1, r: 0, s: false, id: 'auto', ta: 1, more: [], chief: false, nk: 0, ns: 1, pend: 1 }, { p: 2, r: 0, s: false, id: 'auto', more: [], chief: false, nk: 0, ns: 1, pend: 1 }]; save(); return true });
  if (!ok0) return;
  await openAi(p);
  const chips = await p.evaluate(() => [...document.querySelectorAll('.agov .agfix[data-r="0"] .agch.pt span')].map(x => x.textContent));
  const a = await preview(p);
  const why = await p.evaluate(() => [...document.querySelectorAll('.agov .agprev .agwhy')].map(x => x.textContent).join('|'));
  ok(chips.indexOf('Otomatik') > -1 && chips.indexOf('Yok') > -1, 'düğmeler: ' + chips);
  const f1 = a.find(f => f.p === 1), f2 = a.find(f => f.p === 2);
  ok(f1 && f1.id && f1.id !== 'auto', 'Otomatik seçilen noktaya atanmadı: ' + JSON.stringify(f1));
  ok(!f2 || !f2.id || f2.id === 'auto', 'seçilmeyen kişi noktaya atandı');
  ok(/Otomatik seçtin/.test(why), 'gerekçe yok');
});

test('Aİ önizleme: serbest noktaya yazılanlar görevsiz değil, serbest noktalarında görünür; bölge noktasına da yazılmaz', async (p) => {
  const ok0 = await p.evaluate(() => { var pts = agItems(D, 't', 0); if (!pts.length) return false; var id = nid(); S.gi.t[2] = S.gi.t[2] || []; S.gi.t[2].push({ id: id, t: 'Serbest Önizle', off: false });
    for (var q = 0; q < N; q++) S.w[wk][q][D] = ''; [1, 2, 3].forEach(q => S.w[wk][q][D] = '1');
    S.gl[lkey(wk, D, 't', 2)] = [id]; S.gp[pkey(wk, D, 't', 2, id)] = [1, 2];
    S.ag.fx[wk + '|' + D] = [{ p: 2, r: 0, s: false, id: pts[0], more: [], chief: false, nk: 0, ns: 1, pv: 1, pend: 1 }]; save(); return true });
  if (!ok0) return;
  await openAi(p); await preview(p);
  const r = await p.evaluate(() => { var free = [...document.querySelectorAll('.agov .agprev .agreg')].map(x => x.textContent);
    var fr = free.find(t => /Serbest Noktalar/.test(t)) || '', g = free.filter(t => !/Serbest Noktalar/.test(t)).join('|');
    var gl = (/görevsiz\)(.*)$/.exec(g) || ['', ''])[1];
    return { fr, gl, n1: pn(1), n2: pn(2), onPt: agItems(D, 't', 0).some(id => (S.gp[pkey(wk, D, 't', 0, id)] || []).indexOf(2) > -1) } });
  ok(r.fr.indexOf(r.n1) > -1 && r.fr.indexOf(r.n2) > -1, 'serbest bölümünde yok: ' + r.fr);
  ok(r.gl.indexOf(r.n1) < 0 && r.gl.indexOf(r.n2) < 0, 'görevsiz listesinde: ' + r.gl);
  await p.evaluate(() => document.querySelector('.agov .agok').click()); await p.waitForTimeout(200);
  const after = await p.evaluate(() => agItems(D, 't', 0).some(id => (S.gp[pkey(wk, D, 't', 0, id)] || []).indexOf(2) > -1));
  ok(!after, 'serbest noktadaki kişi bölge noktasına da yazıldı');
});

test('Saatli serbest nokta ara görevdir: kişi bölge noktasında kalır, WhatsApp\'ta notla yazılır; saatsiz olan çıkarır', async (p) => {
  const ok0 = await p.evaluate(() => { var pts = agItems(D, 't', 1); if (!pts.length) return false; window.__pt = pts[0];
    var a = nid(), b = nid(); window.__a = a; window.__b = b; S.gi.t[2] = S.gi.t[2] || []; S.gi.t[2].push({ id: a, t: 'Kongre merkezi (15:00-18:00)', off: false }, { id: b, t: 'Tam Gün Serbest', off: false });
    for (var q = 0; q < N; q++) S.w[wk][q][D] = ''; [1, 2, 3].forEach(q => S.w[wk][q][D] = '2');
    S.gl[lkey(wk, D, 't', 1)] = [pts[0]]; S.gp[pkey(wk, D, 't', 1, pts[0])] = [1, 2];
    S.ag.fx[wk + '|' + D] = [{ p: 1, r: 1, s: false, id: pts[0], more: [], chief: false, nk: 0, ns: 1, pend: 1 }, { p: 2, r: 1, s: false, id: pts[0], more: [], chief: false, nk: 0, ns: 1, pend: 1 }]; save(); return true });
  if (!ok0) return;
  await openAi(p);
  await p.evaluate(() => { document.querySelector('.agov .agfps [data-fo="' + __a + '"]').click(); document.querySelector('.agov .agfps [data-fp="' + __a + '|1"]').click();
    document.querySelector('.agov .agfps [data-fo="' + __b + '"]').click(); document.querySelector('.agov .agfps [data-fp="' + __b + '|2"]').click() });
  const r1 = await p.evaluate(() => ({ pt: gpl(wk, D, 't', 1, __pt), fx: S.ag.fx[wk + '|' + D].map(f => f.p + ':' + f.id) }));
  await preview(p); await p.evaluate(() => document.querySelector('.agov .agok').click()); await p.waitForTimeout(200);
  const r2 = await p.evaluate(() => ({ pt: gpl(wk, D, 't', 1, __pt), fr: gpl(wk, D, 't', 2, __a), txt: buildText(wk, D), n1: pn(1) }));
  ok(r1.pt.indexOf(1) > -1 && r1.pt.indexOf(2) < 0, 'seçimden sonra: ' + JSON.stringify(r1));
  ok(r2.pt.indexOf(1) > -1 && r2.pt.indexOf(2) < 0, 'uygula sonrası bölge noktası: ' + JSON.stringify(r2.pt)); eq(r2.fr, [1]);
  ok(r2.txt.indexOf('Kongre merkezi') > -1 && r2.txt.indexOf(r2.n1 + ' (') < 0, 'isim yanında parantez var:\n' + r2.txt);
});

test('Nokta personel listesi: en az giden üstte; eşitse en uzun süredir gitmeyen üstte', async (p) => {
  const r = await p.evaluate(() => { while (S.w.length < 3) { S.w.push(S.w[0].map(x => x.map(() => ''))) } fitN();
    var id = nid(); S.gi.t[2] = S.gi.t[2] || []; S.gi.t[2].push({ id: id, t: 'Sıra Test', off: false });
    Object.keys(S.gl).forEach(k => { if (k.split('|')[2] === 't') delete S.gl[k] }); S.gp = {};
    var put = (w, d, ps) => { S.gl[lkey(w, d, 't', 2)] = [id]; S.gp[pkey(w, d, 't', 2, id)] = ps };
    put(0, 0, [3]); put(0, 2, [1]); put(0, 4, [5]); put(1, 0, [5]); put(2, 3, [6]);
    wk = 2; var d = 0; for (var q = 0; q < N; q++) S.w[2][q][d] = ''; [1, 3, 5, 6].forEach(q => S.w[2][q][d] = q % 2 ? '1' : '2'); S.w[2][6][d] = '2';
    S.gl[lkey(2, d, 't', 2)] = [id]; save(); buildGV();
    var rec = [...document.querySelectorAll('#gvd0 .reg.g3 .rec')].find(x => /Sıra Test/.test(x.textContent));
    return [...rec.querySelectorAll('[data-a="pick"]')].map(b => +b.dataset.v) });
  eq(r.slice(0, 4), [3, 1, 6, 5]);
});

test('Aynı kodlu iki kişi (motor + artçı): kod bir kez, isimler alt alta; biri izinliyse kodda tek kişi', async (p) => {
  const r = await p.evaluate(() => { var d = 0, pts = agItems(d, 't', 0).length ? null : null; for (var q = 0; q < N; q++) S.w[wk][q][d] = '';
    S.codes[1] = '30/99'; S.codes[4] = '30/99'; S.codes[2] = '30/11'; [1, 2, 4].forEach(q => S.w[wk][q][d] = '1');
    var id = nid(); S.gi.t[0].push({ id: id, t: 'Kod Nokta', off: false }); S.gl[lkey(wk, d, 't', 0)] = [id]; S.gp[pkey(wk, d, 't', 0, id)] = [1, 2, 4]; save();
    var t1 = buildText(wk, d); delete S.gl[lkey(wk, d, 't', 0)]; S.w[wk][4][d] = 'I'; save(); var t2 = buildText(wk, d);
    return { t1, t2, n1: pn(1), n4: pn(4) } });
  ok(r.t1.indexOf('30/99 ' + r.n1 + '\n            ' + r.n4) > -1, 'noktada alt alta değil:\n' + r.t1);
  ok(r.t2.indexOf('30/99 ' + r.n1) > -1 && r.t2.indexOf('            ' + r.n4) < 0, 'izinde tek kişi değil:\n' + r.t2);
});

test('Gerçek Perşembe: Aİ açılışta çizelgeyi gösterir (Melike çift okul), Önizle/Uygula sonrası yeniden Önizle aynı sonucu verir', async (p) => {
  const F = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, 'fixtures', 'thu.json'), 'utf8'));
  await p.evaluate((F) => { S.names = F.names.slice(); S.codes = F.codes.slice(); fitN();
    while (S.w.length < 3) S.w.push(S.w[0].map(x => x.map(() => ''))); fitN();
    for (var w = 0; w < 3; w++) for (var q = 0; q < N; q++) for (var d = 0; d < 7; d++) S.w[w][q][d] = '';
    F.w23.forEach((v, q) => S.w[2][q][3] = v);
    S.gi.s = F.gis; S.gi.t = F.git; S.gl = JSON.parse(JSON.stringify(F.gl)); S.gp = JSON.parse(JSON.stringify(F.gp)); S.co = {};
    agInit(); S.ag.pairs = F.pairs; S.ag.dp = { '2|3': F.dp }; S.ag.au = { '2|3': F.au }; S.ag.fx = { '2|3': F.fx }; S.ag.last = {};
    wk = 2; window.D = 3; save() }, F);
  const snap = () => p.evaluate(() => { var o = {}; Object.keys(S.gp).filter(k => k.indexOf('2|3|') === 0 && (S.gp[k] || []).length).sort().forEach(k => o[k] = S.gp[k].slice().sort((a, b) => a - b)); return JSON.stringify(o) });
  const row = (L, q) => { var f = L.find(x => x.p === q) || {}; return [f.sid || null].concat(f.more || []).join('+') };
  await openAi(p);
  const L0 = await p.evaluate(() => (S.ag.fx['2|3'] || []).map(f => ({ p: f.p, sid: f.sid, more: (f.more || []).map(m => m.id) })));
  eq(row(L0, 12), 'i28+i29'); eq(row(L0, 1), 'i21'); eq(row(L0, 16), '');
  const t0 = await snap();
  await preview(p); await p.evaluate(() => document.querySelector('.agov .agok').click()); await p.waitForTimeout(200);
  const t1 = await snap();
  await openAi(p); await preview(p); await p.evaluate(() => document.querySelector('.agov .agok').click()); await p.waitForTimeout(200);
  const t2 = await snap();
  ok(JSON.parse(t1)['2|3|s|0|i28'].indexOf(12) > -1 && JSON.parse(t1)['2|3|s|0|i29'].indexOf(12) > -1, 'Melike çift okul kayboldu: ' + t1);
  eq(t2, t1, 'ikinci Önizle/Uygula farklı sonuç verdi');
  eq(t1, t0, 'tabloda değişiklik yokken Önizle/Uygula tabloyu değiştirdi');
});

test('Aİ: Uygula sonrası yeni çift işaretlenince Önizle çifti tek kişiye yazar; kapat-aç elle seçimleri korur; gün kutusundaki değişiklik Aİ\'de görünür', async (p) => {
  const F = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, 'fixtures', 'thu.json'), 'utf8'));
  await p.evaluate((F) => { S.names = F.names.slice(); S.codes = F.codes.slice(); fitN();
    while (S.w.length < 3) S.w.push(S.w[0].map(x => x.map(() => ''))); fitN();
    for (var w = 0; w < 3; w++) for (var q = 0; q < N; q++) for (var d = 0; d < 7; d++) S.w[w][q][d] = '';
    F.w23.forEach((v, q) => S.w[2][q][3] = v);
    S.gi.s = F.gis; S.gi.t = F.git; S.gl = JSON.parse(JSON.stringify(F.gl)); S.gp = JSON.parse(JSON.stringify(F.gp)); S.co = {};
    agInit(); S.ag.pairs = F.pairs.concat([['i21', 'i28']]); S.ag.dp = { '2|3': F.dp }; S.ag.au = { '2|3': F.au }; S.ag.fx = {}; S.ag.last = {}; S.ag.sig = {};
    wk = 2; window.D = 3; save() }, F);
  await openAi(p);
  await p.evaluate(() => { var i = S.ag.pairs.findIndex(x => x[0] === 'i21' && x[1] === 'i28'); var c = document.querySelector('.agov .agpr input[data-i="' + i + '"]'); c.checked = true; c.onchange() });
  await preview(p); await p.evaluate(() => document.querySelector('.agov .agok').click()); await p.waitForTimeout(200);
  const r1 = await p.evaluate(() => ({ a: gpl(2, 3, 's', 0, 'i21'), b: gpl(2, 3, 's', 0, 'i28') }));
  ok(r1.a.length === 1 && JSON.stringify(r1.a) === JSON.stringify(r1.b), 'çift tek kişiye yazılmadı: ' + JSON.stringify(r1));
  /* Aİ'de elle değişiklik, kapat-aç: korunur */
  await openAi(p);
  await p.evaluate(() => { var f = S.ag.fx['2|3'].find(x => x.p === 11); f.s = true; f.sid = 'i9'; f.sr = 1; f.more = []; f.ns = 0; f.pend = 1; save() });
  await openAi(p);
  const kept = await p.evaluate(() => (S.ag.fx['2|3'].find(x => x.p === 11) || {}).sid);
  eq(kept, 'i9');
  /* Gün kutusunda (çizelgede) değişiklik: Aİ çizelgeyi gösterir */
  await p.evaluate(() => { S.gp[pkey(2, 3, 's', 1, 'i9')] = [15]; save() });
  await openAi(p);
  const after = await p.evaluate(() => ({ y: (S.ag.fx['2|3'].find(x => x.p === 11) || {}).sid || null, o: (S.ag.fx['2|3'].find(x => x.p === 15) || {}).sid || null }));
  eq(after, { y: null, o: 'i9' });
});

test('Kişi değişti: isim değişince sorar; yeni kişi seçilirse eski geçmiş pasif satıra taşınır, yeni kişi boş başlar; düzeltme hiçbir şeyi değiştirmez', async (p) => {
  const r = await p.evaluate(async () => { while (S.w.length < 3) S.w.push(S.w[0].map(x => x.map(() => ''))); fitN();
    for (var w = 0; w < 3; w++) for (var d = 0; d < 7; d++) S.w[w][2][d] = '';
    S.names[2] = 'Eski Kişi'; S.codes[2] = '30/63'; S.w[0][2][0] = '1'; S.w[0][2][1] = '2'; S.w[2][2][3] = '1';
    var id = nid(); S.gi.t[1].push({ id: id, t: 'Ayr Nokta', off: false }); S.gl[lkey(0, 1, 't', 1)] = [id]; S.gp[pkey(0, 1, 't', 1, id)] = [2]; S.ri['2|2|5'] = 'I'; S.w[2][2][5] = 'I';
    var n0 = N; save(); tab = 'per'; show(); buildNames();
    var inp = () => [...document.querySelectorAll('#names input[type=text]')].find(x => x.value === 'Eski Kişi' || x.value === 'Eski Kişii' || x.value === 'Yeni Kişi');
    var a = inp(); a.onfocus(); a.value = 'Eski Kişii'; a.oninput(); a.onchange();
    var dlg1 = !!document.querySelector('.wdlg'); document.querySelector('.wdlg .c').click(); var fix = { n: N, w: S.w[0][2][0], nm: S.names[2] };
    a = inp(); a.onfocus(); a.value = 'Yeni Kişi'; a.oninput(); a.onchange();
    var b0d = S.b0 || '2026-09-21'; document.querySelector('#chd').value = isoD(2, 0); document.querySelector('.wdlg .d').click();
    var q = N - 1; var out = { dlg1, fix, n0, n: N, q, pas: !!S.pas[q], qn: S.names[q], qc: S.codes[q], qw: [S.w[0][q][0], S.w[0][q][1]], iw: [S.w[0][2][0], S.w[0][2][1], S.w[2][2][3], S.w[2][2][5]],
      gp: S.gp[pkey(0, 1, 't', 1, id)], nm: S.names[2], code: S.codes[2], rows: [...document.querySelectorAll('#names > label input[type=text]:not([placeholder="30/.."])')].length,
      pasl: !!document.querySelector('#names .pasl') };
    wk = 2; agOpen(3); await new Promise(z => setTimeout(z, 200)); out.ai = ((S.ag.fx || {})['2|3'] || []).some(f => f.p === q) || [...document.querySelectorAll('.agov *')].some(e => e.children.length === 0 && /Eski Kişii/.test(e.textContent)) ? 1 : -1; document.querySelectorAll('.agov').forEach(x => x.remove()); tab = 'per'; show(); buildNames();
    document.querySelector('#names .pasl button').click(); out.act = !S.pas[q]; return out });
  ok(r.dlg1, 'isim değişince soru çıkmadı'); eq(r.fix.n, r.n0); eq(r.fix.w, '1'); eq(r.fix.nm, 'Eski Kişii');
  eq(r.n, r.n0 + 1); ok(r.pas, 'eski kişi pasif değil'); eq(r.qn, 'Eski Kişii'); eq(r.qc, '30/63'); eq(r.qw, ['1', '2']);
  eq(r.iw, ['', '', '1', '']); eq(r.gp, [r.q]); eq(r.nm, 'Yeni Kişi'); eq(r.code, '30/63');
  ok(r.pasl, 'Pasif kişiler bölümü yok'); eq(r.ai, -1); ok(r.act, 'Aktif et çalışmadı');
});

test('Dönüşümlü nokta: dilimlere ayrı ekip; kişiler bölge noktasında kalır; WhatsApp dilim dilim; sayım ve saat dilimi raporu', async (p) => {
  const r = await p.evaluate(() => { var d = 0, yb = S.gi.t[1][0].id, id = nid(); S.gi.t[2] = S.gi.t[2] || []; S.gi.t[2].push({ id: id, t: 'Dön Nokta', off: false, dn: true });
    for (var q = 0; q < N; q++) S.w[wk][q][d] = ''; [1, 2, 3, 4].forEach(q => S.w[wk][q][d] = '2');
    S.gl[lkey(wk, d, 't', 1)] = [yb]; S.gp[pkey(wk, d, 't', 1, yb)] = [1, 2, 3, 4]; S.gl[lkey(wk, d, 't', 2)] = [id]; save(); tab = 'gv'; show();
    var rec = () => [...document.querySelectorAll('#gvd0 .rec')].find(x => /Dön Nokta/.test(x.textContent));
    var e = rec(); var t1 = e.querySelectorAll('.dst'); t1[0].value = '15:00-17:30'; t1[0].onchange(); e = rec(); t1 = e.querySelectorAll('.dst'); t1[1].value = '17:30-20:00'; t1[1].onchange();
    var pick = (j, v) => { var e2 = rec(); e2.querySelectorAll('.ppk')[j].click(); e2.querySelector('[data-a="pick"][data-v="' + v + '"]').click() };
    pick(0, 1); pick(0, 2); pick(1, 3); pick(1, 4);
    var txt = buildText(wk, d), F = pvFacts().filter(f => f.v.nokta === 'Dön Nokta').map(f => f.p + '@' + f.v.saat).sort();
    return { gs: S.gs[pkey(wk, d, 't', 2, id)], gp: gpl(wk, d, 't', 2, id).slice().sort(), yb: gpl(wk, d, 't', 1, yb), txt, F, n1: pn(1), n3: pn(3), c: gcount('t', 2, id, 1) } });
  eq(r.gs.map(s => s.t + ':' + s.p.join(',')), ['15:00-17:30:1,2', '17:30-20:00:3,4']); eq(r.gp, [1, 2, 3, 4]); eq(r.yb, [1, 2, 3, 4]);
  const sb = r.txt.slice(r.txt.lastIndexOf('----------')); ok(sb.indexOf(r.n1) > -1 && sb.indexOf('_(15:00-17:30)_') > sb.indexOf(r.n1) && sb.indexOf(r.n3) > sb.indexOf('_(15:00-17:30)_') && sb.indexOf('_(17:30-20:00)_') > sb.indexOf(r.n3), 'WhatsApp sırası yanlış:\n' + sb);
  eq(r.F, ['1@15:00-17:30', '2@15:00-17:30', '3@17:30-20:00', '4@17:30-20:00']); eq(r.c, 1);
});

test('Serbest liste: sayılar eşitse en uzun süredir gitmeyen üstte ve "★ sıradaki"; rozet yalnızca sayı', async (p) => {
  const r = await p.evaluate(() => { while (S.w.length < 3) S.w.push(S.w[0].map(x => x.map(() => ''))); fitN();
    var a = nid(), b = nid(); S.gi.t[2] = [{ id: a, t: 'Eş A', off: false }, { id: b, t: 'Eş B', off: false }];
    Object.keys(S.gl).forEach(k => { if (k.split('|')[2] === 't') delete S.gl[k] }); S.gp = {};
    var put = (w, d, id, ps) => { var lk = lkey(w, d, 't', 2); S.gl[lk] = (S.gl[lk] || []).concat([id]); S.gp[pkey(w, d, 't', 2, id)] = ps };
    put(0, 1, a, [3]); put(1, 5, a, [1]); put(0, 2, b, [1]); put(1, 1, b, [3]);
    wk = 2; var d = 0; for (var q = 0; q < N; q++) S.w[2][q][d] = ''; [1, 3].forEach(q => S.w[2][q][d] = '1');
    S.gl[lkey(2, d, 't', 2)] = [a]; save(); buildGV();
    var rec = [...document.querySelectorAll('#gvd0 .reg.g3 .rec')].find(x => /Eş A/.test(x.textContent));
    var bs = [...rec.querySelectorAll('[data-a="pick"]')];
    return { ord: bs.map(x => +x.dataset.v), top: bs[0].querySelector('.fago').textContent, pill: bs[0].querySelector('.ftot').textContent } });
  eq(r.ord, [3, 1]); ok(/sıradaki/.test(r.top), 'sıradaki işareti yok: ' + r.top); eq(r.pill, '2');
});

test('izin eşleşmesi: sunucu hesabı uygulanır, geçmiş günler değişmez', async (p) => {
  const r = await p.evaluate(() => {
    var now = new Date(), cw = -1; for (var w = 0; w < S.w.length; w++) { var a = isoD(w, 0), b = isoD(w, 6), t = now.getFullYear() + '-' + ('0' + (now.getMonth() + 1)).slice(-2) + '-' + ('0' + now.getDate()).slice(-2); if (a <= t && t <= b) cw = w }
    var staff = [{ id: 8, name: S.names[7] }], srv = {}, last = S.w.length - 1;
    for (var w2 = 0; w2 < S.w.length; w2++) srv[w2] = [0, 1, 2, 3, 4, 5, 6].map(function (i) { return { ds: isoD(w2, i), fixed: [], ok: (w2 === 0 || w2 === last) && i === 6 ? [{ staff_id: 8, type: 'I' }] : [] } });
    izinBirlestir(staff, [], {}, srv);
    var today = new Date().toISOString().slice(0, 10);
    return { past: S.w[0][7][6], pastIsPast: isoD(0, 6) < today, fut: S.w[last][7][6], futIsFuture: isoD(last, 6) >= today }
  });
  if (r.pastIsPast) eq(r.past, '', 'geçmiş gün değiştirildi');
  if (r.futIsFuture) eq(r.fut, 'I', 'gelecek güne izin yazılmadı');
  ok(r.pastIsPast || r.futIsFuture, 'test haftaları uygun değil');
});

(async () => {
  const srv = http.createServer((req, res) => { const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '') || 'index.html'); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end() } res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); res.end(fs.readFileSync(f)) });
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const port = srv.address().port;
  const browser = await chromium.launch(); let fail = 0; const only = process.argv[2];
  for (const t of tests) {
    if (only && !t.name.includes(only)) continue;
    const ctx = await browser.newContext({ viewport: { width: 430, height: 900 }, serviceWorkers: 'block' }), page = await ctx.newPage(), errs = [];
    page.on('pageerror', e => errs.push(e.message));
    await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
    try {
      await page.goto('http://127.0.0.1:' + port + '/index.html'); await page.waitForTimeout(300);
      await page.evaluate(setupInPage, NAMES);
      await t.fn(page);
      if (errs.length) throw new Error('sayfa hatası: ' + errs.join(' | '));
      console.log('  ✓ ' + t.name);
    } catch (e) { fail++; console.log('  ✗ ' + t.name + '\n      ' + String(e.message).split('\n').slice(0, 3).join(' | ')) }
    await ctx.close();
  }
  await browser.close(); srv.close();
  console.log(fail ? '\n' + fail + ' test BAŞARISIZ' : '\nTüm testler geçti (' + tests.filter(t => !only || t.name.includes(only)).length + ')');
  process.exit(fail ? 1 : 0);
})();
