// Lebah Mencari Nektar — PAUD (4–6 tahun), perintah gerak dan tindakan.
// Step through arrow and "isap" cards on a 3×3 garden, find the misplaced
// card, and write a short program.

import { button, el, gb, kabar, kartuPerintah, maju, onTap, papanPanah, peta, ronde, shake, tanya } from './paud-kit.js';

const N = 3;
const TAMAN = {
  A1: { gambar: () => gb('sarang-lebah'), label: 'sarang' },
  B1: { gambar: () => gb('bunga-merah'), label: 'bunga merah', bunga: 'merah' },
  B2: { gambar: () => '🕸️', label: 'jaring', cls: 'bahaya' },
  C2: { gambar: () => gb('bunga-kuning'), label: 'bunga kuning', bunga: 'kuning' },
};
const LAIN = { isap: { gambar: () => gb('isap'), label: 'isap' } };
const taman = () => peta({ kolom: N, baris: N, isi: TAMAN, pion: () => '🐝', cls: 'taman' });

// Runs one card from a cell. `akhir` is set when the walk must stop.
function langkah(di, a) {
  if (a === 'isap') return { di, bunga: TAMAN[di]?.bunga ?? null, isap: true };
  const ke = maju(di, a, N, N);
  if (!ke) return { di, akhir: 'Lebah keluar dari taman.' };
  if (ke === 'B2') return { di: ke, akhir: 'Lebah tersangkut di jaring laba-laba!' };
  return { di: ke };
}

// Board with a step button; `diUjung` runs once every card has been played.
function penjalan(ctx, program, mulai, { onKartu, diUjung } = {}) {
  const p = taman();
  const kata = kabar();
  let ke = 0;
  const strip = kartuPerintah(program, { lain: LAIN, onKartu });
  p.taruh(mulai);
  function ulang() {
    ke = 0;
    p.bersih();
    p.node.querySelectorAll('.terisap').forEach((n) => n.classList.remove('terisap'));
    p.taruh(mulai);
    strip.nyala(-1);
    kata.info('Lebah kembali ke tempat semula.');
  }
  const satu = button('Satu Langkah', () => {
    if (ke >= program.length) { ulang(); return; }
    const h = langkah(p.di, program[ke]);
    strip.nyala(ke);
    ke++;
    if (h.isap && h.bunga) { p.sel[p.di].classList.add('terisap'); ctx.sound.good(); kata.ok(`Lebah mengisap nektar bunga ${h.bunga}.`); }
    else if (h.isap) { p.geleng(); ctx.sound.bad(); kata.salah('Lebah menggeleng. Tidak ada bunga di kotak ini.'); }
    else { p.taruh(h.di); p.jejak(h.di); ctx.sound.hop(); kata.info('Lebah terbang satu kotak.'); }
    if (ke === program.length) diUjung?.();
  }, 'primary');
  const node = el('div', { class: 'pk-dua' }, p.node, el('div', { class: 'pk-sisi' }, strip.node, el('div', { class: 'row' }, satu, button('↩️ Ulangi', ulang)), kata.node));
  return { node, strip, kata };
}

function hitung(pilih) {
  return (wrap, ctx, next) => {
    const program = pilih(ctx);
    let di = 'A1';
    const bunga = new Set();
    for (const a of program) { const h = langkah(di, a); di = h.di; if (h.bunga) bunga.add(h.bunga); }
    const jawab = el('div', { class: 'pk-angka' });
    let selesai = false;
    const jalan = penjalan(ctx, program, 'A1', { diUjung: () => jawab.classList.add('siap') });
    [0, 1, 2, 3].forEach((n) => jawab.append(onTap(el('button', { class: 'pk-tombol-angka', type: 'button' }, n), (e) => {
      const b = e.currentTarget;
      if (selesai || b.disabled) return;
      if (n !== bunga.size) { ctx.mistake(); b.disabled = true; shake(b); jalan.kata.salah('Belum tepat. Jalankan kartunya lagi dari awal.'); return; }
      selesai = true;
      b.classList.add('benar');
      jalan.kata.ok(`Benar, lebah mengisap ${n} bunga.`);
      next(2200);
    })));
    wrap.append(tanya('Ketuk "Satu Langkah" untuk menjalankan kartu satu per satu. Berapa bunga yang diisap lebah? Ketuk angkanya.'), jalan.node, jawab);
  };
}

function kartuSalah(wrap, ctx, next) {
  let selesai = false;
  const jalan = penjalan(ctx, ['kanan', 'kanan', 'isap', 'atas', 'isap'], 'A1', {
    onKartu(i, k) {
      if (selesai) return;
      if (i !== 2) {
        ctx.mistake();
        shake(k);
        jalan.kata.salah(i === 4 ? 'Di kartu 5, lebah berada di bunga kuning. Kartu itu sudah tepat.' : 'Itu kartu panah. Cari kartu isap yang salah tempat.');
        return;
      }
      selesai = true;
      jalan.strip.nyala(2);
      jalan.kata.ok('Benar. Di kartu 3, lebah berada di C1. Tidak ada bunga di sana.');
      next(3000);
    },
  });
  wrap.append(tanya('Ada satu kartu isap yang salah tempat. Jalankan kartunya satu per satu, lalu ketuk kartu isap yang salah itu.'), jalan.node);
}

// Write a program. `cek(di, terisap)` returns null when the goal is reached,
// otherwise a sentence about what is still missing.
function susun({ mulai, kartu, kosong, prompt, cek, hore }) {
  return (wrap, ctx, next) => {
    const p = taman();
    const kata = kabar();
    const strip = kartuPerintah([], { lain: LAIN, kosong, onKartu: (i) => { if (!sibuk) { strip.atur(strip.isi.filter((_, j) => j !== i)); ulang(); } } });
    let sibuk = false;
    const ulang = () => { p.bersih(); p.node.querySelectorAll('.terisap').forEach((n) => n.classList.remove('terisap')); p.taruh(mulai); };
    ulang();
    const jalan = button('▶ Jalan', () => {
      if (sibuk || !strip.isi.length) return;
      sibuk = true;
      ulang();
      let i = 0;
      const terisap = new Set();
      const gagal = (t) => { ctx.mistake(); kata.salah(t); strip.nyala(-1); setTimeout(() => { sibuk = false; ulang(); }, 1500); };
      (function maju1() {
        if (i >= strip.isi.length) {
          const kurang = cek(p.di, terisap);
          if (kurang) { gagal(kurang); return; }
          kata.ok(hore);
          p.taruh(p.di, 'senang');
          next(2400);
          return;
        }
        const h = langkah(p.di, strip.isi[i]);
        strip.nyala(i++);
        if (h.isap) {
          if (h.bunga) { terisap.add(h.bunga); p.sel[p.di].classList.add('terisap'); ctx.sound.good(); }
          else { p.geleng(); gagal('Lebah menggeleng. Tidak ada bunga di kotak ini.'); return; }
        } else { p.taruh(h.di); p.jejak(h.di); ctx.sound.hop(); }
        if (h.akhir) { gagal(h.akhir); return; }
        setTimeout(maju1, 650);
      }());
    }, 'primary');
    const pilih = papanPanah(kartu, (a) => {
      if (sibuk || strip.isi.length >= kosong) return;
      ctx.sound.tap();
      strip.atur([...strip.isi, a]);
    }, LAIN);
    wrap.append(tanya(prompt), el('div', { class: 'pk-dua' }, p.node, el('div', { class: 'pk-sisi' }, strip.node, pilih,
      el('div', { class: 'row' }, jalan, button('Hapus', () => { if (!sibuk) { strip.atur([]); ulang(); } }, 'ghost')), kata.node)));
  };
}

const PROGRAM_ACAK = [['kanan', 'isap'], ['kanan', 'kanan', 'atas', 'isap'], ['atas', 'isap', 'bawah', 'kanan', 'isap'], ['atas', 'atas', 'isap'], ['kanan', 'isap', 'kanan', 'atas', 'isap', 'atas']];

export default {
  id: 'paud-17-lebah-nektar',
  title: 'Lebah Mencari Nektar',
  topic: 'Perintah gerak dan tindakan',
  jenjang: 'paud',
  age: '4–6 tahun',
  icon: '🐝',
  source: null,
  rounds: 5,
  maxPlayers: 4,
  goal: 'Anak menjalankan dan menyusun program yang memuat kartu panah dan kartu isap. Anak belajar bahwa kartu isap hanya berguna di kotak bunga.',
  create: ronde('lebah-nektar', [
    hitung(() => ['kanan', 'isap', 'kanan', 'atas', 'isap']),
    kartuSalah,
    susun({
      mulai: 'C2', kartu: ['atas', 'kanan', 'bawah', 'kiri'], kosong: 3,
      prompt: 'Lebah ada di bunga kuning. Susun tiga kartu panah supaya lebah pulang ke sarang, lalu ketuk "Jalan". Hindari jaring laba-laba!',
      cek: (di) => (di === 'A1' ? null : 'Lebah belum sampai di sarang. Perbaiki kartunya.'), hore: 'Lebah sudah pulang ke sarang!',
    }),
    hitung((ctx) => ctx.rand.pick(PROGRAM_ACAK)),
    susun({
      mulai: 'A1', kartu: ['atas', 'kanan', 'bawah', 'kiri', 'isap'], kosong: 5,
      prompt: 'Susun kartu supaya lebah mengisap nektar bunga kuning, lalu ketuk "Jalan". Jangan lupa kartu isap!',
      cek: (di, t) => (t.has('kuning') ? null : 'Nektar bunga kuning belum diisap. Perbaiki kartunya.'), hore: 'Lebah berhasil mengisap nektar bunga kuning!',
    }),
  ]),
};
