// Di Mana Oyen? — PAUD (4–6 tahun), kata letak.
// Find the cat from position words, strike out places that do not fit, and
// hide the cat for the other team.

import { choice, duaTim, el, gb, kabar, kartu, nomor, pengeras, bacakan, ronde, shake, tanya } from './paud-kit.js';

const LETAK = ['atas-meja', 'bawah-meja', 'samping-meja', 'atas-kardus', 'dalam-kardus', 'samping-kardus', 'atas-kursi', 'bawah-kursi', 'samping-kursi'];
const KATA = { atas: 'di atas', bawah: 'di bawah', dalam: 'di dalam', samping: 'di samping' };
const IKON = { atas: '⬆️', bawah: '⬇️', dalam: '📥', samping: '↔️' };
const pecah = (k) => k.split('-');
const kalimat = (k) => `Oyen ada ${KATA[pecah(k)[0]]} ${pecah(k)[1]}.`;
const adegan = (k) => el('span', { class: 'oyn-adegan' }, gb(`oyen-${k}`));

function dengar(pilih) {
  return (wrap, ctx, next) => {
    const { benar, lain } = pilih(ctx);
    choice(wrap, {
      prompt: 'Dengarkan petunjuknya, lalu ketuk gambar yang cocok.',
      subject: pengeras(kalimat(benar), ctx.sound),
      ctx, columns: 3,
      onRight: () => { bacakan('Benar, ini Oyen!', ctx.sound); next(); },
      options: ctx.rand.shuffle([benar, ...lain].map((k) => ({ icon: adegan(k), correct: k === benar }))),
    });
  };
}

const TEMPAT = [
  { teks: 'di atas pagar', cls: 'pagar', gambar: ['pagar'], cocok: [false, false] },
  { teks: 'di dalam keranjang', cls: 'keranjang', gambar: ['keranjang'], cocok: [false, false] },
  { teks: 'di samping ember biru', cls: 'ember', gambar: ['ember-biru'], cocok: [true, true] },
  { teks: 'di samping pot cokelat', cls: 'pot', gambar: ['pot-cokelat'], cocok: [true, false] },
];
const PETUNJUK = ['Oyen ada di samping sebuah benda.', 'Benda itu berwarna biru.'];

// Two clues in a row; each one rules out places until one is left.
function halaman(wrap, ctx, next) {
  const pesan = kabar();
  const daftar = el('div', { class: 'oyn-petunjuk' });
  let ke = 0;
  const kartuTempat = TEMPAT.map((t, i) => {
    const kucing = el('span', { class: 'oyn-kucing' }, '❓');
    const b = kartu(el('span', { class: `oyn-tempat ${t.cls}` }, t.gambar.map((g) => gb(g)), kucing), t.teks, () => {
      if (b.classList.contains('coret') || ke > 1) return;
      if (t.cocok[ke]) {
        ctx.mistake();
        shake(b);
        pesan.salah(`Tempat ${i + 1} masih cocok dengan petunjuk ${ke + 1}. Jangan dicoret dulu.`);
        return;
      }
      b.classList.add('coret');
      ctx.sound.tap();
      const masih = TEMPAT.filter((x, j) => !x.cocok[ke] && !kartuTempat[j].node.classList.contains('coret'));
      if (masih.length) { pesan.info('Benar. Masih ada tempat lain yang tidak cocok.'); return; }
      ke++;
      if (ke === 1) {
        pesan.info('Sekarang, dengarkan petunjuk kedua.');
        tampil(1);
        return;
      }
      const j = TEMPAT.findIndex((x) => x.cocok[1]);
      kartuTempat[j].kucing.textContent = '🐈';
      kartuTempat[j].node.classList.add('benar');
      pesan.ok('Tinggal satu tempat yang cocok. Oyen ada di samping ember biru!');
      next(3000);
    });
    b.prepend(nomor(i + 1));
    return { node: b, kucing };
  });
  function tampil(i) {
    daftar.append(el('div', { class: 'oyn-baris' }, el('b', null, `Petunjuk ${i + 1}`), pengeras(PETUNJUK[i], ctx.sound)));
  }
  tampil(0);
  wrap.append(tanya('Oyen bersembunyi di salah satu tempat ini. Dengarkan petunjuknya, lalu ketuk tempat yang TIDAK cocok untuk mencoretnya.'),
    daftar, el('div', { class: 'pk-baris' }, kartuTempat.map((k) => k.node)), pesan.node);
}

function sebutkan(wrap, ctx, next) {
  const k = ctx.rand.pick(LETAK);
  const [letak, benda] = pecah(k);
  choice(wrap, {
    prompt: 'Lihat gambarnya. Di mana Oyen? Ketuk kata yang tepat.',
    subject: el('div', { class: 'oyn-besar' }, adegan(k)),
    ctx, onRight: () => { bacakan(kalimat(k), ctx.sound); next(); }, columns: 4,
    options: Object.keys(KATA).map((l) => ({ icon: IKON[l], label: `${KATA[l]} ${benda}`, correct: l === letak })),
  });
}

const acak = (ctx) => {
  const [benar, ...sisa] = ctx.rand.shuffle(LETAK);
  const [l, b] = pecah(benar);
  // One option shares the object and one shares the position word.
  const sama = sisa.filter((k) => pecah(k)[1] === b)[0], mirip = sisa.filter((k) => pecah(k)[0] === l)[0];
  const lain = [...new Set([sama, mirip, ...sisa].filter(Boolean))].slice(0, 2);
  return { benar, lain };
};

// Sembunyikan Oyen: hide the cat, choose the first clue card, let them guess.
const sembunyikan = duaTim('cari-oyen', {
  sembunyi(wrap, t) {
    wrap.append(tanya(`${t.a}, ketuk tempat untuk menyembunyikan Oyen. ${t.b}, tutup mata dulu, ya!`),
      el('div', { class: 'oyn-kisi' }, LETAK.map((k) => kartu(adegan(k), null, () => {
        const [letak, benda] = pecah(k);
        wrap.replaceChildren(tanya(`Oyen bersembunyi ${KATA[letak]} ${benda}. ${t.a}, pilih kartu petunjuk yang dibuka lebih dulu.`),
          el('div', { class: 'oyn-besar' }, adegan(k)),
          el('div', { class: 'pk-baris' },
            kartu(el('span', { class: 'oyn-ikon' }, IKON[letak]), KATA[letak], () => t.siap({ k, petunjuk: [`Oyen ada ${KATA[letak]} sebuah benda.`, `Benda itu adalah ${benda}.`] })),
            kartu(el('span', { class: 'oyn-ikon' }, gb(benda)), benda, () => t.siap({ k, petunjuk: [`Oyen ada di dekat ${benda}.`, `Oyen ada ${KATA[letak]} ${benda} itu.`] }))));
      }))));
  },
  tebak(wrap, t) {
    const pesan = kabar();
    const { k, petunjuk } = t.rahasia;
    const daftar = el('div', { class: 'oyn-petunjuk' });
    const tampil = (i) => { daftar.append(el('div', { class: 'oyn-baris' }, el('b', null, `Petunjuk ${i + 1}`), pengeras(petunjuk[i], t.ctx.sound))); bacakan(petunjuk[i], t.ctx.sound); };
    let coba = 0, selesai = false;
    const semua = LETAK.map((x) => {
      const [letak, benda] = pecah(x);
      const b = kartu(el('span', { class: `oyn-tebak ${letak}` }, gb(benda), el('i', null, '❓')), `${KATA[letak]} ${benda}`, () => {
        if (selesai) return;
        coba++;
        if (x === k) {
          selesai = true;
          b.classList.add('benar');
          b.firstChild.replaceWith(adegan(k));
          t.selesai(Math.max(1, 4 - coba), `Oyen ada ${KATA[letak]} ${benda}!`);
          return;
        }
        b.classList.add('salah');
        b.disabled = true;
        t.ctx.sound.bad();
        if (coba === 1) { pesan.salah('Oyen tidak ada di sana. Petunjuk kedua dibuka.'); tampil(1); } else pesan.salah('Oyen tidak ada di sana. Coba tempat lain.');
      });
      return b;
    });
    wrap.append(tanya(`${t.b}, dengarkan petunjuknya, lalu ketuk tempat Oyen bersembunyi.`), daftar, el('div', { class: 'oyn-kisi' }, semua), pesan.node);
    tampil(0);
  },
});

export default {
  id: 'paud-16-cari-oyen',
  title: 'Di Mana Oyen?',
  topic: 'Kata letak',
  jenjang: 'paud',
  age: '4–6 tahun',
  icon: '🐈',
  source: null,
  rounds: 6,
  maxPlayers: 4,
  goal: 'Anak memakai kata di atas, di bawah, di dalam, dan di samping untuk menemukan suatu benda. Anak juga memakai dua petunjuk secara berurutan.',
  extraModes: [
    { id: 'sembunyi', icon: '🙈', label: 'Sembunyikan Oyen', desc: 'Satu tim menyembunyikan Oyen dan memilih kartu petunjuk. Tim lain menebak tempatnya.', create: sembunyikan },
  ],
  create: ronde('cari-oyen', [
    dengar(() => ({ benar: 'bawah-meja', lain: ['atas-meja', 'samping-meja'] })),
    dengar(() => ({ benar: 'dalam-kardus', lain: ['samping-kardus', 'atas-kardus'] })),
    dengar(() => ({ benar: 'atas-kursi', lain: ['samping-kursi', 'bawah-kursi'] })),
    halaman, sebutkan, dengar(acak),
  ]),
};
