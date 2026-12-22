// Perahu Pak Nelayan — PAUD (4–6 tahun), membaca program sebelum dijalankan.
// Arrow programs on a 4×4 sea map with rocks.

import { ARAH, button, el, gb, kabar, kartuPerintah, maju, namaPetak, onTap, papanPanah, peta, ronde, shake, tanya } from './paud-kit.js';

const N = 4;
const KARANG = ['B2', 'C4'];
const PANAH = ['atas', 'kanan', 'bawah', 'kiri'];

const laut = (karang = KARANG, onPetak) => peta({
  kolom: N, baris: N, cls: 'laut', onPetak, pion: () => gb('perahu', 'kapal'),
  isi: {
    A1: { gambar: () => gb('dermaga'), label: 'dermaga' }, D3: { gambar: () => el('span', { class: 'ikan' }, '🐟'), label: 'ikan' },
    ...Object.fromEntries(karang.map((k) => [k, { gambar: () => '🪨', label: 'karang', cls: 'bahaya' }])),
  },
});

// Follows a program; `akhir` is 'karang', 'keluar' or null.
function telusur(program, dari, karang = KARANG) {
  let di = dari;
  const jalur = [];
  for (const a of program) {
    const ke = maju(di, a, N, N);
    if (!ke) return { jalur, di, akhir: 'keluar' };
    di = ke;
    jalur.push(di);
    if (karang.includes(di)) return { jalur, di, akhir: 'karang' };
  }
  return { jalur, di, akhir: null };
}

function berlayar(p, strip, dari, ctx, karang, done) {
  const h = telusur(strip.isi, dari, karang);
  p.bersih();
  p.taruh(dari);
  h.jalur.forEach((k, i) => setTimeout(() => { strip.nyala(i); p.taruh(k); p.jejak(k); ctx.sound.hop(); }, (i + 1) * 600));
  setTimeout(() => {
    if (h.akhir) { p.geleng(); if (h.akhir === 'keluar') strip.nyala(h.jalur.length); }
    done(h);
  }, (h.jalur.length + 1) * 600);
}
const pesanGagal = (h) => (h.akhir === 'karang' ? 'Bruk! Perahu menabrak karang.' : h.akhir === 'keluar' ? 'Perahu keluar dari peta laut.' : null);

const BINTANG = ['kanan', 'kanan', 'atas', 'atas', 'kanan'], BULAN = ['atas', 'kanan', 'kanan', 'atas', 'kanan'];

function pilihProgram(wrap, ctx, next) {
  const p = laut();
  const pesan = kabar();
  let sibuk = false, selesai = false;
  const dicoba = new Set();
  p.taruh('A1');
  const baris = [['bintang', '⭐', BINTANG], ['bulan', '🌙', BULAN]].map(([nama, ikon, prog]) => {
    const strip = kartuPerintah(prog);
    const jalan = onTap(el('button', { class: 'prh-nama', type: 'button' }, el('span', null, ikon), el('b', null, `▶ program ${nama}`)), () => {
      if (sibuk || selesai) return;
      sibuk = true;
      pesan.info(`Perahu menjalankan program ${nama}.`);
      berlayar(p, strip, 'A1', ctx, KARANG, (h) => {
        sibuk = false;
        dicoba.add(nama);
        if (h.akhir) { ctx.sound.bad(); pesan.salah(pesanGagal(h)); } else { ctx.sound.good(); pesan.ok('Perahu sampai di tempat ikan.'); }
        if (dicoba.size === 2) aman.classList.add('siap');
      });
    });
    return el('div', { class: 'prh-baris' }, jalan, strip.node);
  });
  const aman = el('div', { class: 'prh-aman' }, el('b', null, 'Program yang aman:'), [['bintang', '⭐'], ['bulan', '🌙']].map(([nama, ikon]) => onTap(el('button', { class: 'pk-kartu', type: 'button', 'aria-label': `program ${nama}` }, ikon), (e) => {
    const b = e.currentTarget;
    if (sibuk || selesai || b.disabled) return;
    if (nama === 'bulan') { ctx.mistake(); b.disabled = true; shake(b); pesan.salah('Program bulan membuat perahu menabrak karang di kartu nomor 2.'); return; }
    selesai = true;
    b.classList.add('benar');
    pesan.ok('Benar. Program bintang sampai ke ikan tanpa menabrak karang.');
    next(2400);
  })));
  wrap.append(tanya('Ketuk program bintang dan program bulan untuk menjalankannya di peta laut. Program mana yang aman untuk perahu?'),
    el('div', { class: 'pk-dua' }, p.node, el('div', { class: 'pk-sisi' }, baris, aman, pesan.node)));
}

// Fill in the missing last arrow.
function lengkapi(wrap, ctx, next) {
  const awal = ['atas', 'atas', 'kanan', 'kanan'];
  const p = laut();
  const pesan = kabar();
  let sibuk = false;
  p.taruh('A1');
  const strip = kartuPerintah(awal, { kosong: 5 });
  const pilih = papanPanah(PANAH, (a) => {
    if (sibuk) return;
    sibuk = true;
    pesan.hapus();
    strip.atur([...awal, a]);
    berlayar(p, strip, 'A1', ctx, KARANG, (h) => {
      if (!h.akhir && h.di === 'D3') { pesan.ok('Programnya lengkap. Perahu sampai di tempat ikan!'); next(2200); return; }
      ctx.mistake();
      pesan.salah(pesanGagal(h) ?? 'Perahu belum sampai di tempat ikan. Pilih panah yang lain.');
      setTimeout(() => { strip.atur(awal); p.bersih(); p.taruh('A1'); sibuk = false; }, 1500);
    });
  });
  wrap.append(tanya('Program segitiga belum selesai, karena masih ada satu kartu kosong. Baca programnya dari dermaga, lalu ketuk satu panah supaya perahu sampai ke ikan.'),
    el('div', { class: 'pk-dua' }, p.node, el('div', { class: 'pk-sisi' }, el('div', { class: 'prh-baris' }, el('span', { class: 'prh-segitiga' }, gb('segitiga')), strip.node), pilih, pesan.node)));
}

function susun({ dari, ke, panjang, karang = () => KARANG, prompt, hore, belum }) {
  return (wrap, ctx, next) => {
    const batu = karang(ctx);
    const p = laut(batu);
    const pesan = kabar();
    let sibuk = false;
    const ulang = () => { p.bersih(); p.taruh(dari); };
    ulang();
    const strip = kartuPerintah([], { kosong: panjang, onKartu: (i) => { if (!sibuk) { strip.atur(strip.isi.filter((_, j) => j !== i)); ulang(); } } });
    const pilih = papanPanah(PANAH, (a) => {
      if (sibuk || strip.isi.length >= Math.max(panjang, 7)) return;
      ctx.sound.tap();
      strip.atur([...strip.isi, a]);
    });
    const jalan = button('▶ Jalan', () => {
      if (sibuk || !strip.isi.length) return;
      sibuk = true;
      pesan.hapus();
      berlayar(p, strip, dari, ctx, batu, (h) => {
        if (!h.akhir && h.di === ke) { pesan.ok(hore); next(2400); return; }
        ctx.mistake();
        pesan.salah(pesanGagal(h) ?? belum);
        setTimeout(() => { ulang(); strip.nyala(-1); sibuk = false; }, 1500);
      });
    }, 'primary');
    wrap.append(tanya(prompt), el('div', { class: 'pk-dua' }, p.node, el('div', { class: 'pk-sisi' }, strip.node, pilih,
      el('div', { class: 'row' }, jalan, button('Hapus', () => { if (!sibuk) { strip.atur([]); ulang(); } }, 'ghost')), pesan.node)));
  };
}

// Read a program without running it: where does the boat stop?
function diMana(wrap, ctx, next) {
  const program = [];
  let di = 'A1';
  while (program.length < 4) {
    const a = ctx.rand.pick(Object.keys(ARAH));
    const h = telusur([a], di);
    const balik = { atas: 'bawah', bawah: 'atas', kanan: 'kiri', kiri: 'kanan' }[a];
    if (h.akhir || program.at(-1) === balik || h.di === 'A1' || h.di === 'D3') { if (program.length > 2) break; continue; }
    program.push(a);
    di = h.di;
  }
  const pesan = kabar();
  let selesai = false;
  const strip = kartuPerintah(program);
  const p = laut(KARANG, (nama, c) => {
    if (selesai) return;
    if (nama !== di) { ctx.mistake(); shake(c); pesan.salah('Belum tepat. Baca kartunya satu per satu dari dermaga.'); return; }
    selesai = true;
    berlayar(p, strip, 'A1', ctx, KARANG, () => { pesan.ok(`Benar, perahu berhenti di petak ${di}.`); next(2000); });
  });
  p.taruh('A1');
  wrap.append(tanya('Baca program ini dengan jarimu, mulai dari dermaga. Jangan dijalankan dulu. Di petak mana perahu berhenti? Ketuk petak itu.'),
    el('div', { class: 'pk-dua' }, p.node, el('div', { class: 'pk-sisi' }, strip.node, pesan.node)));
}

// New rocks that still leave a five-card route from the pier to the fish.
function karangBaru(ctx) {
  for (;;) {
    const bebas = [];
    for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) { const k = namaPetak([x, y]); if (k !== 'A1' && k !== 'D3') bebas.push(k); }
    const batu = ctx.rand.shuffle(bebas).slice(0, 3);
    const cari = (di, sisa) => di === 'D3' || (sisa > 0 && ['atas', 'kanan'].some((a) => { const k = maju(di, a, N, N); return k && !batu.includes(k) && cari(k, sisa - 1); }));
    if (cari('A1', 5) && batu.some((k) => ['B2', 'B1', 'A2', 'C2', 'B3', 'C3'].includes(k))) return batu;
  }
}

export default {
  id: 'paud-25-perahu-nelayan',
  title: 'Perahu Pak Nelayan',
  topic: 'Membaca program',
  jenjang: 'paud',
  age: '4–6 tahun',
  icon: '⛵',
  source: null,
  rounds: 5,
  maxPlayers: 4,
  goal: 'Anak membaca program sebelum dijalankan, memilih program yang aman, dan melengkapi program yang belum selesai.',
  create: ronde('perahu-nelayan', [
    pilihProgram, lengkapi,
    susun({ dari: 'D3', ke: 'A1', panjang: 5, prompt: 'Perahu sudah penuh ikan. Susun lima panah supaya perahu pulang ke dermaga, lalu ketuk "Jalan". Hindari karang!', hore: 'Perahu sudah sampai di dermaga dengan selamat!', belum: 'Perahu belum sampai di dermaga. Perbaiki programnya.' }),
    diMana,
    susun({ dari: 'A1', ke: 'D3', panjang: 5, karang: karangBaru, prompt: 'Letak karangnya berubah. Susun panah supaya perahu sampai ke ikan, lalu ketuk "Jalan". Hindari karang!', hore: 'Perahu sampai di tempat ikan!', belum: 'Perahu belum sampai di tempat ikan. Perbaiki programnya.' }),
  ]),
};
