// Lampu Gapura 17-an — SD Lanjut, bilangan biner. The committee compares three
// ways to give values to five lamps (all 1; 1 to 5; 1, 2, 4, 8, 16), finds out
// why the last one wastes no pattern, writes and reads lamp codes, and looks
// for the numbers that disappear when one lamp is broken.

import { acak, button, dua, el, kabar, kolom, lengkapi, lubang, onTap, orang, pas, ronde, shake, stepper, tabel, tahap, tanya, ucap, uji } from './sdl-kit.js';

const RANGGA = [1, 1, 1, 1, 1], IFA = [1, 2, 3, 4, 5], BIMA = [16, 8, 4, 2, 1];
const jumlah = (l) => l.reduce((a, b) => a + b, 0);
const daftar = (l) => (l.length < 3 ? l.join(' dan ') : `${l.slice(0, -1).join(', ')}, dan ${l.at(-1)}`);
const perlu = (n, nilai = BIMA) => nilai.filter((v) => n & v);
const rangga = () => orang('Rangga', 'anak_l', { baju: '#59a14f' }), ifa = () => orang('Ifa', 'anak_p', { baju: '#f28e2b' }), bima = () => orang('Kak Bima', 'anak_l', { baju: '#4f86c6' });
const bola = (on, cls = '') => el('i', { class: `lgp-bola ${on ? 'on' : ''} ${cls}` });
// A small row of lamps that cannot be tapped.
const deret = (nyala, nilai) => el('span', { class: 'lgp-deret' }, nyala.map((on, i) => el('span', null, bola(on), nilai ? el('small', null, nilai[i]) : null)));

// The gate with its lamps. Every lamp is a button unless `diam` is set; `putus`
// is the value of the broken lamp. The number and the code follow the lamps.
function gapura(nilai, { ctx, nyala = [], putus, diam = false, angka = true, kode = false, onUbah } = {}) {
  const on = nilai.map((_, i) => Boolean(nyala[i])), bit = nilai.map(() => el('b', null, '0')), layar = el('b', { class: 'lgp-angka' });
  let kunci = diam;
  const lampu = nilai.map((v, i) => {
    const rusak = v === putus, b = el(diam ? 'span' : 'button', { class: `lgp-lampu ${rusak ? 'putus' : ''}`, type: diam ? null : 'button', 'aria-label': diam ? null : `lampu bernilai ${v}` }, bola(false), el('small', null, v));
    return diam ? b : onTap(b, () => { if (kunci) return; if (rusak) { shake(b); return; } on[i] = !on[i]; ctx.sound.tap(); gambar(); onUbah?.(api); });
  });
  const gambar = () => { on.forEach((x, i) => { lampu[i].classList.toggle('on', x); if (!diam) lampu[i].setAttribute('aria-pressed', String(x)); bit[i].textContent = x ? '1' : '0'; }); layar.textContent = api.jumlah; };
  const api = {
    on, lampu, bit,
    get jumlah() { return jumlah(nilai.filter((_, i) => on[i])); },
    get pola() { return on.map(Number).join(''); },
    atur(l) { l.forEach((x, i) => { on[i] = Boolean(Number(x)); }); gambar(); },
    kunci() { kunci = true; },
    node: el('div', { class: 'lgp-gapura', style: { '--n': nilai.length } }, el('div', { class: 'lgp-papan' }, lampu), kode ? el('div', { class: 'lgp-kode' }, bit) : null, angka ? el('div', { class: 'lgp-hasil' }, 'Bilangan yang tampil: ', layar) : null),
  };
  gambar();
  return api;
}

// Show one number in several different ways.
const cara = ({ teks, siapa, kata, nilai, target, banyak, ok }) => (wrap, ctx, next) => {
  const pesan = kabar(), sudah = [], rak = el('div', { class: 'lgp-rak' });
  const g = gapura(nilai, { ctx, onUbah: () => pesan.hapus() });
  const gambar = () => rak.replaceChildren(...Array.from({ length: banyak }, (_, i) => el('div', { class: `lgp-cara ${sudah[i] ? 'isi' : ''}` }, el('b', null, `Cara ${i + 1}`), deret([...(sudah[i] ?? '00000')].map(Number), nilai))));
  const catat = button('Catat cara ini', () => {
    if (sudah.length === banyak) return;
    if (g.jumlah !== target) { ctx.mistake(); shake(g.node); pesan.salah(`Lampu yang menyala berjumlah ${g.jumlah}. Bilangan yang diminta adalah ${target}.`); return; }
    if (sudah.includes(g.pola)) { pesan.info('Cara itu sudah dicatat. Cari susunan lampu yang berbeda.'); return; }
    sudah.push(g.pola); gambar(); ctx.sound.tap();
    if (sudah.length < banyak) { pesan.info(`Cara ${sudah.length} sudah dicatat. Matikan lampunya, lalu cari cara yang lain.`); g.atur(nilai.map(() => 0)); return; }
    g.kunci(); catat.remove(); pesan.ok(ok); next(3000);
  }, 'primary');
  gambar();
  wrap.append(tanya(teks), dua(kolom(ucap(siapa(), kata), g.node), rak), catat, pesan.node);
};

// Light the lamps until the number is right.
const tampilkan = ({ teks, nilai = BIMA, target, label = 'Bilangan', contoh, ok }) => (wrap, ctx, next) => {
  const pesan = kabar();
  let beres = false;
  const g = gapura(nilai, { ctx, kode: true, onUbah: () => { if (beres || g.jumlah !== target) return; beres = true; g.kunci(); g.node.classList.add('benar'); pesan.ok(ok ?? `Benar. Kode untuk ${target} adalah ${g.pola}.`); next(2600); } });
  wrap.append(tanya(teks), dua(contoh?.() ?? '', kolom(el('div', { class: 'lgp-target' }, `${label} `, el('b', null, target)), g.node)), pesan.node);
};

// Write the code first; the lamps light up when the code is checked.
const tulisKode = ({ teks, target }) => (wrap, ctx, next) => {
  const pesan = kabar(), selesai = el('div', { class: 'lgp-selesai' }), judul = el('div', { class: 'lgp-target' });
  let i = 0, lahir = null, tunggu = false;
  const g = gapura(BIMA, { ctx, diam: true, angka: false }), kode = BIMA.map(() => 0);
  const kotak = BIMA.map((v, k) => onTap(el('button', { class: 'lgp-bit', type: 'button', 'aria-label': `kode lampu ${v}` }, '0'), () => { if (tunggu) return; kode[k] = 1 - kode[k]; kotak[k].textContent = kode[k]; ctx.sound.tap(); pesan.hapus(); g.atur([0, 0, 0, 0, 0]); }));
  const n = () => (i < target.length ? target[i] : lahir.nilai);
  const muat = () => {
    tunggu = false; pesan.hapus(); g.atur([0, 0, 0, 0, 0]); kode.fill(0); kotak.forEach((x) => { x.textContent = '0'; });
    if (i < target.length) judul.replaceChildren('Bilangan ', el('b', null, target[i]));
    else { lahir = stepper({ nilai: 1, min: 1, max: 31, label: 'Tanggal lahirku' }); judul.replaceChildren(lahir.node); }
  };
  const cek = button('Periksa', () => {
    if (tunggu) return;
    g.atur(kode);
    if (g.jumlah !== n()) { ctx.mistake(); shake(g.node); pesan.salah(`Kode itu menampilkan bilangan ${g.jumlah}. Mulai dari lampu 16, lalu tanyakan apakah nilai lampu itu muat.`); return; }
    tunggu = true; if (lahir) lahir.mati = true;
    selesai.append(el('span', null, el('b', null, n()), ` = ${kode.join('')}`));
    pesan.ok(`Benar. ${perlu(n()).join(' + ')} = ${n()}.`);
    if (++i > target.length) { cek.remove(); next(2600); return; }
    ctx.sound.good(); setTimeout(() => { if (wrap.isConnected && cek.isConnected) muat(); }, 2200);
  }, 'primary');
  muat();
  wrap.append(tanya(teks), kolom(judul, el('div', { class: 'lgp-tulis' }, g.node, el('div', { class: 'lgp-kode', style: { '--n': 5 } }, kotak)), selesai), cek, pesan.node);
};

// All numbers from 0 to 31.
function papan(onKetuk) {
  const sel = Array.from({ length: 32 }, (_, n) => { const b = el(onKetuk ? 'button' : 'span', { class: 'lgp-sel', type: onKetuk ? 'button' : null }, n); return onKetuk ? onTap(b, () => onKetuk(n, b)) : b; });
  return { sel, node: el('div', { class: 'lgp-bilangan' }, sel) };
}
const masihBisa = (n) => `Bilangan ${n} masih dapat ditampilkan ${n ? `dengan lampu ${daftar(perlu(n))}` : 'dengan mematikan semua lampu'}.`;

const cariHilang = (wrap, ctx, next) => {
  const pesan = kabar(), temu = [];
  const g = gapura(BIMA, { ctx, putus: 4, kode: true });
  const p = papan((n, b) => {
    if (temu.length === 4 || temu.includes(n)) return;
    if (!(n & 4)) { ctx.mistake(); shake(b); pesan.salah(masihBisa(n)); return; }
    temu.push(n); b.classList.add('hilang'); ctx.sound.tap();
    if (temu.length < 4) { pesan.info(`Bilangan ${n} memang hilang. Cari ${4 - temu.length} bilangan lagi.`); return; }
    p.sel.forEach((x, k) => x.classList.toggle('hilang', Boolean(k & 4)));
    pesan.ok('Hebat! Papan sekarang menunjukkan semua bilangan yang hilang, yaitu 4 sampai 7, 12 sampai 15, 20 sampai 23, dan 28 sampai 31.');
    next(4200);
  });
  wrap.append(tanya('Lampu bernilai 4 putus. Ketuk empat bilangan yang tidak dapat ditampilkan lagi. Kamu boleh mencoba lampu gapuranya lebih dulu.'), dua(g.node, p.node), pesan.node);
};

// ---------- extra modes ----------
const layar = (isi) => (root, ctx) => { const wrap = el('div', { class: 'act pk sl lampu-gapura' }); root.append(wrap); pas(wrap); isi(wrap, ctx); };
const terus = (bikin) => layar((wrap, ctx) => {
  const go = () => { wrap.replaceChildren(); bikin()(wrap, ctx, (t = 2200) => { ctx.sound.good(); setTimeout(() => { if (wrap.isConnected) go(); }, t); }); };
  go();
});
const angkaAcak = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

const ujiUsul = layar((wrap, ctx) => {
  const USUL = [['Usul Rangga', RANGGA], ['Usul Ifa', IFA], ['Usul Kak Bima', BIMA]].map(([nama, nilai]) => ({ nama, nilai, pola: new Set(['00000']), bilangan: new Set([0]) }));
  let kini = 0;
  const tombol = USUL.map((u, i) => button(u.nama, () => { kini = i; ctx.sound.tap(); pasang(); }));
  const tempat = el('div'), p = papan(), t = tabel(['Usul', 'Pola yang sudah dicoba', 'Bilangan yang sudah tampil', 'Pola yang mengulang bilangan'], USUL.map((u) => [u.nama, '', '', '']), 'kecil');
  const pesan = kabar();
  const hitung = () => USUL.forEach((u, r) => { t.isi(r, 1, `${u.pola.size} dari 32`, ''); t.isi(r, 2, u.bilangan.size, ''); t.isi(r, 3, u.pola.size - u.bilangan.size, ''); });
  const warna = (n) => p.sel.forEach((x, k) => { x.classList.toggle('tampil', USUL[kini].bilangan.has(k)); x.classList.toggle('kini', k === n); });
  function pasang() {
    const u = USUL[kini];
    tombol.forEach((b, i) => b.classList.toggle('dgr-pilih', i === kini));
    pesan.hapus();
    tempat.replaceChildren(gapura(u.nilai, { ctx, kode: true, onUbah: (g) => {
      const lama = u.pola.has(g.pola), ada = u.bilangan.has(g.jumlah);
      u.pola.add(g.pola); u.bilangan.add(g.jumlah); hitung(); warna(g.jumlah);
      pesan.info(u.pola.size === 32 && !lama ? `Semua pola sudah dicoba. ${u.nama} menampilkan ${u.bilangan.size} bilangan.` : lama ? 'Pola ini sudah pernah dicoba.' : ada ? `Pola baru ini menampilkan bilangan ${g.jumlah} lagi.` : `Bilangan ${g.jumlah} tampil untuk pertama kali.`);
    } }).node);
    warna(0);
  }
  hitung(); pasang();
  wrap.append(tanya('Pilih sebuah usul, lalu ketuk lampunya. Papan bilangan menandai setiap bilangan yang sudah tampil. Usul mana yang menampilkan paling banyak bilangan?'), el('div', { class: 'row' }, tombol), dua(tempat, p.node), pesan.node, t.node);
});

const bacaKode = terus(() => {
  const n = angkaAcak(1, 31), dekat = [n, ...acak.shuffle([1, -1, 2, -2, 3, 4, -4].map((d) => n + d).filter((x) => x >= 1 && x <= 31)).slice(0, 3)].sort((a, b) => a - b);
  return uji(() => gapura(BIMA, { diam: true, nyala: BIMA.map((v) => n & v), kode: true, angka: false }).node, [{ teks: 'Beberapa lampu gapura sudah menyala. Jumlahkan nilainya. Bilangan berapa yang ditampilkan?', opsi: dekat, benar: n, salah: 'Jumlahkan hanya nilai lampu yang menyala.', ok: `Benar. ${perlu(n).join(' + ')} = ${n}.` }], 2200);
});

const lampuPutus = layar((wrap, ctx) => {
  const skor = [0, 0];
  let lama = 0;
  function mulai() {
    const putus = BIMA.filter((v) => v !== lama)[angkaAcak(0, lama ? 3 : 4)], temu = new Set(), pesan = kabar(), p = tanya(''), papanSkor = el('p', { class: 'pk-skor' });
    let tim = 0;
    lama = putus;
    const tulis = () => { p.textContent = temu.size === 16 ? 'Semua bilangan yang hilang sudah ditemukan.' : `Lampu bernilai ${putus} putus. Tim ${tim + 1}, ketuk satu bilangan yang tidak dapat ditampilkan lagi. Kedua tim bergantian mengetuk.`; papanSkor.replaceChildren(...skor.map((n, i) => el('span', { class: i === tim && temu.size < 16 ? 'giliran' : '' }, `Tim ${i + 1}: ${n} poin`))); };
    const b = papan((n, s) => {
      if (temu.has(n) || temu.size === 16) return;
      if (n & putus) { temu.add(n); skor[tim]++; s.classList.add('hilang'); ctx.sound.good(); pesan.ok(`Tepat. Bilangan ${n} memerlukan lampu ${putus}. Tim ${tim + 1} mendapat 1 poin.`); } else { shake(s); ctx.sound.bad(); pesan.salah(masihBisa(n)); }
      tim = 1 - tim; tulis();
      if (temu.size === 16) { ctx.sound.win(); pesan.ok(`Sebanyak 16 bilangan hilang karena semuanya memerlukan lampu ${putus}. Sekarang, hanya 16 bilangan yang masih dapat ditampilkan.`); wrap.append(button('🔁 Lampu lain yang putus', mulai, 'primary')); }
    });
    tulis();
    wrap.replaceChildren(p, dua(gapura(BIMA, { ctx, putus, kode: true }).node, b.node), pesan.node, papanSkor);
  }
  mulai();
});

const lampuKeenam = terus(() => { const n = angkaAcak(32, 63); return tampilkan({ teks: 'Gapura mendapat lampu keenam yang bernilai 32. Ketuk lampu sampai bilangan ini tampil.', nilai: [32, ...BIMA], target: n }); });

// ---------- the five questions ----------
const contohPola = (n) => el('div', { class: 'lgp-pola' }, el('b', null, `${n} lampu: ${2 ** n} pola`), el('div', null, Array.from({ length: 2 ** n }, (_, k) => deret([...k.toString(2).padStart(n, '0')].map(Number)))));
const semuaPola = () => el('div', { class: 'lgp-tiga' }, [1, 2, 3].map(contohPola));
const tabelPola = (isi) => tabel(['Banyak lampu', 1, 2, 3, 4, 5], [['Banyak pola', 2, 4, 8, ...isi]]).node;
const sampai = (x) => el('span', { class: 'lgp-sampai' }, '0 sampai ', x);
const tabelBima = (isi) => tabel(['Lampu ke-', 'Lampu yang sudah dipasang', 'Nilai lampu baru', 'Bilangan yang dapat ditampilkan'], [1, 2, 3, 4, 5].map((k) => [k, el('span', { class: 'lgp-deret rata' }, Array.from({ length: k }, (_, i) => bola(true, i ? '' : 'baru'))), isi || k < 3 ? 2 ** (k - 1) : `?n${k}`, sampai(isi || k < 3 ? 2 ** k - 1 : lubang(`j${k}`))]));
const baris = (kode) => gapura(BIMA, { diam: true, nyala: [...kode].map(Number), kode: true, angka: false }).node;

export default {
  id: 'sdl-01-lampu-gapura',
  title: 'Lampu Gapura 17-an',
  topic: 'Bilangan biner dan bit',
  jenjang: 'sd-lanjut',
  age: '10–12 tahun',
  icon: '💡',
  source: { name: 'aktivitas Count the Dots dalam buku CS Unplugged karya Tim Bell, Ian H. Witten, dan Mike Fellows', url: 'https://www.csunplugged.org/en/topics/binary-numbers/' },
  rounds: 5,
  maxPlayers: 4,
  goal: 'Murid menguji tiga usul nilai untuk lima lampu gapura, memilih usul yang tidak membuang pola, lalu menulis dan membaca kode lampu dengan angka 1 dan 0.',
  extraModes: [
    { id: 'uji-usul', icon: '🔎', label: 'Uji Usul', desc: 'Pilih salah satu dari tiga usul nilai lampu. Papan bilangan 0 sampai 31 menandai setiap bilangan yang sudah tampil.', create: ujiUsul },
    { id: 'kebalikan', icon: '🔁', label: 'Baca Kode', desc: 'Beberapa lampu sudah menyala. Tim menyebutkan bilangan yang ditampilkan.', create: bacaKode },
    { id: 'lampu-putus', icon: '💥', label: 'Lampu Putus', desc: 'Satu lampu putus. Dua tim bergantian mencari bilangan yang tidak dapat ditampilkan lagi.', create: lampuPutus },
    { id: 'tantangan', icon: '➕', label: 'Lampu Keenam', desc: 'Gapura mendapat lampu keenam yang bernilai 32. Tampilkan bilangan 32 sampai 63.', create: lampuKeenam },
  ],
  create: ronde('sl lampu-gapura', [
    tahap(
      cara({ teks: 'Bilangan yang tampil adalah jumlah nilai semua lampu yang menyala. Dengan usul Rangga, tampilkan bilangan 2 dengan dua cara yang berbeda. Ketuk lampu untuk menyalakannya.', siapa: rangga, kata: 'Semua lampu bernilai 1 saja!', nilai: RANGGA, target: 2, banyak: 2, ok: 'Benar. Dua susunan lampu yang berbeda menampilkan bilangan yang sama.' }),
      cara({ teks: 'Sekarang, uji usul Ifa. Tampilkan bilangan 5 dengan tiga cara yang berbeda.', siapa: ifa, kata: 'Lebih baik 1, 2, 3, 4, dan 5.', nilai: IFA, target: 5, banyak: 3, ok: 'Benar. Bilangan 5 tampil dengan lampu 5 saja, lampu 1 dan 4, atau lampu 2 dan 3.' }),
      uji(() => dua(kolom(rangga(), deret([0, 0, 0, 0, 0], RANGGA)), kolom(ifa(), deret([0, 0, 0, 0, 0], IFA))), [
        { teks: 'Berapa bilangan terbesar yang dapat ditampilkan dengan usul Rangga?', opsi: [1, 5, 10, 17], benar: 5, salah: 'Bayangkan semua lampu Rangga menyala, lalu jumlahkan nilainya.', ok: 'Benar. 1 + 1 + 1 + 1 + 1 = 5.' },
        { teks: 'Berapa bilangan terbesar yang dapat ditampilkan dengan usul Ifa?', opsi: [5, 10, 15, 17], benar: 15, salah: 'Bayangkan semua lampu Ifa menyala, lalu jumlahkan nilainya.', ok: 'Benar. 1 + 2 + 3 + 4 + 5 = 15.' },
        { teks: 'Dapatkah kedua usul itu menampilkan tanggal 17?', opsi: ['Ya, keduanya dapat', 'Hanya usul Ifa yang dapat', 'Tidak, karena bilangan terbesarnya hanya 5 dan 15'], benar: 'Tidak, karena bilangan terbesarnya hanya 5 dan 15', salah: 'Bandingkan 17 dengan bilangan terbesar dari setiap usul.', ok: 'Benar. Panitia memerlukan usul yang lain.' }]),
    ),
    tahap(
      lengkapi({ teks: 'Satu susunan lampu yang menyala dan lampu yang mati disebut pola. Perhatikan banyak pola untuk 1, 2, dan 3 lampu, lalu lengkapi tabelnya.', adegan: () => kolom(semuaPola(), tabelPola(['?4', '?5'])), opsi: [10, 12, 16, 24, 32], jawab: { 4: 16, 5: 32 }, salah: 'Setiap pola lama muncul dua kali, yaitu saat lampu baru mati dan saat lampu baru menyala.', ok: 'Benar. Empat lampu memiliki 16 pola, dan lima lampu memiliki 32 pola.' }),
      uji(() => tabelPola([16, 32]), [
        { teks: 'Setiap kali satu lampu ditambah, banyak pola menjadi berapa kali lipat?', opsi: [2, 3, 4], benar: 2, salah: 'Bandingkan 2 dengan 4, lalu 4 dengan 8.', ok: 'Benar. Banyak pola selalu menjadi dua kali lipat.' },
        { teks: 'Usul Rangga hanya menampilkan 6 bilangan, yaitu 0 sampai 5. Usul Ifa menampilkan 0 sampai 15. Berapa banyak bilangan pada usul Ifa?', opsi: [15, 16, 32], benar: 16, salah: 'Bilangan 0 ikut dihitung.', ok: 'Benar. Padahal, lima lampu memiliki 32 pola. Banyak pola terbuang karena menampilkan bilangan yang sama.' },
        { teks: 'Jika setiap pola menampilkan bilangan yang berbeda, bilangan apa saja yang dapat ditampilkan lima lampu?', opsi: ['0 sampai 15', '0 sampai 31', '0 sampai 32'], benar: '0 sampai 31', salah: 'Ada 32 pola, dan bilangan pertamanya adalah 0.', ok: 'Benar. Dari 0 sampai 31 ada 32 bilangan.' }], 3000),
    ),
    tahap(
      lengkapi({ teks: 'Kak Bima memasang lampu satu per satu. Setiap lampu baru bernilai sebesar bilangan terkecil yang belum dapat ditampilkan. Lengkapi tabelnya.', adegan: () => tabelBima(false), opsi: [3, 4, 7, 8, 12, 15, 16, 31], jawab: { n3: 4, j3: 7, n4: 8, j4: 15, n5: 16, j5: 31 }, salah: (k) => (k[0][0] === 'n' ? 'Lihat baris sebelumnya. Bilangan terkecil mana yang belum dapat ditampilkan?' : 'Jumlahkan nilai semua lampu yang sudah dipasang.'), ok: 'Benar. Nilai lampu Kak Bima adalah 1, 2, 4, 8, dan 16.', jeda: 3000 }),
      uji(() => tabelBima(true).node, [{ teks: 'Nilai setiap lampu baru adalah berapa kali nilai lampu sebelumnya?', opsi: ['2 kali', '3 kali', '4 kali'], benar: '2 kali', salah: 'Bandingkan 4 dengan 8, lalu 8 dengan 16.', ok: 'Benar. Nilainya selalu dua kali nilai lampu sebelumnya.' }]),
      (wrap, ctx, next) => uji(() => kolom(ucap(bima(), 'Coba lampuku!'), gapura(BIMA, { ctx, kode: true }).node), [{ teks: 'Ketuk lampu Kak Bima untuk mencobanya. Ada berapa cara untuk menampilkan bilangan 5?', opsi: ['1 cara', '2 cara', '3 cara'], benar: '1 cara', salah: 'Tampilkan bilangan 5 di gapura, lalu cari apakah ada susunan lampu yang lain.', ok: 'Benar. Hanya lampu 4 dan lampu 1 yang menyala. Setiap bilangan hanya memiliki satu pola, jadi tidak ada pola yang terbuang.' }], 3400)(wrap, ctx, next),
    ),
    tahap(
      tampilkan({ teks: 'Panitia memilih usul Kak Bima. Lampu yang menyala ditulis 1, dan lampu yang mati ditulis 0. Ketuk lampu sampai tanggal 17 tampil.', target: 17, label: 'Tanggal', contoh: () => el('div', { class: 'lgp-contoh' }, el('b', null, 'Contoh: 4 + 2 = 6'), baris('00110')), ok: 'Benar. 16 + 1 = 17, jadi kodenya adalah 10001.' }),
      tampilkan({ teks: 'Sekarang, tampilkan bulan 8.', target: 8, label: 'Bulan', ok: 'Benar. Hanya lampu 8 yang menyala, jadi kodenya adalah 01000.' }),
      tulisKode({ teks: 'Tulis kode lampu untuk setiap bilangan. Ketuk kotak untuk mengganti angka 0 dan 1, lalu tekan Periksa. Bilangan yang terakhir adalah tanggal lahirmu.', target: [10, 13, 24, 31] }),
      lengkapi({ teks: 'Baca ketiga kode lampu ini, lalu isi bilangannya.', adegan: () => el('div', { class: 'lgp-baca' }, ['01011', '10110', '11001'].map((k, i) => el('div', null, baris(k), el('span', null, '= ', lubang(i))))), opsi: [9, 11, 13, 22, 25, 26], jawab: { 0: 11, 1: 22, 2: 25 }, salah: 'Jumlahkan hanya nilai lampu yang menyala.', ok: 'Benar. Kode yang hanya memakai angka 1 dan 0 disebut bilangan biner. Setiap angkanya disebut bit.', jeda: 3600 }),
    ),
    tahap(
      (wrap, ctx, next) => uji(() => gapura(BIMA, { ctx, putus: 4, kode: true }).node, [
        { teks: 'Pada malam sebelum acara, lampu bernilai 4 putus. Apakah tanggal 17 masih dapat ditampilkan?', opsi: ['Ya, karena 17 hanya memerlukan lampu 16 dan lampu 1', 'Tidak, karena satu lampu sudah putus'], benar: 'Ya, karena 17 hanya memerlukan lampu 16 dan lampu 1', salah: 'Ketuk lampu gapura dan coba tampilkan bilangan 17.', ok: 'Benar. Lampu 4 tidak dipakai untuk bilangan 17.' },
        { teks: 'Apakah bulan 8 masih dapat ditampilkan?', opsi: ['Tidak, karena 8 = 4 + 4', 'Ya, karena 8 hanya memerlukan lampu 8'], benar: 'Ya, karena 8 hanya memerlukan lampu 8', salah: 'Ketuk lampu gapura dan coba tampilkan bilangan 8.', ok: 'Benar. Tanggal dan bulan kemerdekaan tetap dapat tampil.' }])(wrap, ctx, next),
      cariHilang,
      uji(() => gapura(BIMA, { diam: true, putus: 4, angka: false }).node, [
        { teks: 'Sekarang, empat lampu masih dapat menyala. Berapa banyak polanya?', opsi: [4, 8, 16, 28], benar: 16, salah: 'Ingat tabel pola. Berapa banyak pola untuk empat lampu?', ok: 'Benar. Jadi, hanya 16 bilangan yang masih dapat ditampilkan.' },
        { teks: 'Lampu mana saja yang tidak boleh putus supaya tanggal 17 dan bulan 8 tetap tampil?', opsi: ['Lampu 16, 8, dan 1', 'Lampu 16 dan 2', 'Semua lampu'], benar: 'Lampu 16, 8, dan 1', salah: 'Ingat lampu yang menyala untuk bilangan 17 dan bilangan 8.', ok: 'Benar. Komputer juga menyimpan bilangan dengan sakelar yang hanya dapat menyala atau mati.' }], 3200),
    ),
  ]),
};
