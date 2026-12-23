// Gelas yang Belajar Bermain — SD Lanjut (10–12 tahun), mesin belajar dari menang dan kalah.
// Three cups hold beads; after every loss one bad bead is thrown away.

import { acak, adu, button, dua, el, kabar, kolom, langkah, lengkapi, lubang, panel, ronde, tabel, tahap, tanya, uji } from './sdl-kit.js';

const manik = (n) => el('span', { class: `gls-manik m${n}` }, n);
const WARNA = { 1: 'merah', 2: 'biru' };
const gelas = (nama, isi) => { const d = el('div', { class: 'gls' }); d.innerHTML = '<svg viewBox="0 0 90 80"><path d="M8,10L20,74Q45,80 70,74L82,10" fill="#e3f0fa" stroke="#4f86c6" stroke-width="3"/><ellipse cx="45" cy="10" rx="37" ry="7" fill="#f5fafe" stroke="#4f86c6" stroke-width="3"/></svg>'; const m = el('div', { class: 'gls-isi' }, isi.map(manik)); d.append(m, el('b', null, nama instanceof Node ? ['Gelas ', nama] : `Gelas ${nama}`)); d.atur = (x) => m.replaceChildren(...x.map(manik)); return d; };
const lidi = (n, dari = n) => { const d = el('div', { class: 'gls-lidi' }); d.atur = (k) => d.replaceChildren(...Array.from({ length: dari }, (_, i) => el('i', { class: i < k ? '' : 'habis' }))); d.atur(n); return d; };
const ATURAN = () => panel('Permainan ambil lidi', lidi(5), el('ul', { class: 'gls-aturan' }, ['Mesin bermain lebih dulu.', 'Pemain bergantian mengambil 1 atau 2 lidi.', 'Pengambil lidi terakhir menang.'].map((x) => el('li', null, x))));
const MESIN = () => panel('Mesin gelas buatan Mince', el('div', { class: 'gls-deret' }, [5, 3, 2].map((n) => gelas(n, [1, 2]))), el('div', { class: 'gls-tanda' }, manik(1), 'ambil 1 lidi', manik(2), 'ambil 2 lidi'));
const CARA = () => panel('Cara kerja mesin', el('ol', { class: 'smb-buku gls-cara' }, ['Pakai gelas dengan angka yang sama dengan sisa lidi. Jika lidi tinggal 1, mesin langsung mengambilnya.', 'Ambil satu manik-manik tanpa melihat, lalu lakukan perintahnya.', 'Jika mesin kalah, buang manik-manik dari langkah terakhirnya.', 'Jika gelasnya kosong, mesin menyerah dan kalah. Buang manik-manik dari langkah sebelumnya.'].map((x) => el('li', null, x))));

// One row of the game log; items are texts, beads or blanks.
const ronde1 = (n, ...isi) => el('div', { class: 'gls-ronde' }, el('b', { class: 'no' }, `Ronde ${n}`), isi.map(([atas, ...x]) => el('div', { class: atas === 'sisa' ? 'sisa' : atas === 'dibuang' ? 'buang' : '' }, el('small', null, atas), el('span', null, x))));
const L = (i) => lubang(i);
const SATU = () => ronde1(1, ['Mesin', 'gelas 5 ', manik(1)], ['sisa', 4], ['Yakob', 'ambil 1'], ['sisa', 3], ['Mesin', 'gelas 3 ', manik(1)], ['sisa', 2], ['Yakob', 'ambil 2'], ['sisa', 0], ['dibuang', 'gelas 3 ', manik(1)]);
const isiRonde = (teks, baris, jawab, ok, salah) => lengkapi({ teks, adegan: () => kolom(...baris(), CARA()), opsi: (i) => (i === 'g' ? [5, 3, 2] : i === 'm' ? ['merah', 'biru'] : [0, 1, 2, 3, 4]), jawab, salah: salah ?? 'Kurangi sisa lidi dengan banyak lidi yang diambil. Setelah itu, cari langkah terakhir mesin.', ok });

const GELAS4 = () => panel('Isi gelas sesudah ronde 4', el('div', { class: 'gls-deret' }, gelas(5, [2]), gelas(3, []), gelas(2, [2])));

// The machine: cups with beads, plays against a person.
const baru = () => ({ 5: [1, 2], 3: [1, 2], 2: [1, 2] });
function meja(ctx, { maks, onSelesai, kecil }) {
  const isi = baru(), g = { 5: gelas(5, isi[5]), 3: gelas(3, isi[3]), 2: gelas(2, isi[2]) }, l = lidi(5), pesan = kabar(), catat = el('div', { class: 'gls-hasil' });
  let sisa = 5, riwayat = [], giliran = false, r = 0, kalah = 0;
  const b1 = button('Ambil 1', () => ambil(1)), b2 = button('Ambil 2', () => ambil(2)), mulai = button('▶ Mulai ronde 1', () => { if (mulai.main) return; mulai.main = true; mulai.hidden = true; sisa = 5; riwayat = []; l.atur(5); Object.values(g).forEach((x) => x.classList.remove('kini')); setTimeout(mesin, 400); }, 'primary');
  const tombol = (v) => { giliran = v; b1.disabled = !v; b2.disabled = !v || sisa < 2; };
  const node = el('div', { class: `gls-meja ${kecil ? 'kecil' : ''}` }, el('div', { class: 'gls-deret' }, g[5], g[3], g[2]), l, el('div', { class: 'sd-opsi' }, b1, b2), mulai, pesan.node, catat);
  tombol(false);
  function akhir(menang) {
    r++; if (!menang) kalah++;
    let buang = '';
    if (!menang && riwayat.length) { const [n, m] = riwayat.at(-1); isi[n].splice(isi[n].indexOf(m), 1); g[n].atur(isi[n]); g[n].classList.add('kini'); buang = ` Manik-manik ${WARNA[m]} dari gelas ${n} dibuang.`; }
    if (menang) ctx.sound.bad(); else ctx.sound.good();
    catat.append(el('span', { class: menang ? 'm' : 'k' }, menang ? 'M' : 'K'));
    pesan.info(menang ? 'Mesin mengambil lidi terakhir, jadi mesin menang.' : `Mesin kalah.${buang}`);
    onSelesai?.({ r, kalah, isi });
    if (r < maks) { mulai.textContent = `▶ Mulai ronde ${r + 1}`; mulai.hidden = false; mulai.main = false; } else node.tamat = true;
  }
  function mesin() {
    if (!node.isConnected) return;
    if (sisa === 1) { sisa = 0; l.atur(0); akhir(true); return; }
    const c = isi[sisa];
    if (!c.length) { pesan.info(`Gelas ${sisa} kosong, jadi mesin menyerah.`); setTimeout(() => { if (node.isConnected) akhir(false); }, 1100); return; }
    const m = acak.pick(c);
    Object.values(g).forEach((x) => x.classList.remove('kini')); g[sisa].classList.add('kini');
    riwayat.push([sisa, m]);
    pesan.info(`Mesin memakai gelas ${sisa} dan mengambil ${m} lidi. Sekarang giliranmu.`);
    sisa -= m; l.atur(sisa); ctx.sound.hop();
    if (!sisa) { akhir(true); return; }
    tombol(true);
  }
  function ambil(n) {
    if (!giliran || n > sisa) return;
    tombol(false); sisa -= n; l.atur(sisa); ctx.sound.tap();
    if (!sisa) { akhir(false); return; }
    setTimeout(mesin, 700);
  }
  return { node, isi, pesan };
}
function latih(wrap, ctx, next) {
  const lanjut = button('Aku selesai melatih', () => { if (lanjut.mati) return; lanjut.mati = true; next(200); });
  lanjut.hidden = true;
  const m = meja(ctx, { maks: 10, onSelesai: ({ r }) => { if (r >= 6) lanjut.hidden = false; } });
  wrap.append(tanya('Sekarang, latih mesinmu dengan melawannya. Mesin bermain lebih dulu. Mainkan sampai 10 ronde, lalu perhatikan isi gelasnya.'), m.node, lanjut);
}

// Two trained machines play against each other; an empty or missing cup means a random move.
function tanding(a, b) {
  const skor = [0, 0], hasil = [];
  for (let r = 0; r < 10; r++) {
    let sisa = 5, g = r % 2;
    while (sisa) { const c = [a, b][g][sisa], m = sisa === 1 ? 1 : c?.length ? acak.pick(c) : acak.int(1, 2); sisa -= Math.min(m, sisa); if (!sisa) { skor[g]++; hasil.push(g + 1); } g = 1 - g; }
  }
  return { skor, hasil };
}
const aduMesin = adu('gelas', {
  teks: () => 'Setiap tim melatih mesinnya selama 6 ronde dengan melawannya. Setelah itu, kedua mesin bertanding sebanyak 10 ronde.',
  baru: () => ({}),
  sisi(_, i, siap, ctx) { const b = button('Mesin kami siap', () => { b.remove(); siap(m.isi); }, 'primary'); b.hidden = true; const m = meja(ctx, { maks: 6, kecil: true, onSelesai: ({ r }) => { if (r === 6) b.hidden = false; } }); return kolom(m.node, b); },
  banding(a, b) { const { skor, hasil } = tanding(a, b); const c = Math.sign(skor[0] - skor[1]); return { poin: [c >= 0 ? 1 : 0, c <= 0 ? 1 : 0], node: el('div', { class: 'gls-hasil besar' }, hasil.map((h, i) => el('span', { class: `t${h}` }, `Tim ${h}`))), pesan: `Mesin Tim 1 menang ${skor[0]} kali, sedangkan mesin Tim 2 menang ${skor[1]} kali. ${c ? `Mesin Tim ${c > 0 ? 1 : 2} lebih sering menang.` : 'Kedua mesin seimbang.'}` }; },
  ulang: '🔁 Latih mesin baru',
});

export default {
  id: 'sdl-62-gelas-belajar',
  title: 'Gelas yang Belajar Bermain',
  topic: 'Mesin belajar dari menang dan kalah',
  jenjang: 'sd-lanjut', age: '10–12 tahun', icon: '🥤',
  source: null,
  rounds: 5, maxPlayers: 4,
  goal: 'Menjalankan mesin gelas dan menyelidiki mengapa mesin itu makin jarang kalah.',
  extraModes: [{ id: 'adu-mesin', icon: '🏆', label: 'Adu Mesin Gelas', desc: 'Dua tim melatih mesinnya masing-masing. Setelah itu, kedua mesin bertanding.', create: aduMesin }],
  create: ronde('sl gelas', [
    uji(() => kolom(dua(ATURAN(), MESIN()), CARA()), [
      { teks: 'Mesin bermain lebih dulu saat lidi masih 5. Gelas mana yang dipakainya?', opsi: ['gelas 5', 'gelas 3', 'gelas 2'], benar: 'gelas 5', salah: 'Baca langkah pertama pada cara kerja mesin.', ok: 'Benar. Angka gelas sama dengan sisa lidi.' },
      { teks: 'Dari gelas 5 terambil manik-manik merah. Berapa lidi yang tersisa?', opsi: [2, 3, 4], benar: 4, salah: 'Manik-manik merah berarti mesin mengambil 1 lidi.', ok: 'Benar. 5 − 1 = 4 lidi.' },
      { teks: 'Mengapa mesin tidak memerlukan gelas 4?', opsi: ['Saat lidi tersisa 4, selalu lawan yang mendapat giliran', 'Mince kehabisan gelas', 'Lidi tidak pernah tersisa 4'], benar: 'Saat lidi tersisa 4, selalu lawan yang mendapat giliran', salah: 'Lidi tersisa 4 sesudah langkah pertama mesin. Siapa yang bermain sesudah itu?', ok: 'Benar. Sesudah lawan mengambil, lidi tersisa 3 atau 2.' },
      { teks: 'Di gelas 2, manik-manik mana yang membuat mesin langsung menang?', opsi: ['merah', 'biru'], benar: 'biru', salah: 'Lidi yang tersisa ada 2. Siapa yang mengambil lidi terakhir?', ok: 'Benar. Mesin mengambil kedua lidi yang tersisa.' }], 2800),
    tahap(
      isiRonde('Yakob memenangkan keempat ronde pertama. Ronde 1 sudah lengkap sebagai contoh. Lengkapi sisa lidi dan manik-manik yang dibuang pada ronde 2.', () => [SATU(), ronde1(2, ['Mesin', 'gelas 5 ', manik(2)], ['sisa', L('a')], ['Yakob', 'ambil 1'], ['sisa', L('b')], ['Mesin', 'gelas 2 ', manik(1)], ['sisa', L('c')], ['Yakob', 'ambil 1'], ['sisa', L('d')], ['dibuang', 'gelas ', L('g'), L('m')])], { a: 3, b: 2, c: 1, d: 0, g: 2, m: 'merah' }, 'Benar. Langkah terakhir mesin memakai manik-manik merah dari gelas 2.'),
      isiRonde('Lengkapi catatan ronde 3.', () => [ronde1(3, ['Mesin', 'gelas 5 ', manik(1)], ['sisa', L('a')], ['Yakob', 'ambil 1'], ['sisa', L('b')], ['Mesin', 'gelas 3 ', manik(2)], ['sisa', L('c')], ['Yakob', 'ambil 1'], ['sisa', L('d')], ['dibuang', 'gelas ', L('g'), L('m')])], { a: 4, b: 3, c: 1, d: 0, g: 3, m: 'biru' }, 'Benar. Manik-manik merah di gelas 3 sudah dibuang pada ronde 1, jadi sekarang gelas itu kosong.'),
      isiRonde('Lengkapi catatan ronde 4. Pada ronde ini, mesin menyerah karena gelas 3 kosong.', () => [ronde1(4, ['Mesin', 'gelas 5 ', manik(1)], ['sisa', L('a')], ['Yakob', 'ambil 1'], ['sisa', L('b')], ['Mesin', 'gelas 3 kosong'], ['dibuang', 'gelas ', L('g'), L('m')])], { a: 4, b: 3, g: 5, m: 'merah' }, 'Benar. Sekarang, mesin sudah kalah empat kali.', 'Jika gelasnya kosong, manik-manik dari langkah sebelumnya yang dibuang.'),
      uji(() => ronde1(4, ['Mesin', 'gelas 5 ', manik(1)], ['sisa', 4], ['Yakob', 'ambil 1'], ['sisa', 3], ['Mesin', 'gelas 3 kosong'], ['dibuang', 'gelas 5 ', manik(1)]), [{ teks: 'Mengapa manik-manik merah di gelas 5 dibuang?', opsi: ['Langkah itu membawa mesin ke 3 lidi, dan dari sana mesin selalu kalah', 'Gelas 5 terlalu penuh', 'Yakob tidak menyukai warna merah'], benar: 'Langkah itu membawa mesin ke 3 lidi, dan dari sana mesin selalu kalah', salah: 'Lihat keadaan mesin sesudah langkah itu.', ok: 'Benar. Mesin belajar menghindari keadaan yang buruk.' }], 2800)),
    tahap(
      lengkapi({ teks: 'Sesudah empat ronde, manik-manik apa yang tersisa di setiap gelas?', adegan: () => dua(tabel(['Ronde', 'Yang dibuang'], [[1, 'merah dari gelas 3'], [2, 'merah dari gelas 2'], [3, 'biru dari gelas 3'], [4, 'merah dari gelas 5']]).node, tabel(['Gelas', 'Manik-manik yang tersisa'], [[5, '?5'], [3, '?3'], [2, '?2']]).node), opsi: ['merah', 'biru', 'merah dan biru', 'kosong'], jawab: { 5: 'biru', 3: 'kosong', 2: 'biru' }, salah: 'Mula-mula, setiap gelas berisi satu merah dan satu biru. Kurangi dengan manik-manik yang dibuang.', ok: 'Benar. Hanya langkah yang baik yang tersisa.' }),
      lengkapi({ teks: 'Yakob menantang mesin itu dua ronde lagi. Lengkapi catatannya.', adegan: () => kolom(GELAS4(), ronde1(5, ['Mesin', 'gelas 5 ', manik(2)], ['sisa', L('a')], ['Yakob', 'ambil 2'], ['sisa', L('b')], ['Mesin', 'ambil ', L('c')], ['sisa', 0], ['pemenang', L('p')]), ronde1(6, ['Mesin', 'gelas 5 ', manik(2)], ['sisa', L('d')], ['Yakob', 'ambil 1'], ['sisa', L('e')], ['Mesin', 'ambil ', L('f')], ['sisa', 0], ['pemenang', L('q')])), opsi: (i) => ('pq'.includes(i) ? ['mesin', 'Yakob'] : [0, 1, 2, 3, 4]), jawab: { a: 3, b: 1, c: 1, p: 'mesin', d: 3, e: 2, f: 2, q: 'mesin' }, salah: 'Mesin mengambil 2 lidi dari 5 lidi. Ingat, pengambil lidi terakhir menang.', ok: 'Benar. Mesin memenangkan kedua ronde itu.' }),
      uji(GELAS4, [
        { teks: 'Masih adakah cara bagi Yakob untuk mengalahkan mesin ini?', opsi: ['Ya, dengan selalu mengambil 1 lidi', 'Ya, dengan selalu mengambil 2 lidi', 'Tidak ada'], benar: 'Tidak ada', salah: 'Mesin selalu menyisakan 3 lidi. Coba kedua pilihan Yakob dari 3 lidi.', ok: 'Benar. Apa pun langkah Yakob, mesin selalu mengambil lidi terakhir.' },
        { teks: 'Berapa kali mesin kalah sebelum tidak terkalahkan?', opsi: [2, 4, 6], benar: 4, salah: 'Hitung ronde yang dimenangkan Yakob.', ok: 'Benar. Setiap kekalahan membuang satu langkah yang buruk.' }], 2800)),
    tahap(latih, uji(() => CARA(), [
      { teks: 'Hanya 4 manik-manik yang dapat dibuang dari mesin ini. Paling banyak berapa kali mesin dapat kalah?', opsi: [4, 6, 10], benar: 4, salah: 'Setiap kekalahan membuang satu manik-manik.', ok: 'Benar. Sesudah itu, semua langkah yang tersisa adalah langkah yang baik.' },
      { teks: 'Mesin hanya belajar saat kalah. Apa akibatnya jika lawan sengaja mengalah?', opsi: ['Manik-manik yang buruk tidak dibuang, jadi mesin tidak bertambah pandai', 'Mesin belajar lebih cepat', 'Mesin berhenti bermain'], benar: 'Manik-manik yang buruk tidak dibuang, jadi mesin tidak bertambah pandai', salah: 'Kapan sebuah manik-manik dibuang?', ok: 'Benar. Mesin memerlukan lawan yang bermain sungguh-sungguh.' }], 2800)),
    tahap(
      lengkapi({ teks: 'Mesin baru akan bermain dengan 7 lidi. Aturannya tetap sama. Tulis angka kelima gelasnya, mulai dari gelas untuk langkah pertama mesin.', adegan: () => kolom(lidi(7), el('div', { class: 'gls-deret' }, [0, 1, 2, 3, 4].map((i) => gelas(L(i), [1, 2])))), opsi: [1, 2, 3, 4, 5, 6, 7], jawab: { 0: 7, 1: 5, 2: 4, 3: 3, 4: 2 }, salah: 'Mesin mulai dari 7 lidi. Sesudah mesin dan lawan mengambil, lidi berkurang 2, 3, atau 4. Urutkan dari angka terbesar, dan ingat bahwa 1 lidi tidak memerlukan gelas.', ok: 'Benar. Mesin tidak pernah mendapat giliran saat lidi tersisa 6.' }),
      uji(() => dua(lidi(7), gelas(7, [1, 2])), [
        { teks: 'Dari gelas 7, manik-manik mana yang menyisakan 6 lidi untuk lawan?', opsi: ['merah', 'biru'], benar: 'merah', salah: 'Hitung 7 − 1 dan 7 − 2.', ok: 'Benar. Manik-manik biru menyisakan 5 lidi.' },
        { teks: 'Mesin 5 lidi menang dengan menyisakan 3 lidi untuk lawan. Manik-manik mana yang akhirnya tersisa di gelas 7?', opsi: ['merah', 'biru'], benar: 'merah', salah: 'Jika lawan mendapat 5 lidi, lawan dapat mengambil 2 dan menyisakan 3 lidi untuk mesin.', ok: 'Benar. Dari 6 lidi, apa pun langkah lawan, mesin dapat menyisakan 3 lidi.' },
        { teks: 'Apa kelemahan belajar dengan mencoba-coba seperti ini?', opsi: ['Mesin harus kalah berkali-kali dan hanya pandai pada satu permainan', 'Mesin tidak pernah menemukan langkah yang baik', 'Mesin harus diberi tahu semua langkahnya'], benar: 'Mesin harus kalah berkali-kali dan hanya pandai pada satu permainan', salah: 'Ingat hal yang terjadi pada empat ronde pertama.', ok: 'Benar. Kelebihannya, mesin menemukan langkah yang baik tanpa diajari.' }], 3000)),
  ]),
};
