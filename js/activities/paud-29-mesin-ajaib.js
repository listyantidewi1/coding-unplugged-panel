// Mesin Ajaib — PAUD (4–6 tahun), masukan, aturan, dan keluaran.
// Feed things into the machine, watch what comes out, and find its rule.

import { dnd, duaTim, el, gb, kabar, kartu, ronde, shake, skala, tanya } from './paud-kit.js';

// A thing is {j: kind, w: colour, n: count, besar}. Shapes are book drawings.
const EMOJI = { apel: '🍎', ikan: '🐟', bola: '⚽', bunga: '🌼' };
const WARNA = { merah: 'merah', biru: 'biru', kuning: 'kuning', putih: 'putih' };
const BENTUK = { bulat: 'lingkaran', segitiga: 'segitiga', persegi: 'persegi', bintang: 'bintang' };

function gambar({ j, w, n = 1, besar }) {
  const satu = () => (EMOJI[j] ? el('i', { class: 'msn-emoji' }, EMOJI[j]) : skala(gb(`${w}-${j}`), besar ? 1.5 : 1));
  return el('span', { class: `msn-benda ${besar ? 'besar' : ''}`, 'data-n': n }, Array.from({ length: n }, satu));
}
const nama = ({ j, w, n = 1, besar }) => [n > 1 ? `${n}` : '', EMOJI[j] ? j : `${BENTUK[j]} ${WARNA[w]}`, besar ? 'besar' : ''].filter(Boolean).join(' ');
const sama = (a, b) => a.j === b.j && a.w === b.w && (a.n ?? 1) === (b.n ?? 1) && !a.besar === !b.besar;

const ATURAN = {
  tambah: { f: (x) => ({ ...x, n: (x.n ?? 1) + 1 }), teks: 'menambah satu benda', dari: { j: 'bulat', w: 'biru', n: 1 } },
  besar: { f: (x) => ({ ...x, besar: true }), teks: 'membuat benda menjadi besar', dari: { j: 'bulat', w: 'biru' } },
  merah: { f: (x) => ({ ...x, w: 'merah' }), teks: 'mengubah warna menjadi merah', dari: { j: 'bulat', w: 'biru' } },
  bintang: { f: (x) => ({ ...x, j: 'bintang' }), teks: 'mengubah bentuk menjadi bintang', dari: { j: 'bulat', w: 'biru' } },
};

const contoh = (aturan) => el('span', { class: 'msn-contoh' }, gambar(ATURAN[aturan].dari), el('i', { class: 'msn-panah' }, '➡️'), gambar(ATURAN[aturan].f(ATURAN[aturan].dari)));

// The machine with its input things. masuk(x) returns the thing that comes out.
function mesin(benda, masuk, sesudah) {
  const keluar = el('span', { class: 'msn-keluar' });
  const kotak = el('div', { class: 'msn-mesin', 'data-drop': 'mesin' }, gb('mesin'));
  const catatan = el('div', { class: 'msn-catatan' });
  const rak = el('div', { class: 'msn-rak' }, benda.map((x, i) => el('div', { class: 'msn-masukan', 'data-drag': '', 'data-i': i }, gambar(x))));
  const node = el('div', { class: 'msn-papan' }, el('div', { class: 'msn-alur' }, rak, kotak, keluar), catatan);
  let sibuk = false;
  dnd(node, (item) => {
    if (sibuk) return;
    sibuk = true;
    const x = benda[Number(item.dataset.i)];
    const hasil = masuk(x);
    item.classList.add('locked', 'habis');
    keluar.replaceChildren();
    kotak.classList.add('jalan');
    setTimeout(() => {
      kotak.classList.remove('jalan');
      sibuk = false;
      keluar.replaceChildren(gambar(hasil));
      catatan.append(el('div', { class: 'msn-baris' }, gambar(x), el('i', { class: 'msn-panah' }, '➡️'), gambar(hasil)));
      sesudah(x, hasil, catatan.childElementCount);
    }, 900);
  });
  return { node, catatan };
}

function babak(pilih) {
  return (wrap, ctx, next) => {
    const { aturan, coba, uji, lain, salah } = pilih(ctx);
    const a = ATURAN[aturan];
    const pesan = kabar();
    let selesai = false;
    const teks = tanya('Seret setiap benda ke dalam mesin. Perhatikan benda yang masuk dan benda yang keluar.');
    const bawah = el('div', { class: 'msn-bawah' });
    const m = mesin(coba, (x) => { ctx.sound.dug(); return a.f(x); }, (x, hasil, ke) => {
      ctx.sound.good();
      pesan.info(`Masuk ${nama(x)}, keluar ${nama(hasil)}.`);
      if (ke < coba.length) return;
      teks.textContent = 'Mesin selalu memakai aturan yang sama. Jika benda ini masuk, apa yang keluar? Ketuk jawabanmu.';
      m.node.firstChild.remove();
      const benar = a.f(uji);
      const kotak = el('span', { class: 'msn-tanya' }, '?');
      m.catatan.append(el('div', { class: 'msn-baris uji' }, gambar(uji), el('i', { class: 'msn-panah' }, '➡️'), kotak));
      bawah.append(el('div', { class: 'pk-baris' }, ctx.rand.shuffle([benar, ...lain]).map((o) => kartu(gambar(o), null, (b) => {
        if (selesai) return;
        if (!sama(o, benar)) { ctx.mistake(); b.disabled = true; shake(b); pesan.salah(salah); return; }
        selesai = true;
        b.classList.add('benar');
        kotak.replaceWith(gambar(benar));
        pesan.ok(`Benar. Aturan mesin ini adalah ${a.teks}.`);
        next(2600);
      }, 'msn-pilih'))));
    });
    wrap.append(teks, m.node, bawah, pesan.node);
  };
}

const RAK = [{ j: 'bulat', w: 'biru' }, { j: 'persegi', w: 'kuning' }, { j: 'segitiga', w: 'biru', n: 2 }];
const kartuAturan = (onPilih) => el('div', { class: 'pk-baris' }, Object.keys(ATURAN).map((k) => kartu(contoh(k), ATURAN[k].teks, (b) => onPilih(k, b), 'msn-aturan')));

const tebakMesin = duaTim('mesin-ajaib', {
  sembunyi(wrap, t) {
    wrap.append(tanya(`${t.a}, pilih satu aturan untuk mesin. ${t.b}, tutup mata dulu, ya!`), kartuAturan((k) => t.siap(k)));
  },
  tebak(wrap, t) {
    const pesan = kabar();
    let coba = 0, selesai = false;
    const m = mesin(RAK, (x) => { t.ctx.sound.dug(); return ATURAN[t.rahasia].f(x); }, () => t.ctx.sound.good());
    wrap.append(tanya(`${t.b}, seret benda ke dalam mesin satu per satu. Lalu, ketuk aturan yang dipakai mesin itu.`), m.node, kartuAturan((k, b) => {
      if (selesai || b.disabled) return;
      if (!m.catatan.childElementCount) { pesan.info('Masukkan dulu satu benda ke dalam mesin.'); return; }
      coba++;
      if (k !== t.rahasia) { b.disabled = true; t.ctx.sound.bad(); shake(b); pesan.salah('Bukan aturan itu. Bandingkan lagi benda yang masuk dan benda yang keluar.'); return; }
      selesai = true;
      b.classList.add('benar');
      pesan.hapus();
      t.selesai(Math.max(0, 4 - coba), `Benar, aturannya adalah ${ATURAN[k].teks}.`);
    }), pesan.node);
  },
});

export default {
  id: 'paud-29-mesin-ajaib',
  title: 'Mesin Ajaib',
  topic: 'Masukan, aturan, keluaran',
  jenjang: 'paud',
  age: '4–6 tahun',
  icon: '⚙️',
  source: null,
  rounds: 5,
  maxPlayers: 4,
  goal: 'Anak membandingkan benda yang masuk dan benda yang keluar dari mesin, lalu menebak aturan mesin itu.',
  extraModes: [
    { id: 'tebak', icon: '🤫', label: 'Tebak Mesin', desc: 'Satu tim memilih aturan mesin diam-diam. Tim lain memasukkan benda ke dalam mesin, lalu menebak aturannya.', create: tebakMesin },
  ],
  create: ronde('mesin-ajaib', [
    babak(() => ({ aturan: 'tambah', coba: [{ j: 'apel', n: 1 }, { j: 'apel', n: 2 }], uji: { j: 'apel', n: 3 }, lain: [{ j: 'apel', n: 3 }, { j: 'apel', n: 6 }], salah: 'Hitung lagi. Satu apel menjadi dua apel, dan dua apel menjadi tiga apel.' })),
    babak(() => ({ aturan: 'besar', coba: [{ j: 'bola' }, { j: 'bintang', w: 'kuning' }], uji: { j: 'ikan' }, lain: [{ j: 'ikan' }, { j: 'bintang', w: 'kuning', besar: true }], salah: 'Bendanya tetap sama, tetapi ukurannya berubah.' })),
    babak(() => ({ aturan: 'merah', coba: [{ j: 'bulat', w: 'putih' }, { j: 'segitiga', w: 'putih' }], uji: { j: 'persegi', w: 'putih' }, lain: [{ j: 'persegi', w: 'biru' }, { j: 'bulat', w: 'merah' }], salah: 'Bentuknya tetap sama, tetapi warnanya berubah menjadi merah.' })),
    babak((ctx) => {
      const [a, b, c] = ctx.rand.shuffle(['merah', 'biru', 'kuning']);
      return { aturan: 'bintang', coba: [{ j: 'bulat', w: a }, { j: 'persegi', w: b }], uji: { j: 'segitiga', w: c }, lain: [{ j: 'segitiga', w: c }, { j: 'bintang', w: a }], salah: 'Warnanya tetap sama, tetapi bentuknya berubah menjadi bintang.' };
    }),
    babak((ctx) => {
      const j = ctx.rand.shuffle(['bulat', 'persegi', 'segitiga']), w = ctx.rand.shuffle(['merah', 'biru', 'kuning']);
      const uji = { j: j[2], w: w[2], n: 3 };
      return { aturan: 'tambah', coba: [{ j: j[0], w: w[0], n: 2 }, { j: j[1], w: w[1], n: 1 }], uji, lain: [{ ...uji }, { ...uji, n: 2 }], salah: 'Hitung lagi benda yang masuk dan benda yang keluar pada dua contoh itu.' };
    }),
  ]),
};
