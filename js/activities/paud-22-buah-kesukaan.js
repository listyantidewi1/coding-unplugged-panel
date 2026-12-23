// Buah Kesukaan Kelasku — PAUD (4–6 tahun), data dan diagram.
// Tidy fruit pictures into a picture chart, then read the chart.

import { button, choice, el, kabar, kartu, onTap, ronde, shake, tanya } from './paud-kit.js';

const BUAH = { pisang: '🍌', apel: '🍎', semangka: '🍉', mangga: '🥭' };
const NAMA = Object.keys(BUAH);
const PAPAN = ['pisang', 'semangka', 'apel', 'pisang', 'mangga', 'semangka', 'pisang', 'apel', 'semangka', 'pisang', 'mangga', 'apel', 'pisang', 'semangka'];

// Picture chart filled from the bottom; tapping a column calls onKolom.
function diagram({ baris = 6, onKolom, isi = {} } = {}) {
  const n = Object.fromEntries(NAMA.map((b) => [b, 0]));
  const kolom = {};
  const node = el('div', { class: 'bks-diagram', style: { '--n': baris } }, NAMA.map((b) => {
    const tumpuk = el('div', { class: 'bks-tumpuk' });
    const k = el('button', { class: 'bks-kolom', type: 'button', 'aria-label': b }, tumpuk, el('span', { class: 'bks-nama' }, BUAH[b], el('b', null, b)));
    if (onKolom) onTap(k, () => onKolom(b, k));
    kolom[b] = { node: k, tumpuk };
    return k;
  }));
  const tambah = (b) => {
    n[b]++;
    const tinggi = Math.max(baris, ...Object.values(n));
    node.style.setProperty('--n', tinggi);
    kolom[b].tumpuk.append(el('i', null, BUAH[b]));
  };
  Object.entries(isi).forEach(([b, x]) => { for (let i = 0; i < x; i++) tambah(b); });
  return { node, n, tambah, kolom, kurang(b) { if (n[b]) { n[b]--; kolom[b].tumpuk.lastChild.remove(); } } };
}

const hitung = (daftar) => Object.fromEntries(NAMA.map((b) => [b, daftar.filter((x) => x === b).length]));
const paling = (n, arah) => NAMA.reduce((a, b) => (arah === 'banyak' ? n[b] > n[a] : n[b] < n[a]) ? b : a);

function rapikan(pilih) {
  return (wrap, ctx, next) => {
    const daftar = pilih(ctx);
    const n = hitung(daftar);
    const pesan = kabar();
    let sisa = daftar.length;
    let tahap = 0;
    const tanyaan = tanya('Gambar buah di papan masih berantakan. Ketuk setiap gambar supaya pindah ke kolom buah yang sama di diagram.');
    const d = diagram({
      onKolom(b, k) {
        if (tahap !== 1 && tahap !== 2) return;
        const arah = tahap === 1 ? 'banyak' : 'sedikit';
        if (b !== paling(n, arah)) { ctx.mistake(); shake(k); pesan.salah(`Belum tepat. Cari kolom yang paling ${arah === 'banyak' ? 'tinggi' : 'pendek'}.`); return; }
        k.classList.add('benar');
        if (tahap === 1) {
          tahap = 2;
          ctx.sound.good();
          pesan.ok(`Benar, ada ${n[b]} anak yang memilih ${b}.`);
          tanyaan.textContent = 'Sekarang, ketuk kolom buah yang paling sedikit dipilih.';
          return;
        }
        tahap = 3;
        pesan.ok(`Benar, hanya ada ${n[b]} anak yang memilih ${b}. Bu Wina sebaiknya membeli ${paling(n, 'banyak')}.`);
        next(3400);
      },
    });
    const papan = el('div', { class: 'bks-papan' }, daftar.map((b, i) => onTap(el('button', { class: 'bks-buah', type: 'button', 'aria-label': b, style: { '--geser': `${[0, -12, 8, 6, -8, 10, -6, 4, -10, 9, -4, 7, -9, 5][i % 14]}%` } }, BUAH[b]), (e) => {
      const x = e.currentTarget;
      if (x.classList.contains('pindah')) return;
      x.classList.add('pindah');
      d.tambah(b);
      ctx.sound.tap();
      if (--sisa) return;
      tahap = 1;
      pesan.info('Data sudah rapi.');
      tanyaan.textContent = 'Datanya sudah rapi. Ketuk kolom buah yang paling banyak dipilih.';
    })));
    wrap.append(tanyaan, el('div', { class: 'pk-dua' }, papan, d.node), pesan.node);
  };
}

function berapa(wrap, ctx, next) {
  const n = hitung(PAPAN);
  const b = ctx.rand.pick(['apel', 'semangka', 'pisang']);
  choice(wrap, {
    prompt: `Baca diagramnya. Berapa anak yang memilih ${b}? Ketuk angkanya.`,
    subject: diagram({ isi: n }).node, ctx, onRight: () => next(), columns: 5,
    options: [1, 2, 3, 4, 5].map((x) => ({ label: String(x), correct: x === n[b] })),
  });
}

const dataAcak = (ctx) => {
  const [a, b, c, d] = ctx.rand.shuffle(NAMA);
  const jumlah = ctx.rand.pick([[5, 3, 2, 1], [6, 4, 3, 1], [5, 4, 3, 2]]);
  return ctx.rand.shuffle([a, b, c, d].flatMap((x, i) => Array(jumlah[i]).fill(x)));
};

function pilihDiagram(wrap, ctx, next) {
  const daftar = dataAcak(ctx);
  const n = hitung(daftar);
  const salah1 = { ...n }, salah2 = { ...n };
  const a = paling(n, 'banyak'), z = paling(n, 'sedikit');
  [salah1[a], salah1[z]] = [n[z], n[a]];
  const t = NAMA.filter((x) => x !== a && x !== z);
  [salah2[t[0]], salah2[t[1]]] = [n[t[1]], n[t[0]]];
  choice(wrap, {
    prompt: 'Ini data dari kelas sebelah. Hitung setiap buahnya. Diagram mana yang cocok dengan data itu? Ketuk diagramnya.',
    subject: el('div', { class: 'bks-deret' }, daftar.map((x) => el('span', null, BUAH[x]))),
    ctx, onRight: () => next(), columns: 3,
    options: ctx.rand.shuffle([n, salah1, salah2].map((x) => ({ icon: el('span', { class: 'bks-mini' }, diagram({ isi: x }).node), correct: x === n }))),
  });
}

// Papan Kelas: every child taps a favourite; the class reads the chart.
function papanKelas(root, ctx) {
  const wrap = el('div', { class: 'act pk buah-kesukaan' });
  root.append(wrap);
  (function mulai() {
    const urutan = [];
    const pesan = kabar();
    const d = diagram({ baris: 8 });
    const jumlah = el('p', { class: 'pk-skor' }, 'Belum ada anak yang memilih.');
    const tulis = () => { jumlah.textContent = urutan.length ? `Sudah ada ${urutan.length} anak yang memilih.` : 'Belum ada anak yang memilih.'; };
    wrap.replaceChildren(tanya('Apa buah kesukaanmu? Maju bergantian, lalu ketuk satu buah. Setelah semua anak memilih, ketuk "Baca hasilnya".'),
      el('div', { class: 'pk-dua' }, el('div', { class: 'bks-tombol' }, NAMA.map((b) => kartu(el('span', { class: 'bks-besar' }, BUAH[b]), b, () => {
        if (urutan.length >= 60) { pesan.info('Papannya sudah penuh.'); return; }
        urutan.push(b);
        d.tambah(b);
        ctx.sound.tap();
        pesan.hapus();
        tulis();
      }))), d.node), jumlah, pesan.node,
      el('div', { class: 'row' },
        button('Batalkan satu', () => { const b = urutan.pop(); if (b) { d.kurang(b); tulis(); } }, 'ghost'),
        button('Mulai dari awal', mulai, 'ghost'),
        button('Baca hasilnya', () => {
          if (!urutan.length) { pesan.info('Belum ada data. Ketuk dulu buah kesukaanmu.'); return; }
          const atas = Math.max(...Object.values(d.n));
          const juara = NAMA.filter((b) => d.n[b] === atas);
          pesan.ok(`${NAMA.filter((b) => d.n[b]).map((b) => `${b} dipilih ${d.n[b]} anak`).join(', ').replace(/^./, (h) => h.toUpperCase())}. ${juara.length === 1 ? `Buah yang paling banyak dipilih adalah ${juara[0]}.` : `Buah ${juara.join(' dan ')} sama-sama paling banyak dipilih.`}`);
        }, 'primary')));
  }());
}

export default {
  id: 'paud-22-buah-kesukaan',
  title: 'Buah Kesukaan Kelasku',
  topic: 'Data dan diagram',
  jenjang: 'paud',
  age: '4–6 tahun',
  icon: '🍌',
  source: null,
  rounds: 4,
  maxPlayers: 4,
  goal: 'Anak merapikan data menjadi diagram gambar, lalu membaca buah yang paling banyak dan yang paling sedikit dipilih.',
  extraModes: [
    { id: 'kelas', icon: '📊', label: 'Papan Kelas', desc: 'Setiap anak mengetuk buah kesukaannya sendiri. Setelah itu, seluruh kelas membaca diagramnya.', create: papanKelas },
  ],
  create: ronde('buah-kesukaan', [rapikan(() => PAPAN), berapa, rapikan(dataAcak), pilihDiagram]),
};
