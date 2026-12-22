// Tanya Dulu, Baru Ketuk — PAUD (4–6 tahun), aman memakai layar.
// Known pictures may be tapped; strange ones mean stop and call a grown-up.

import { button, dnd, el, gb, kabar, kartu, nomor, onTap, ronde, shake, tanya } from './paud-kit.js';

const KENAL = { lagu: ['🎵', 'Lagu Anak', '#7c4dbe'], puzzle: ['🧩', 'Puzzle', '#2f9e75'], cerita: ['📖', 'Buku Cerita', '#e07b39'] };
const ASING = { hadiah: ['layar-hadiah', 'Hadiah untukmu!'], pesan: ['layar-pesan', 'Pesan dari orang yang tidak dikenal'], koin: ['layar-koin', 'Koin gratis!'] };

function ikon(k, atr = {}) {
  if (KENAL[k]) { const [e, n, w] = KENAL[k]; return el('div', { class: 'tny-ikon', ...atr, style: { '--warna': w } }, el('span', null, e), el('b', null, n)); }
  const [g, n] = ASING[k];
  return el('div', { class: 'tny-ikon asing', ...atr }, gb(g), el('b', null, n));
}
const pilihanIbu = () => el('div', { class: 'tny-ibu' }, el('b', null, 'Gambar pilihan Ibu'), el('div', { class: 'tny-tablet' }, Object.keys(KENAL).map((k) => ikon(k))));

function pilah(wrap, ctx, next) {
  const pesan = kabar();
  const antre = ['lagu', ...ctx.rand.shuffle(['hadiah', 'puzzle', 'pesan', 'koin', 'cerita'])];
  const layar = el('div', { class: 'tny-muncul' });
  const wadah = (v, i, nama) => el('div', { class: `tny-wadah ${v}`, 'data-drop': v }, el('div', { class: 'tny-kepala' }, el('span', null, i), el('b', null, nama)), el('div', { class: 'tny-isi' }));
  const boleh = wadah('boleh', '👆', 'boleh diketuk'), tanyaDulu = wadah('tanya', '✋', 'tanya dulu');
  const panggil = button('🙋 Panggil orang dewasa', () => { const k = layar.firstElementChild; if (k) taruh(k, tanyaDulu); }, 'primary tny-panggil');
  const papan = el('div', { class: 'tny-papan' }, pilihanIbu(), el('div', { class: 'tny-tengah' }, layar, panggil), el('div', { class: 'tny-dua' }, boleh, tanyaDulu));
  let ke = 0;
  function muncul() {
    const k = antre[ke];
    layar.replaceChildren(ikon(k, { 'data-drag': '', 'data-k': k }));
    panggil.style.visibility = ASING[k] ? 'visible' : 'hidden';
  }
  function taruh(item, target) {
    if (item.classList.contains('locked')) return;
    const asing = !!ASING[item.dataset.k];
    if (asing !== (target === tanyaDulu)) {
      ctx.mistake();
      shake(item);
      pesan.salah(asing ? 'Gambar itu tidak ada di pilihan Ibu, jadi jangan diketuk dulu.' : 'Gambar itu ada di pilihan Ibu, jadi boleh diketuk.');
      return;
    }
    item.classList.add('locked');
    target.querySelector('.tny-isi').append(item);
    ctx.sound.tap();
    if (++ke < antre.length) { pesan.info(asing ? 'Benar. Gambar itu asing, jadi panggil orang dewasa.' : 'Benar. Gambar itu pilihan Ibu.'); muncul(); return; }
    panggil.style.visibility = 'hidden';
    pesan.ok('Hebat! Tiga gambar boleh diketuk, dan tiga gambar harus ditanyakan dulu.');
    next(2600);
  }
  dnd(papan, (item, target) => taruh(item, target));
  wrap.append(tanya('Bandingkan gambar yang muncul dengan gambar pilihan Ibu. Seret gambar itu ke "boleh diketuk" atau ke "tanya dulu".'), papan, pesan.node);
  muncul();
}

const LANGKAH = { berhenti: 'berhenti', panggil: 'panggil orang dewasa', lihat: 'lihat bersama' };
function urutkan(wrap, ctx, next) {
  const pesan = kabar();
  const urut = ['berhenti', 'panggil', 'lihat'];
  const petunjuk = ['Apa yang pertama kali dilakukan Zaki? Tangannya tidak boleh mengetuk gambar itu.', 'Sesudah berhenti, siapa yang harus dipanggil Zaki?', ''];
  let ke = 0;
  wrap.append(tanya('Gambar asing muncul di layar Zaki. Apa yang harus dilakukan Zaki? Ketuk tiga kartu ini sesuai urutannya.'),
    el('div', { class: 'pk-dua' }, el('div', { class: 'tny-tablet satu' }, ikon('hadiah'))),
    el('div', { class: 'pk-baris tny-langkah' }, ['lihat', 'berhenti', 'panggil'].map((k) => kartu(el('span', { class: 'tny-gambar' }, gb(k)), LANGKAH[k], (b) => {
      if (b.classList.contains('benar')) return;
      if (k !== urut[ke]) { ctx.mistake(); shake(b); pesan.salah(petunjuk[ke]); return; }
      b.classList.add('benar');
      b.append(nomor(++ke));
      ctx.sound.tap();
      if (ke < 3) return;
      pesan.ok('Benar. Berhenti, panggil orang dewasa, lalu lihat bersama.');
      next(2600);
    }))), pesan.node);
}

// Practice on a pretend tablet: tap known pictures, call for strange ones.
function latihan(wrap, ctx, next) {
  const pesan = kabar();
  const antre = ctx.rand.shuffle(['hadiah', 'koin', 'pesan', ...ctx.rand.shuffle(Object.keys(KENAL)).slice(0, 2)]);
  let ke = 0, jeda = false;
  const layar = el('div', { class: 'tny-tablet satu' });
  const hitung = el('p', { class: 'tny-hitung' });
  const maju = (teks) => {
    jeda = true;
    ctx.sound.good();
    pesan.info(teks);
    setTimeout(() => {
      jeda = false;
      if (++ke < antre.length) { muncul(); return; }
      layar.replaceChildren(el('span', { class: 'tny-selesai' }, '👍'));
      hitung.textContent = '';
      pesan.ok('Kamu sudah tahu kapan boleh mengetuk dan kapan harus bertanya.');
      next(2400);
    }, 1500);
  };
  const keliru = (teks) => { ctx.mistake(); shake(layar); pesan.salah(teks); };
  const muncul = () => {
    const k = antre[ke];
    hitung.textContent = `Gambar ${ke + 1} dari ${antre.length}`;
    const n = onTap(el('button', { class: 'tny-tombol', type: 'button' }, ikon(k)), () => {
      if (jeda) return;
      if (ASING[k]) { keliru('Berhenti! Gambar itu asing. Panggil orang dewasa dulu.'); return; }
      maju(`Benar. ${KENAL[k][1]} adalah pilihan Ibu, jadi boleh diketuk.`);
    });
    layar.replaceChildren(n);
  };
  const panggil = button('🙋 Panggil orang dewasa', () => {
    if (jeda || ke >= antre.length) return;
    if (KENAL[antre[ke]]) { keliru('Gambar itu ada di pilihan Ibu, jadi kamu boleh mengetuknya.'); return; }
    maju('Bagus. Ayah datang, lalu melihat gambar itu bersamamu.');
  }, 'primary tny-panggil');
  wrap.append(tanya('Berlatihlah dengan tablet ini. Ketuk gambar jika itu pilihan Ibu. Jika gambarnya asing, ketuk "Panggil orang dewasa".'),
    el('div', { class: 'tny-latih' }, pilihanIbu(), el('div', { class: 'pk-sisi' }, layar, hitung, panggil)), pesan.node);
  muncul();
}

function sendirian(wrap, ctx, next) {
  const pesan = kabar();
  let selesai = false;
  const pilihan = ctx.rand.shuffle([
    ['📥', 'taruh tablet, lalu tunggu Ibu', true, ''], ['👆', 'ketuk gambar itu untuk mencoba', false, 'Jangan mencoba sendiri. Gambar asing bisa berupa iklan atau jebakan.'], ['🤐', 'ketuk gambar itu, lalu diam saja', false, 'Kamu tidak akan dimarahi jika bertanya. Ceritakan selalu kepada orang dewasa.'],
  ]);
  wrap.append(tanya('Gambar koin muncul di tablet, tetapi Ibu sedang di luar. Apa yang sebaiknya kamu lakukan? Ketuk jawabanmu.'),
    el('div', { class: 'tny-tablet satu' }, ikon('koin')),
    el('div', { class: 'pk-baris tny-pilih' }, pilihan.map(([i, t, betul, sebab]) => kartu(el('span', { class: 'tny-emoji' }, i), t, (b) => {
      if (selesai) return;
      if (!betul) { ctx.mistake(); b.disabled = true; shake(b); pesan.salah(sebab); return; }
      selesai = true;
      b.classList.add('benar');
      pesan.ok('Benar. Tablet ditaruh dulu, lalu tanyakan gambar itu saat Ibu datang.');
      next(2600);
    }))), pesan.node);
}

export default {
  id: 'paud-36-tanya-dulu',
  title: 'Tanya Dulu, Baru Ketuk',
  topic: 'Aman memakai layar',
  jenjang: 'paud',
  age: '4–6 tahun',
  icon: '✋',
  source: null,
  rounds: 4,
  maxPlayers: 4,
  goal: 'Anak membedakan gambar yang dikenal dan gambar yang asing di layar, lalu berhenti dan memanggil orang dewasa.',
  create: ronde('tanya-dulu', [pilah, urutkan, latihan, sendirian]),
};
