// Jalur Evakuasi Sekolah — SD Lanjut (10–12 tahun), kapasitas dan bagian yang paling sempit.
// Every minute each door lets through at most its capacity.

import { acak, adu, button, dua, el, kabar, kolom, langkah, lengkapi, onTap, panel, ronde, shake, tabel, tahap, tanya, uji } from './sdl-kit.js';

const P = (e, nama, kap) => ({ e, nama, kap });
const lama = (n, pintu) => Math.ceil(n / Math.min(...pintu.map((p) => p.kap)));
// One minute: state[0] is the room, the last place is the yard.
function semenit(state, pintu) {
  const s = state.slice();
  pintu.forEach((p, i) => { const x = Math.min(p.kap, s[i]); s[i] -= x; s[i + 1] += x; });
  return s;
}
const WARNA = ['#2b6cb0', '#c05621', '#2f855a', '#b83280'];
const titik = (n) => el('div', { class: 'evk-titik' }, Array.from({ length: n }, (_, i) => el('i', { style: { background: WARNA[i % 4] } })));

const pintuEl = (p, onKetuk) => { const n = el(onKetuk ? 'button' : 'div', { class: `evk-pintu ${onKetuk ? 'ketuk' : ''}`, type: onKetuk ? 'button' : null, 'data-k': p.kap }, el('span', { class: 'evk-gbr' }, p.e), el('span', null, p.nama), el('b', null, p.kap), el('small', null, 'orang per menit')); if (onKetuk) onTap(n, () => onKetuk(n)); return n; };

// The route with places between the doors; isi(state) draws the pupils.
function simulasi(n, pintu, { asal = 'kelas', antre } = {}) {
  const wadah = [asal, ...pintu.slice(1).map((p, i) => antre?.[i] ?? `depan ${p.nama}`), 'halaman'].map((nama, i, a) => { const b = el('div'); return { b, node: el('div', { class: `evk-tempat ${i === 0 ? 'asal' : i === a.length - 1 ? 'halaman' : ''}` }, el('small', null, nama), b) }; });
  const g = pintu.map((p) => pintuEl(p));
  const jam = el('b', { class: 'evk-jam' }, '⏱️ menit 0');
  const node = el('div', { class: 'evk-sim' }, el('div', { class: 'evk-baris' }, wadah.flatMap((w, i) => [w.node, g[i]])), jam);
  const isi = (s, m = 0) => { wadah.forEach((w, i) => w.b.replaceChildren(titik(s[i]), el('b', null, s[i]))); wadah.forEach((w, i) => w.node.classList.toggle('padat', i > 0 && i < wadah.length - 1 && s[i] > 0)); jam.textContent = `⏱️ menit ${m}`; };
  const awal = [n, ...pintu.map(() => 0)];
  isi(awal);
  return { node, pintu: g, jalan(sound, done, ms = 1100, tiap) {
    let s = awal, m = 0;
    const total = lama(n, pintu);
    langkah(node, total + 1, ms, (i) => { if (i === 0) { isi(awal); return; } s = semenit(s, pintu); isi(s, ++m); tiap?.(s, m); sound.hop(); }, () => done?.(total));
  } };
}

const KELASV = [P('🚪', 'pintu kelas', 15), P('🪜', 'tangga', 10)];
const satu = (kap1, kap2) => [P('🚪', 'pintu kelas', kap1), P('🪜', 'tangga', kap2)];
const TIGA = [['Kelas IV', 30, [P('🚪', 'pintu kelas', 15), P('👣', 'teras', 30)]], ['Kelas V', 30, [P('🚪', 'pintu kelas', 15), P('🪜', 'tangga depan', 10)]], ['Kelas VI', 36, [P('🚪', 'pintu kelas', 20), P('👣', 'lorong', 40), P('🪜', 'tangga belakang', 12), P('⛩️', 'gerbang samping', 24)]]];

const barisJalur = ([kelas, n, pintu], onKetuk, akhir) => { const g = pintu.map((p, i) => pintuEl(p, onKetuk && ((x) => onKetuk(x, i)))); return el('div', { class: 'evk-jalur' }, el('div', { class: 'evk-tempat asal' }, el('b', null, kelas), el('small', null, `${n} murid`)), g, el('div', { class: 'evk-tempat halaman' }, '🌳 halaman'), akhir); };
function palingSempit(wrap, ctx, next) {
  const pesan = kabar();
  let sisa = 3;
  const isi = TIGA.map((j) => { let beres = false; const min = Math.min(...j[2].map((p) => p.kap)); return barisJalur(j, (x, i) => {
    if (beres) return;
    if (j[2][i].kap !== min) { ctx.mistake(); shake(x); pesan.salah(`Pada jalur ${j[0]}, ada bagian lain yang kapasitasnya lebih kecil dari ${j[2][i].kap}.`); return; }
    beres = true; x.classList.add('pilih');
    pesan.ok(`Benar. ${j[2][i].nama[0].toUpperCase()}${j[2][i].nama.slice(1)} adalah bagian yang paling sempit pada jalur ${j[0]}.`);
    if (--sisa) ctx.sound.good(); else next(2400);
  }); });
  wrap.append(tanya('Bagian yang paling sempit adalah bagian dengan kapasitas paling kecil. Ketuk bagian yang paling sempit pada setiap jalur.'), el('div', { class: 'evk-semua evk-soal' }, isi), pesan.node);
}

// Two cards of +5; tap a door to put a card on it.
function pilihKartu(pintu, { sound, onUbah }) {
  const tambah = pintu.map(() => 0);
  const kartu = el('div', { class: 'evk-kartu' });
  const kini = () => pintu.map((p, i) => ({ ...p, kap: p.kap + tambah[i] * 5 })), pakai = () => tambah.reduce((a, b) => a + b, 0);
  const tempat = el('div', { class: 'evk-jalur' });
  const api = { node: kolom(tempat, kartu), kini, tambah, mati: false, kosongkan() { tambah.fill(0); gambar(); } };
  function gambar() {
    tempat.replaceChildren(...kini().map((p, i) => { const g = pintuEl(p, () => { if (api.mati) return; if (pakai() === 2) { tambah.fill(0); } tambah[i]++; sound.tap(); gambar(); onUbah(pakai()); }); g.classList.toggle('pilih', tambah[i] > 0); if (tambah[i]) g.append(el('em', null, `+${tambah[i] * 5}`)); return g; }));
    kartu.replaceChildren(...[0, 1].map((i) => el('span', { class: i < pakai() ? 'sudah' : '' }, '🔧 +5 orang per menit')));
  }
  gambar();
  return api;
}
const AULA = [P('🚪', 'pintu lorong', 12), P('🪜', 'tangga', 10), P('⛩️', 'gerbang', 15)];
const sempit = (pintu) => { const m = Math.min(...pintu.map((p) => p.kap)); return pintu.filter((p) => p.kap === m).map((p) => p.nama).join(' dan '); };
function duaKartu(wrap, ctx, next) {
  const pesan = kabar(), t = tabel(['Usulan', 'Pintu lorong', 'Tangga', 'Gerbang', 'Paling sempit', 'Lama'], [['Sekarang', 12, 10, 15, 'tangga', '6 menit'], ...[1, 2, 3].map((i) => [i, '', '', '', '', ''])], 'kecil');
  let ke = 0;
  const k = pilihKartu(AULA, { sound: ctx.sound, onUbah: (n) => { b.disabled = n < 2; pesan.hapus(); } });
  const b = button('▶ Uji usulan ini', () => {
    if (b.disabled) return;
    b.disabled = true;
    const p = k.kini(), m = lama(60, p), r = ke % 3 + 1;
    ke++;
    [...p.map((x) => x.kap), sempit(p), `${m} menit`].forEach((v, i) => t.isi(r, i + 1, v));
    if (m === 4) { k.mati = true; pesan.ok('Hebat! Tangga dan pintu lorong diperbaiki, sehingga evakuasi hanya 4 menit.'); next(3400); return; }
    ctx.sound.hop();
    pesan.info(`Evakuasi memerlukan ${m} menit. Bagian yang paling sempit sekarang adalah ${sempit(p)}. Coba usulan lain.`);
    k.kosongkan();
  }, 'primary');
  b.disabled = true;
  wrap.append(tanya('Aula berisi 60 murid. Kamu memiliki dua kartu perbaikan, dan setiap kartu menambah kapasitas 5 orang per menit. Ketuk bagian yang diperbaiki, lalu cari usulan yang membuat evakuasi hanya 4 menit.'), k.node, t.node, b, pesan.node);
}

const aduUsulan = adu('evakuasi', {
  teks: ({ n }) => `Jalur ini akan dilewati oleh ${n} murid. Setiap tim memakai dua kartu perbaikan. Ketuk bagian yang diperbaiki, lalu tekan tombol "Usulan kami siap".`,
  baru() {
    const nama = [['🚪', 'pintu'], ['👣', 'lorong'], ['🪜', 'tangga'], ['⛩️', 'gerbang']];
    let pintu, hasil;
    do { pintu = nama.map(([e, x]) => P(e, x, acak.int(8, 20))); hasil = new Set(); for (let i = 0; i < 4; i++) for (let j = i; j < 4; j++) hasil.add(lama(120, pintu.map((p, x) => ({ ...p, kap: p.kap + (x === i) * 5 + (x === j) * 5 })))); } while (hasil.size < 3);
    return { n: 120, pintu };
  },
  sisi({ pintu }, i, siap, ctx) {
    const k = pilihKartu(pintu, { sound: ctx.sound, onUbah: (n) => { b.disabled = n < 2; } });
    const b = button('Usulan kami siap', () => { if (b.disabled) return; b.remove(); k.mati = true; siap(k); }, 'primary');
    b.disabled = true;
    return kolom(k.node, b);
  },
  ulang: '🔁 Jalur baru',
  banding: async (a, b, { n }, papan) => {
    const m = await Promise.all([a, b].map((k, i) => new Promise((r) => { const s = simulasi(n / 4, k.kini().map((p) => ({ ...p, kap: p.kap / 4 })), { asal: 'awal', antre: ['', '', ''] }); r(lama(n, k.kini())); papan[i].append(el('b', { class: 'evk-jam' }, `⏱️ ${lama(n, k.kini())} menit, tertahan di ${sempit(k.kini())}`)); return s; })));
    return { poin: [m[0] <= m[1] ? 1 : 0, m[1] <= m[0] ? 1 : 0], pesan: m[0] === m[1] ? `Kedua usulan sama cepat, yaitu ${m[0]} menit.` : `Usulan Tim ${m[0] < m[1] ? 1 : 2} lebih cepat ${Math.abs(m[0] - m[1])} menit.` };
  },
});

export default {
  id: 'sdl-47-jalur-evakuasi',
  title: 'Jalur Evakuasi Sekolah',
  topic: 'Kapasitas dan leher botol',
  jenjang: 'sd-lanjut', age: '10–12 tahun', icon: '🚨',
  source: null,
  rounds: 5, maxPlayers: 4,
  goal: 'Menemukan bagian jalur yang paling sempit, lalu mempercepat evakuasi.',
  extraModes: [{ id: 'adu-usulan', icon: '🔧', label: 'Adu Usulan', desc: 'Dua tim memakai dua kartu perbaikan untuk jalur yang sama. Usulan yang paling mempercepat evakuasi mendapat poin.', create: aduUsulan }],
  create: ronde('sl evakuasi', [
    tahap(
      lengkapi({ teks: 'Setiap menit, pintu kelas dilewati 15 murid dan tangga dilewati 10 murid. Murid yang belum dapat turun mengantre di depan tangga. Lengkapi baris menit 2 dan menit 3.',
        adegan: () => { const s = simulasi(30, KELASV); return { node: kolom(s.node, tabel(['Menit', 'Masih di kelas', 'Antre di depan tangga', 'Sudah di halaman'], [['awal', 30, 0, 0], [1, 15, 5, 10], [2, '?2a', '?2b', '?2c'], [3, '?3a', '?3b', '?3c']], 'kecil').node), s }; },
        opsi: [0, 5, 10, 15, 20, 30], jawab: { '2a': 0, '2b': 10, '2c': 20, '3a': 0, '3b': 0, '3c': 30 }, salah: 'Jumlah setiap baris selalu 30. Pada menit 2, 15 murid lagi keluar dari kelas, lalu 10 murid turun lewat tangga.', ok: 'Benar. Sekarang, lihat simulasinya.', tombol: 'Periksa dan jalankan',
        sesudah: ({ s }, selesai, ctx) => s.jalan(ctx.sound, () => selesai(2000)) }),
      uji(() => { const s = simulasi(30, KELASV); return s.node; }, [
        { teks: 'Berapa menit yang diperlukan supaya semua murid tiba di halaman?', opsi: [2, 3, 4], benar: 3, salah: 'Lihat menit saat 30 murid sudah berada di halaman.', ok: 'Benar. Evakuasi kelas V memerlukan 3 menit.' },
        { teks: 'Di mana murid menumpuk, dan apa penyebabnya?', opsi: ['Di kelas, karena pintunya tertutup', 'Di depan tangga, karena tangga hanya dilewati 10 orang per menit', 'Di halaman, karena halamannya sempit'], benar: 'Di depan tangga, karena tangga hanya dilewati 10 orang per menit', salah: 'Bandingkan kapasitas pintu kelas dan kapasitas tangga.', ok: 'Benar. Bagian yang paling sempit seperti ini sering disebut leher botol.' }], 3000)),
    uji(() => { const n = simulasi(30, satu(30, 10)), r = simulasi(30, satu(15, 15)); const node = kolom(panel('Usulan Naomi: pintu kelas dibuka lebih lebar', n.node), panel('Usulan Pak Ridwan: pot bunga di tangga dipindahkan', r.node)); return Object.assign(node, { n, r }); }, (a) => [
      { teks: 'Naomi mengusulkan pintu kelas dibuka lebih lebar. Berapa menit lama evakuasi 30 murid dengan usulan Naomi?', opsi: [1, 2, 3], benar: 3, salah: 'Tangga tetap hanya dilewati 10 orang per menit.', ok: 'Benar. Lihat antrean di depan tangga.', sesudah: () => a.n.jalan({ hop() {} }), jeda: 5200 },
      { teks: 'Pak Ridwan mengusulkan tangga dibuat lebih lega. Berapa menit lama evakuasi dengan usulan Pak Ridwan?', opsi: [1, 2, 3], benar: 2, salah: 'Pintu kelas dan tangga sama-sama dilewati 15 orang per menit.', ok: 'Benar. Tidak ada murid yang mengantre di depan tangga.', sesudah: () => a.r.jalan({ hop() {} }), jeda: 4200 },
      { teks: 'Mengapa usulan Naomi tidak mempercepat evakuasi?', opsi: ['Murid hanya berpindah ke antrean di depan tangga', 'Pintu kelas menjadi lebih berat', 'Murid berjalan lebih pelan'], benar: 'Murid hanya berpindah ke antrean di depan tangga', salah: 'Bagian mana yang paling sempit pada usulan Naomi?', ok: 'Benar. Memperlebar bagian yang sudah lebar tidak mempercepat evakuasi.' }], 3000),
    tahap(
      palingSempit,
      lengkapi({ teks: 'Lama evakuasi adalah banyak murid dibagi kapasitas bagian yang paling sempit. Hitung lama evakuasi setiap kelas.',
        adegan: () => el('div', { class: 'evk-semua' }, TIGA.map((j, i) => barisJalur(j, null, el('span', { class: 'evk-lama' }, el('button', { class: 'sl-lubang', type: 'button', 'data-i': i }), ' menit')))),
        opsi: [1, 2, 3, 4], jawab: { 0: 2, 1: 3, 2: 3 }, salah: 'Bagilah banyak murid dengan angka yang paling kecil pada jalur itu.', ok: 'Benar. 30 : 15 = 2, 30 : 10 = 3, dan 36 : 12 = 3.' }),
      uji(() => el('div', { class: 'evk-semua' }, barisJalur(TIGA[2])), [{ teks: 'Lorong kelas VI akan diperlebar. Apakah evakuasi kelas VI menjadi lebih cepat?', opsi: ['Ya, karena lorongnya lebih lebar', 'Tidak, karena tangga belakang tetap paling sempit'], benar: 'Tidak, karena tangga belakang tetap paling sempit', salah: 'Hitung lagi lama evakuasinya jika kapasitas lorong bertambah.', ok: 'Benar. Lorong sudah menjadi bagian yang paling lebar.' }])),
    tahap(
      lengkapi({ teks: 'Sebanyak 120 murid di lantai dua turun lewat dua tangga. Evakuasi selesai saat murid terakhir tiba. Lengkapi tabel untuk ketiga rencana.',
        adegan: () => kolom(el('div', { class: 'evk-jalur' }, el('div', { class: 'evk-tempat halaman' }, '🌳 halaman'), pintuEl(P('🪜', 'tangga depan', 10)), el('div', { class: 'evk-tempat asal' }, el('b', null, 'Lantai dua'), el('small', null, '120 murid')), pintuEl(P('🪜', 'tangga belakang', 20)), el('div', { class: 'evk-tempat halaman' }, '🌳 halaman')),
          tabel(['Rencana', 'Lewat tangga depan', 'Lewat tangga belakang', 'Lama di tangga depan', 'Lama di tangga belakang', 'Evakuasi selesai'], [['A', '60 murid', '60 murid', '?A1', '?A2', '?A3'], ['B', '0 murid', '120 murid', '?B1', '?B2', '?B3'], ['C', '40 murid', '80 murid', '?C1', '?C2', '?C3']], 'kecil evk-tabel').node),
        opsi: [0, 2, 3, 4, 6, 8], jawab: { A1: 6, A2: 3, A3: 6, B1: 0, B2: 6, B3: 6, C1: 4, C2: 4, C3: 4 }, salah: 'Bagilah banyak murid dengan kapasitas tangganya. Evakuasi selesai mengikuti tangga yang lebih lama.', ok: 'Benar. Semua lama ditulis dalam menit.' }),
      uji(() => tabel(['Rencana', 'Lewat tangga depan', 'Lewat tangga belakang', 'Evakuasi selesai'], [['A', '60 murid, 6 menit', '60 murid, 3 menit', '6 menit'], ['B', '0 murid', '120 murid, 6 menit', '6 menit'], ['C', '40 murid, 4 menit', '80 murid, 4 menit', '4 menit']]).node, [
        { teks: 'Rencana mana yang paling cepat?', opsi: ['A', 'B', 'C'], benar: 'C', salah: 'Lihat kolom terakhir pada tabel.', ok: 'Benar. Kedua rombongan pada rencana C selesai bersamaan.' },
        { teks: 'Mengapa membagi murid sama banyak bukan pilihan yang terbaik?', opsi: ['Tangga belakang dapat dilewati lebih banyak orang', 'Murid lebih suka tangga depan', 'Tangga depan lebih dekat'], benar: 'Tangga belakang dapat dilewati lebih banyak orang', salah: 'Pada rencana A, tangga belakang sudah kosong setelah 3 menit. Mengapa?', ok: 'Benar. Tangga dengan kapasitas dua kali lebih besar sebaiknya mendapat murid dua kali lebih banyak.' }], 3000)),
    tahap(
      duaKartu,
      uji(() => tabel(['Kartu dipakai pada', 'Pintu lorong', 'Tangga', 'Gerbang', 'Lama'], [['tangga dan tangga', 12, 20, 15, '5 menit'], ['tangga dan pintu lorong', 17, 15, 15, '4 menit']]).node, [
        { teks: 'Mengapa memperbaiki tangga dua kali bukan usulan yang terbaik?', opsi: ['Setelah satu perbaikan, bagian yang paling sempit berpindah ke pintu lorong', 'Tangga tidak boleh diperbaiki dua kali', 'Gerbang menjadi lebih sempit'], benar: 'Setelah satu perbaikan, bagian yang paling sempit berpindah ke pintu lorong', salah: 'Cari kapasitas paling kecil pada baris pertama.', ok: 'Benar. Kartu kedua harus dipakai pada bagian yang paling sempit yang baru.' }])),
  ]),
};
