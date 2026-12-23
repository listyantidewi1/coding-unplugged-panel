// Poster Kucing Hilang — SD Awal (7–9 tahun), abstraksi: memilih yang penting.
// Mark useful sentences, sort them by question, find the cat by its features,
// then write a short poster and a 20-word notice.

import { beruntun, button, dnd, el, gb, kabar, nomor, onTap, ronde, shake, tanya, tombol } from './sda-kit.js';

const CERITA = [
  ['Kucingku bernama Moli.', 'apa'],
  ['Moli lahir waktu aku masih kelas 1.', null, 'Tanggal lahir Moli tidak terlihat oleh orang yang menemukannya.'],
  ['Bulunya putih, dan ada belang hitam di punggungnya.', 'apa'],
  ['Moli suka tidur di atas lemari.', null, 'Tempat tidur Moli tidak membantu orang mengenalinya di jalan.'],
  ['Ekornya pendek dan bengkok.', 'apa'],
  ['Ia memakai kalung merah dengan lonceng kecil.', 'apa'],
  ['Setiap pagi, aku memberi Moli ikan pindang.', null, 'Makanan Moli tidak membantu orang mengenalinya di jalan.'],
  ['Moli hilang pada hari Minggu sore.', 'kapan'],
  ['Terakhir kali, Moli terlihat di dekat pos ronda.', 'mana'],
  ['Aku sedih sekali sampai tidak bisa tidur.', null, 'Perasaan Tari tidak memberi tahu orang seperti apa Moli.'],
];
const KOTAK = [['apa', '🐱', 'Seperti apa kucingnya?'], ['kapan', '🕒', 'Kapan hilangnya?'], ['mana', '📍', 'Di mana terakhir terlihat?'], ['siapa', '🏠', 'Siapa yang dihubungi?']];

function penting(wrap, ctx, next) {
  const pesan = kabar();
  const tanda = CERITA.map(() => null);
  let beres = false;
  const baris = CERITA.map(([t], i) => {
    const cap = el('span', { class: 'kcg-cap' });
    const b = el('button', { class: 'kcg-kalimat', type: 'button' }, nomor(i + 1), el('span', null, t), cap);
    return onTap(b, () => {
      if (beres) return;
      tanda[i] = !tanda[i];
      b.classList.remove('salah');
      b.classList.toggle('penting', tanda[i]);
      b.classList.toggle('buang', !tanda[i]);
      cap.textContent = tanda[i] ? '✓ penting' : '✗ tidak perlu';
      ctx.sound.tap();
    });
  });
  const cek = button('Periksa', () => {
    if (beres) return;
    const kosong = tanda.filter((x) => x === null).length;
    if (kosong) { pesan.info(`Masih ada ${kosong} kalimat yang belum ditandai.`); return; }
    const salah = CERITA.findIndex(([, k], i) => tanda[i] !== Boolean(k));
    if (salah >= 0) {
      ctx.mistake();
      baris[salah].classList.add('salah');
      shake(baris[salah]);
      pesan.salah(`Baca lagi kalimat nomor ${salah + 1}. ${CERITA[salah][1] ? 'Kalimat itu membantu orang menemukan Moli.' : CERITA[salah][2]}`);
      return;
    }
    beres = true;
    pesan.ok('Benar. Ada enam kalimat yang penting, yaitu nomor 1, 3, 5, 6, 8, dan 9.');
    next(2800);
  }, 'primary');
  wrap.append(tanya('Baca cerita Tari tentang Moli. Ketuk kalimat sekali jika kalimat itu membantu orang menemukan Moli. Ketuk sekali lagi jika kalimat itu tidak perlu ditulis di poster.'),
    el('div', { class: 'kcg-kertas' }, baris), cek, pesan.node);
}

function kelompok(wrap, ctx, next) {
  const pesan = kabar();
  const p = tanya('Setiap kalimat menjawab satu pertanyaan. Seret kalimat ke kotak pertanyaan yang sesuai.');
  let sisa = 6;
  const kotak = Object.fromEntries(KOTAK.map(([k, ikon, t]) => [k, el('div', { class: `kcg-kotak ${k}`, 'data-drop': k }, el('b', null, `${ikon} ${t}`), el('div', { class: 'kcg-isi' }))]));
  const tray = el('div', { class: 'kcg-tray' }, CERITA.map(([t, k], i) => (k ? el('div', { class: 'kcg-potong', 'data-drag': '', 'data-k': k }, nomor(i + 1), el('span', null, t)) : null)));
  const papan = el('div', { class: 'kcg-papan' }, tray, el('div', { class: 'kcg-empat' }, Object.values(kotak)));
  dnd(papan, (item, target) => {
    if (item.dataset.k !== target.dataset.drop) { ctx.mistake(); shake(item); pesan.salah(`Kalimat itu tidak menjawab pertanyaan "${KOTAK.find(([k]) => k === target.dataset.drop)[2]}"`); return; }
    item.classList.add('locked');
    target.querySelector('.kcg-isi').append(item);
    ctx.sound.tap();
    pesan.hapus();
    if (--sisa) return;
    ctx.sound.good();
    p.textContent = 'Semua kalimat sudah dikelompokkan. Kotak mana yang masih kosong? Ketuk kotaknya.';
    tray.replaceChildren();
    for (const [k, node] of Object.entries(kotak)) onTap(node, () => {
      if (!tray.isConnected || tray.childNodes.length) return;
      if (k !== 'siapa') { ctx.mistake(); shake(node); pesan.salah('Kotak itu sudah berisi kalimat.'); return; }
      node.classList.add('sorot');
      p.textContent = 'Tari lupa menulis siapa yang dihubungi. Informasi apa yang paling membantu? Ketuk jawabanmu.';
      pesan.hapus();
      tray.append(...ctx.rand.shuffle([['Rumah nomor 7 di Gang Melati'], ['Rumahku', 'Orang yang lewat tidak tahu di mana rumah Tari.'], ['Rumah yang ada pohonnya', 'Banyak rumah yang memiliki pohon, jadi orang bisa keliru.']]).map(([t, salah]) => tombol(null, t, (b) => {
        if (salah) { b.disabled = true; ctx.mistake(); shake(b); pesan.salah(salah); return; }
        tray.replaceChildren(el('span'));
        node.querySelector('.kcg-isi').append(el('div', { class: 'kcg-potong locked' }, el('span', null, t)));
        pesan.ok('Sekarang keempat pertanyaan sudah terjawab.');
        next(2600);
      })));
    });
  });
  wrap.append(p, papan, pesan.node);
}

const CIRI = [['bulunya putih', null], ['ada belang hitam di punggung', 'b'], ['ekornya pendek dan bengkok', 'a'], ['memakai kalung merah berlonceng', 'd']];

function manaMoli(wrap, ctx, next) {
  const pesan = kabar();
  let i = 0;
  const p = tanya(''), ciri = el('div', { class: 'kcg-ciri' }, CIRI.map(([t]) => el('b', null, t)));
  const maju = () => {
    [...ciri.children].forEach((c, j) => { c.classList.toggle('nyala', j === i); c.classList.toggle('tulis', j <= i); });
    p.textContent = i < CIRI.length
      ? `Poster ini memuat ciri "${CIRI[i][0]}". Ketuk kucing yang tidak cocok dengan ciri itu. Jika semuanya cocok, tekan tombol "Semua cocok".`
      : 'Tinggal satu kucing yang cocok dengan semua ciri. Ketuk Moli!';
    semua.hidden = i >= CIRI.length;
  };
  const sisa = () => kucing.filter((k) => !k.classList.contains('redup')).length;
  const kucing = 'abcd'.split('').map((h) => {
    const k = el('button', { class: 'pk-kartu kcg-kucing', type: 'button' }, gb(`kucing-${h}`), nomor(h.toUpperCase()));
    return onTap(k, () => {
      if (i > CIRI.length || k.classList.contains('redup')) return;
      if (i === CIRI.length) { i++; k.classList.add('benar'); pesan.ok('Itulah Moli! Poster yang baik memuat ciri yang membedakan Moli dari kucing lain.'); next(3000); return; }
      if (CIRI[i][1] !== h) { ctx.mistake(); shake(k); pesan.salah(`Lihat lagi. Kucing ${h.toUpperCase()} memiliki ciri "${CIRI[i][0]}".`); return; }
      k.classList.add('redup');
      ctx.sound.good();
      i++;
      pesan.ok(`Benar. Kucing ${h.toUpperCase()} tidak cocok. Kucing yang masih cocok ada ${sisa()}.`);
      maju();
    });
  });
  const semua = button('Semua cocok', () => {
    if (CIRI[i][1]) { ctx.mistake(); shake(semua); pesan.salah('Ada satu kucing yang tidak memiliki ciri itu. Perhatikan setiap gambar.'); return; }
    ctx.sound.good();
    i++;
    pesan.ok('Benar. Keempat kucing berbulu putih, jadi ciri itu saja belum cukup.');
    maju();
  });
  maju();
  wrap.append(p, ciri, el('div', { class: 'kcg-empat-kucing' }, kucing), semua, pesan.node);
}

function poster(wrap, ctx, next) {
  const isi = {};
  const baris = (k, label) => el('p', null, el('b', null, `${label}: `), isi[k] = el('span', { class: 'kosong' }, '........'));
  const node = el('div', { class: 'kcg-poster' }, el('h3', null, 'KUCING HILANG'), gb('kucing-c'), baris('nama', 'Nama'), baris('ciri', 'Ciri-ciri'), baris('kapan', 'Hilang pada'), baris('mana', 'Terakhir terlihat di'), baris('siapa', 'Hubungi'));
  const tulis = (k, t) => () => { isi[k].textContent = t; isi[k].className = ''; };
  isi.nama.textContent = 'Moli';
  isi.nama.className = '';
  const soal = (k, teks, benar, lain, ok) => ({ teks, opsi: ctx.rand.shuffle([benar, ...Object.keys(lain)]), benar, salah: (x) => lain[x], ok, sesudah: tulis(k, benar), jeda: 1700 });
  beruntun(wrap, ctx, node, [
    soal('ciri', 'Poster harus singkat dan jelas. Ciri mana yang membantu orang mengenali Moli?', 'putih, belang hitam di punggung, ekor pendek bengkok, kalung merah', {
      'kucing putih yang lucu': 'Banyak kucing berwarna putih. Ciri itu belum membedakan Moli.',
      'suka tidur di lemari dan makan ikan pindang': 'Kebiasaan itu tidak terlihat oleh orang yang lewat.' }, 'Benar. Semua ciri itu mudah dilihat.'),
    soal('kapan', 'Kapan Moli hilang?', 'hari Minggu sore', { 'kemarin': 'Orang membaca poster pada hari yang berbeda, jadi "kemarin" membingungkan.', 'waktu aku kelas 1': 'Itu waktu Moli lahir, bukan waktu Moli hilang.' }, 'Benar. Waktunya jelas.'),
    soal('mana', 'Di mana Moli terakhir terlihat?', 'dekat pos ronda', { 'di luar rumah': 'Tempat itu terlalu luas. Sebutkan tempat yang jelas.', 'di atas lemari': 'Itu tempat Moli tidur, bukan tempat Moli terakhir terlihat.' }, 'Benar. Orang tahu tempat untuk mulai mencari.'),
    soal('siapa', 'Siapa yang dihubungi kalau Moli ditemukan?', 'Tari, rumah nomor 7, Gang Melati', { 'aku': 'Orang yang membaca poster tidak tahu siapa "aku".', 'pemilik Moli': 'Orang yang membaca poster belum tahu rumah pemilik Moli.' }, 'Posternya sudah lengkap, singkat, dan jelas.'),
  ], () => next(3000), 'panjang');
}

const OKTA = [['Hilang: botol minum biru bergambar roket.', 1], ['Tutupnya berwarna kuning.', 1], ['Botol itu hadiah ulang tahun dari Paman.', 0, 'Kalimat tentang hadiah dari Paman tidak membantu orang mengenali botol itu.'],
  ['Okta suka mengisinya dengan air jeruk.', 0, 'Isi botolnya bisa berganti, jadi kalimat itu tidak membantu.'], ['Tertinggal di lapangan sekolah, hari Kamis.', 1], ['Hubungi Okta, kelas 2B.', 1]];
const kata = (t) => t.split(' ').length;

function botolOkta(wrap, ctx, next) {
  const pesan = kabar();
  const pilih = new Set();
  let beres = false;
  const hitung = el('b', { class: 'kcg-hitung' }), isi = el('div', { class: 'kcg-isi' });
  const papan = el('div', { class: 'kcg-poster okta' }, el('h3', null, 'BARANG HILANG'), isi, hitung);
  const jumlah = () => [...pilih].reduce((a, i) => a + kata(OKTA[i][0]), 0);
  const gambar = () => {
    isi.replaceChildren(...OKTA.map(([t], i) => (pilih.has(i) ? el('p', null, t) : null)).filter(Boolean));
    hitung.textContent = `${jumlah()} kata`;
    hitung.classList.toggle('lebih', jumlah() > 20);
  };
  const chip = OKTA.map(([t], i) => {
    const b = el('button', { class: 'kcg-kalimat', type: 'button' }, el('span', null, t), el('span', { class: 'kcg-cap' }, `${kata(t)} kata`));
    return onTap(b, () => { if (beres) return; if (!pilih.delete(i)) pilih.add(i); b.classList.toggle('penting', pilih.has(i)); ctx.sound.tap(); gambar(); });
  });
  const cek = button('Periksa', () => {
    if (beres) return;
    const lebih = OKTA.findIndex(([, y], i) => !y && pilih.has(i)), kurang = OKTA.findIndex(([, y], i) => y && !pilih.has(i));
    if (jumlah() > 20 || lebih >= 0 || kurang >= 0) {
      ctx.mistake();
      shake(papan);
      pesan.salah(lebih >= 0 ? `${jumlah() > 20 ? `Pengumumannya ${jumlah()} kata, jadi terlalu panjang. ` : ''}${OKTA[lebih][2]}` : 'Masih ada informasi penting yang belum dipilih, misalnya ciri, tempat, atau pemilik botol.');
      return;
    }
    beres = true;
    pesan.ok('Pengumumannya hanya 19 kata, dan semua informasi yang penting sudah ada.');
    next(3000);
  }, 'primary');
  gambar();
  wrap.append(tanya('Okta kehilangan botol minumnya. Pilih kalimat yang penting untuk papan kelas. Pengumumannya paling banyak 20 kata. Ketuk kalimat untuk memilihnya.'),
    el('div', { class: 'pk-dua' }, el('div', { class: 'kcg-kertas pendek' }, chip), papan), cek, pesan.node);
}

export default {
  id: 'sda-21-kucing-hilang',
  title: 'Poster Kucing Hilang',
  topic: 'Memilih yang penting',
  jenjang: 'sd-awal',
  age: '7–9 tahun',
  icon: '🐈',
  source: null,
  rounds: 5,
  maxPlayers: 4,
  goal: 'Anak memilih informasi yang penting, mengelompokkannya menurut pertanyaan, lalu menyusun poster yang singkat dan jelas.',
  create: ronde('kucing-hilang', [penting, kelompok, manaMoli, poster, botolOkta]),
};
