// Peta Harta di Kelas — PAUD (4–6 tahun), membaca denah.
// Match map symbols to real things and find the treasure from the map.

import { dnd, duaTim, el, gb, kabar, nomor, onTap, ronde, shake, tanya } from './paud-kit.js';
import { titik } from './gambar-buku.js';

const BENDA = { meja: 'meja', karpet: 'karpet', rak: 'rak buku', pintu: 'pintu' };
// Four spots: a point in the classroom picture and a point on the map.
const TEMPAT = {
  A: { benda: 'pintu', kelas: [150, 330], denah: [0.24, 0.34] },
  B: { benda: 'meja', kelas: [640, 276], denah: [0.58, 0.68] },
  C: { benda: 'karpet', kelas: [420, 366], denah: [0.4, 0.74] },
  D: { benda: 'rak', kelas: [850, 336], denah: [0.88, 0.36] },
};

function denah(tanda, onTitik) {
  const isi = onTitik
    ? Object.entries(TEMPAT).map(([h, t]) => onTap(el('button', { class: 'hrt-titik', type: 'button', style: titik('denah', 300 + t.denah[0] * 400, 300 + t.denah[1] * 250) }, '✗'), (e) => onTitik(h, e.currentTarget)))
    : tanda ? el('span', { class: 'hrt-silang', style: titik('denah', 300 + TEMPAT[tanda].denah[0] * 400, 300 + TEMPAT[tanda].denah[1] * 250) }, '✗') : null;
  return el('div', { class: 'hrt-denah' }, gb('denah'), isi);
}

// Classroom picture with lettered spots; peti(h) opens the chest there.
function kelas(onTitik, bintang) {
  const huruf = {};
  const node = el('div', { class: 'hrt-kelas' }, gb('kelas'), Object.entries(TEMPAT).map(([h, t]) => {
    const pos = titik('kelas', ...t.kelas);
    if (bintang) return h === bintang ? el('span', { class: 'hrt-peti', style: pos }, gb('peti')) : null;
    huruf[h] = onTap(el('button', { class: 'hrt-huruf', type: 'button', style: pos }, h), () => onTitik(h, huruf[h]));
    return huruf[h];
  }));
  return { node, peti(h) { huruf[h].replaceWith(el('span', { class: 'hrt-peti buka', style: titik('kelas', ...TEMPAT[h].kelas) }, gb('peti'), el('i', null, '✨⭐✨'))); } };
}

function pasangkan(wrap, ctx, next) {
  const pesan = kabar();
  let sisa = 4;
  const kiri = Object.keys(BENDA).map((b, i) => el('div', { class: 'hrt-kartu denah', 'data-drag': '', 'data-b': b }, nomor(i + 1), gb(`denah-${b}`)));
  const kanan = ['pintu', 'rak', 'meja', 'karpet'].map((b, i) => el('div', { class: 'hrt-kartu', 'data-drop': b }, nomor('ABCD'[i]), gb(`benda-${b}`), el('b', null, BENDA[b])));
  const papan = el('div', { class: 'hrt-pasang' }, el('b', { class: 'hrt-label' }, 'Gambar di denah'), el('div', { class: 'pk-baris' }, kiri), el('b', { class: 'hrt-label' }, 'Benda di kelas'), el('div', { class: 'pk-baris' }, kanan));
  dnd(papan, (item, target) => {
    const b = item.dataset.b;
    if (b !== target.dataset.drop) { ctx.mistake(); shake(item); pesan.salah('Bentuknya belum cocok. Bayangkan benda itu dilihat dari atas.'); return; }
    item.classList.add('locked', 'habis');
    target.classList.add('benar');
    target.append(el('span', { class: 'hrt-cap' }, gb(`denah-${b}`)));
    ctx.sound.tap();
    if (--sisa) { pesan.info(`Benar, itu ${BENDA[b]} dilihat dari atas.`); return; }
    pesan.ok('Semua gambar di denah sudah bertemu dengan bendanya.');
    next(2200);
  });
  wrap.append(tanya('Denah adalah gambar ruangan yang dilihat dari atas. Seret setiap gambar di denah ke benda yang cocok.'), papan, pesan.node);
}

const duaPeta = (a, b) => el('div', { class: 'hrt-dua' }, el('div', { class: 'hrt-kotak' }, el('b', null, 'Peta harta'), a), el('div', { class: 'hrt-kotak' }, el('b', null, 'Gambar kelas'), b));

function cari(pilih) {
  return (wrap, ctx, next) => {
    const harta = pilih(ctx);
    const pesan = kabar();
    let selesai = false;
    const k = kelas((h, b) => {
      if (selesai || b.disabled) return;
      if (h !== harta) { ctx.mistake(); b.disabled = true; shake(b); pesan.salah(`Tempat ${h} berada di dekat ${BENDA[TEMPAT[h].benda]}. Lihat lagi letak tanda silang di denah.`); return; }
      selesai = true;
      k.peti(h);
      pesan.ok(`Kotak harta ditemukan di dekat ${BENDA[TEMPAT[h].benda]}!`);
      next(2600);
    });
    wrap.append(tanya('Tanda silang di denah menunjukkan tempat harta. Di mana tempat itu di gambar kelas? Ketuk hurufnya.'), duaPeta(denah(harta), k.node), pesan.node);
  };
}

function balik(wrap, ctx, next) {
  const harta = ctx.rand.pick(['A', 'B', 'C']);
  const pesan = kabar();
  let selesai = false;
  const d = denah(null, (h, b) => {
    if (selesai || b.disabled) return;
    if (h !== harta) { ctx.mistake(); b.disabled = true; shake(b); pesan.salah(`Tanda itu berada di dekat ${BENDA[TEMPAT[h].benda]}. Cari benda yang dekat dengan kotak harta.`); return; }
    selesai = true;
    b.classList.add('benar');
    pesan.ok(`Benar, kotak harta berada di dekat ${BENDA[TEMPAT[h].benda]}.`);
    next(2200);
  });
  wrap.append(tanya('Sekarang, kotak hartanya terlihat di kelas. Di mana tanda silangnya harus digambar di denah? Ketuk tempat itu di denah.'), duaPeta(d, kelas(null, harta).node), pesan.node);
}

const simpan = duaTim('peta-harta', {
  sembunyi(wrap, t) {
    wrap.append(tanya(`${t.a}, ketuk satu tempat di denah untuk menyimpan harta. ${t.b}, tutup mata dulu, ya!`), el('div', { class: 'hrt-tunggal' }, denah(null, (h) => t.siap(h))));
  },
  tebak(wrap, t) {
    const pesan = kabar();
    let coba = 0, selesai = false;
    const k = kelas((h, b) => {
      if (selesai || b.disabled) return;
      coba++;
      if (h !== t.rahasia) { b.disabled = true; t.ctx.sound.bad(); shake(b); pesan.salah('Hartanya tidak ada di sana. Baca denahnya lagi.'); return; }
      selesai = true;
      pesan.hapus();
      k.peti(h);
      t.selesai(Math.max(0, 4 - coba), `Harta ditemukan di dekat ${BENDA[TEMPAT[h].benda]}!`);
    });
    wrap.append(tanya(`${t.b}, baca tanda silang di denah. Lalu, ketuk tempat harta di gambar kelas.`), duaPeta(denah(t.rahasia), k.node), pesan.node);
  },
});

export default {
  id: 'paud-26-peta-harta',
  title: 'Peta Harta di Kelas',
  topic: 'Denah dan abstraksi',
  jenjang: 'paud',
  age: '4–6 tahun',
  icon: '🗺️',
  source: null,
  rounds: 4,
  maxPlayers: 4,
  goal: 'Anak menghubungkan gambar sederhana di denah dengan benda sungguhan, lalu membaca denah untuk menemukan suatu tempat.',
  extraModes: [
    { id: 'simpan', icon: '❌', label: 'Simpan Harta', desc: 'Satu tim menaruh tanda silang di denah. Tim lain membaca denah itu dan mencari hartanya di gambar kelas.', create: simpan },
  ],
  create: ronde('peta-harta', [pasangkan, cari(() => 'D'), balik, cari((ctx) => ctx.rand.pick(['A', 'B', 'C']))]),
};
