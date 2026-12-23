// Poster Bijak Memakai Gawai — SD Lanjut (10–12 tahun), konten yang benar, berizin, dan bersumber.
// Fact cards and pictures are checked before they go on the poster.

import { button, dua, duaTim, el, isian, kabar, kolom, lengkapi, lubang, panel, pilihSemua, ronde, simpanan, tabel, tahap, tanya, uji } from './sdl-kit.js';

const FAKTA = [
  ['Gawai memudahkan kita berbicara dengan keluarga yang jauh lewat panggilan video.', 'buku Teknologi di Sekitarku, halaman 14', 'pakai'],
  ['Menatap layar terlalu lama tanpa jeda dapat membuat mata lelah dan kering.', 'poster Puskesmas Arunika', 'pakai'],
  ['Gim petualangan adalah gim yang paling seru.', 'pendapat Niko', 'jangan'],
  ['Dengan gawai, murid dapat menonton video pelajaran dan mencari arti kata.', 'buku Teknologi di Sekitarku, halaman 15', 'pakai'],
  ['Semua anak yang memakai gawai pasti malas belajar.', 'pesan berantai tanpa nama pengirim', 'jangan'],
  ['Memakai gawai menjelang tidur dapat membuat kita lebih sulit tidur.', 'wawancara dengan dokter puskesmas', 'pakai'],
  ['Sembilan dari sepuluh anak di dunia kecanduan gawai.', 'situs tanpa nama penulis dan tanpa tahun', 'jangan'],
  ['Peta pada gawai membantu orang menemukan arah.', 'belum ada karena Niko lupa asalnya', 'jangan'],
];
const GAMBAR = { A: ['⏳', 'Gambar jam pasir. Niko menggambarnya sendiri.', 'boleh'], B: ['📚', 'Foto meja belajar. Ulfa memotretnya sendiri.', 'boleh'], C: ['🤖', 'Tokoh kartun dari sebuah film. Niko menyalinnya dari internet.', 'tidak'], D: ['🧒', 'Foto teman sekelas yang sedang memakai gawai. Ia belum dimintai izin.', 'tidak'], E: ['👁️', 'Gambar mata karya Kak Juna dari situs gambarbebas.contoh. Boleh dipakai jika nama pembuatnya ditulis.', 'boleh'], F: ['🎬', 'Tangkapan layar dari video milik orang lain.', 'tidak'] };
const HURUF = Object.keys(GAMBAR), LOLOS = [1, 2, 4, 6];
const kartuFakta = (n, isi) => el('div', { class: 'pst-fakta' }, el('b', null, n), el('span', null, FAKTA[n - 1][0]), el('small', null, `Sumber: ${FAKTA[n - 1][1]}`), isi);
const kartuGambar = (h, isi) => el('div', { class: 'pst-gambar' }, el('b', null, h), el('span', { class: 'sl-emoji' }, GAMBAR[h][0]), el('span', null, GAMBAR[h][1]), isi);
const lembarFakta = (daftar, isi) => el('div', { class: 'pst-lembar' }, daftar.map((n) => kartuFakta(n, isi?.(n))));

const JUDUL = ['Pakai Gawai, Jaga Mata', 'Teman Belajar yang Perlu Jeda', 'Bijak Memakai Gawai'], AJAKAN = ['Istirahatkan matamu dan simpan gawaimu sebelum tidur.', 'Beri jeda untuk mata setiap kali memakai gawai.', 'Beli gawai baru setiap tahun.'];
const posterku = simpanan({ j: JUDUL[0], g: 'A', m1: 1, m2: 4, d1: 2, d2: 6, a: AJAKAN[0] });
const pilihan = (v) => (v instanceof Node ? v : String(v));
// The poster; every part is a text or a blank.
const poster = ({ j, g, m1, m2, d1, d2, a, sumber, oleh }) => el('div', { class: 'pst-poster' }, el('h3', null, pilihan(j)), el('div', { class: 'pst-isi' }, el('div', { class: 'pst-foto' }, g instanceof Node ? ['Gambar', g] : el('span', { class: 'sl-emoji' }, GAMBAR[g][0])), el('div', { class: 'pst-kolom hijau' }, el('b', null, 'Manfaat'), [m1, m2].map((x) => el('p', null, x instanceof Node ? ['Kartu ', x] : FAKTA[x - 1][0]))), el('div', { class: 'pst-kolom jingga' }, el('b', null, 'Dampak'), [d1, d2].map((x) => el('p', null, x instanceof Node ? ['Kartu ', x] : FAKTA[x - 1][0])))), el('p', { class: 'pst-ajak' }, pilihan(a)), sumber ? el('small', null, `Sumber: ${sumber.join('; ')}`) : null, oleh ? el('small', null, oleh) : null);
const SUMBER = { 'buku Teknologi di Sekitarku': [1, 4], 'poster Puskesmas Arunika': [2], 'wawancara dengan dokter puskesmas': [6], 'gambar mata karya Kak Juna': ['E'], internet: [], 'pendapat Niko': [3] };

const KENARI = () => el('div', { class: 'pst-poster kenari' }, el('h3', null, 'AWAS GAWAI!'), el('div', { class: 'pst-isi' }, el('div', { class: 'pst-foto' }, el('span', { class: 'sl-emoji' }, '🤖'), el('small', null, 'tokoh film dari internet')), el('ul', null, ['Sembilan dari sepuluh anak di dunia kecanduan gawai.', 'Menatap layar terlalu lama dapat membuat mata lelah.', 'Gawai adalah benda paling berbahaya di rumah.'].map((x) => el('li', null, x)))), el('small', null, 'Sumber: internet'), el('small', null, 'Dibuat oleh Tim Kenari, kelas 5'));
const PERIKSA = [['Judul singkat dan mudah dibaca.', 'ya'], ['Setiap fakta memiliki sumber yang jelas.', 'tidak'], ['Tidak ada pendapat yang ditulis sebagai fakta.', 'tidak'], ['Poster memuat manfaat dan dampak.', 'tidak'], ['Semua gambar boleh dipakai.', 'tidak'], ['Nama pembuat poster ditulis.', 'ya']];
const daftarPeriksa = (isi) => tabel(['Daftar periksa poster', 'ya atau tidak'], PERIKSA.map(([t, j], i) => [`${i + 1}. ${t}`, isi ? j : `?${i}`]));

// Two teams: one builds a poster (mistakes allowed), the other checks it.
const BOLEH = [1, 2, 3, 4, 6, 7, 8], OLEH = ['nama tim dan kelas', 'nama tim, kelas, dan alamat rumah', 'nama tim, kelas, dan nomor telepon'];
const BARIS = [['Setiap fakta memiliki sumber yang jelas.', (p) => (p.k.some((n) => n > 6) ? 'tidak' : p.k.includes(3) ? '' : 'ya')], ['Tidak ada pendapat yang ditulis sebagai fakta.', (p) => (p.k.includes(3) ? 'tidak' : 'ya')], ['Poster memuat manfaat dan dampak.', (p) => (p.k.some((n) => [1, 4, 8].includes(n)) && p.k.some((n) => [2, 6, 7].includes(n)) ? 'ya' : 'tidak')], ['Gambarnya boleh dipakai.', (p) => (GAMBAR[p.g][2] === 'boleh' ? 'ya' : 'tidak')], ['Keterangan pembuatnya aman dan tidak memuat data pribadi.', (p) => (p.o === OLEH[0] ? 'ya' : 'tidak')]];
const tukarPoster = duaTim('poster', {
  sembunyi(wrap, t) {
    const pesan = kabar(), ruang = el('div', { class: 'sl-dua pst-atur' }), form = tabel(['Bagian poster', 'Pilihan kalian'], [['Gambar', '?g'], ['Kalimat 1', '?k1'], ['Kalimat 2', '?k2'], ['Kalimat 3', '?k3'], ['Keterangan pembuat', '?o']]).node;
    const x = isian(form, (i) => (i === 'g' ? HURUF : i === 'o' ? OLEH : BOLEH), { sound: t.ctx.sound, onUbah: () => pesan.hapus() });
    ruang.append(form, el('div', { class: 'pst-daftar' }, BOLEH.map((n) => el('span', null, el('b', null, n), FAKTA[n - 1][0])), HURUF.map((h) => el('span', null, el('b', null, h), GAMBAR[h][0], ' ', GAMBAR[h][1]))));
    wrap.append(tanya(`${t.a}, susun sebuah poster. Kalian boleh sengaja memasukkan beberapa kesalahan. ${t.b} tidak boleh melihat layar.`), ruang, x.strip, button('Poster kami siap', () => { if (!x.penuh()) { pesan.info('Masih ada bagian poster yang kosong.'); return; } const n = x.nilai, k = [n.k1, n.k2, n.k3]; if (new Set(k).size < 3) { pesan.info('Pilih tiga kalimat yang berbeda.'); return; } t.siap({ g: n.g, k, o: n.o }); }, 'primary'), pesan.node);
  },
  tebak(wrap, t) {
    const p = t.rahasia, form = tabel(['Daftar periksa', 'ya atau tidak'], BARIS.map((b, i) => [b[0], `?${i}`])).node, pesan = kabar();
    const x = isian(form, ['ya', 'tidak'], { sound: t.ctx.sound });
    const b = button('Kami selesai memeriksa', () => {
      if (!x.penuh()) { pesan.info('Isi semua baris daftar periksa.'); return; }
      const salah = BARIS.map((r, i) => [i, r[1](p)]).filter(([i, j]) => j && x.nilai[i] !== j).map(([i]) => i);
      x.kunci(); x.tandai(salah); b.remove();
      t.selesai(5 - salah.length, salah.length ? `Ada ${salah.length} baris yang belum tepat. Baris itu berwarna merah.` : 'Semua baris daftar periksa sudah tepat.');
    }, 'primary');
    wrap.append(tanya(`${t.b}, periksa poster ${t.a} dengan daftar periksa.`), dua(el('div', { class: 'pst-poster' }, el('h3', null, 'Bijak Memakai Gawai'), el('div', { class: 'pst-isi' }, el('div', { class: 'pst-foto' }, el('span', { class: 'sl-emoji' }, GAMBAR[p.g][0]), el('small', null, GAMBAR[p.g][1])), el('ul', null, p.k.map((n) => el('li', null, FAKTA[n - 1][0], el('small', null, ` (${FAKTA[n - 1][1]})`))))), el('small', null, `Keterangan pembuat: ${p.o}`)), form), x.strip, b, pesan.node);
  },
});

export default {
  id: 'sdl-61-poster-gawai',
  title: 'Poster Bijak Memakai Gawai',
  topic: 'Konten yang benar dan bersumber',
  jenjang: 'sd-lanjut', age: '10–12 tahun', icon: '🖍️',
  source: null,
  rounds: 5, maxPlayers: 4,
  goal: 'Menyusun poster dengan isi yang benar, gambar yang berizin, dan sumber yang jelas.',
  extraModes: [{ id: 'tukar-poster', icon: '🔄', label: 'Tukar Poster', desc: 'Satu tim menyusun poster. Tim lain memeriksanya dengan daftar periksa, lalu kedua tim bertukar peran.', create: tukarPoster }],
  create: ronde('sl poster', [
    tahap(lengkapi({ teks: 'Niko mengumpulkan kalimat untuk poster. Semua sumbernya rekaan. Kalimat boleh dipakai jika berupa fakta dan sumbernya jelas. Pilih "pakai" atau "jangan".', adegan: () => lembarFakta([1, 2, 3, 4, 5, 6, 7, 8], (n) => lubang(n)), opsi: ['pakai', 'jangan'], jawab: Object.fromEntries(FAKTA.map((f, i) => [i + 1, f[2]])), salah: 'Periksa dua hal, yaitu apakah isinya fakta dan apakah sumbernya jelas.', ok: 'Benar. Empat kartu boleh dipakai.' }),
      uji(() => lembarFakta([3, 8]), [
        { teks: 'Mengapa kartu 3 tidak boleh ditulis sebagai fakta?', opsi: ['Isinya pendapat Niko, dan orang lain dapat berpendapat lain', 'Kalimatnya terlalu pendek', 'Gim tidak boleh ditulis pada poster'], benar: 'Isinya pendapat Niko, dan orang lain dapat berpendapat lain', salah: 'Baca sumber pada kartu 3.', ok: 'Benar. Kata "paling seru" menunjukkan pendapat.' },
        { teks: 'Isi kartu 8 mungkin benar. Apa yang harus dilakukan Niko sebelum memakainya?', opsi: ['Mencari sumbernya lebih dulu', 'Menulis namanya sendiri sebagai sumber', 'Langsung memakainya'], benar: 'Mencari sumbernya lebih dulu', salah: 'Pembaca poster perlu tahu asal setiap fakta.', ok: 'Benar. Niko dapat mencarinya di buku atau bertanya kepada guru.' }], 2800)),
    tahap(lengkapi({ teks: 'Gambar boleh dipakai jika dibuat sendiri atau diizinkan pemiliknya. Foto orang lain juga memerlukan izin dari orang itu. Gambar mana yang boleh dipakai?', adegan: () => el('div', { class: 'pst-lembar tiga' }, HURUF.map((h) => kartuGambar(h, lubang(h)))), opsi: ['boleh', 'tidak'], jawab: Object.fromEntries(HURUF.map((h) => [h, GAMBAR[h][2]])), salah: 'Cari pembuat gambarnya. Apakah gambar itu dibuat sendiri atau sudah diizinkan?', ok: 'Benar. Gambar A, B, dan E boleh dipakai.' }),
      uji(() => el('div', { class: 'pst-lembar dua' }, ['D', 'E'].map((h) => kartuGambar(h))), [
        { teks: 'Apa syarat untuk memakai gambar E?', opsi: ['Menulis nama Kak Juna sebagai pembuatnya', 'Mengubah warnanya', 'Membayar kepada Niko'], benar: 'Menulis nama Kak Juna sebagai pembuatnya', salah: 'Baca keterangan pada gambar E.', ok: 'Benar. Nama pembuatnya harus ditulis pada poster.' },
        { teks: 'Ulfa ingin memakai foto D. Apa yang harus dilakukannya lebih dulu?', opsi: ['Meminta izin kepada teman yang ada di foto itu', 'Memotong bagian bawah foto', 'Meminta izin kepada Niko'], benar: 'Meminta izin kepada teman yang ada di foto itu', salah: 'Siapa yang tampak di foto itu?', ok: 'Benar. Jika temannya menolak, foto itu tidak dipakai.' }], 2800)),
    tahap(lengkapi({ teks: 'Sekarang, rancang poster untuk Ulfa dan Niko. Pakailah kartu fakta dan gambar yang sudah lolos.', adegan: () => dua(poster({ j: lubang('j'), g: lubang('g'), m1: lubang('m1'), m2: lubang('m2'), d1: lubang('d1'), d2: lubang('d2'), a: lubang('a') }), el('div', { class: 'pst-daftar' }, LOLOS.map((n) => el('span', null, el('b', null, n), FAKTA[n - 1][0])), ['A', 'B', 'E'].map((h) => el('span', null, el('b', null, h), GAMBAR[h][0], ' ', GAMBAR[h][1])))),
      opsi: (i) => ({ j: JUDUL, g: ['A', 'B', 'E'], a: AJAKAN })[i] ?? LOLOS,
      jawab: Object.assign((n, ctx) => { const k = []; if (![1, 4].includes(n.m1)) k.push('m1'); if (![1, 4].includes(n.m2) || n.m2 === n.m1) k.push('m2'); if (![2, 6].includes(n.d1)) k.push('d1'); if (![2, 6].includes(n.d2) || n.d2 === n.d1) k.push('d2'); if (n.a === AJAKAN[2]) k.push('a'); if (!k.length) posterku.taruh(ctx, { ...n }); return k; }, { contoh: { j: JUDUL[0], g: 'E', m1: 1, m2: 4, d1: 2, d2: 6, a: AJAKAN[0] } }),
      salah: (k) => (k[0] === 'a' ? 'Ajakan harus sesuai dengan dampak yang tertulis pada poster.' : k[0][0] === 'm' ? 'Manfaat adalah hal baik yang diperoleh dari gawai. Pakailah dua kartu yang berbeda.' : 'Dampak adalah akibat yang perlu diwaspadai. Pakailah dua kartu yang berbeda.'), ok: 'Benar. Posternya hampir selesai.' }),
      pilihSemua({ teks: 'Poster yang baik menulis sumbernya. Ketuk semua sumber yang harus ditulis pada postermu.', adegan: (ctx) => poster(posterku.ambil(ctx)), opsi: Object.keys(SUMBER), benar: (p, ctx) => { const perlu = Object.keys(SUMBER).filter((s) => SUMBER[s].some((x) => x === posterku.ambil(ctx).g || [1, 2, 4, 6].includes(x))); if (p.includes('internet')) return 'Kata "internet" belum menyebut siapa pembuatnya.'; const lebih = p.find((s) => !perlu.includes(s)); if (lebih) return `Postermu tidak memakai ${lebih}.`; return p.length < perlu.length ? 'Masih ada sumber yang belum dipilih. Periksa setiap fakta dan gambarnya.' : ''; }, ok: 'Benar. Pembaca dapat memeriksa asal setiap fakta dan gambar.' })),
    tahap(lengkapi({ teks: 'Ulfa dan Niko memeriksa poster Tim Kenari sebelum dipajang. Isi daftar periksanya.', adegan: () => dua(KENARI(), daftarPeriksa().node), opsi: ['ya', 'tidak'], jawab: Object.fromEntries(PERIKSA.map((p, i) => [i, p[1]])), salah: 'Baca lagi posternya. Periksa sumber, pendapat, manfaat, dan asal gambarnya.', ok: 'Benar. Tim Kenari perlu memperbaiki 4 hal.' }),
      uji(() => KENARI(), [
        { teks: 'Saran mana yang santun dan jelas untuk Tim Kenari?', opsi: ['Kalimat pertama sebaiknya diberi sumber yang jelas atau diganti.', 'Poster kalian jelek.', 'Perbaiki saja semuanya.'], benar: 'Kalimat pertama sebaiknya diberi sumber yang jelas atau diganti.', salah: 'Saran yang baik menyebut hal yang diperbaiki dan caranya dengan bahasa yang santun.', ok: 'Benar. Tim Kenari langsung tahu hal yang harus dikerjakan.' },
        { teks: 'Tim Kenari menulis "Sumber: internet". Mengapa sumber itu belum jelas?', opsi: ['Penulis dan judulnya tidak disebut', 'Internet selalu salah', 'Tulisannya terlalu kecil'], benar: 'Penulis dan judulnya tidak disebut', salah: 'Dapatkah kamu menemukan tulisan aslinya hanya dari kata "internet"?', ok: 'Benar. Pembaca tidak dapat memeriksa asal faktanya.' }], 2800)),
    tahap(pilihSemua({ teks: 'Poster terbaik akan diunggah ke laman sekolah dan dapat dilihat semua orang. Ketuk keterangan pembuat yang aman ditulis.', opsi: ['nama panggilan', 'kelas', 'alamat rumah', 'nomor telepon', 'tanggal lahir', 'nama lengkap orang tua'], benar: ['nama panggilan', 'kelas'], salah: 'Data pribadi, seperti alamat dan nomor telepon, tidak boleh ditulis. Pilih dua keterangan yang aman.', ok: 'Benar. Empat keterangan lain adalah data pribadi.' }),
      uji(() => el('div', { class: 'sl-emoji hdh-besar' }, '🖼️'), [
        { teks: 'Sesudah poster diunggah, Niko menemukan satu kalimat yang keliru. Apa yang sebaiknya dilakukan timnya?', opsi: ['Memberi tahu guru, memperbaiki kalimat itu, lalu mengganti posternya', 'Membiarkannya karena sudah telanjur', 'Menghapus nama tim dari poster'], benar: 'Memberi tahu guru, memperbaiki kalimat itu, lalu mengganti posternya', salah: 'Kalimat yang keliru dapat dipercaya oleh orang yang membacanya.', ok: 'Benar. Pembuat konten bertanggung jawab atas isinya.' },
        { teks: 'Kalimat mana yang cocok sebagai izin pakai untuk poster itu?', opsi: ['Poster ini boleh disalin untuk belajar asalkan nama pembuatnya tetap ditulis.', 'Poster ini bagus sekali.', 'Poster ini dibuat pada hari Senin.'], benar: 'Poster ini boleh disalin untuk belajar asalkan nama pembuatnya tetap ditulis.', salah: 'Izin pakai menjelaskan hal yang boleh dilakukan orang lain dengan karya itu.', ok: 'Benar. Orang lain jadi tahu cara memakai poster itu.' },
        { teks: 'Mengapa kita harus lebih teliti sebelum mengunggah poster ke internet?', opsi: ['Poster cepat menyebar dan sulit ditarik kembali', 'Mengunggah poster memerlukan waktu lama', 'Internet hanya menerima poster berwarna'], benar: 'Poster cepat menyebar dan sulit ditarik kembali', salah: 'Bandingkan banyak orang yang melihat poster di kelas dan di internet.', ok: 'Benar. Karena itu, periksa isi, gambar, dan sumbernya lebih dulu.' }], 2800)),
  ]),
};
