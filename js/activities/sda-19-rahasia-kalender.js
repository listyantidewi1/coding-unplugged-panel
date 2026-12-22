// Rahasia Kalender — SD Awal (7–9 tahun), menemukan pola.
// Covered dates, the +1/-1/+7/-7 rules, jumps of a week, and the crossed sums
// of any 2 by 2 frame.

import { beruntun, el, kabar, onTap, ronde, shake, tanya, tombol } from './sda-kit.js';

const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
const STIKER = { 9: '📚', 14: '🌱', 17: '⚽', 23: '🚌', 25: '🎨', 30: '🎵' };
const NAMA = { 9: 'buku', 14: 'tunas', 17: 'bola', 23: 'bus', 25: 'palet cat', 30: 'not lagu' };
const kolom = (t) => (t + 1) % 7; // the 1st is a Wednesday

function kalender(stiker = {}, onSel) {
  const sel = {};
  const node = el('div', { class: 'klr' }, HARI.map((h, i) => el('b', { class: i === 6 ? 'minggu' : '' }, h.slice(0, 3))), el('i'), el('i'));
  for (let t = 1; t <= 31; t++) {
    const c = el(onSel ? 'button' : 'div', { class: `klr-tgl ${kolom(t) === 6 ? 'minggu' : ''} ${stiker[t] ? 'stiker' : ''}`, type: onSel ? 'button' : null, 'data-t': t, 'aria-label': stiker[t] ? `stiker ${NAMA[t]}` : null }, stiker[t] ?? t);
    if (onSel) onTap(c, () => onSel(t, c));
    sel[t] = c;
    node.append(c);
  }
  return { node, sel };
}

function tertutup(wrap, ctx, next) {
  const pesan = kabar(), opsi = el('div', { class: 'sd-opsi' });
  let sisa = 6, kini = null;
  const k = kalender(STIKER, (t, c) => {
    if (!c.classList.contains('stiker')) return;
    kini?.classList.remove('pilih');
    kini = c;
    c.classList.add('pilih');
    pesan.info(`Tanggal berapa yang tertutup stiker ${NAMA[t]}?`);
    const pilihan = [...new Set([t, t - 1, t + 1, t - 7].map((x) => (x < 1 || x > 31 ? t + 2 : x)))].sort((a, b) => a - b);
    opsi.replaceChildren(...pilihan.map((x) => tombol(null, String(x), (b) => {
      if (x !== t) {
        b.disabled = true;
        ctx.mistake();
        shake(b);
        const kiri = t - 1;
        pesan.salah(STIKER[kiri] || kolom(t) === 0 ? `Tanggal di sebelah kanannya adalah ${t + 1}.` : `Tanggal di sebelah kirinya adalah ${kiri}.`);
        return;
      }
      c.classList.remove('stiker', 'pilih');
      c.classList.add('buka');
      c.textContent = t;
      kini = null;
      opsi.replaceChildren();
      ctx.sound.good();
      pesan.ok(`Benar. Stiker ${NAMA[t]} menutupi tanggal ${t}.`);
      if (!--sisa) next(2400);
    })));
  });
  wrap.append(tanya('Enam tanggal tertutup stiker. Ketuk satu stiker, lalu ketuk tanggal yang tertutup. Lihat tanggal di sebelahnya.'), k.node, opsi, pesan.node);
}

const ARAH = [['➡️', 'ke kanan', 1], ['⬅️', 'ke kiri', -1], ['⬇️', 'ke bawah', 7], ['⬆️', 'ke atas', -7]];
const tanda = (d) => (d > 0 ? `+ ${d}` : `− ${-d}`);

function aturan(wrap, ctx, next) {
  const mulai = 16;
  const pesan = kabar(), opsi = el('div', { class: 'sd-opsi' });
  const p = tanya('Penanda berada di tanggal 16. Ketuk satu panah untuk menggeser penanda satu langkah.');
  const k = kalender();
  const taruh = (t) => Object.values(k.sel).forEach((c) => c.classList.toggle('penanda', c.dataset.t === String(t)));
  taruh(mulai);
  let sisa = 4;
  const kartu = el('div', { class: 'klr-aturan' }, ARAH.map(([ikon, nama, d]) => {
    const isi = el('b', { class: 'klr-ubah' }, '?');
    const b = onTap(el('button', { class: 'klr-arah', type: 'button' }, el('span', null, ikon), el('b', null, `Satu langkah ${nama}`), isi), () => {
      if (b.disabled) return;
      taruh(mulai + d);
      ctx.sound.tap();
      kartu.querySelectorAll('.klr-arah').forEach((x) => x.classList.toggle('pilih', x === b));
      p.textContent = `Penanda bergeser ${nama}, dari tanggal ${mulai} ke tanggal ${mulai + d}. Tanggalnya berubah berapa? Ketuk jawabanmu.`;
      pesan.hapus();
      opsi.replaceChildren(...[1, -1, 7, -7].map((x) => tombol(null, tanda(x), (o) => {
        if (x !== d) { o.disabled = true; ctx.mistake(); shake(o); pesan.salah(`Bandingkan tanggal ${mulai} dan tanggal ${mulai + d}.`); return; }
        isi.textContent = tanda(d);
        b.disabled = true;
        b.classList.remove('pilih');
        b.classList.add('benar');
        opsi.replaceChildren();
        ctx.sound.good();
        pesan.ok(`Benar. Satu langkah ${nama} selalu ${d > 0 ? 'menambah' : 'mengurangi'} ${Math.abs(d)}.`);
        if (--sisa) { p.textContent = 'Ketuk panah yang lain untuk menemukan aturannya.'; return; }
        setTimeout(() => { if (isi.isConnected) akhir(); }, 2000);
      })));
    });
    return b;
  }));
  const adegan = el('div', { class: 'pk-dua klr-dua' }, k.node, kartu);
  function akhir() {
    wrap.replaceChildren();
    beruntun(wrap, ctx, adegan, [{ teks: 'Mengapa satu langkah ke bawah menambah lebih banyak? Karena satu minggu berisi berapa hari?', opsi: ['5 hari', '7 hari', '30 hari'], benar: '7 hari',
      salah: 'Hitung nama hari dari Senin sampai Minggu.', ok: 'Benar. Satu langkah ke bawah sama dengan satu minggu, yaitu 7 hari.' }], () => next(2600));
  }
  wrap.append(p, adegan, opsi, pesan.node);
}

function lompat(wrap, ctx, next) {
  const kotak = {};
  const rantai = (ikon, teks, daftar, d) => el('div', { class: 'klr-rantai' }, el('span', { class: 'klr-ikon' }, ikon), el('b', null, teks),
    el('div', null, daftar.flatMap((t, i) => [i ? el('i', null, tanda(d)) : null, kotak[`${d}${t}`] = el('span', { class: `klr-kotak ${i ? 'kosong' : ''}` }, i ? '?' : t)])));
  const isi = (d, t) => () => { const x = kotak[`${d}${t}`]; x.textContent = t; x.classList.remove('kosong'); };
  const adegan = el('div', { class: 'klr-lompat' }, rantai('🚌', 'Ke museum', [2, 9, 16, 23], 7), rantai('🎵', 'Pentas menyanyi', [30, 23, 16], -7));
  const naik = (dari, t) => ({ opsi: [t - 6, t - 1, t, t + 1].filter((x) => x <= 31), benar: t, salah: `Satu langkah ke bawah di kalender menambah 7. Hitung ${dari} + 7.`, ok: `Benar. ${dari} + 7 = ${t}.`, sesudah: isi(7, t), jeda: 1500 });
  const turun = (dari, t) => ({ opsi: [t - 1, t, t + 1, t + 6], benar: t, salah: `Satu langkah ke atas di kalender mengurangi 7. Hitung ${dari} − 7.`, ok: `Benar. ${dari} − 7 = ${t}.`, sesudah: isi(-7, t), jeda: 1500 });
  beruntun(wrap, ctx, adegan, [
    { teks: 'Hari ini tanggal 2. Tiga minggu lagi, kelas Komang naik bus ke museum. Satu minggu setelah tanggal 2 adalah tanggal berapa?', ...naik(2, 9) },
    { teks: 'Lompat satu minggu lagi. Dua minggu setelah tanggal 2 adalah tanggal berapa?', ...naik(9, 16) },
    { teks: 'Lompat sekali lagi. Tanggal berapa kelas Komang naik bus?', ...naik(16, 23) },
    { teks: 'Tanggal 2 jatuh pada hari Kamis. Hari apa tanggal 23?', opsi: ['Rabu', 'Kamis', 'Jumat', 'Sabtu'], benar: 'Kamis', salah: 'Langkah ke bawah di kalender tidak mengubah nama harinya.', ok: 'Benar. Lompatan 7 hari selalu jatuh pada hari yang sama.' },
    { teks: 'Pentas menyanyi diadakan pada tanggal 30. Latihannya dimulai dua minggu sebelumnya. Satu minggu sebelum tanggal 30 adalah tanggal berapa?', ...turun(30, 23) },
    { teks: 'Mundur satu minggu lagi. Tanggal berapa latihannya dimulai?', ...turun(23, 16) },
  ], () => next(2400));
}

function menyilang(wrap, ctx, next) {
  const pesan = kabar();
  const jumlah = el('div', { class: 'klr-jumlah' });
  const k = kalender();
  const pernah = new Set();
  let kini = null, beres = false;
  const bisa = (t) => kolom(t) < 6 && t + 8 <= 31;
  function bingkai(t) {
    if (beres || t === kini || !bisa(t)) return;
    kini = t;
    const kelas = { [t]: 'silang-a', [t + 8]: 'silang-a', [t + 1]: 'silang-b', [t + 7]: 'silang-b' };
    Object.values(k.sel).forEach((c) => { c.classList.remove('silang-a', 'silang-b'); if (kelas[c.dataset.t]) c.classList.add(kelas[c.dataset.t]); });
    jumlah.replaceChildren(el('p', { class: 'a' }, `${t} + ${t + 8} = `, el('b', null, 2 * t + 8)), el('p', { class: 'b' }, `${t + 1} + ${t + 7} = `, el('b', null, 2 * t + 8)));
  }
  function lepas() {
    if (beres || kini == null) return;
    pernah.add(kini);
    ctx.sound.tap();
    if (pernah.size < 4) { pesan.info(`Geser bingkai ke ${4 - pernah.size} tempat lain. Perhatikan kedua jumlahnya.`); return; }
    beres = true;
    pesan.hapus();
    setTimeout(() => { if (jumlah.isConnected) akhir(); }, 1200);
  }
  const pas = (e) => {
    const c = document.elementFromPoint(e.clientX, e.clientY)?.closest('.klr-tgl');
    if (c && k.node.contains(c)) { let t = Number(c.dataset.t); if (kolom(t) === 6) t--; if (t + 8 > 31) t -= 7; bingkai(t); }
  };
  let seret = false;
  k.node.classList.add('klr-geser');
  k.node.addEventListener('pointerdown', (e) => { e.preventDefault(); seret = true; k.node.setPointerCapture?.(e.pointerId); pas(e); });
  k.node.addEventListener('pointermove', (e) => { if (seret) pas(e); });
  k.node.addEventListener('pointerup', () => { if (seret) { seret = false; lepas(); } });
  k.node.addEventListener('pointercancel', () => { seret = false; });
  const adegan = el('div', { class: 'pk-dua klr-dua' }, k.node, jumlah);
  function akhir() {
    wrap.replaceChildren();
    beruntun(wrap, ctx, adegan, [
      { teks: 'Kamu sudah mencoba empat tempat. Apa yang selalu terjadi pada kedua jumlah menyilang itu?', opsi: ['Kedua jumlahnya selalu sama.', 'Jumlah merah selalu lebih besar.', 'Jumlah hijau selalu lebih besar.'], benar: 'Kedua jumlahnya selalu sama.',
        salah: 'Bandingkan lagi angka di sebelah tanda sama dengan.', ok: 'Benar. Pola itu berlaku untuk kotak empat tanggal di mana pun.' },
      { teks: 'Kotak lain berisi tanggal 18, 19, 26, dan satu tanggal yang tertutup. Diketahui 18 + 26 = 44. Tanggal berapa yang tertutup kalau 19 + tanggal itu juga 44?', opsi: [20, 24, 25, 27], benar: 25,
        salah: 'Tanggal itu berada tepat di bawah tanggal 18.', ok: 'Benar. 18 + 26 = 44, dan 19 + 25 = 44.', mulai: () => { bingkaiAkhir(); } },
    ], () => next(2600));
  }
  function bingkaiAkhir() {
    beres = false;
    kini = null;
    bingkai(18);
    beres = true;
    k.sel[25].textContent = '🎨';
    jumlah.lastChild.replaceChildren('19 + ? = 44');
  }
  bingkai(6);
  wrap.append(tanya('Bingkai ini menutupi empat tanggal. Tanggal yang menyilang dijumlahkan. Seret bingkai ke tempat lain di kalender, dan perhatikan kedua jumlahnya.'), adegan, pesan.node);
}

function tanpaKalender(wrap, ctx, next) {
  const adegan = el('div', { class: 'klr-kartu' }, el('span', null, '1'), el('b', null, 'Tanggal 1 jatuh pada hari Rabu.'), el('b', null, 'Bulan ini berisi 31 hari.'));
  beruntun(wrap, ctx, adegan, [
    { teks: 'Sekarang kalendernya ditutup. Tanggal berapa saja yang juga jatuh pada hari Rabu?', opsi: ['7, 14, 21, 28', '8, 15, 22, 29', '8, 16, 24, 31'], benar: '8, 15, 22, 29',
      salah: 'Mulailah dari tanggal 1, lalu tambah 7 berkali-kali.', ok: 'Benar. 1 + 7 = 8, lalu 15, 22, dan 29.' },
    { teks: 'Tanggal 29 jatuh pada hari Rabu. Hari apa tanggal 31?', opsi: ['Kamis', 'Jumat', 'Sabtu'], benar: 'Jumat', salah: 'Tanggal 30 jatuh pada hari Kamis. Lanjutkan satu hari lagi.', ok: 'Benar. Tanggal 31 jatuh pada hari Jumat.' },
    { teks: 'Bulan ini berakhir pada tanggal 31. Bulan depan, tanggal 1 jatuh pada hari apa?', opsi: ['Rabu', 'Jumat', 'Sabtu', 'Minggu'], benar: 'Sabtu', salah: 'Tanggal 1 bulan depan datang tepat sesudah tanggal 31, yaitu hari Jumat.', ok: 'Benar. Sesudah hari Jumat adalah hari Sabtu.' },
  ], () => next(2600));
}

export default {
  id: 'sda-19-rahasia-kalender',
  title: 'Rahasia Kalender',
  topic: 'Pola',
  jenjang: 'sd-awal',
  age: '7–9 tahun',
  icon: '📅',
  source: null,
  rounds: 5,
  maxPlayers: 4,
  goal: 'Anak menemukan pola kalender, yaitu tambah 1, kurang 1, tambah 7, dan kurang 7, lalu memakainya untuk mencari tanggal tanpa menghitung satu per satu.',
  create: ronde('rahasia-kalender', [tertutup, aturan, lompat, menyilang, tanpaKalender]),
};
