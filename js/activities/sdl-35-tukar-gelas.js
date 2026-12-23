// Menukar Isi Dua Gelas — SD Lanjut (10–12 tahun), menukar isi dengan variabel bantu.
// Pouring empties the old glass and mixes in a full one; ATUR copies and overwrites.

import { adu, button, dua, el, kabar, kolom, langkah, panel, program, ronde, tabel, tahap, tanya, tulisProgram, uji } from './sdl-kit.js';

const AIR = { merah: '#e15759', biru: '#4f86c6', kuning: '#f2c14e', tercampur: '#7a5a86' };
const gelas = (huruf, isi) => {
  const d = el('div', { class: 'tkg-gelas' });
  d.innerHTML = `<svg viewBox="0 0 80 96" aria-hidden="true"><path d="M8,6L18,90H62L72,6" fill="#f3f8fd" stroke="#5a6478" stroke-width="3"/><path class="air" d="M13,34L19.5,87H60.5L67,34Z" fill="${AIR[isi] ?? 'none'}"/><circle cx="40" cy="58" r="12" fill="#fff" stroke="#5a6478" stroke-width="2"/><text x="40" y="59" font-size="15" text-anchor="middle" dominant-baseline="central" font-weight="800" fill="#1e3a5f">${huruf}</text></svg>`;
  d.append(el('small', null, isi === 'kosong' ? 'kosong' : isi === 'tercampur' ? 'tercampur' : `air ${isi}`));
  return d;
};
const deret = (isi) => { const node = el('div', { class: 'tkg-deret' }); const g = (x) => node.replaceChildren(...Object.entries(x).map(([h, i]) => gelas(h, i))); g(isi); return { node, atur: g }; };
const AWAL2 = { A: 'merah', B: 'biru' }, AWAL3 = { ...AWAL2, C: 'kosong' };
const tuang = (s, a, b) => ({ ...s, [a]: 'kosong', [b]: s[a] === 'kosong' ? s[b] : s[b] === 'kosong' ? s[a] : 'tercampur' });
const T = (a, b) => `TUANG {${a}} KE {${b}}`;
const baca = (t) => t.match(/\{(\w+)\}/g).map((x) => x.slice(1, -1));

// Runs a pouring program. done(end state, first line that broke the rule or -1).
function jalankan({ g, p, t, awal, isi, sound, done, ms = 1100 }) {
  let s = { ...awal }, galat = -1;
  g.atur(s);
  langkah(g.node, isi.length, ms, (i) => {
    const [a, b] = baca(isi[i]);
    p.nyala(i);
    if (galat < 0 && s[a] !== 'kosong' && s[b] !== 'kosong') { galat = i; p.tandai(i); sound.bad(); } else sound.tap();
    s = tuang(s, a, b);
    g.atur(s);
    if (t) Object.values(s).forEach((v, c) => t.isi(i + 1, c + 1, v));
  }, () => { p.nyala(-1); done?.(s, galat); });
}
const jejak = (awal, n, kepala = 'Gelas') => tabel(['Sesudah perintah', ...Object.keys(awal).map((h) => (kepala ? `${kepala} ${h}` : h))], [['awal', ...Object.values(awal)], ...Array.from({ length: n }, (_, i) => [i + 1, ...Object.keys(awal).map(() => '')])], 'kecil');

function caraRian(wrap, ctx, next) {
  const g = deret(AWAL2), isi = [T('A', 'B'), T('B', 'A')], p = program(isi, { judul: 'Program Rian' }), t = jejak(AWAL2, 2), pesan = kabar();
  const adegan = dua(g.node, p.node, t.node);
  const b = button('▶ Jalankan program Rian', () => {
    b.disabled = true;
    jalankan({ g, p, t, awal: AWAL2, isi, sound: ctx.sound, done: () => setTimeout(() => {
      if (!wrap.isConnected) return;
      wrap.replaceChildren();
      uji(adegan, [
        { teks: 'Air merah dan air biru tercampur. Perintah nomor berapa yang membuatnya tercampur?', opsi: [1, 2], benar: 1, salah: 'Gelas tujuan harus kosong. Saat perintah mana gelas tujuannya masih berisi?', ok: 'Benar. Gelas B masih berisi air biru saat dituangi air merah.' },
        { teks: 'Mengapa isi dua gelas itu tidak dapat ditukar tanpa gelas lain?', opsi: ['Tidak ada tempat kosong untuk salah satu isinya', 'Airnya terlalu banyak', 'Kedua gelas tidak sama besar'], benar: 'Tidak ada tempat kosong untuk salah satu isinya', salah: 'Air merah harus disingkirkan dulu. Ke mana air itu dapat dituang?', ok: 'Benar. Jadi, kita memerlukan satu gelas kosong.' },
      ])(wrap, ctx, next);
    }, 900) });
  }, 'primary');
  wrap.append(tanya('Gelas A harus berisi air biru, dan gelas B harus berisi air merah. Rian menulis program dengan dua perintah. Jalankan programnya, lalu perhatikan warna airnya.'), adegan, b, pesan.node);
}

// Write a pouring program that reaches the goal.
const tulis = ({ teks, awal, tujuan, maks, ok, petunjuk }) => (wrap, ctx, next) => {
  const g = deret(awal), pesan = kabar(), H = Object.keys(awal);
  const tp = tulisProgram({ palet: H.flatMap((a) => H.filter((b) => b !== a).map((b) => T(a, b))), maks, sound: ctx.sound, onUbah: () => { g.atur(awal); t.node.replaceWith((t = jejak(awal, maks)).node); pesan.hapus(); jalan.disabled = !tp.isi.length; } });
  let t = jejak(awal, maks);
  const jalan = button('▶ Jalankan program', () => {
    if (!tp.isi.length) return;
    jalan.disabled = true;
    tp.kunci();
    jalankan({ g, p: tp.p, t, awal, isi: tp.isi, sound: ctx.sound, done: (s, galat) => {
      if (galat < 0 && H.every((h) => s[h] === tujuan[h])) { pesan.ok(ok); next(3200); return; }
      ctx.mistake();
      tp.kunci(false);
      if (galat >= 0) tp.p.tandai(galat);
      pesan.salah(galat >= 0 ? `Pada perintah ${galat + 1}, gelas tujuan masih berisi sehingga airnya tercampur. Ketuk perintah itu untuk menghapusnya.` : petunjuk);
      jalan.disabled = false;
    } });
  }, 'primary');
  jalan.disabled = true;
  wrap.append(tanya(teks), dua(kolom(panel('Isi gelas', g.node), panel('Tujuan', deret(tujuan).node)), kolom(tp.node, tp.kartu), t.node), jalan, pesan.node);
};

const TIGA = { P: [T('A', 'C'), T('C', 'B'), T('B', 'A')], Q: [T('B', 'C'), T('A', 'B'), T('C', 'A')], R: [T('A', 'C'), T('B', 'A'), T('C', 'A')] };
const periksa3 = (h, langkahSalah) => (wrap, ctx, next) => {
  const g = deret(AWAL3), p = program(TIGA[h], { judul: `Program ${h}` }), t = jejak(AWAL3, 3);
  const adegan = dua(g.node, p.node, t.node);
  uji(adegan, [
    { teks: `Jalankan program ${h} di dalam pikiranmu. Apakah program ini berhasil menukar isi gelas A dan gelas B?`, opsi: ['berhasil', 'tidak berhasil'], benar: langkahSalah ? 'tidak berhasil' : 'berhasil', salah: 'Periksa setiap perintah. Apakah gelas tujuannya kosong?', jeda: 4200, ok: langkahSalah ? 'Benar. Lihat saat air tercampur.' : 'Benar. Lihat setiap gelas tujuan yang selalu kosong.', sesudah: () => jalankan({ g, p, t, awal: AWAL3, isi: TIGA[h], sound: ctx.sound, ms: 900 }) },
    ...(langkahSalah ? [{ teks: `Perintah nomor berapa yang melanggar aturan pada program ${h}?`, opsi: [1, 2, 3], benar: langkahSalah, salah: 'Cari perintah yang menuang ke gelas yang masih berisi.', ok: `Benar. Gelas ${baca(TIGA[h][langkahSalah - 1])[1]} masih berisi air biru.` }] : [])], langkahSalah ? 2400 : 4200)(wrap, ctx, next);
};

// Named boxes: ATUR copies, and the old value is crossed out.
const kotak = (nama, nilai, lama) => el('div', { class: 'tkg-kotak' }, el('b', null, nama), el('span', null, nilai ?? 'kosong'), lama != null && lama !== nilai ? el('s', null, lama) : null);
const salin = (isi, awal, soal, judul) => uji((ctx) => {
  const d = el('div', { class: 'tkg-deret' }), p = program(isi, { judul });
  const t = tabel(['Sesudah baris', ...Object.keys(awal)], [['awal', ...Object.values(awal).map((v) => v ?? 'kosong')], ...isi.map((_, i) => [i + 1, ...Object.keys(awal).map(() => '')])], 'kecil');
  let s = { ...awal };
  const gambar = (lama = {}) => d.replaceChildren(...Object.keys(s).map((k) => kotak(k, s[k], lama[k])));
  gambar();
  const node = dua(d, p.node, t.node);
  node.maju = (i) => { const [a, b] = baca(isi[i]), lama = { [a]: s[a] }; s = { ...s, [a]: s[b] }; p.nyala(i); gambar(lama); Object.values(s).forEach((v, c) => t.isi(i + 1, c + 1, v ?? 'kosong')); ctx.sound.tap(); };
  return node;
}, soal, 2400);
const A = (a, b) => `h|ATUR {${a}} MENJADI ISI {${b}}`;

const TIGA_AIR = { A: 'merah', B: 'biru', C: 'kuning', D: 'kosong' };
const TARGET = [
  [AWAL3, { A: 'biru', B: 'merah', C: 'kosong' }], [TIGA_AIR, { A: 'kuning', B: 'merah', C: 'biru', D: 'kosong' }],
  [TIGA_AIR, { A: 'biru', B: 'merah', C: 'kuning', D: 'kosong' }], [TIGA_AIR, { A: 'kosong', B: 'merah', C: 'biru', D: 'kuning' }], [TIGA_AIR, { A: 'biru', B: 'kuning', C: 'merah', D: 'kosong' }],
];
const aduPendek = adu('tukar-gelas', {
  teks: 'Kedua tim mendapat keadaan awal dan tujuan yang sama. Tulis program TUANG yang berhasil dengan perintah sesedikit mungkin, lalu tekan tombol "Program kami siap".',
  baru: (ctx, babak) => ({ awal: TARGET[babak % 5][0], tujuan: TARGET[babak % 5][1] }),
  sisi: ({ awal, tujuan }, i, siap, ctx) => {
    const g = deret(awal), H = Object.keys(awal);
    const tp = tulisProgram({ palet: H.flatMap((a) => H.filter((b) => b !== a).map((b) => T(a, b))), maks: 6, sound: ctx.sound, onUbah: (x) => { b.disabled = !x.length; } });
    const b = button('Program kami siap', () => { b.remove(); tp.kunci(); tp.kartu.remove(); siap({ tp, g }); }, 'primary');
    b.disabled = true;
    return kolom(dua(panel('Awal', g.node), panel('Tujuan', deret(tujuan).node)), tp.node, tp.kartu, b);
  },
  ulang: '🔁 Tujuan baru',
  banding: async (a, b, { awal, tujuan }) => {
    const [x, y] = await Promise.all([a, b].map((h) => new Promise((r) => jalankan({ g: h.g, p: h.tp.p, awal, isi: h.tp.isi, sound: { tap() {}, bad() {} }, done: (s, galat) => r(galat < 0 && Object.keys(s).every((k) => s[k] === tujuan[k]) ? h.tp.isi.length : 99) }))));
    const kata = (n, t) => (n === 99 ? `Program Tim ${t} belum mencapai tujuan.` : `Program Tim ${t} berhasil dengan ${n} perintah.`);
    return { poin: [x < 99 && x <= y ? 1 : 0, y < 99 && y <= x ? 1 : 0], pesan: `${kata(x, 1)} ${kata(y, 2)}` };
  },
});

export default {
  id: 'sdl-35-tukar-gelas',
  title: 'Menukar Isi Dua Gelas',
  topic: 'Variabel bantu',
  jenjang: 'sd-lanjut',
  age: '10–12 tahun',
  icon: '🥛',
  source: null,
  rounds: 5,
  maxPlayers: 4,
  goal: 'Murid menukar isi dua gelas dan dua variabel dengan bantuan satu tempat kosong, lalu menjelaskan mengapa tempat itu diperlukan.',
  extraModes: [{ id: 'adu', icon: '🥤', label: 'Adu Program Pendek', desc: 'Kedua tim menulis program TUANG untuk tujuan yang sama. Program yang berhasil dengan perintah paling sedikit mendapat poin.', create: aduPendek }],
  create: ronde('sl tukar-gelas', [
    caraRian,
    tulis({ teks: 'Arka meminjam gelas C yang kosong sebagai gelas bantu. Tulis program untuk menukar isi gelas A dan gelas B. Gelas tujuan harus selalu kosong.', awal: AWAL3, tujuan: { A: 'biru', B: 'merah', C: 'kosong' }, maks: 4, ok: 'Berhasil! Isi kedua gelas sudah tertukar, dan gelas C kosong lagi.', petunjuk: 'Isi gelas belum sama dengan tujuan. Pindahkan dulu satu warna ke gelas C.' }),
    tahap(periksa3('P', 2), periksa3('Q', 0), periksa3('R', 3)),
    tahap(
      salin([A('A', 'B'), A('B', 'A')], { A: 8, B: 3 }, (n) => [
        { teks: 'Di komputer, gelas diganti dengan kotak bernama. Perintah ATUR menyalin isi, bukan menuangnya. Sesudah baris 1, kotak A berisi berapa?', opsi: [3, 8, 'kosong'], benar: 3, salah: 'ATUR A MENJADI ISI B berarti isi kotak B disalin ke kotak A.', ok: 'Benar. Angka 8 di kotak A tertimpa oleh angka 3.', sesudah: () => n.maju(0) },
        { teks: 'Sesudah baris 2, kotak B berisi berapa?', opsi: [3, 8, 'kosong'], benar: 3, salah: 'Sekarang, kotak A sudah berisi angka 3.', ok: 'Benar. Kedua kotak berisi angka 3.', sesudah: () => n.maju(1) },
        { teks: 'Angka berapa yang hilang?', opsi: [3, 8], benar: 8, salah: 'Lihat baris "awal" pada tabel, lalu bandingkan dengan baris terakhir.', ok: 'Benar. Isi lama hilang saat kotak itu diisi lagi.' },
      ], 'Program dua baris'),
      salin([A('bantu', 'A'), A('A', 'B'), A('B', 'bantu')], { A: 8, B: 3, bantu: null }, (n) => [
        { teks: 'Sekarang ada kotak bantu. Sesudah baris 1, kotak bantu berisi berapa?', opsi: [3, 8, 'kosong'], benar: 8, salah: 'Isi kotak A disalin ke kotak bantu.', ok: 'Benar. Kotak A tetap berisi 8 karena isinya hanya disalin.', sesudah: () => n.maju(0) },
        { teks: 'Sesudah baris 2 dan baris 3, berapa isi kotak A dan kotak B?', opsi: ['A = 3 dan B = 8', 'A = 8 dan B = 3', 'A = 3 dan B = 3'], benar: 'A = 3 dan B = 8', salah: 'Baris 3 menyalin isi kotak bantu ke kotak B.', ok: 'Benar. Isi kotak A dan kotak B sudah tertukar.', sesudah: () => { n.maju(1); setTimeout(() => n.isConnected && n.maju(2), 1000); }, jeda: 3400 },
        { teks: 'Di akhir program Arka, gelas C kosong. Di akhir program ini, kotak bantu berisi 8. Mengapa berbeda?', opsi: ['Menuang memindahkan isi, sedangkan ATUR hanya menyalin isi', 'Kotak bantu lebih besar daripada gelas C', 'Program ini salah'], benar: 'Menuang memindahkan isi, sedangkan ATUR hanya menyalin isi', salah: 'Apa yang terjadi pada gelas asal sesudah airnya dituang?', ok: 'Benar. Kotak asal tetap berisi sesudah isinya disalin.' },
      ], 'Program tiga baris'),
    ),
    tahap(
      tulis({ teks: 'Putar isi tiga gelas supaya sama dengan tujuan. Gelas D kosong dan boleh dipakai sebagai gelas bantu. Tulis program dengan empat perintah.', awal: TIGA_AIR, tujuan: TARGET[1][1], maks: 4, ok: 'Hebat! Isi ketiga gelas sudah berputar.', petunjuk: 'Isi gelas belum sama dengan tujuan. Tuang ke gelas D dulu, lalu isi gelas yang baru saja kosong.' }),
      uji(() => panel('Tujuan', deret(TARGET[1][1]).node), [{ teks: 'Dapatkah tugas tadi selesai dengan tiga perintah saja?', opsi: ['Dapat, karena hanya ada tiga warna', 'Tidak dapat, karena satu isi harus singgah dulu di gelas D'], benar: 'Tidak dapat, karena satu isi harus singgah dulu di gelas D', salah: 'Perintah pertama hanya dapat menuang ke gelas D, padahal gelas D bukan tempat akhir.', ok: 'Benar. Isi yang singgah harus dituang dua kali sehingga perintahnya menjadi empat.' }]),
    ),
  ]),
};
