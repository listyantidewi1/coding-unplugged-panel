// Takaran Bubur untuk Banyak Tamu — SD Lanjut (10–12 tahun), fungsi yang menghasilkan nilai.
// A function is drawn as a machine: a number goes in, a result comes out.

import { button, dua, duaTim, el, fungsi, kabar, kolom, lengkapi, lubang, panel, program, ronde, rp, stepper, tabel, tahap, tanya, uji } from './sdl-kit.js';

const kartu = (nama, isi, judul) => program([fungsi(`FUNGSI ${nama}(tamu)`, `t|HASILKAN ${isi}`)], { judul, nomor: false }).node;
const BERAS = () => kartu('beras', 'tamu × 40', 'Kartu fungsi');
// Machines in a row; every item is a number, a blank, or [name, formula].
const rangkai = (...isi) => el('div', { class: 'fsi-rangkai' }, isi.map((x, i) => [i ? el('i', null, '➜') : null, Array.isArray(x) ? el('div', { class: 'fsi-mesin' }, el('b', null, x[0]), el('span', null, x[1])) : el('div', { class: 'fsi-angka' }, x)]));

function panggil(wrap, ctx, next) {
  const pesan = kabar(), keluar = el('b', null, '?'), masuk = el('b', null, 5), sudah = new Set();
  const n = stepper({ nilai: 5, min: 5, max: 95, langkah: 5, label: 'banyak tamu', onUbah: (x) => { masuk.textContent = x; keluar.textContent = '?'; b.textContent = `Panggil beras(${x})`; } });
  const m = rangkai(masuk, ['beras', '× 40'], keluar);
  const t = tabel(['Panggilan', 'Hasil (gram)'], [1, 2, 3].map(() => [' ', '']), 'kecil');
  const b = button('Panggil beras(5)', () => {
    if (sudah.size === 3) return;
    if (sudah.has(n.nilai)) { pesan.info('Angka itu sudah dicoba. Ubah banyak tamunya.'); return; }
    t.isi(sudah.size, 0, `beras(${n.nilai})`); t.isi(sudah.size, 1, rp(n.nilai * 40));
    sudah.add(n.nilai); keluar.textContent = rp(n.nilai * 40);
    m.classList.remove('jalan'); requestAnimationFrame(() => m.classList.add('jalan'));
    ctx.sound.hop();
    pesan.info(`beras(${n.nilai}) menghasilkan ${rp(n.nilai * 40)} gram.`);
    if (sudah.size === 3) { n.mati = true; b.remove(); pesan.ok('Bagus. Masukan dan hasilnya berubah, tetapi rumusnya tetap sama.'); next(2800); }
  }, 'primary');
  wrap.append(tanya('Cahya membuat fungsi beras supaya tidak perlu menulis rumusnya berulang-ulang. Panggil fungsi itu dengan tiga banyak tamu yang berbeda.'), dua(BERAS(), kolom(m, n.node), t.node), b, pesan.node);
}

const kotakVar = (nama, isi, satuan) => el('div', { class: 'tkg-kotak' }, el('b', null, nama), el('span', null, isi), el('small', null, satuan));
const belanja = (n) => program([`o|ATUR {gram} MENJADI beras(${n})`, 'o|ATUR {harga} MENJADI {gram} × 15'], { judul: 'Program belanja Cahya' }).node;
const isiBelanja = (teks, n, gram, harga, ok) => lengkapi({ teks, adegan: () => dua(kolom(belanja(n), kartu('beras', 'tamu × 40')), panel('Isi variabel setelah program selesai', el('div', { class: 'tkg-deret' }, kotakVar('gram', lubang(0), 'gram'), kotakVar('harga', lubang(1), 'rupiah')))),
  opsi: ['1.200', '1.600', '18.000', '24.000'], jawab: { 0: gram, 1: harga }, salah: `Kerjakan baris 1 lebih dulu, yaitu ${n} × 40. Setelah itu, kalikan isi gram dengan 15.`, ok });

const RESEP = () => panel('Resep untuk 1 tamu', tabel(null, [['🍚 beras', '40 gram'], ['🥥 santan', '50 ml'], ['🥄 gula merah', '2 sendok']]).node);
const barisGula = (isi) => tabel(['Banyak tamu', 'Hasil fungsi Cahya', 'Hasil menurut resep', 'Sama?'], [[2, 4, 4, 'ya'], ...[1, 5, 10].map((n) => (isi ? [n, n + 2, n * 2, 'tidak'] : [n, `?${n}f`, `?${n}r`, `?${n}s`]))], 'kecil');

const rahasia = duaTim('takaran', {
  sembunyi(wrap, t) {
    const a = stepper({ nilai: 2, min: 1, max: 9, label: 'dikali', onUbah: () => gambar() }), b = stepper({ nilai: 1, min: 0, max: 9, label: 'lalu ditambah', onUbah: () => gambar() }), tempat = el('div');
    const gambar = () => tempat.replaceChildren(kartu('rahasia', `tamu × ${a.nilai} + ${b.nilai}`));
    gambar();
    wrap.append(tanya(`${t.a}, buat fungsi rahasia. ${t.b} tidak boleh melihat layar.`), dua(tempat, kolom(a.node, b.node)), button('Fungsi kami siap', () => t.siap([a.nilai, b.nilai]), 'primary'));
  },
  tebak(wrap, t) {
    const [a, b] = t.rahasia, pesan = kabar();
    let uji1 = 0;
    const masuk = el('b', null, 1), keluar = el('b', null, '?'), n = stepper({ nilai: 1, min: 0, max: 20, label: 'masukan', onUbah: (x) => { masuk.textContent = x; keluar.textContent = '?'; } });
    const tb = tabel(['Masukan', 'Hasil'], Array.from({ length: 5 }, () => ['', '']), 'kecil');
    const coba = button('Panggil fungsinya', () => { if (uji1 === 5) return; const h = n.nilai * a + b; tb.isi(uji1, 0, n.nilai); tb.isi(uji1, 1, h); keluar.textContent = h; uji1++; t.ctx.sound.hop(); if (uji1 === 5) coba.disabled = true; });
    const x = stepper({ nilai: 1, min: 1, max: 9, label: 'dikali' }), y = stepper({ nilai: 0, min: 0, max: 9, label: 'lalu ditambah' });
    const jawab = button('Itu rumusnya', () => {
      if (!uji1) { pesan.info('Panggil fungsinya paling sedikit satu kali.'); return; }
      const benar = x.nilai === a && y.nilai === b;
      jawab.remove(); coba.remove(); n.mati = x.mati = y.mati = true;
      t.selesai(benar ? Math.max(1, 5 - uji1) : 0, benar ? `Tebakannya tepat setelah ${uji1} panggilan. Rumusnya adalah tamu × ${a} + ${b}.` : `Rumusnya adalah tamu × ${a} + ${b}.`);
    }, 'primary');
    wrap.append(tanya(`${t.b}, masukkan beberapa angka, lihat hasilnya, lalu tebak rumusnya. Makin sedikit panggilan, makin banyak poinnya.`), dua(kolom(rangkai(masuk, ['rahasia', '?'], keluar), n.node, coba), tb.node, panel('Tebakan kami', x.node, y.node)), jawab, pesan.node);
  },
});

export default {
  id: 'sdl-49-takaran-bubur',
  title: 'Takaran Bubur untuk Banyak Tamu',
  topic: 'Fungsi yang menghasilkan nilai',
  jenjang: 'sd-lanjut', age: '10–12 tahun', icon: '🥣',
  source: null,
  rounds: 5, maxPlayers: 4,
  goal: 'Memanggil fungsi takaran, memakai hasilnya, lalu menulis dan menguji fungsi sendiri.',
  extraModes: [{ id: 'fungsi-rahasia', icon: '🔐', label: 'Fungsi Rahasia', desc: 'Satu tim membuat fungsi rahasia. Tim lain memasukkan beberapa angka, melihat hasilnya, lalu menebak rumusnya.', create: rahasia }],
  create: ronde('sl takaran', [
    tahap(panggil,
      lengkapi({ teks: 'Lengkapi hitungan dan hasil untuk setiap panggilan.', adegan: () => dua(BERAS(), tabel(['Panggilan', 'Hitungan', 'Hasil (gram)'], [['beras(3)', '3 × 40', 120], ...[10, 25, 50].map((n) => [`beras(${n})`, `?${n}h`, `?${n}r`])]).node),
        opsi: (i) => (i.endsWith('h') ? ['25 × 40', '50 × 40', '10 × 40', '40 × 40'] : ['400', '1.000', '1.600', '2.000']), jawab: { '10h': '10 × 40', '10r': '400', '25h': '25 × 40', '25r': '1.000', '50h': '50 × 40', '50r': '2.000' }, salah: 'Angka di dalam kurung adalah banyak tamu. Angka itu dikalikan 40.', ok: 'Benar. Satu fungsi dapat dipakai untuk banyak tamu berapa pun.' }),
      uji(() => BERAS(), [
        { teks: 'Bu Marni memiliki 600 gram beras. Beras itu cukup untuk berapa tamu?', opsi: [10, 15, 20], benar: 15, salah: 'Cari angka yang menghasilkan 600 jika dikalikan 40.', ok: 'Benar. beras(15) menghasilkan 600.' },
        { teks: 'Bagian mana yang tetap sama saat fungsi dipanggil dengan angka lain?', opsi: ['masukannya', 'rumus di dalam fungsi', 'hasilnya'], benar: 'rumus di dalam fungsi', salah: 'Bagian itu berubah. Bandingkan beras(10) dan beras(50).', ok: 'Benar. Rumus tamu × 40 cukup ditulis satu kali.' }])),
    tahap(
      isiBelanja('Hasil fungsi dapat disimpan di variabel. Harga beras Rp15 setiap gram. Jalankan program belanja untuk 30 tamu, lalu isi kedua variabel.', 30, '1.200', '18.000', 'Benar. 30 × 40 = 1.200, lalu 1.200 × 15 = 18.000.'),
      uji(() => belanja(30), [{ teks: 'Jumlah tamu berubah menjadi 40. Baris nomor berapa yang harus diubah?', opsi: [1, 2, '1 dan 2'], benar: 1, salah: 'Cari baris yang memuat banyak tamu.', ok: 'Benar. Baris 1 menjadi ATUR gram MENJADI beras(40).' }]),
      isiBelanja('Baris 1 sudah diubah untuk 40 tamu. Isi kedua variabel yang baru.', 40, '1.600', '24.000', 'Benar. Harga ikut berubah tanpa mengubah baris 2.'),
      uji(() => belanja(40), [{ teks: 'Mengapa Cahya tidak perlu mengubah baris 2?', opsi: ['Baris 2 memakai isi variabel gram, bukan banyak tamu', 'Harga beras tidak pernah berubah', 'Baris 2 tidak dijalankan'], benar: 'Baris 2 memakai isi variabel gram, bukan banyak tamu', salah: 'Lihat nilai yang dipakai pada baris 2.', ok: 'Benar. Saat isi gram berubah, harga dihitung dari nilai yang baru.' }])),
    tahap(
      lengkapi({ teks: 'Baca resepnya, lalu lengkapi fungsi santan. Setelah itu, panggil fungsi itu tiga kali dan isi hasilnya.',
        adegan: () => dua(RESEP(), kartu('santan', 'tamu × {?r}', 'Fungsi santan'), tabel(['Panggilan', 'Hasil (ml)'], [['santan(2)', '?2'], ['santan(10)', '?10'], ['santan(30)', '?30']]).node),
        opsi: (i) => (i === 'r' ? [2, 40, 50] : ['60', '100', '500', '1.200', '1.500']), jawab: { r: 50, 2: '100', 10: '500', 30: '1.500' }, salah: 'Resep itu untuk 1 tamu. Santan untuk 1 tamu adalah 50 ml.', ok: 'Benar. Setiap tamu memerlukan 50 ml santan.' }),
      uji(() => el('div', { class: 'fsi-kemasan' }, Array.from({ length: 5 }, () => el('span', null, '🥛', el('b', null, '500 ml')))), [{ teks: 'Santan dijual dalam kemasan 500 ml. Berapa kemasan yang harus dibeli untuk 30 tamu?', opsi: [2, 3, 5], benar: 3, salah: 'santan(30) menghasilkan 1.500 ml.', ok: 'Benar. 1.500 ml sama dengan 3 × 500 ml.' }])),
    tahap(
      lengkapi({ teks: 'Cahya mengira fungsi gulanya sudah benar karena cocok untuk 2 tamu. Uji fungsi itu dengan 1, 5, dan 10 tamu. Resepnya adalah 2 sendok gula merah untuk setiap tamu.',
        adegan: () => dua(kartu('gula', 'tamu + 2', 'Fungsi gula buatan Cahya'), barisGula().node), opsi: (i) => (i.endsWith('s') ? ['ya', 'tidak'] : [2, 3, 7, 10, 12, 20]),
        jawab: { '1f': 3, '1r': 2, '1s': 'tidak', '5f': 7, '5r': 10, '5s': 'tidak', '10f': 12, '10r': 20, '10s': 'tidak' }, salah: 'Kolom kedua mengikuti rumus Cahya, yaitu tamu + 2. Kolom ketiga mengikuti resep, yaitu 2 sendok untuk setiap tamu.', ok: 'Benar. Ternyata fungsi Cahya keliru.' }),
      lengkapi({ teks: 'Perbaiki fungsi gula supaya hasilnya selalu sama dengan resep.', adegan: () => dua(barisGula(true).node, kartu('gula', 'tamu {?0} {?1}', 'Perbaikan fungsi gula')), opsi: { 0: ['+', '−', '×'], 1: [2, 4, 10] }, jawab: { 0: '×', 1: 2 }, salah: 'Setiap tamu memerlukan 2 sendok. Untuk 5 tamu, hasilnya harus 10.', ok: 'Benar. Banyak tamu harus dikalikan 2.' }),
      uji(() => barisGula(true).node, [{ teks: 'Mengapa pengujian dengan satu angka saja belum cukup?', opsi: ['Fungsi yang salah dapat cocok secara kebetulan', 'Satu angka terlalu kecil', 'Fungsi hanya bekerja satu kali'], benar: 'Fungsi yang salah dapat cocok secara kebetulan', salah: 'Lihat baris 2 tamu. Hasilnya sama, padahal rumusnya salah.', ok: 'Benar. Secara kebetulan, 2 + 2 sama dengan 2 × 2.' }])),
    tahap(
      lengkapi({ teks: 'Bu Marni selalu memasak 5 porsi cadangan. Fungsi di dalam kurung dikerjakan lebih dulu. Isi angka yang keluar dari setiap mesin.',
        adegan: () => dua(kolom(kartu('porsi', 'tamu + 5'), kartu('beras', 'tamu × 40')), kolom(panel('beras(porsi(15))', rangkai(15, ['porsi', '+ 5'], lubang(0), ['beras', '× 40'], lubang(1))), panel('porsi(beras(15))', rangkai(15, ['beras', '× 40'], lubang(2), ['porsi', '+ 5'], lubang(3))))),
        opsi: [20, 45, 600, 605, 800], jawab: { 0: 20, 1: 800, 2: 600, 3: 605 }, salah: 'Kerjakan mesin dari kiri ke kanan. Hasil mesin pertama menjadi masukan mesin kedua.', ok: 'Benar. Urutan fungsi mengubah hasilnya.' }),
      uji(() => kolom(panel('beras(porsi(15))', rangkai(15, ['porsi', '+ 5'], 20, ['beras', '× 40'], 800)), panel('porsi(beras(15))', rangkai(15, ['beras', '× 40'], 600, ['porsi', '+ 5'], 605))), [
        { teks: 'Rangkaian mana yang menghitung beras dengan benar untuk 15 tamu dan 5 porsi cadangan?', opsi: ['beras(porsi(15))', 'porsi(beras(15))'], benar: 'beras(porsi(15))', salah: 'Rangkaian itu hanya menambahkan 5 gram beras, bukan 5 porsi.', ok: 'Benar. Porsi cadangan ditambahkan lebih dulu, lalu berasnya dihitung.' },
        { teks: 'Tamu yang diundang 45 orang. Berapa gram hasil beras(porsi(45))?', opsi: ['1.800', '1.805', '2.000'], benar: '2.000', salah: 'porsi(45) menghasilkan 50. Hitung beras(50).', ok: 'Benar. 50 × 40 = 2.000 gram.' }])),
  ]),
};
