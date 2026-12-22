// Sandal yang Tertukar — PAUD (4–6 tahun), mencocokkan ciri.
// Match slippers by colour, size and picture, and find the one with no pair.

import { el, choice, gb, kabar, kartu, nomor, ronde, shake, skala, tanya } from './paud-kit.js';

// [warna, gambar, panjang]; the drawing is 150 units long.
const buat = (w, m, L) => ({ w, m, L });
const sandal = (s, kaki) => skala(gb(`sandal-${s.w}${s.m ? `-${s.m}` : ''}-${kaki}`, 'sandal'), s.L / 150);
const BESAR = 150, SEDANG = 122, KECIL = 94;
const MODEL = [['merah', null], ['biru', 'bintang'], ['biru', 'bunga'], ['biru', 'garis'], ['hijau', 'bunga']];

// Which features differ, as a sentence.
function beda(a, b) {
  const d = [];
  if (a.w !== b.w) d.push('warnanya');
  if (a.m !== b.m) d.push('gambarnya');
  if (a.L !== b.L) d.push('ukurannya');
  if (!d.length) return null;
  const teks = d.length === 1 ? d[0] : `${d.slice(0, -1).join(', ')} dan ${d.at(-1)}`;
  return `Kedua sandal ini tidak sepasang, karena ${teks} berbeda.`;
}

// `susun(ctx)` returns rows of {s, kaki, tanda}; `sendiri` asks for the lone
// slipper once every pair is on the rack.
function cocokkan(susun, prompt, sendiri = false) {
  return (wrap, ctx, next) => {
    const deret = susun(ctx);
    const semua = deret.flat();
    const pesan = kabar();
    const rak = el('div', { class: 'sdl-rak' });
    let pilih = null;
    let sisa = semua.length;
    const papan = el('div', { class: `sdl-papan ${sendiri ? 'serak' : ''}` }, deret.map((baris) => el('div', { class: 'sdl-baris' }, baris.map((x, i) => {
      const b = kartu(sandal(x.s, x.kaki), null, () => ketuk(x), 'sdl');
      b.prepend(nomor(x.tanda));
      if (sendiri) b.style.setProperty('--miring', `${[-14, 10, -8, 16, 12, -9, 14][i % 7]}deg`);
      x.node = b;
      return b;
    }))));
    function ketuk(x) {
      if (x.hilang) return;
      if (sendiri && sisa === 1) {
        x.node.classList.add('benar');
        pesan.ok('Benar. Sandal ini belum memiliki pasangan di teras.');
        next(2600);
        return;
      }
      if (!pilih) { pilih = x; x.node.classList.add('pilih'); ctx.sound.tap(); return; }
      const a = pilih;
      a.node.classList.remove('pilih');
      pilih = null;
      if (a === x) return;
      const salah = beda(a.s, x.s);
      if (salah) {
        ctx.mistake();
        shake(a.node);
        shake(x.node);
        pesan.salah(salah);
        return;
      }
      for (const y of [a, x]) { y.hilang = true; y.node.classList.add('kosong'); y.node.disabled = true; }
      rak.append(el('span', { class: 'sdl-pasang' }, sandal(a.s, 'kiri'), sandal(a.s, 'kanan')));
      sisa -= 2;
      ctx.sound.tap();
      if (sisa === 0) { pesan.ok('Semua sandal sudah menemukan pasangannya.'); next(2200); }
      else if (sisa === 1) pesan.info('Masih ada satu sandal di teras. Ketuk sandal yang tidak memiliki pasangan itu.');
      else pesan.info('Cocok. Warna, ukuran, dan gambarnya sama.');
    }
    wrap.append(tanya(prompt), papan, el('div', { class: 'sdl-bawah' }, el('b', null, 'Rak sandal'), rak), pesan.node);
  };
}

const SOAL_1 = () => {
  const atas = [buat('merah', null, BESAR), buat('biru', 'bintang', SEDANG), buat('merah', null, KECIL), buat('biru', 'bunga', SEDANG)];
  const bawah = [atas[2], atas[3], atas[0], atas[1]];
  return [atas.map((s, i) => ({ s, kaki: 'kiri', tanda: i + 1 })), bawah.map((s, i) => ({ s, kaki: 'kanan', tanda: 'ABCD'[i] }))];
};
const SOAL_2 = () => [[
  ['merah', null, BESAR, 'kiri'], ['biru', 'garis', SEDANG, 'kiri'], ['hijau', 'bunga', SEDANG, 'kanan'], ['biru', 'bintang', KECIL, 'kiri'],
  ['hijau', 'bunga', SEDANG, 'kiri'], ['merah', null, BESAR, 'kanan'], ['biru', 'garis', SEDANG, 'kanan'],
].map(([w, m, L, kaki], i) => ({ s: buat(w, m, L), kaki, tanda: i + 1 }))];

// Three random pairs and one slipper that only differs in size from a pair.
function acak(ctx) {
  const m = ctx.rand.shuffle(MODEL).slice(0, 3).map(([w, g]) => buat(w, g, ctx.rand.pick([BESAR, KECIL])));
  const lebih = { ...m[0], L: m[0].L === BESAR ? KECIL : BESAR };
  const isi = [...m.flatMap((s) => [{ s, kaki: 'kiri' }, { s, kaki: 'kanan' }]), { s: lebih, kaki: 'kiri' }];
  return [ctx.rand.shuffle(isi).map((x, i) => ({ ...x, tanda: i + 1 }))];
}

function pasangan(wrap, ctx, next) {
  const s = buat('biru', ctx.rand.pick(['bintang', 'bunga', 'garis']), BESAR);
  const lain = ['bintang', 'bunga', 'garis'].filter((m) => m !== s.m);
  const pilihan = [s, { ...s, L: KECIL }, { ...s, m: lain[0] }, { ...s, m: lain[1], L: KECIL }];
  choice(wrap, {
    prompt: 'Bayu memegang sandal ini. Periksa warna, ukuran, dan gambarnya. Mana pasangannya? Ketuk pasangannya.',
    subject: el('div', { class: 'sdl-contoh' }, sandal(s, 'kiri')),
    ctx, onRight: () => next(), columns: 4,
    options: ctx.rand.shuffle(pilihan.map((p, i) => ({ icon: el('span', { class: 'sdl-pilih' }, sandal(p, 'kanan')), correct: i === 0 }))),
  });
}

export default {
  id: 'paud-14-sandal-tertukar',
  title: 'Sandal yang Tertukar',
  topic: 'Mencocokkan ciri',
  jenjang: 'paud',
  age: '4–6 tahun',
  icon: '🩴',
  source: null,
  rounds: 4,
  maxPlayers: 4,
  goal: 'Anak mencocokkan dua benda dengan memeriksa warna, ukuran, dan gambarnya. Anak juga menemukan benda yang tidak memiliki pasangan.',
  create: ronde('sandal-tertukar', [
    cocokkan(SOAL_1, 'Ketuk satu sandal di atas, lalu ketuk pasangannya di bawah. Periksa warna, ukuran, dan gambarnya.'),
    cocokkan(SOAL_2, 'Ketuk dua sandal yang sepasang. Nanti ada satu sandal yang tidak memiliki pasangan.', true),
    pasangan,
    cocokkan(acak, 'Sandal di teras bertambah. Ketuk dua sandal yang sepasang, lalu cari sandal yang sendirian.', true),
  ]),
};
