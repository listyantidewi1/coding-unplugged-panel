// Apa Saja Isi Tumpeng? — PAUD (4–6 tahun), dekomposisi.
// Put the parts of a tumpeng on the tray, match ingredients to food, and
// spot the part that is missing.

import { choice, dnd, el, gb, kabar, ronde, shake, tanya } from './paud-kit.js';

const BAGIAN = {
  'nasi kuning': { bahan: 'beras' }, 'telur rebus': { bahan: 'ayam betina' }, 'tempe goreng': { bahan: 'kedelai' },
  'perkedel jagung': { bahan: 'jagung' }, timun: { bahan: null },
};
const NAMA = Object.keys(BAGIAN);
const gambar = (n) => (n === 'pisang' ? el('span', { class: 'tpg-emoji' }, '🍌') : gb(n.replace(' ', '-')));
const BAHAN = { beras: () => gb('beras'), kedelai: () => gb('kedelai'), jagung: () => el('span', { class: 'tpg-emoji' }, '🌽'), 'ayam betina': () => el('span', { class: 'tpg-emoji' }, '🐔') };

// The tray; `ada` lists the parts that are already on it.
function tampah(ada = []) {
  const node = el('div', { class: 'tpg-tampah', 'data-drop': 'tampah' }, gb('tampah', 'alas'));
  const taruh = (n) => node.append(el('span', { class: `tpg-di ${n.replace(' ', '-')}` }, gambar(n)));
  ada.forEach(taruh);
  return { node, taruh };
}

function isiTampah(wrap, ctx, next) {
  const pesan = kabar();
  const t = tampah();
  let sisa = NAMA.length;
  const kartu = ctx.rand.shuffle([...NAMA, 'pisang']).map((n) => el('div', { class: 'tpg-kartu', 'data-drag': '', 'data-n': n }, gambar(n), el('b', null, n)));
  const papan = el('div', { class: 'pk-dua tpg-papan' }, el('div', { class: 'tpg-kiri' }, el('div', { class: 'tpg-contoh' }, el('b', null, 'Contoh tumpeng'), tampah(NAMA).node), t.node), el('div', { class: 'tpg-kartu2' }, kartu));
  papan.querySelector('.tpg-contoh .tpg-tampah').removeAttribute('data-drop');
  dnd(papan, (item) => {
    const n = item.dataset.n;
    if (n === 'pisang') { ctx.mistake(); shake(item); pesan.salah('Pisang tidak ada di tumpeng ini, jadi pisang kembali ke tempatnya.'); return; }
    item.classList.add('locked', 'habis');
    t.taruh(n);
    ctx.sound.tap();
    if (--sisa) { pesan.info(`${n[0].toUpperCase()}${n.slice(1)} adalah bagian tumpeng.`); return; }
    pesan.ok('Tumpengnya sudah utuh! Lima bagian kecil menjadi satu tumpeng.');
    next(2800);
  });
  wrap.append(tanya('Lihat contoh tumpengnya. Seret setiap bagian tumpeng ke atas tampah yang kosong. Ada satu makanan yang bukan bagian tumpeng.'), papan, pesan.node);
}

function bahan(wrap, ctx, next) {
  const pesan = kabar();
  let sisa = 4;
  const makanan = NAMA.filter((n) => BAGIAN[n].bahan);
  const atas = ['beras', 'kedelai', 'jagung', 'ayam betina'].map((b) => el('div', { class: 'tpg-kartu bahan', 'data-drag': '', 'data-b': b }, BAHAN[b](), el('b', null, b)));
  const bawah = ctx.rand.shuffle(makanan).map((m) => el('div', { class: 'tpg-kartu tujuan', 'data-drop': m }, gambar(m), el('b', null, m), el('span', { class: 'tpg-asal' }, 'dari …')));
  const papan = el('div', { class: 'tpg-pasang' }, el('div', { class: 'pk-baris' }, atas), el('div', { class: 'pk-baris' }, bawah));
  dnd(papan, (item, target) => {
    const b = item.dataset.b, m = target.dataset.drop;
    if (BAGIAN[m].bahan !== b) { ctx.mistake(); shake(item); pesan.salah(`${m[0].toUpperCase()}${m.slice(1)} tidak dibuat dari ${b}.`.replace('dibuat dari ayam', 'berasal dari ayam')); return; }
    item.classList.add('locked', 'habis');
    target.classList.add('benar');
    target.querySelector('.tpg-asal').textContent = `dari ${b}`;
    ctx.sound.tap();
    if (--sisa) { pesan.info('Benar.'); return; }
    pesan.ok('Semua makanan sudah bertemu dengan bahan asalnya.');
    next(2200);
  });
  wrap.append(tanya('Dari bahan apa makanan ini berasal? Seret setiap bahan di atas ke makanan yang tepat di bawah.'), papan, pesan.node);
}

function kurang(wrap, ctx, next) {
  const hilang = ctx.rand.pick(NAMA);
  choice(wrap, {
    prompt: 'Tumpeng ini belum utuh. Bagian mana yang belum ada? Ketuk bagian itu.',
    subject: el('div', { class: 'tpg-kurang' }, tampah(NAMA.filter((n) => n !== hilang)).node),
    ctx, onRight: () => next(), columns: 5,
    options: NAMA.map((n) => ({ icon: el('span', { class: 'tpg-pilih' }, gambar(n)), label: n, correct: n === hilang })),
  });
}

function asal(wrap, ctx, next) {
  const m = ctx.rand.pick(NAMA.filter((n) => BAGIAN[n].bahan));
  choice(wrap, {
    prompt: `Kelompokmu membuat ${m}. Bahan apa yang kalian perlukan dari dapur? Ketuk bahan itu.`,
    subject: el('div', { class: 'tpg-besar' }, gambar(m)),
    ctx, onRight: () => next(), columns: 4,
    options: ctx.rand.shuffle(Object.keys(BAHAN).map((b) => ({ icon: el('span', { class: 'tpg-pilih' }, BAHAN[b]()), label: b === 'ayam betina' ? 'telur ayam betina' : b, correct: BAGIAN[m].bahan === b }))),
  });
}

export default {
  id: 'paud-20-isi-tumpeng',
  title: 'Apa Saja Isi Tumpeng?',
  topic: 'Dekomposisi',
  jenjang: 'paud',
  age: '4–6 tahun',
  icon: '🍛',
  source: null,
  rounds: 4,
  maxPlayers: 4,
  goal: 'Anak menyebut bagian-bagian dari satu benda yang utuh dan menghubungkan setiap bagian dengan bahan asalnya.',
  create: ronde('isi-tumpeng', [isiTampah, bahan, kurang, asal]),
};
