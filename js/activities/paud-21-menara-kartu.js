// Menara dari Kartu — PAUD (4–6 tahun), menjalankan program.
// Each card is one block; card 1 is the block at the bottom.

import { button, choice, dnd, duaTim, el, gb, kabar, kartu, onTap, ronde, shake, tanya } from './paud-kit.js';

const WARNA = ['merah', 'kuning', 'biru', 'hijau'];
const balok = (w) => gb(w === 'atap' ? 'atap-merah' : `balok-${w}`, 'balok');
const nama = (w) => (w === 'atap' ? 'atap merah' : `balok ${w}`);

const menara = (isi = [], cls = '') => el('div', { class: `mnr-menara ${cls}` }, isi.map((w) => el('span', { class: 'mnr-balok' }, balok(w))));
const jatuh = (m, w) => m.append(el('span', { class: 'mnr-balok jatuh' }, balok(w)));
const program = (isi) => el('div', { class: 'mnr-program' }, isi.map((w, i) => el('span', { class: 'mnr-kartu' }, balok(w), el('i', null, i + 1))));

function bangun(isi) {
  return (wrap, ctx, next) => {
    const pesan = kabar();
    const m = menara();
    let ke = 0;
    const deret = el('div', { class: 'mnr-program' }, isi.map((w, i) => {
      const b = onTap(el('button', { class: 'mnr-kartu', type: 'button' }, balok(w), el('i', null, i + 1)), () => {
        if (i < ke) return;
        if (i > ke) { ctx.mistake(); shake(b); pesan.salah(`Baca kartunya berurutan. Sekarang giliran kartu nomor ${ke + 1}.`); return; }
        ke++;
        b.classList.add('sudah');
        jatuh(m, w);
        ctx.sound.stomp();
        if (ke < isi.length) { pesan.info(`Kartu nomor ${i + 1} menaruh balok ${w}.`); return; }
        pesan.ok('Program selesai dan menaranya sudah jadi!');
        next(2200);
      });
      return b;
    }));
    wrap.append(tanya('Ketuk kartu program satu per satu, mulai dari nomor 1. Kartu nomor 1 adalah balok yang paling bawah.'),
      el('div', { class: 'pk-dua' }, deret, el('div', { class: 'mnr-alas' }, m)), pesan.node);
  };
}

function cocok(pilih) {
  return (wrap, ctx, next) => {
    const { isi, lain } = pilih(ctx);
    choice(wrap, {
      prompt: 'Baca program ini dari kartu nomor 1. Menara mana yang cocok dengan programnya? Ketuk menara itu.',
      subject: program(isi),
      ctx, onRight: () => next(), columns: 3,
      options: ctx.rand.shuffle([isi, ...lain].map((x) => ({ icon: menara(x, 'kecil'), correct: x === isi }))).map((o, i) => ({ ...o, label: 'ABC'[i] })),
    });
  };
}

// Program slots that take block cards by drag or tap; `jalankan(isi)` gets
// the cards once every slot is filled.
function penyusun(n, pilihan, ctx, jalankan, label = '▶ Jalankan program') {
  const isi = Array(n).fill(null);
  const slot = isi.map((_, i) => el('div', { class: 'mnr-kartu kosong', 'data-drop': i }, el('i', null, i + 1)));
  const kartuBalok = pilihan.map((w) => el('div', { class: 'mnr-kartu ambil', 'data-drag': '', 'data-w': w }, balok(w)));
  const node = el('div', { class: 'mnr-susun' }, el('div', { class: 'mnr-program' }, slot), el('div', { class: 'mnr-program baki' }, kartuBalok),
    button(label, () => {
      if (isi.includes(null)) { shake(slot[isi.indexOf(null)]); return; }
      jalankan(isi.slice());
    }, 'primary'));
  dnd(node, (item, target) => {
    const i = Number(target.dataset.drop);
    isi[i] = item.dataset.w;
    slot[i].replaceChildren(balok(isi[i]), el('i', null, i + 1));
    slot[i].classList.remove('kosong');
    ctx.sound.tap();
  });
  return { node, slot };
}

function jalankanDi(m, isi, ctx, done) {
  m.replaceChildren();
  isi.forEach((w, i) => setTimeout(() => { jatuh(m, w); ctx.sound.stomp(); }, i * 550));
  setTimeout(done, isi.length * 550 + 300);
}

function tulis(pilih) {
  return (wrap, ctx, next) => {
    const isi = pilih(ctx);
    const pesan = kabar();
    const hasil = menara();
    let sibuk = false;
    const p = penyusun(isi.length, [...WARNA, 'atap'], ctx, (coba) => {
      if (sibuk) return;
      sibuk = true;
      pesan.hapus();
      jalankanDi(hasil, coba, ctx, () => {
        const beda = coba.findIndex((w, i) => w !== isi[i]);
        if (beda < 0) { pesan.ok('Kedua menara sama. Programmu benar!'); next(2200); return; }
        ctx.mistake();
        sibuk = false;
        shake(p.slot[beda]);
        pesan.salah(`Kedua menara berbeda di balok ke-${beda + 1} dari bawah. Ganti kartu nomor ${beda + 1}.`);
      });
    });
    wrap.append(tanya('Buat program untuk menara di kiri. Seret kartu balok ke kotak program, mulai dari balok yang paling bawah. Lalu, ketuk "Jalankan program".'),
      el('div', { class: 'pk-dua' }, el('div', { class: 'mnr-alas' }, menara(isi), el('b', null, 'contoh')), p.node, el('div', { class: 'mnr-alas' }, hasil, el('b', null, 'hasil programmu'))), pesan.node);
  };
}

const tukang = duaTim('menara-kartu', {
  tirai: false,
  sembunyi(wrap, t) {
    const isi = [];
    const pesan = kabar();
    const m = menara();
    wrap.append(tanya(`${t.a}, bangun menara dari tiga sampai lima balok. Ketuk balok yang kalian inginkan, mulai dari yang paling bawah.`),
      el('div', { class: 'pk-dua' }, el('div', { class: 'mnr-alas tinggi' }, m), el('div', { class: 'pk-sisi' },
        el('div', { class: 'pk-baris' }, [...WARNA, 'atap'].map((w) => kartu(el('span', { class: 'mnr-pilih' }, balok(w)), nama(w), (b) => {
          if (isi.length === 5) { pesan.info('Menaranya sudah setinggi lima balok.'); return; }
          if (isi.at(-1) === 'atap') { shake(b); pesan.salah('Atap adalah bagian paling atas, jadi tidak ada balok lagi di atasnya.'); return; }
          isi.push(w);
          jatuh(m, w);
          t.ctx.sound.stomp();
        }))),
        el('div', { class: 'row' }, button('Turunkan satu balok', () => { isi.pop(); m.lastChild?.remove(); }, 'ghost'),
          button('Menara selesai', () => { if (isi.length < 3) { pesan.salah('Menaranya minimal tiga balok.'); return; } t.siap(isi.slice()); }, 'primary')))), pesan.node);
  },
  tebak(wrap, t) {
    const isi = t.rahasia;
    const hasil = menara();
    let sudah = false;
    const p = penyusun(isi.length, [...WARNA, 'atap'], t.ctx, (coba) => {
      if (sudah) return;
      sudah = true;
      p.node.querySelector('.btn').remove();
      jalankanDi(hasil, coba, t.ctx, () => {
        const sama = coba.filter((w, i) => w === isi[i]).length;
        t.selesai(sama === isi.length ? 3 : sama >= isi.length - 1 ? 1 : 0, sama === isi.length ? 'Kedua menara sama.' : `Kedua menara sama di ${sama} dari ${isi.length} balok.`);
      });
    });
    wrap.append(tanya(`${t.b}, susun program untuk menara buatan ${t.a}. Seret kartu balok ke kotak program, lalu ketuk "Jalankan program".`),
      el('div', { class: 'pk-dua' }, el('div', { class: 'mnr-alas tinggi' }, menara(isi), el('b', null, `menara ${t.a}`)), p.node, el('div', { class: 'mnr-alas tinggi' }, hasil, el('b', null, 'hasil program'))));
  },
});

const acak = (ctx, n) => { const a = []; while (a.length < n) { const w = ctx.rand.pick(WARNA); if (w !== a.at(-1)) a.push(w); } return a; };
const tukar = (a, i, j) => { const b = a.slice(); [b[i], b[j]] = [b[j], b[i]]; return b; };

export default {
  id: 'paud-21-menara-kartu',
  title: 'Menara dari Kartu',
  topic: 'Menjalankan program',
  jenjang: 'paud',
  age: '4–6 tahun',
  icon: '🧱',
  source: null,
  rounds: 5,
  maxPlayers: 4,
  goal: 'Anak membaca program kartu dari awal sampai akhir untuk membangun menara. Anak juga menulis program untuk menara yang sudah jadi.',
  extraModes: [
    { id: 'tukang', icon: '👷', label: 'Tukang Bangunan', desc: 'Satu tim membangun menara. Tim lain menyusun programnya, lalu kedua menara dibandingkan.', create: tukang },
  ],
  create: ronde('menara-kartu', [
    bangun(['merah', 'kuning', 'biru', 'merah']),
    cocok(() => ({ isi: ['biru', 'merah', 'kuning'], lain: [['kuning', 'merah', 'biru'], ['biru', 'kuning', 'merah']] })),
    tulis(() => ['biru', 'kuning', 'atap']),
    cocok((ctx) => { const isi = ctx.rand.shuffle(WARNA); return { isi, lain: [isi.slice().reverse(), tukar(isi, 1, 2)] }; }),
    tulis((ctx) => acak(ctx, 4)),
  ]),
};
