// Kotor atau Bersih? — PAUD (4–6 tahun), percabangan jika dan jika tidak.
// Sort things into two places by one rule, then complete a rule.

import { choice, dnd, el, gb, kabar, ronde, shake, tanya } from './paud-kit.js';

const BAJU = [['baju-kaus-kotor', 'kaus', 1], ['baju-celana-bersih', 'celana', 0], ['baju-gaun-bersih', 'gaun', 0], ['baju-kauskaki-kotor', 'kaus kaki', 1], ['baju-celanapendek-kotor', 'celana pendek', 1], ['baju-blus-bersih', 'blus', 0]];
const MAINAN = [['mobil-rusak', 'mobil', 1], ['beruang', 'boneka', 0], ['robot-rusak', 'robot', 1], ['bola-merah', 'bola', 0]];

// The two branches of the rule, each with its own container.
function cabang(jalur) {
  return el('div', { class: 'ktb-aturan' }, jalur.map((j, i) => el('div', { class: `ktb-jalur ${i ? 'tidak' : 'ya'}`, 'data-drop': i ? '0' : '1' },
    el('div', { class: 'ktb-kepala' }, el('b', { class: 'ktb-jika' }, i ? 'Jika tidak' : 'Jika'), el('span', { class: 'ktb-syarat' }, j.syarat), el('span', { class: 'ktb-panah' }, '➡️'), el('span', { class: 'ktb-tuju' }, j.wadah)),
    el('div', { class: 'ktb-isi' }))));
}
const teksJalur = (syarat, wadah, gambar) => ({ syarat, wadah: [gambar, el('b', null, wadah)] });

function pilah(pilih) {
  return (wrap, ctx, next) => {
    const { benda, jalur, prompt, salah, hore } = pilih(ctx);
    const pesan = kabar();
    let sisa = benda.length;
    const tray = el('div', { class: 'ktb-kasur' }, benda.map(([g, nama, ya]) => el('div', { class: 'ktb-benda', 'data-drag': '', 'data-ya': ya, 'data-nama': nama }, gb(g), el('b', null, nama))));
    const papan = el('div', { class: 'ktb-papan' }, tray, cabang(jalur));
    dnd(papan, (item, target) => {
      if (item.dataset.ya !== target.dataset.drop) { ctx.mistake(); shake(item); pesan.salah(salah(item.dataset.nama, item.dataset.ya === '1')); return; }
      item.classList.add('locked');
      target.querySelector('.ktb-isi').append(item);
      ctx.sound.tap();
      if (--sisa) { pesan.info('Benar, itu sesuai dengan aturannya.'); return; }
      pesan.ok(hore);
      next(2200);
    });
    wrap.append(tanya(prompt), papan, pesan.node);
  };
}

const baju = pilah(() => ({
  benda: BAJU, prompt: 'Periksa baju satu per satu. Jika bajunya kotor, seret ke ember cucian. Jika tidak, seret ke lemari.',
  jalur: [teksJalur('bajunya kotor', 'ember cucian', gb('w-ember')), teksJalur('', 'lemari', gb('w-lemari'))],
  salah: (n, ya) => `Lihat lagi ${n} itu. ${ya ? 'Masih ada nodanya, jadi harus dicuci.' : 'Tidak ada nodanya, jadi boleh disimpan.'}`,
  hore: 'Semua baju sudah berada di tempat yang benar.',
}));
const mainan = pilah(() => ({
  benda: MAINAN, prompt: 'Sekarang aturannya untuk mainan. Jika mainannya rusak, seret ke kotak perbaikan. Jika tidak, seret ke rak mainan.',
  jalur: [teksJalur('mainannya rusak', 'kotak perbaikan', gb('w-perbaikan')), teksJalur('', 'rak mainan', gb('w-rak'))],
  salah: (n, ya) => `Lihat lagi ${n} itu. ${ya ? 'Ada bagian yang lepas, jadi harus diperbaiki.' : 'Tidak ada yang rusak, jadi boleh disimpan.'}`,
  hore: 'Semua mainan sudah berada di tempat yang benar.',
}));
const warna = pilah((ctx) => {
  const [a, b, c] = ctx.rand.shuffle(['merah', 'kuning', 'biru', 'hijau']);
  const isi = [['bola', a], ['mobil', a], ['balok-mainan', a], ['bola', b], ['mobil', c], ['balok-mainan', b]];
  return {
    benda: ctx.rand.shuffle(isi).map(([j, w]) => [`${j}-${w}`, `${j.split('-')[0]} ${w}`, w === a ? 1 : 0]),
    prompt: `Ibu membuat aturan baru. Jika mainannya berwarna ${a}, seret ke keranjang. Jika tidak, seret ke rak mainan.`,
    jalur: [teksJalur(`warnanya ${a}`, 'keranjang', gb('keranjang')), teksJalur('', 'rak mainan', gb('w-rak'))],
    salah: (n, ya) => `Perhatikan warnanya. Mainan itu ${n}, jadi ${ya ? `cocok dengan syarat "warnanya ${a}"` : `tidak cocok dengan syarat "warnanya ${a}"`}.`,
    hore: 'Semua mainan sudah dipilah dengan aturan yang baru.',
  };
});

function lengkapi(wrap, ctx, next) {
  const pesan = kabar();
  let sisa = 2;
  const emoji = (x) => el('span', { class: 'ktb-emoji' }, x);
  const baris = [['Jika', '🌧️', 'hari hujan', 'payung'], ['Jika tidak', '☀️', 'hari cerah', 'topi']].map(([j, g, t, k], i) => el('div', { class: `ktb-jalur ${i ? 'tidak' : 'ya'} pendek`, 'data-drop': k },
    el('b', { class: 'ktb-jika' }, j), emoji(g), el('b', null, t), el('span', { class: 'ktb-panah' }, '➡️'), el('span', { class: 'ktb-kosong' })));
  const papan = el('div', { class: 'ktb-papan' }, el('div', { class: 'ktb-aturan tegak' }, baris), el('div', { class: 'pk-baris' }, [['🧢', 'topi'], ['☂️', 'payung']].map(([g, k]) => el('div', { class: 'ktb-benda', 'data-drag': '', 'data-k': k }, emoji(g), el('b', null, k)))));
  dnd(papan, (item, target) => {
    if (item.dataset.k !== target.dataset.drop) { ctx.mistake(); shake(item); pesan.salah(item.dataset.k === 'topi' ? 'Topi tidak bisa menahan air hujan.' : 'Payung dipakai saat hujan.'); return; }
    item.classList.add('locked');
    target.querySelector('.ktb-kosong').replaceWith(item);
    ctx.sound.tap();
    if (--sisa) return;
    pesan.ok('Aturannya lengkap. Jika hari hujan, bawa payung. Jika tidak, pakai topi.');
    next(2800);
  });
  wrap.append(tanya('Aturan untuk berangkat sekolah ini belum lengkap. Benda apa yang kamu pakai? Seret topi dan payung ke kotak yang benar.'), papan, pesan.node);
}

function pakaiAturan(wrap, ctx, next) {
  const hujan = ctx.rand.next() < 0.5;
  choice(wrap, {
    prompt: `Aturan Salsa berbunyi "Jika hari hujan, bawa payung. Jika tidak, pakai topi." Hari ini ${hujan ? 'turun hujan' : 'cuacanya cerah'}. Benda apa yang dipakai Salsa? Ketuk jawabanmu.`,
    subject: el('span', { class: 'ktb-besar' }, hujan ? '🌧️' : '☀️'), ctx, onRight: () => next(), columns: 2,
    options: [{ icon: '☂️', label: 'payung', correct: hujan }, { icon: '🧢', label: 'topi', correct: !hujan }],
  });
}

export default {
  id: 'paud-27-kotor-bersih',
  title: 'Kotor atau Bersih?',
  topic: 'Jika dan jika tidak',
  jenjang: 'paud',
  age: '4–6 tahun',
  icon: '🧺',
  source: null,
  rounds: 5,
  maxPlayers: 4,
  goal: 'Anak menjalankan aturan "jika" dan "jika tidak" untuk memilah benda, lalu melengkapi aturan yang belum selesai.',
  create: ronde('kotor-bersih', [baju, mainan, lengkapi, warna, pakaiAturan]),
};
