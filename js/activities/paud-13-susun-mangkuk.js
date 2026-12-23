// Menyusun Mangkuk — PAUD (4–6 tahun), mengurutkan.
// Order bowls from the largest, find the gap for the bowl that was left out,
// and see the bowls stack once the order is right.

import { el, choice, dnd, gb, kabar, kartu, ronde, shake, skala, tanya } from './paud-kit.js';

const UKURAN = [1, 0.84, 0.68, 0.52, 0.38];
const WARNA = ['merah', 'kuning', 'biru', 'hijau', 'ungu', 'oranye'];
const mangkuk = (warna, s) => skala(gb(`mangkuk-${warna}`, 'mangkuk'), s);

// Smaller bowls sit inside larger ones, so the smallest is drawn first.
function tumpuk(daftar) {
  return el('div', { class: 'mgk-tumpuk' }, daftar.slice().sort((a, b) => b.r - a.r).map((m) => mangkuk(m.w, UKURAN[m.r - 1])));
}

// `daftar` holds {w: colour, r: rank}, rank 1 is the largest.
function urutkan(daftar, prompt) {
  return (wrap, ctx, next) => {
    const semua = daftar(ctx);
    const pesan = kabar();
    let ke = 1;
    const baris = el('div', { class: 'mgk-baris' }, semua.map((m) => {
      const no = el('span', { class: 'mgk-kotak' });
      const b = kartu(mangkuk(m.w, UKURAN[m.r - 1]), null, () => {
        if (no.textContent) return;
        if (m.r !== ke) {
          ctx.mistake();
          shake(b);
          pesan.salah('Masih ada mangkuk yang lebih besar daripada mangkuk ini.');
          return;
        }
        no.textContent = ke++;
        b.classList.add('sudah');
        ctx.sound.tap();
        if (ke <= semua.length) { pesan.info('Benar. Sekarang, cari mangkuk yang paling besar dari sisanya.'); return; }
        pesan.ok('Urutannya benar, jadi semua mangkuk bisa ditumpuk menjadi satu.');
        setTimeout(() => baris.replaceChildren(tumpuk(semua)), 900);
        next(3400);
      }, 'mgk');
      return el('div', { class: 'mgk-tempat' }, b, no);
    }));
    wrap.append(tanya(prompt), baris, pesan.node);
  };
}

const SOAL_1 = [['merah', 3], ['kuning', 5], ['biru', 1], ['hijau', 4], ['ungu', 2]].map(([w, r]) => ({ w, r }));
const acakWarna = (ctx) => {
  const w = ctx.rand.shuffle(WARNA);
  return ctx.rand.shuffle([1, 2, 3, 4, 5]).map((r, i) => ({ w: w[i], r }));
};

// Four bowls stand in order; one was left behind. Drag it to gap A, B or C.
function celah(pilih) {
  return (wrap, ctx, next) => {
    const { r, barisan, sisa } = pilih(ctx);
    const jajar = [1, 2, 3, 4, 5].filter((x) => x !== r);
    const pesan = kabar();
    const lepas = el('div', { class: 'mgk-lepas', 'data-drag': '' }, mangkuk(sisa, UKURAN[r - 1]));
    const isi = [];
    jajar.forEach((x, i) => {
      isi.push(el('div', { class: 'mgk-diam' }, mangkuk(barisan, UKURAN[x - 1])));
      if (i < 3) isi.push(el('div', { class: 'mgk-celah', 'data-drop': i }, el('span', { class: 'mgk-lubang' }), el('b', null, 'ABC'[i])));
    });
    const papan = el('div', { class: 'mgk-papan' }, el('div', { class: 'mgk-sisa' }, lepas), el('div', { class: 'mgk-baris rapat' }, isi));
    dnd(papan, (item, target) => {
      const i = Number(target.dataset.drop);
      if (jajar[i] < r && r < jajar[i + 1]) {
        target.querySelector('.mgk-lubang').replaceWith(lepas);
        lepas.classList.add('locked');
        ctx.sound.tap();
        pesan.ok('Tepat. Sekarang, semua mangkuk urut dan bisa ditumpuk.');
        setTimeout(() => papan.replaceChildren(tumpuk([1, 2, 3, 4, 5].map((x) => ({ w: x === r ? sisa : barisan, r: x })))), 1100);
        next(3600);
        return;
      }
      ctx.mistake();
      shake(lepas);
      pesan.salah(jajar[i] > r ? `Mangkuk ini lebih besar daripada mangkuk di kiri celah ${'ABC'[i]}.` : `Mangkuk ini lebih kecil daripada mangkuk di kanan celah ${'ABC'[i]}.`);
    });
    wrap.append(tanya('Satu mangkuk tertinggal. Bandingkan ukurannya dengan mangkuk di kiri dan di kanan setiap celah. Seret mangkuk itu ke celah A, B, atau C.'), papan, pesan.node);
  };
}

function banding(arah) {
  return (wrap, ctx, next) => {
    const [contoh, ...lain] = ctx.rand.shuffle(WARNA);
    const besar = arah === 'besar';
    const ukur = besar ? [0.95, 0.44, 0.34] : [0.4, 0.85, 1];
    choice(wrap, {
      prompt: `Ini mangkuk ${contoh}. Mangkuk mana yang lebih ${arah} daripada mangkuk ${contoh}? Ketuk mangkuk itu.`,
      subject: el('div', { class: 'mgk-contoh' }, mangkuk(contoh, 0.64)),
      ctx, onRight: () => next(), columns: 3,
      options: ctx.rand.shuffle(ukur.map((s, i) => ({ icon: el('span', { class: 'mgk-pilih' }, mangkuk(lain[i], s)), label: lain[i], correct: i === 0 }))),
    });
  };
}

export default {
  id: 'paud-13-susun-mangkuk',
  title: 'Menyusun Mangkuk',
  topic: 'Mengurutkan',
  jenjang: 'paud',
  age: '4–6 tahun',
  icon: '🥣',
  source: null,
  rounds: 6,
  maxPlayers: 4,
  goal: 'Anak membandingkan ukuran benda, lalu mengurutkan benda itu dari yang paling besar sampai yang paling kecil.',
  create: ronde('susun-mangkuk', [
    urutkan(() => SOAL_1, 'Ketuk mangkuk satu per satu. Mulailah dari mangkuk yang paling besar sampai yang paling kecil.'),
    celah(() => ({ r: 3, barisan: 'biru', sisa: 'oranye' })),
    banding('besar'),
    banding('kecil'),
    urutkan(acakWarna, 'Warna mangkuknya sekarang berbeda. Ketuk mangkuk dari yang paling besar sampai yang paling kecil.'),
    celah((ctx) => { const [barisan, sisa] = ctx.rand.shuffle(WARNA); return { r: ctx.rand.pick([2, 4]), barisan, sisa }; }),
  ]),
};
