// Kata Kunci yang Tepat — SD Lanjut (10–12 tahun), mencari informasi dan memilih sumber.
// A card search engine with eight made-up pages; a page shows up when it has every keyword.

import { adu, beruntun, button, dua, el, kabar, kolom, lengkapi, onTap, orang, panel, ronde, shake, tabel, tahap, tanya, ucap, uji } from './sdl-kit.js';

const H = {
  A: ['Mengapa Bentuk Bulan Tampak Berubah?', 'Planetarium Kota Rekaan, 2025', 'bentuk bulan berubah fase matahari'],
  B: ['Nama Dua Belas Bulan dalam Setahun', 'Kamus Anak Pintar, 2024', 'nama bulan tahun kalender hari'],
  C: ['Resep Kue Bulan Isi Kacang', 'Dapur Nenek, 2023', 'resep kue bulan kacang tepung'],
  D: ['Teropong Murah untuk Melihat Bulan', 'Toko Bintang Jaya, iklan', 'teropong bulan murah beli diskon'],
  E: ['Bentuk Bulan Berubah karena Bayangan Bumi', 'Blog tanpa nama, tanpa tahun', 'bentuk bulan berubah bayangan bumi'],
  F: ['Fase Bulan dari Sabit sampai Purnama', 'Ensiklopedia Anak Nusantara, 2022', 'fase bulan bentuk sabit purnama'],
  G: ['Gerhana Bulan Total Terlihat Malam Ini', 'Warta Kota Rekaan, 2019', 'gerhana bulan malam bayangan bumi'],
  H: ['Puisi: Bulan di Atas Sawah', 'Majalah Kelas Lima, 2025', 'puisi bulan sawah malam sunyi'],
};
const cari = (kata) => (kata.length ? Object.keys(H).filter((h) => kata.every((k) => H[h][2].split(' ').includes(k))) : []);
const halaman = (h, kata = []) => el('div', { class: 'kkc-kartu', 'data-h': h }, el('b', { class: 'kkc-huruf' }, h), el('b', null, H[h][0]), el('small', null, H[h][1]), el('div', { class: 'kkc-kata' }, H[h][2].split(' ').map((k) => el('i', { class: kata.includes(k) ? 'cocok' : '' }, k))));

// A search bar with word buttons. Pages without the keywords fade.
function mesin(kepingan, ctx, { maks = 3, onCari, semua = true } = {}) {
  let kata = [];
  const kotak = el('div', { class: 'kkc-kotak' }), jumlah = el('small'), hasil = el('div', { class: 'kkc-hasil' }, semua ? Object.keys(H).map((h) => halaman(h)) : null);
  const keping = el('div', { class: 'kkc-keping' }, kepingan.map((k) => onTap(el('button', { class: 'sl-opsi', type: 'button', 'data-kata': k }, k), (e) => {
    if (api.mati) return;
    if (kata.includes(k)) kata = kata.filter((x) => x !== k); else if (kata.length < maks) kata.push(k); else { shake(e.currentTarget); return; }
    ctx.sound.tap();
    tulis();
  })));
  const tombol = button('🔍 Cari', () => { if (!kata.length || api.mati) return; tampil(); onCari?.(kata.slice(), cari(kata)); }, 'primary');
  const tulis = () => { kotak.replaceChildren(...(kata.length ? kata.map((k) => el('b', null, k)) : [el('small', null, 'Pilih kata kunci di bawah ini')])); keping.querySelectorAll('button').forEach((b) => b.classList.toggle('dgr-pilih', kata.includes(b.dataset.kata))); };
  const tampil = () => { const r = cari(kata); hasil.replaceChildren(...(semua ? Object.keys(H) : r).map((h) => { const n = halaman(h, kata); n.classList.toggle('pudar', !r.includes(h)); return n; })); jumlah.textContent = `${r.length} halaman ditemukan`; return r; };
  const api = {
    mati: false,
    node: el('div', { class: 'kkc-mesin' }, el('div', { class: 'kkc-bar' }, kotak, tombol, jumlah), keping, hasil),
    tampil,
    atur(k) { kata = k.slice(); tulis(); return tampil(); },
    // Shows keywords in the bar with every page still visible.
    siapkan(k) { kata = k.slice(); tulis(); jumlah.textContent = ''; hasil.replaceChildren(...Object.keys(H).map((h) => halaman(h))); },
  };
  tulis();
  return api;
}

// Questions beside the search engine: each one shows its own keywords.
const cariDanJawab = (soal) => (wrap, ctx, next) => {
  const m = mesin([], ctx);
  m.node.querySelector('.kkc-keping').remove();
  m.node.querySelector('.btn').remove();
  beruntun(wrap, ctx, m.node, soal.map((s) => ({ ...s, jeda: 3000, mulai: () => m.siapkan(s.kunci ?? []), sesudah: () => { if (s.kunci) m.tampil(); } })), () => next(3000));
};

function pilihKunci(wrap, ctx, next) {
  const pesan = kabar();
  let tahapKe = 0;
  const p = tanya('Naufal bertanya, "Mengapa bentuk bulan tampak berubah setiap malam?" Pilih tiga kata yang paling penting sebagai kata kunci, lalu tekan Cari.');
  const m = mesin(['mengapa', 'bentuk', 'bulan', 'tampak', 'berubah', 'setiap', 'malam'], ctx, { onCari: (k, r) => {
    if (tahapKe) return;
    if (['bentuk', 'bulan', 'berubah'].every((x) => k.includes(x))) {
      tahapKe = 1;
      m.mati = true;
      ctx.sound.good();
      pesan.ok('Tepat! Halaman A dan halaman E memuat ketiga kata itu.');
      setTimeout(() => { if (!wrap.isConnected) return; wrap.replaceChildren(); uji(m.node, [
        { teks: 'Naufal mengganti kata kuncinya dengan "fase bulan". Halaman mana saja yang akan muncul?', opsi: ['A dan E', 'A dan F', 'E dan F'], benar: 'A dan F', salah: 'Cari halaman yang memuat kata "fase" dan kata "bulan".', ok: 'Benar. Kata "fase" hanya ada pada halaman A dan halaman F.', sesudah: () => m.atur(['fase', 'bulan']), jeda: 3200 },
        { teks: 'Halaman mana yang muncul dengan "bentuk bulan berubah", tetapi tidak muncul dengan "fase bulan"?', opsi: ['A', 'E', 'F'], benar: 'E', salah: 'Halaman itu tidak memakai kata "fase".', ok: 'Benar. Kata kunci yang berbeda memunculkan halaman yang berbeda.' },
      ])(wrap, ctx, next); }, 3000);
      return;
    }
    ctx.mistake();
    pesan.salah(!r.length ? 'Tidak ada halaman yang memuat semua kata itu. Kata tanya dan kata seperti "setiap" jarang menjadi kata penting.' : k.length < 3 ? `Masih ada ${r.length} halaman yang muncul. Tambahkan kata kunci yang lain.` : 'Halaman yang muncul belum menjawab pertanyaan Naufal. Apa yang ingin diketahui Naufal tentang bulan?');
  } });
  wrap.append(p, m.node, pesan.node);
}

const HASIL = [['D', 1], ['C'], ['B'], ['A']];
const layarHasil = () => el('div', { class: 'kkc-layar' }, el('div', { class: 'kkc-bar' }, el('div', { class: 'kkc-kotak' }, el('b', null, 'bulan')), el('span', { class: 'kkc-cari' }, '🔍 Cari')), HASIL.map(([h, iklan], i) => el('div', { class: 'kkc-baris' }, el('i', { class: 'pk-nomor' }, i + 1), el('div', null, iklan ? el('em', null, 'Iklan') : null, el('b', null, H[h][0]), el('small', null, H[h][1].replace(', iklan', ''))))));

const ISI = {
  A: ['Separuh bulan selalu terang karena cahaya matahari. Dari bumi, bagian terang itu terlihat dari arah yang berubah-ubah.', 'Tim Planetarium Kota Rekaan', '2025', 'Ada gambar dan daftar sumber.'],
  E: ['Bulan menjadi sabit karena sebagian tertutup bayangan bumi.', 'tidak ditulis', 'tidak ditulis', 'Tidak ada gambar atau sumber.'],
  F: ['Bulan mengelilingi bumi. Bagian terang yang terlihat berubah dari hari ke hari.', 'Tim Ensiklopedia Anak Nusantara', '2022', 'Ada gambar bulan dari hari ke hari.'],
};
const tigaHalaman = () => el('div', { class: 'kkc-tiga' }, Object.entries(ISI).map(([h, [isi, penulis, tahun, bukti]]) => el('div', { class: 'kkc-kartu' }, el('b', { class: 'kkc-huruf' }, h), el('b', null, H[h][0]), el('p', null, isi), el('small', null, `Penulis: ${penulis}`), el('small', null, `Tahun: ${tahun}`), el('small', null, bukti))));
const CEK = ['Nama penulis atau lembaganya ditulis.', 'Tahun penulisannya ditulis.', 'Ada gambar atau sumber sebagai bukti.', 'Isinya cocok dengan halaman lain.'];

// Extra mode: both teams answer the same question with as few keywords as possible.
const TANYA = [
  ['Mengapa bentuk bulan tampak berubah?', ['bentuk', 'bulan', 'fase', 'berubah', 'malam', 'matahari', 'sabit'], ['A', 'F']],
  ['Bahan apa saja yang diperlukan untuk membuat kue bulan?', ['bulan', 'kue', 'resep', 'hari', 'malam', 'beli', 'murah'], ['C']],
  ['Apa saja nama bulan dalam satu tahun?', ['bulan', 'nama', 'tahun', 'malam', 'bentuk', 'fase', 'kue'], ['B']],
  ['Adakah puisi tentang bulan dan sawah?', ['bulan', 'malam', 'puisi', 'sunyi', 'bumi', 'hari', 'nama'], ['H']],
];
const aduKunci = adu('kata-kunci', {
  teks: (d) => `Pertanyaan untuk kedua tim: "${d.t[0]}" Pilih kata kunci sesedikit mungkin supaya hanya halaman tepercaya yang menjawab pertanyaan itu yang muncul.`,
  baru: (ctx, babak) => ({ t: TANYA[babak % TANYA.length] }),
  sisi: ({ t }, i, siap, ctx) => {
    let akhir = null, coba = 0;
    const b = button('Pakai hasil ini', () => { b.remove(); m.mati = true; siap({ ...akhir, coba }); }, 'primary');
    b.disabled = true;
    const m = mesin(ctx.rand.shuffle(t[1]), ctx, { semua: false, onCari: (k, r) => { coba++; akhir = { k, r }; b.disabled = false; } });
    return kolom(m.node, b);
  },
  banding: (a, b, { t }) => {
    const nilai = ({ k, r }) => (r.length && r.every((h) => t[2].includes(h)) ? k.length : 99), [x, y] = [nilai(a), nilai(b)];
    const kata = (h, n, i) => (n === 99 ? `Tim ${i} belum tepat karena ${h.r.length ? `hasilnya masih memuat halaman ${h.r.filter((q) => !t[2].includes(q)).join(', ')}` : 'tidak ada halaman yang muncul'}.` : `Tim ${i} tepat dengan ${n} kata kunci.`);
    return { poin: [x < 99 && x <= y ? 1 : 0, y < 99 && y <= x ? 1 : 0], pesan: `${kata(a, x, 1)} ${kata(b, y, 2)}` };
  },
  ulang: '🔁 Pertanyaan baru',
});

export default {
  id: 'sdl-38-kata-kunci',
  title: 'Kata Kunci yang Tepat',
  topic: 'Mencari di internet',
  jenjang: 'sd-lanjut',
  age: '10–12 tahun',
  icon: '🔍',
  source: null,
  rounds: 5,
  maxPlayers: 4,
  goal: 'Murid memilih kata kunci yang tepat, mengenali iklan, lalu memeriksa sumber dengan empat pertanyaan.',
  extraModes: [{ id: 'adu', icon: '🏁', label: 'Adu Kata Kunci', desc: 'Kedua tim mencari jawaban dari pertanyaan yang sama dengan kata kunci sesedikit mungkin.', create: aduKunci }],
  create: ronde('sl kata-kunci', [
    cariDanJawab([
      { teks: 'Kamu menjadi mesin pencari. Tampilkan setiap halaman yang memuat semua kata kunci. Kata kunci "bulan" memunculkan berapa halaman?', kunci: ['bulan'], opsi: [3, 5, 7, 8], benar: 8, salah: 'Baca kata penting pada setiap kartu. Hitung kartu yang memuat kata "bulan".', ok: 'Benar. Semua halaman memuat kata "bulan".' },
      { teks: 'Kata kunci "bentuk bulan" memunculkan halaman mana saja?', kunci: ['bentuk', 'bulan'], opsi: ['A dan E', 'A, E, dan F', 'A, F, dan H'], benar: 'A, E, dan F', salah: 'Halaman itu harus memuat kata "bentuk" dan kata "bulan".', ok: 'Benar. Dua kata kunci menyisakan tiga halaman.' },
      { teks: 'Kata kunci "bulan malam" memunculkan halaman mana saja?', kunci: ['bulan', 'malam'], opsi: ['G dan H', 'D dan G', 'F dan H'], benar: 'G dan H', salah: 'Cari kartu yang memuat kata "malam".', ok: 'Benar. Hanya halaman G dan halaman H yang memuat kedua kata itu.' },
      { teks: 'Halaman B dan C memuat kata "bulan", tetapi tidak menjawab pertanyaan tentang bentuk bulan. Mengapa?', opsi: ['Kata "bulan" memiliki lebih dari satu arti', 'Halaman itu terlalu lama', 'Halaman itu tidak memiliki pemilik'], benar: 'Kata "bulan" memiliki lebih dari satu arti', salah: 'Baca judul halaman B dan halaman C. Apa arti "bulan" pada judul itu?', ok: 'Benar. Mesin pencari hanya mencocokkan kata dan tidak memahami maksudnya.' },
    ]),
    pilihKunci,
    uji(layarHasil, [
      { teks: 'Naufal mengetik kata "bulan". Hasil nomor berapa yang merupakan iklan?', opsi: [1, 2, 3, 4], benar: 1, salah: 'Cari tulisan kecil di depan judulnya.', ok: 'Benar. Di depan judulnya ada tulisan Iklan.' },
      { teks: 'Apakah hasil paling atas selalu paling tepat untuk pertanyaan kita?', opsi: ['ya', 'tidak'], benar: 'tidak', salah: 'Lihat lagi hasil nomor 1. Apakah hasil itu menjelaskan bentuk bulan?', ok: 'Benar. Hasil paling atas bisa berupa iklan.' },
      { teks: 'Hasil nomor berapa yang paling cocok dengan pertanyaan Naufal tentang bentuk bulan?', opsi: [1, 2, 3, 4], benar: 4, salah: 'Baca semua judulnya sampai ke bawah.', ok: 'Benar. Karena itu, baca beberapa hasil sebelum memilih.' },
    ]),
    tahap(
      lengkapi({ teks: 'Tiga halaman ini membahas bentuk bulan, tetapi isinya tidak sama. Baca isinya, lalu isi daftar periksa sumber.', adegan: () => kolom(tigaHalaman(), tabel(['Daftar periksa sumber', 'A', 'E', 'F'], CEK.map((c, i) => [c, `?A${i}`, `?E${i}`, `?F${i}`]), 'kiri').node), opsi: ['✓', '✗'], jawab: Object.fromEntries(['A', 'E', 'F'].flatMap((h) => CEK.map((_, i) => [h + i, h === 'E' ? '✗' : '✓']))), salah: 'Kotak merah belum tepat. Baca lagi penulis, tahun, bukti, dan isi halaman itu.', ok: 'Daftar periksamu sudah benar.' }),
      uji(tigaHalaman, [
        { teks: 'Halaman mana yang paling sulit dipercaya?', opsi: ['A', 'E', 'F'], benar: 'E', salah: 'Lihat halaman yang mendapat tanda silang pada semua baris.', ok: 'Benar. Penulis, tahun, dan buktinya tidak ada, dan isinya berbeda dari dua halaman lain.' },
        { teks: 'Jadi, apa jawaban untuk pertanyaan Naufal?', opsi: ['Bulan mengelilingi bumi sehingga bagian terang yang terlihat berubah', 'Bulan tertutup bayangan bumi setiap malam', 'Bulan mengecil, lalu membesar lagi'], benar: 'Bulan mengelilingi bumi sehingga bagian terang yang terlihat berubah', salah: 'Pakai isi halaman A dan halaman F.', ok: 'Benar. Dua halaman yang dapat dipercaya menjelaskan hal yang sama.' },
      ]),
    ),
    uji(() => dua(ucap(orang('Adik Naufal', 'anak_p', { baju: '#e377a2' }), 'Kapan gerhana bulan dapat dilihat lagi?'), panel('Hasil pencarian', halaman('G', ['gerhana', 'bulan']))), [
      { teks: 'Kata kunci apa yang tepat untuk pertanyaan adik Naufal?', opsi: ['gerhana bulan', 'kapan lagi', 'bulan malam'], benar: 'gerhana bulan', salah: 'Pilih dua kata yang menyebut hal yang ingin diketahui.', ok: 'Benar. Kata kunci itu memunculkan halaman G.' },
      { teks: 'Halaman G tidak dapat menjawab pertanyaan itu. Mengapa?', opsi: ['Halaman G berita tahun 2019, dan gerhananya sudah lewat', 'Halaman G berisi resep', 'Halaman G tidak memuat kata "bulan"'], benar: 'Halaman G berita tahun 2019, dan gerhananya sudah lewat', salah: 'Periksa tahun pada halaman G.', ok: 'Benar. Berita lama tidak menjelaskan gerhana berikutnya.' },
      { teks: 'Kata apa yang sebaiknya ditambahkan supaya hasilnya lebih baru?', opsi: ['jadwal dan angka tahun ini', 'malam ini', 'kue'], benar: 'jadwal dan angka tahun ini', salah: 'Kata tambahan itu harus menunjukkan waktu yang akan datang.', ok: 'Benar. Contohnya, "jadwal gerhana bulan" ditambah angka tahun ini.' },
    ]),
  ]),
};
