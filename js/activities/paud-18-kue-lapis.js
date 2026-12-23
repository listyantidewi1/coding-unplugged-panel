// Kue Lapis Nenek — PAUD (4–6 tahun), pola tiga warna.
// Continue the colour pattern from the bottom, guess layers under a napkin,
// and bake a secret cake for the other team.

import { button, duaTim, el, gb, kabar, onTap, ronde, shake, tanya } from './paud-kit.js';

const WARNA = { merah: '#e15759', putih: '#fffdf5', hijau: '#59a14f', kuning: '#f2c14e', cokelat: '#9c6b3f' };

// The cake grows upwards; layer 1 is at the bottom. Entries: a colour, null
// (empty) or {tutup: colour}.
function kue(lapis, onLapis) {
  const node = el('div', { class: 'kue' });
  const baris = lapis.map((_, i) => {
    const l = el('div', { class: 'kue-baris' });
    if (onLapis) onTap(l, () => onLapis(i, l));
    return l;
  });
  const gambar = () => baris.forEach((l, i) => {
    const w = lapis[i];
    l.className = `kue-baris ${w === null ? 'kosong' : w.tutup ? 'tutup' : ''}`;
    l.style.setProperty('--warna', w === null || w.tutup ? '' : WARNA[w]);
    l.replaceChildren(el('b', null, i + 1));
  });
  node.append(el('div', { class: 'kue-badan' }, baris), el('div', { class: 'kue-piring' }));
  gambar();
  return { node, baris, gambar };
}

function pilihWarna(daftar, ctx) {
  let kini = null;
  const tombol = daftar.map((w) => {
    const b = onTap(el('button', { class: 'kue-warna', type: 'button' }, el('i', { style: { background: WARNA[w] } }), el('b', null, w)), () => {
      kini = w;
      ctx.sound.tap();
      tombol.forEach((t) => t.classList.toggle('pilih', t === b));
    });
    return b;
  });
  return { node: el('div', { class: 'kue-palet' }, tombol), get: () => kini };
}

const POLA = ['merah', 'putih', 'hijau'];
const ulangPola = (pola, n) => Array.from({ length: n }, (_, i) => pola[i % pola.length]);

function lanjutkan(pilih) {
  return (wrap, ctx, next) => {
    const { pola, jadi, tinggi } = pilih(ctx);
    const kunci = ulangPola(pola, tinggi);
    const isi = kunci.map((w, i) => (i < jadi ? w : null));
    const pesan = kabar();
    const palet = pilihWarna(pola, ctx);
    const k = kue(isi, (i, l) => {
      if (isi[i] !== null) return;
      const w = palet.get();
      if (!w) { shake(palet.node); pesan.info('Ketuk dulu satu warna adonan.'); return; }
      if (w !== kunci[i]) { ctx.mistake(); shake(l); pesan.salah('Belum tepat. Baca warnanya dari bawah, lalu cari polanya.'); return; }
      isi[i] = w;
      ctx.sound.tap();
      k.gambar();
      if (isi.includes(null)) { pesan.info(`Benar, lapisan ke-${i + 1} berwarna ${w}.`); return; }
      pesan.ok(`Kue lapisnya jadi! Polanya ${pola.join(', ')}, lalu berulang lagi.`);
      next(2600);
    });
    wrap.append(tanya('Baca warna kue dari bawah. Ketuk satu warna, lalu ketuk lapisan kosong untuk melanjutkan polanya.'), el('div', { class: 'pk-dua' }, k.node, palet.node), pesan.node);
  };
}

const serbet = () => el('div', { class: 'kue-serbet' }, gb('serbet'));

// Two layers are under a napkin. Fill in the answer boxes, then it lifts.
function tertutup(pilih) {
  return (wrap, ctx, next) => {
    const { pola, tinggi, tutup } = pilih(ctx);
    const kunci = ulangPola(pola, tinggi);
    const isi = kunci.map((w, i) => (tutup.includes(i) ? { tutup: w } : w));
    const pesan = kabar();
    const palet = pilihWarna(pola, ctx);
    const k = kue(isi);
    const kain = serbet();
    k.baris[tutup.at(-1)].append(kain);
    let sisa = tutup.length;
    const kotak = tutup.slice().reverse().map((i) => {
      const b = onTap(el('button', { class: 'kue-jawab', type: 'button' }, el('i'), el('b', null, `lapisan ke-${i + 1}`)), () => {
        if (b.classList.contains('benar')) return;
        const w = palet.get();
        if (!w) { shake(palet.node); pesan.info('Ketuk dulu satu warna adonan.'); return; }
        if (w !== kunci[i]) { ctx.mistake(); shake(b); pesan.salah('Belum tepat. Lihat warna di bawah dan di atas serbet.'); return; }
        b.classList.add('benar');
        b.firstChild.style.background = WARNA[w];
        ctx.sound.tap();
        if (--sisa) return;
        kain.classList.add('angkat');
        setTimeout(() => { tutup.forEach((j) => { isi[j] = kunci[j]; }); k.gambar(); pesan.ok('Serbet terangkat. Tebakanmu cocok dengan warna kuenya!'); }, 700);
        next(3200);
      });
      return b;
    });
    wrap.append(tanya(`Serbet menutupi lapisan ke-${tutup[0] + 1} dan lapisan ke-${tutup[1] + 1}. Ketuk satu warna, lalu ketuk kotak jawaban untuk menebak warnanya.`),
      el('div', { class: 'pk-dua' }, k.node, el('div', { class: 'pk-sisi' }, el('div', { class: 'pk-baris' }, kotak), palet.node)), pesan.node);
  };
}

// Own pattern: choose three colours, then bake nine layers with it.
function kueSendiri(wrap, ctx, next) {
  const pesan = kabar();
  const isi = Array(9).fill(null);
  const pola = [];
  const kotak = [0, 1, 2].map((i) => el('span', { class: 'kue-pola' }, i + 1));
  const k = kue(isi);
  const isian = Object.keys(WARNA).map((w) => onTap(el('button', { class: 'kue-warna', type: 'button' }, el('i', { style: { background: WARNA[w] } }), el('b', null, w)), (e) => {
    if (pola.length < 3) {
      if (pola.includes(w)) { shake(e.currentTarget); pesan.info('Warna itu sudah dipakai. Pilih warna yang lain.'); return; }
      kotak[pola.length].style.background = WARNA[w];
      kotak[pola.length].classList.add('isi');
      pola.push(w);
      ctx.sound.tap();
      if (pola.length === 3) pesan.info('Polamu sudah jadi. Sekarang, buat kuenya dari lapisan ke-1 dengan pola itu.');
      return;
    }
    const i = isi.indexOf(null);
    if (i < 0) return;
    if (w !== pola[i % 3]) { ctx.mistake(); shake(e.currentTarget); pesan.salah(`Lihat polamu. Setelah ${isi[i - 1] ?? 'mulai'}, warnanya ${pola[i % 3]}.`); return; }
    isi[i] = w;
    k.gambar();
    ctx.sound.tap();
    if (isi.includes(null)) return;
    pesan.ok('Kue lapis buatanmu sudah jadi!');
    next(2400);
  }));
  wrap.append(tanya('Buat kue lapismu sendiri. Ketuk tiga warna yang kamu suka untuk membuat pola. Lalu, ketuk warna sesuai pola itu sampai kuenya tinggi.'),
    el('div', { class: 'pk-dua' }, k.node, el('div', { class: 'pk-sisi' }, el('div', { class: 'kue-kotak-pola' }, el('b', null, 'Pola'), kotak), el('div', { class: 'kue-palet' }, isian))), pesan.node);
}

// Kue Rahasia: bake nine layers, cover two or three, let the others guess.
const rahasia = duaTim('kue-lapis', {
  sembunyi(wrap, t) {
    const isi = Array(9).fill(null);
    const tutup = new Set();
    const pesan = kabar();
    const k = kue(isi, (i) => {
      if (isi.includes(null)) return;
      if (tutup.has(i)) tutup.delete(i); else if (tutup.size < 3) tutup.add(i); else { pesan.salah('Serbet hanya menutupi dua atau tiga lapisan.'); return; }
      k.baris.forEach((l, j) => l.classList.toggle('pilih', tutup.has(j)));
      t.ctx.sound.tap();
    });
    const palet = el('div', { class: 'kue-palet' }, Object.keys(WARNA).map((w) => onTap(el('button', { class: 'kue-warna', type: 'button' }, el('i', { style: { background: WARNA[w] } }), el('b', null, w)), () => {
      const i = isi.indexOf(null);
      if (i < 0) return;
      isi[i] = w;
      k.gambar();
      t.ctx.sound.tap();
      if (i === 8) pesan.info('Sekarang, ketuk dua atau tiga lapisan yang akan ditutup serbet.');
    })));
    wrap.append(tanya(`${t.a}, ketuk warna untuk menyusun sembilan lapisan dengan pola buatan kalian. ${t.b}, tutup mata dulu, ya!`),
      el('div', { class: 'pk-dua' }, k.node, el('div', { class: 'pk-sisi' }, palet, el('div', { class: 'row' },
        button('Hapus satu lapisan', () => { const i = isi.indexOf(null) < 0 ? 8 : isi.indexOf(null) - 1; if (i >= 0) { isi[i] = null; tutup.clear(); k.gambar(); } }, 'ghost'),
        button('🧣 Tutup dengan serbet', () => {
          if (isi.includes(null)) { pesan.salah('Kuenya belum selesai. Isi semua lapisan dulu.'); return; }
          if (tutup.size < 2) { pesan.salah('Ketuk dua atau tiga lapisan yang akan ditutup.'); return; }
          t.siap({ isi: isi.slice(), tutup: [...tutup].sort((a, b) => a - b) });
        }, 'primary')))), pesan.node);
  },
  tebak(wrap, t) {
    const { isi: kunci, tutup } = t.rahasia;
    const isi = kunci.map((w, i) => (tutup.includes(i) ? { tutup: w } : w));
    const tebakan = {};
    const pesan = kabar();
    const palet = pilihWarna(Object.keys(WARNA), t.ctx);
    let selesai = false;
    const k = kue(isi, (i, l) => {
      if (selesai || !tutup.includes(i)) return;
      const w = palet.get();
      if (!w) { shake(palet.node); pesan.info('Ketuk dulu satu warna adonan.'); return; }
      tebakan[i] = w;
      l.replaceChildren(el('b', null, i + 1), el('i', { class: 'kue-tebak', style: { background: WARNA[w] } }));
      t.ctx.sound.tap();
    });
    const buka = button('Angkat serbet', () => {
      if (Object.keys(tebakan).length < tutup.length) { pesan.salah('Tebak dulu warna semua lapisan yang tertutup.'); return; }
      selesai = true;
      buka.remove();
      pesan.hapus();
      const benar = tutup.filter((i) => tebakan[i] === kunci[i]).length;
      tutup.forEach((i) => { isi[i] = kunci[i]; });
      k.gambar();
      t.selesai(benar, `Tebakan yang benar ada ${benar} dari ${tutup.length} lapisan.`);
    }, 'primary');
    wrap.append(tanya(`${t.b}, cari pola kuenya dari bawah. Ketuk satu warna, lalu ketuk lapisan yang tertutup serbet untuk menebaknya.`),
      el('div', { class: 'pk-dua' }, k.node, el('div', { class: 'pk-sisi' }, palet.node, buka)), pesan.node);
  },
});

const polaAcak = (ctx) => ctx.rand.shuffle(Object.keys(WARNA)).slice(0, 3);

export default {
  id: 'paud-18-kue-lapis',
  title: 'Kue Lapis Nenek',
  topic: 'Pola berulang',
  jenjang: 'paud',
  age: '4–6 tahun',
  icon: '🍰',
  source: null,
  rounds: 5,
  maxPlayers: 4,
  goal: 'Anak menemukan pola tiga warna, melanjutkan pola itu, dan menebak bagian pola yang tidak terlihat.',
  extraModes: [
    { id: 'rahasia', icon: '🧣', label: 'Kue Rahasia', desc: 'Satu tim menyusun kue dengan pola sendiri, lalu menutup dua atau tiga lapisan. Tim lain menebak warnanya.', create: rahasia },
  ],
  create: ronde('kue-lapis', [
    lanjutkan(() => ({ pola: POLA, jadi: 5, tinggi: 8 })),
    tertutup(() => ({ pola: POLA, tinggi: 9, tutup: [4, 5] })),
    kueSendiri,
    lanjutkan((ctx) => ({ pola: polaAcak(ctx), jadi: 4, tinggi: 8 })),
    tertutup((ctx) => { const i = ctx.rand.int(3, 6); return { pola: polaAcak(ctx), tinggi: 9, tutup: [i, i + 1] }; }),
  ]),
};
