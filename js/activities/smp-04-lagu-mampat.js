// Lagu yang Dimampatkan — SMP, compression. Repeated words go into a numbered
// dictionary, and every copy in the lyrics becomes one number. Cost: one per
// letter in the dictionary and the lyrics, one per number in the lyrics.
// Spaces and the entry numbers of the dictionary are free.

import { acak, button, dua, el, kabar, kolom, lengkapi, lubang, onTap, orang, panel, pas, pilihSemua, ronde, shake, tabel, tahap, tanya, ucap, uji } from './sdl-kit.js';

export const BAIT1 = ['tong tong tong kentongan berbunyi', 'tong tong tong kentongan berbunyi', 'ayo bangun ayo bangun hari sudah pagi', 'tong tong tong kentongan berbunyi'];
export const BAIT2 = ['cuci muka cuci tangan lalu sarapan', 'cuci muka cuci tangan lalu sarapan', 'ayo berangkat ayo berangkat ke sekolah', 'tong tong tong kentongan berbunyi'];
const PANTUN = [
  ['main layang layang di tanah lapang', 'main layang layang sampai petang', 'pulang pulang pulang ke rumah', 'main layang layang di tanah lapang'],
  ['ombak datang ombak pergi', 'perahu nelayan pulang pagi', 'ombak datang ombak pergi', 'ikan segar ikan segar dibawa pulang'],
  ['hujan turun hujan turun di atas genting', 'tik tik tik tik bunyinya', 'hujan turun hujan turun di atas genting', 'ayo tidur ayo tidur sudah malam'],
];
const KATA = ['tong', 'kentongan', 'berbunyi', 'ayo', 'bangun'], POTONGAN = ['tong tong tong kentongan berbunyi', 'ayo bangun'];
// Messages to unpack: a number stands for an entry.
const PESAN = [
  { kamus: ['padi menguning', 'di sawah', 'panen tiba'], isi: '1 2 1 2 petani tersenyum 1 2 3 3' },
  { kamus: ['gotong royong', 'kerja bakti'], isi: '1 1 2 2 bersama warga 1' },
  { kamus: ['ayo menabung', 'sedikit demi sedikit'], isi: '1 1 2 2 lama lama menjadi bukit 1' },
  { kamus: ['naik sepeda', 'ke sekolah', 'hati hati'], isi: '1 2 1 2 3 3 di jalan raya' },
  { kamus: ['kereta api', 'tut tut tut'], isi: '1 2 siapa hendak turut 1 2 2' },
  { kamus: ['satu dua tiga', 'lompat tali'], isi: '1 2 1 2 empat lima 1' },
];

export const huruf = (s) => s.replace(/\s/g, '').length;
const nomor = (t) => /^\d+$/.test(t);
const asli = (p) => p.isi.split(' ').map((t) => (nomor(t) ? p.kamus[t - 1] : t)).join(' ');
export const biayaIsi = (s) => s.split(' ').reduce((n, t) => n + (nomor(t) ? 1 : t.length), 0);
const persen = (a, b) => Math.round((100 * (a - b)) / a);

// Cheapest way to write one line with the given entries (dynamic programming).
// Returns [{ no, dari, n }] or [{ kata, dari, n: 1 }].
export function tulis(baris, entri) {
  const w = baris.split(' '), P = entri.map((e) => e.split(' ')), T = Array(w.length + 1).fill(null);
  T[w.length] = { b: 0 };
  for (let i = w.length - 1; i >= 0; i--) {
    T[i] = { b: w[i].length + T[i + 1].b, potong: { kata: w[i], dari: i, n: 1 } };
    P.forEach((p, k) => { if (p.every((x, j) => w[i + j] === x) && 1 + T[i + p.length].b < T[i].b) T[i] = { b: 1 + T[i + p.length].b, potong: { no: k + 1, dari: i, n: p.length } }; });
  }
  const hasil = [];
  for (let i = 0; i < w.length; i += T[i].potong.n) hasil.push(T[i].potong);
  return hasil;
}
// Costs of a text with old (free) and new entries.
export function hitung(teks, lama, baru) {
  const semua = [...lama, ...baru], baris = teks.map((b) => tulis(b, semua)), pakai = semua.map(() => 0);
  baris.flat().forEach((p) => { if (p.no) pakai[p.no - 1]++; });
  const kamus = baru.reduce((n, e) => n + huruf(e), 0), lirik = baris.flat().reduce((n, p) => n + (p.no ? 1 : p.kata.length), 0), awal = teks.reduce((n, b) => n + huruf(b), 0);
  return { baris, pakai, kamus, lirik, biaya: kamus + lirik, awal };
}
// The largest saving that one more entry can still give.
function sisaHemat(teks, lama, baru) {
  const kini = hitung(teks, lama, baru).biaya;
  let baik = 0;
  teks.forEach((b) => { const w = b.split(' '); for (let i = 0; i < w.length; i++) for (let j = i + 1; j <= w.length; j++) baik = Math.max(baik, kini - hitung(teks, lama, [...baru, w.slice(i, j).join(' ')]).biaya); });
  return baik;
}

// ---------- tiles ----------
const ubin = (t, cls = '') => el('span', { class: `lgm-ubin ${nomor(String(t)) ? 'no' : ''} ${cls}` }, String(t));
const deret = (s, cls = '') => el('span', { class: `lgm-deret ${cls}` }, s.split(' ').map((t) => (t[0] === '?' ? lubang(t.slice(1), 'lgm-isi') : ubin(t))));
const kamus = (entri, { judul = 'Kamus', awal = 1, onKetuk, ket = () => '', cls = '' } = {}) => {
  const isi = entri.map((e, i) => { const b = el(onKetuk ? 'button' : 'div', { class: 'lgm-entri', type: onKetuk ? 'button' : null, 'data-no': i + awal }, ubin(i + awal), '=', el('b', null, e), el('small', null, ket(e, i))); return onKetuk ? onTap(b, () => onKetuk(i + awal, b)) : b; });
  return el('div', { class: `lgm-kamus ${cls}` }, el('b', { class: 'lgm-judul' }, `📖 ${judul}`), isi);
};
const banyakHuruf = (e) => `${huruf(e)} huruf`;
const lirik = (judul, baris, cls = '') => el('div', { class: `lgm-lirik ${cls}` }, el('b', { class: 'lgm-judul' }, `🎵 ${judul}`), baris.map((b) => (b instanceof Node ? b : deret(b))));
const biaya = (a, b, c, namaA = 'Biaya kamus', namaB = 'Biaya lirik', namaC = 'Biaya seluruhnya') => el('div', { class: 'lgm-biaya' }, [[namaA, a], ['+'], [namaB, b], ['='], [namaC, c]].map(([t, v]) => (v === undefined ? el('i', null, t) : el('span', null, el('small', null, t), typeof v === 'string' && v[0] === '?' ? lubang(v.slice(1)) : el('b', null, v)))));

// ---------- the compressor ----------
// Children tap the first and the last word of a piece and make it an entry.
// onTambah(hemat, api) runs after every new entry.
function mesin(ctx, teks, { lama = [], maks = 9, onTambah, bolehHapus = true, untung = true } = {}) {
  const baru = [];
  let pilih = null, kunci = false;
  const kiri = el('div', { class: 'lgm-lirik' }), kanan = el('div', { class: 'lgm-sisi' }), pesan = kabar();
  const jadikan = button('', () => {
    if (kunci || !pilih) return;
    const e = teks[pilih.r].split(' ').slice(pilih.a, pilih.b + 1).join(' ');
    if ([...lama, ...baru].includes(e)) { pesan.info(`Potongan “${e}” sudah ada di kamus.`); pilih = null; gambar(); return; }
    if (baru.length >= maks) { pesan.info(`Kamus ini hanya boleh memiliki ${maks} entri baru. Hapus satu entri lebih dulu dengan mengetuk tanda ✕.`); return; }
    const dulu = hitung(teks, lama, baru).biaya;
    baru.push(e); pilih = null; ctx.sound.good(); gambar();
    const h = hitung(teks, lama, baru), n = h.pakai.at(-1), beda = dulu - h.biaya;
    (beda > 0 ? pesan.ok : pesan.info)(`Entri “${e}” dipakai ${n} kali. ${beda > 0 ? `Biayanya berkurang ${beda}.` : beda === 0 ? 'Biayanya tidak berubah.' : `Biayanya justru bertambah ${-beda}.`}`);
    onTambah?.(beda, api, e);
  }, 'primary');
  const ketuk = (r, i) => {
    if (kunci) return;
    pilih = !pilih || pilih.r !== r || pilih.b > pilih.a ? { r, a: i, b: i } : { r, a: Math.min(pilih.a, i), b: Math.max(pilih.a, i) };
    ctx.sound.tap(); pesan.hapus(); gambar();
  };
  function gambar() {
    const h = hitung(teks, lama, baru);
    kiri.replaceChildren(el('b', { class: 'lgm-judul' }, '🎵 Lirik asli'), ...teks.map((b, r) => el('div', { class: 'lgm-baris' }, h.baris[r].map((p) => {
      const isi = Array.from({ length: p.n }, (_, k) => { const i = p.dari + k; return onTap(el('button', { class: `lgm-ubin ${pilih?.r === r && i >= pilih.a && i <= pilih.b ? 'pilih' : ''}`, type: 'button', 'data-k': `${r}-${i}` }, b.split(' ')[i]), () => ketuk(r, i)); });
      return p.no ? el('span', { class: 'lgm-ganti' }, el('i', null, p.no), isi) : isi;
    }))));
    const e = pilih && teks[pilih.r].split(' ').slice(pilih.a, pilih.b + 1).join(' ');
    jadikan.textContent = e ? `➕ Jadikan entri: ${e}` : 'Ketuk kata pertama, lalu kata terakhir';
    jadikan.disabled = !e || kunci;
    kanan.replaceChildren(
      el('div', { class: 'lgm-kamus' }, el('b', { class: 'lgm-judul' }, '📖 Kamus'), [...lama, ...baru].map((x, k) => {
        const L = huruf(x), n = h.pakai[k], u = n * L - L - n, i = k - lama.length;
        return el('div', { class: 'lgm-entri' }, ubin(k + 1), '=', el('b', null, x), el('small', { class: i < 0 || !untung ? '' : u > 0 ? 'untung' : u < 0 ? 'rugi' : '' }, i < 0 ? 'sudah ada' : untung ? (n ? (u > 0 ? `untung ${u}` : u < 0 ? `rugi ${-u}` : 'impas') : 'tidak terpakai') : banyakHuruf(x)),
          i >= 0 && bolehHapus && !kunci ? onTap(el('button', { class: 'lgm-hapus', type: 'button', 'aria-label': `hapus entri ${k + 1}` }, '✕'), () => { if (kunci) return; baru.splice(i, 1); pilih = null; ctx.sound.tap(); pesan.hapus(); gambar(); }) : null);
      }), lama.length + baru.length ? null : el('span', { class: 'lgm-kosong' }, 'Kamus masih kosong.')),
      lirik('Lirik mampat', !(lama.length + baru.length) ? [el('span', { class: 'lgm-kosong' }, 'Lirik mampat muncul setelah ada entri.')] : h.baris.map((b) => el('span', { class: 'lgm-deret' }, b.map((p) => ubin(p.no ?? p.kata)))), 'kecil'),
      biaya(h.kamus, h.lirik, h.biaya, lama.length ? 'Entri baru' : 'Biaya kamus'),
      el('div', { class: 'lgm-hemat' }, `Tanpa kamus: ${h.awal}. Dihemat: ${h.awal - h.biaya} (${persen(h.awal, h.biaya)}%).`));
  }
  const api = { node: el('div', { class: 'lgm-mesin' }, kolom(kiri, jadikan, pesan.node), kanan), pesan, baru, hitung: () => hitung(teks, lama, baru), kunci() { kunci = true; pilih = null; gambar(); jadikan.remove(); }, sisa: () => sisaHemat(teks, lama, baru) };
  gambar();
  return api;
}
// A round step: reach the smallest cost with at most `maks` new entries.
const mampatkan = ({ teks, bait, lama, maks, target, ok }) => (wrap, ctx, next) => {
  let beres = false;
  const m = mesin(ctx, bait, { lama, maks, onTambah(_, api) {
    if (beres) return;
    const b = api.hitung().biaya;
    if (b <= target) { beres = true; api.kunci(); api.pesan.ok(ok); next(3600); return; }
    if (api.baru.length >= maks) api.pesan.info(`Biayanya sekarang ${b}, padahal masih dapat menjadi ${target}. Hapus satu entri dengan mengetuk tanda ✕, lalu cari potongan yang lebih panjang atau lebih sering muncul.`);
  } });
  wrap.append(tanya(teks), m.node);
};

// ---------- unpacking ----------
// pilihEntri: children tap the entry that belongs to the lit number;
// otherwise they tap the numbers themselves, in any order.
function bongkar(ctx, p, { pilihEntri, onSelesai }) {
  const T = p.isi.split(' ').map((t) => ({ t, buka: !nomor(t) })), baris = el('div', { class: 'lgm-pesan' }), pesan = kabar();
  let beres = false;
  const buka = (x) => { x.buka = true; ctx.sound.tap(); gambar(); if (T.every((y) => y.buka)) { beres = true; onSelesai(); } };
  const kini = () => T.find((x) => !x.buka);
  const K = kamus(p.kamus, { judul: 'Kamus dari teman', ket: banyakHuruf, onKetuk: pilihEntri ? (n, b) => {
    if (beres) return;
    if (String(n) !== kini().t) { ctx.mistake(); shake(b); pesan.salah(`Nomor yang menyala adalah ${kini().t}. Cari entri dengan nomor itu di kamus.`); return; }
    pesan.hapus(); buka(kini());
  } : null });
  function gambar() {
    baris.replaceChildren(...T.map((x) => {
      if (!nomor(x.t)) return ubin(x.t);
      if (x.buka) return el('span', { class: 'lgm-ganti' }, el('i', null, x.t), p.kamus[x.t - 1].split(' ').map((w) => ubin(w)));
      if (pilihEntri) return ubin(x.t, x === kini() ? 'nyalakan' : '');
      return onTap(el('button', { class: 'lgm-ubin no ketuk', type: 'button', 'aria-label': `bongkar nomor ${x.t}` }, x.t), () => { if (!x.buka) buka(x); });
    }));
  }
  gambar();
  return { node: el('div', { class: 'lgm-mesin' }, K, el('div', { class: 'lgm-lirik' }, el('b', { class: 'lgm-judul' }, '✉️ Pesan mampat'), baris)), pesan };
}

// ---------- a made-up parang batik, drawn again at a lower quality ----------
function batik(c) {
  const g = c.getContext('2d'), W = c.width, H = c.height;
  g.fillStyle = '#f5e6c8'; g.fillRect(0, 0, W, H); g.lineCap = 'round';
  for (let d = -H; d < W + H; d += 40) {
    g.strokeStyle = '#5b3a1a'; g.lineWidth = 9; g.beginPath();
    for (let y = 0; y <= H; y += 4) { const x = d + y + Math.sin(y / 9) * 7; if (y) g.lineTo(x, y); else g.moveTo(x, y); }
    g.stroke(); g.strokeStyle = '#a0522d'; g.lineWidth = 3;
    for (let y = 10; y < H; y += 22) { g.beginPath(); g.arc(d + y + 18, y, 5, 0, Math.PI * 2); g.stroke(); }
    g.fillStyle = '#2b1a0c';
    for (let y = 0; y < H; y += 11) g.fillRect(d + y + 8, y, 2, 2);
  }
}
const UKURAN = [[5, 0.1], [30, 0.5], [100, 3]];
export function ukuranMB(q) {
  const k = q <= 30 ? 0 : 1, [q0, s0] = UKURAN[k], [q1, s1] = UKURAN[k + 1];
  return Math.exp(Math.log(s0) + ((Math.log(s1) - Math.log(s0)) * (q - q0)) / (q1 - q0));
}
function foto(q0, cls = '') {
  const penuh = el('canvas', { width: 320, height: 200 }), c = el('canvas', { class: 'lgm-batik', width: 320, height: 200 }), ket = el('b', null);
  batik(penuh);
  const atur = (q) => {
    const g = c.getContext('2d'), w = Math.max(4, Math.round(3.2 * q)), h = Math.max(3, Math.round(2 * q)), t = el('canvas', { width: w, height: h });
    t.getContext('2d').drawImage(penuh, 0, 0, w, h);
    g.imageSmoothingEnabled = q > 12; g.clearRect(0, 0, 320, 200); g.drawImage(t, 0, 0, 320, 200);
    ket.textContent = `${q}% · ${ukuranMB(q).toLocaleString('id-ID', { maximumFractionDigits: 2 })} MB`;
  };
  atur(q0);
  return { node: el('div', { class: `lgm-foto ${cls}` }, c, ket), atur };
}

// ---------- extra modes ----------
const layar = (root) => { const wrap = el('div', { class: 'act pk sl lagu-mampat' }); root.append(wrap); pas(wrap); return wrap; };
const LAGU = [['Bait 1', BAIT1, []], ['Bait 2', BAIT2, POTONGAN], ...PANTUN.map((p, i) => [`Pantun ${i + 1}`, p, []])];

const pemampat = (root, ctx) => {
  const wrap = layar(root);
  const buka = (k) => {
    const [nama, teks, lama] = LAGU[k], m = mesin(ctx, teks, { lama, onTambah(_, api) { if (api.sisa() <= 0) { ctx.sound.win(); const h = api.hitung(), rugi = api.baru.some((e, i) => { const n = h.pakai[lama.length + i], L = huruf(e); return n * L <= L + n; }); api.pesan.ok(`Biayanya ${h.biaya}. Tidak ada entri lain yang dapat menguranginya lagi. ${rugi ? 'Sekarang, hapus entri yang rugi atau tidak terpakai, lalu lihat biayanya.' : 'Semua entrimu menguntungkan.'}`); } } });
    wrap.replaceChildren(tanya(`Mampatkan ${nama} dengan kamus yang paling hemat.${lama.length ? ' Kamus dari bait 1 sudah tersimpan di ponsel penerima, jadi entri itu tidak menambah biaya.' : ''}`), el('div', { class: 'row' }, LAGU.map(([n], i) => button(n, () => buka(i), i === k ? 'primary' : ''))), m.node);
  };
  buka(0);
};

const pembongkar = (root, ctx) => {
  const wrap = layar(root);
  let urut = [];
  function mulai() {
    if (!urut.length) urut = acak.shuffle(PESAN);
    const p = urut.pop(), a = huruf(asli(p)), b = p.kamus.reduce((n, e) => n + huruf(e), 0) + biayaIsi(p.isi);
    const x = bongkar(ctx, p, { onSelesai() {
      wrap.replaceChildren();
      const h = a - b, opsi = acak.shuffle([h, h + acak.pick([3, 5, 6]), Math.max(1, h - acak.pick([2, 4, 5]))]);
      uji(() => kolom(x.node, el('b', { class: 'lgm-hemat' }, `Pesan aslinya berisi ${a} huruf.`)), [{ teks: 'Pesan sudah terbongkar. Hitung biaya kamus dan pesan mampatnya. Berapa huruf yang dihemat?', opsi, benar: h, salah: `Biaya kamusnya adalah ${b - biayaIsi(p.isi)}, dan biaya pesan mampatnya adalah ${biayaIsi(p.isi)}. Kurangkan jumlah keduanya dari ${a}.`, ok: `Benar. ${a} − ${b} = ${h}.` }], 0)(wrap, ctx, () => wrap.append(button('Pesan berikutnya', mulai, 'primary')));
    } });
    wrap.replaceChildren(tanya('Teman mengirim pesan mampat bersama kamusnya. Ketuk setiap nomor untuk menggantinya dengan isi entri.'), x.node);
  }
  mulai();
};

const kompresiFoto = (root, ctx) => {
  const wrap = layar(root), f = foto(100, 'besar');
  const geser = el('input', { type: 'range', min: 5, max: 100, value: 100, class: 'lgm-geser', 'aria-label': 'kualitas foto' });
  geser.addEventListener('input', () => f.atur(Number(geser.value)));
  wrap.append(tanya('Geser kualitas foto batik ini. Perhatikan gambar dan perkiraan ukuran berkasnya. Pada kualitas berapa gambarnya mulai terlihat rusak?'), f.node, geser,
    el('div', { class: 'row' }, [100, 30, 5].map((q) => button(`${q}%`, () => { geser.value = q; f.atur(q); ctx.sound.tap(); }))),
    el('p', { class: 'sl-catatan' }, 'Detail yang sudah dibuang tidak dapat dikembalikan. Teks dan angka tidak boleh dimampatkan dengan cara ini.'));
};

const berebutHemat = (root, ctx) => {
  const wrap = layar(root);
  let ke = 0;
  function mulai() {
    const [nama, teks] = LAGU.filter(([n]) => n !== 'Bait 2')[ke++ % 4], skor = [0, 0], papan = el('p', { class: 'pk-skor' }), p = tanya('');
    let giliran = 0;
    const isi = () => {
      p.textContent = `Tim ${giliran + 1}, tambahkan satu entri untuk ${nama}. Huruf yang dihemat oleh entri itu menjadi skor timmu.`;
      papan.replaceChildren(...skor.map((n, i) => el('span', { class: i === giliran ? 'kini' : '' }, `Tim ${i + 1}: ${n} huruf`)));
    };
    const m = mesin(ctx, teks, { maks: 99, bolehHapus: false, untung: false, onTambah(beda, api) {
      skor[giliran] += beda;
      giliran = 1 - giliran; isi();
      if (api.sisa() > 0) return;
      const h = api.hitung();
      api.kunci(); ctx.sound.win();
      p.textContent = `Permainan selesai karena tidak ada lagi entri yang menguntungkan. Biaya akhirnya ${h.biaya}.`;
      api.pesan.ok(skor[0] === skor[1] ? `Kedua tim seri dengan ${skor[0]} huruf.` : `Tim ${skor[0] > skor[1] ? 1 : 2} menang.`);
      wrap.append(button('🔁 Lirik berikutnya', mulai, 'primary'));
    } });
    isi();
    wrap.replaceChildren(p, papan, m.node);
  }
  mulai();
};

// ---------- the six questions ----------
const teman = () => orang('Sekar', 'anak_hijab', { baju: '#2a9d8f', warna: '#4f86c6' });
const LIRIK_KATA = ['1 1 1 2 3', '1 1 1 2 3', '4 5 4 5 hari sudah pagi', '1 1 1 2 3'], LIRIK_POTONG = ['1', '1', '2 2 hari sudah pagi', '1'];
const papanDua = (entri, judul, baris, bawah) => kolom(el('div', { class: 'lgm-mesin' }, kamus(entri, { judul, ket: banyakHuruf }), lirik('Lirik mampat bait 1', baris)), bawah);
const ENTRI = [['tong', 4, 9], ['ayo bangun', 9, 2], ['di', 2, 2], ['pagi', 4, 1], ['hari sudah pagi', 13, 1]];
const hasilEntri = ([, L, k]) => { const u = k * L - L - k; return u > 0 ? `untung ${u}` : u < 0 ? `rugi ${-u}` : 'impas'; };
const papanUntung = (kosong, sampai) => tabel(['Entri', 'Huruf', 'Dipakai', 'Tanpa kamus', 'Dengan kamus', 'Hasil'], ENTRI.slice(0, sampai).map((e, i) => [e[0], e[1], `${e[2]} kali`, ...(kosong.includes(i) ? [`?a${i}`, `?b${i}`, `?c${i}`] : [e[1] * e[2], e[1] + e[2], hasilEntri(e)])]), 'kiri');
const isiUntung = (teks, kosong, sampai, ok) => lengkapi({
  teks, adegan: () => papanUntung(kosong, sampai), ok,
  opsi: (i) => (i[0] === 'c' ? ['untung 7', 'untung 9', 'impas', 'rugi 1', 'rugi 4'] : [4, 5, 11, 13, 14, 18]),
  jawab: Object.fromEntries(kosong.flatMap((i) => [[`a${i}`, ENTRI[i][1] * ENTRI[i][2]], [`b${i}`, ENTRI[i][1] + ENTRI[i][2]], [`c${i}`, hasilEntri(ENTRI[i])]])),
  salah: (k) => (k[0][0] === 'a' ? 'Biaya tanpa kamus adalah banyak huruf dikali banyak pemakaian.' : k[0][0] === 'b' ? 'Biaya dengan kamus adalah banyak huruf ditambah satu nomor untuk setiap pemakaian.' : 'Bandingkan biaya tanpa kamus dan biaya dengan kamus. Selisihnya adalah untung atau rugi.'),
});
const KONTEN = [['🎧 Lagu di aplikasi musik', 'K'], ['💳 Nomor rekening di dalam pesan', 'T'], ['🎬 Video kegiatan sekolah', 'K'], ['💾 Berkas program aplikasi', 'T'], ['📄 Dokumen nilai rapor', 'T'], ['🤳 Foto untuk status', 'K']];

export default {
  id: 'smp-04-lagu-mampat',
  title: 'Lagu yang Dimampatkan',
  topic: 'Kompresi tanpa kehilangan dan dengan kehilangan',
  jenjang: 'smp',
  age: '13–15 tahun',
  icon: '🎶',
  source: { name: 'aktivitas You Can Say That Again! dalam buku CS Unplugged karya Tim Bell, Ian H. Witten, dan Mike Fellows', url: 'https://www.csunplugged.org/en/topics/text-compression/' },
  rounds: 6,
  maxPlayers: 4,
  goal: 'Murid membongkar dan menyusun lirik mampat dengan kamus bernomor, menghitung untung dan rugi setiap entri, lalu membedakan kompresi tanpa kehilangan dan dengan kehilangan.',
  extraModes: [
    { id: 'pemampat', icon: '🗜️', label: 'Pemampat', desc: 'Jadikan potongan lirik yang berulang sebagai entri kamus. Biaya, penghematan, serta untung atau rugi setiap entri langsung terlihat.', create: pemampat },
    { id: 'pembongkar', icon: '📦', label: 'Pembongkar', desc: 'Ketuk setiap nomor pada pesan mampat untuk menyalin isi entrinya, lalu hitung huruf yang dihemat.', create: pembongkar },
    { id: 'foto', icon: '🖼️', label: 'Kompresi Foto', desc: 'Geser kualitas foto batik dari 100% sampai 5%, lalu lihat gambar dan ukuran berkasnya berubah.', create: kompresiFoto },
    { id: 'tim', icon: '🤝', label: 'Berebut Hemat', desc: 'Dua tim bergiliran menambahkan satu entri kamus untuk lirik yang sama. Banyak huruf yang dihemat menjadi skor tim.', create: berebutHemat },
  ],
  create: ronde('sl lagu-mampat', [
    tahap(
      uji(() => kolom(el('div', { class: 'lgm-mesin' }, lirik('Lirik asli', ['ayo makan ayo makan']), kamus(['ayo makan'], { ket: banyakHuruf }), lirik('Lirik mampat', ['1 1'])), el('div', { class: 'lgm-hemat' }, 'Setiap huruf berbiaya 1. Setiap nomor di dalam lirik juga berbiaya 1.')), [{ teks: 'Bagian yang berulang ditulis satu kali di kamus, lalu diganti dengan nomor. Kamus dan lirik mampat dikirim bersama. Berapa biaya kiriman ini?', opsi: [2, 8, 10, 16], benar: 10, salah: 'Hitung 8 huruf di kamus, lalu tambahkan 2 nomor di lirik mampat.', ok: 'Benar. 8 + 2 = 10. Tanpa kamus, biayanya 16.' }]),
      (wrap, ctx, next) => { const x = bongkar(ctx, PESAN[0], { pilihEntri: true, onSelesai() { x.pesan.ok('Benar. Pesan aslinya sudah terbaca lengkap.'); next(3000); } }); wrap.append(tanya('Sekar mengirim pesan mampat bersama kamusnya. Bongkar pesan itu. Ketuk entri kamus yang sesuai dengan nomor yang menyala.'), x.node, x.pesan.node); },
      lengkapi({ teks: 'Hitung biaya kiriman Sekar. Hitung semua huruf di kamus. Lalu, hitung nomor dan huruf di pesan mampat.', adegan: () => kolom(el('div', { class: 'lgm-mesin' }, kamus(PESAN[0].kamus), lirik('Pesan mampat', ['1 2 1 2 petani tersenyum', '1 2 3 3'])), biaya('?a', '?b', '?c', 'Biaya kamus', 'Biaya pesan')), opsi: (i) => ({ a: [26, 27, 29, 31], b: [8, 15, 23, 25], c: [44, 50, 52, 56] })[i], jawab: { a: 29, b: 23, c: 52 }, salah: (k) => (k[0] === 'a' ? 'Hitung huruf pada ketiga entri, tanpa spasi dan tanpa nomor urutnya.' : k[0] === 'b' ? 'Ada 8 nomor di pesan mampat. Tambahkan huruf pada kata petani dan tersenyum.' : 'Jumlahkan biaya kamus dan biaya pesan.'), ok: 'Benar. 29 + 23 = 52.' }),
      uji(() => ucap(teman(), 'Pesan asliku berisi 93 huruf. Biaya kirimannya hanya 52.'), [{ teks: 'Berapa huruf yang dihemat oleh Sekar?', opsi: [31, 41, 52, 145], benar: 41, salah: 'Kurangkan biaya kiriman dari banyak huruf pesan asli.', ok: 'Benar. 93 − 52 = 41.' }]),
    ),
    tahap(
      pilihSemua({ teks: 'Pada kamus kata, setiap kata yang muncul lebih dari satu kali menjadi entri. Tiga entri sudah dibuat. Kata mana lagi yang harus menjadi entri?', adegan: () => el('div', { class: 'lgm-mesin' }, lirik('Kentongan Pagi, bait 1', BAIT1), kamus(KATA.slice(0, 3), { judul: 'Kamus kata' })), opsi: ['ayo', 'bangun', 'hari', 'sudah', 'pagi'], benar: ['ayo', 'bangun'], salah: 'Hitung berapa kali setiap kata muncul pada bait 1. Pilih kata yang muncul lebih dari satu kali.', ok: 'Benar. Kata ayo dan bangun muncul dua kali.' }),
      lengkapi({ teks: 'Ganti kata pada baris 2 dan baris 3 dengan nomor entrinya. Baris 1 sudah dikerjakan sebagai contoh, dan baris 4 sama dengan baris 1.', adegan: () => el('div', { class: 'lgm-mesin' }, kolom(lirik('Lirik asli', BAIT1.slice(1, 3)), kamus(KATA, { judul: 'Kamus kata' })), lirik('Lirik mampat bait 1', [LIRIK_KATA[0], '?a ?b ?c ?d ?e', '?f ?g ?h ?i hari sudah pagi', LIRIK_KATA[3]])), opsi: [1, 2, 3, 4, 5], jawab: { a: 1, b: 1, c: 1, d: 2, e: 3, f: 4, g: 5, h: 4, i: 5 }, salah: 'Baca lirik aslinya kata demi kata, lalu cari nomor kata itu di kamus.', ok: 'Benar. Sekarang, setiap kata yang berulang hanya ditulis satu kali di kamus.' }),
      lengkapi({ teks: 'Hitung biaya bait 1 dengan kamus kata. Ingat, setiap huruf dan setiap nomor di lirik berbiaya 1.', adegan: () => papanDua(KATA, 'Kamus kata', LIRIK_KATA, biaya('?a', '?b', '?c')), opsi: (i) => ({ a: [25, 28, 30, 35], b: [19, 30, 32, 34], c: [56, 60, 62, 64] })[i], jawab: { a: 30, b: 32, c: 62 }, salah: (k) => (k[0] === 'a' ? 'Jumlahkan banyak huruf pada kelima entri.' : k[0] === 'b' ? 'Hitung nomornya pada keempat baris, lalu tambahkan 13 huruf pada hari sudah pagi.' : 'Jumlahkan biaya kamus dan biaya lirik.'), ok: 'Benar. Tanpa kamus, bait 1 berbiaya 118. Sekarang, biayanya hanya 62.' }),
    ),
    tahap(
      mampatkan({ teks: 'Sebuah entri boleh berisi beberapa kata. Ketuk kata pertama dan kata terakhir dari potongan lirik yang berulang. Buat paling banyak dua entri dan capai biaya 56.', bait: BAIT1, maks: 2, target: 56, ok: 'Hebat! Dengan aturan kamus ini, 56 adalah biaya terkecil untuk bait 1.' }),
      lengkapi({ teks: 'Bandingkan kedua kamus untuk bait 1. Tanpa kamus, bait 1 berbiaya 118 huruf.', adegan: () => tabel(['', 'Kamus kata', 'Kamus potongan'], [['Biaya seluruhnya', 62, 56], ['Huruf yang dihemat', '?a', '?b'], ['Persentase penghematan', '?c', '?d']], 'kiri'), opsi: (i) => (i < 'c' ? [46, 56, 62, 72] : ['sekitar 38%', 'sekitar 47%', 'sekitar 53%', 'sekitar 62%']), jawab: { a: 56, b: 62, c: 'sekitar 47%', d: 'sekitar 53%' }, salah: (k) => (k[0] < 'c' ? 'Kurangkan biaya seluruhnya dari 118.' : 'Bagilah huruf yang dihemat dengan 118, lalu kalikan dengan 100.'), ok: 'Benar. Kamus potongan menghemat lebih dari separuh lirik.' }),
      uji(() => tabel(['', 'Kamus kata', 'Kamus potongan'], [['Biaya kamus', 30, 38], ['Biaya lirik', 32, 18], ['Biaya seluruhnya', 62, 56]], 'kiri').node, [{ teks: 'Biaya kamus potongan lebih besar. Mengapa biaya seluruhnya justru lebih kecil?', opsi: ['Karena satu nomor menggantikan beberapa kata sekaligus', 'Karena huruf di kamus tidak dihitung', 'Karena liriknya menjadi lebih pendek setelah dibongkar'], benar: 'Karena satu nomor menggantikan beberapa kata sekaligus', salah: 'Bandingkan biaya lirik pada kedua kamus. Berapa kata yang digantikan oleh satu nomor?', ok: 'Benar. Biaya lirik turun 14, sedangkan biaya kamus hanya naik 8.' }]),
    ),
    tahap(
      isiUntung('Periksa setiap entri seolah-olah hanya entri itu yang ada di kamus. Lengkapi papan untung dan rugi. Entri “di” berasal dari lirik lain, yaitu “di rumah di sekolah”.', [1, 2], 3, 'Benar. Entri yang pendek dan jarang dipakai belum tentu menguntungkan.'),
      isiUntung('Dua entri ini hanya dipakai satu kali. Lengkapi papannya.', [3, 4], 5, 'Benar. Kedua entri itu sama-sama rugi 1.'),
      uji(() => papanUntung([], 5).node, [
        { teks: 'Mengapa entri yang hanya dipakai satu kali selalu rugi 1?', opsi: ['Karena hurufnya tetap ditulis lengkap di kamus, lalu ditambah satu nomor', 'Karena entri itu terlalu panjang', 'Karena entri itu tidak dapat dibongkar'], benar: 'Karena hurufnya tetap ditulis lengkap di kamus, lalu ditambah satu nomor', salah: 'Bandingkan biaya dengan kamus dan biaya tanpa kamus pada entri pagi.', ok: 'Benar. Huruf yang ditulis tidak berkurang, tetapi ada satu nomor tambahan.' },
        { teks: 'Lengkapi aturan ini. Biaya dengan kamus = banyak huruf entri + …', opsi: ['banyak pemakaian entri itu', 'banyak kata di dalam lirik', 'nomor urut entri itu'], benar: 'banyak pemakaian entri itu', salah: 'Lihat baris tong. Biaya dengan kamus adalah 13, yaitu 4 + 9. Apa arti angka 9?', ok: 'Benar. Setiap pemakaian ditulis sebagai satu nomor.' },
        { teks: 'Sebuah kalimat tidak memiliki kata yang berulang. Apa yang terjadi pada biayanya jika kalimat itu dimampatkan dengan kamus?', opsi: ['Biayanya bertambah', 'Biayanya menjadi separuh', 'Biayanya menjadi nol'], benar: 'Biayanya bertambah', salah: 'Setiap entri hanya akan dipakai satu kali. Apakah entri seperti itu untung atau rugi?', ok: 'Benar. Setiap entri menambah biaya 1. Teks seperti itu tidak dapat dimampatkan dengan kamus.' },
      ], 3200),
    ),
    tahap(
      mampatkan({ teks: 'Bait 2 dikirim sesudah bait 1. Entri 1 dan 2 sudah tersimpan di ponsel penerima, jadi tidak menambah biaya. Tambahkan dua entri baru yang paling menguntungkan sampai biayanya 55.', bait: BAIT2, lama: POTONGAN, maks: 2, target: 55, ok: 'Hebat! Tanpa kamus, bait 2 berbiaya 120. Sekarang, biayanya hanya 55.' }),
      uji(() => el('div', { class: 'lgm-mesin' }, kamus([...POTONGAN, 'cuci muka cuci tangan lalu sarapan', 'ayo berangkat']), lirik('Lirik mampat bait 2', ['3', '3', '4 4 ke sekolah', '1'])), [
        { teks: 'Baris terakhir bait 2 hanya membutuhkan biaya 1. Mengapa?', opsi: ['Karena baris itu sama dengan entri 1, dan entri 1 sudah dikirim bersama bait 1', 'Karena baris itu hanya berisi satu kata', 'Karena baris terakhir tidak perlu dikirim'], benar: 'Karena baris itu sama dengan entri 1, dan entri 1 sudah dikirim bersama bait 1', salah: 'Lihat nomor pada baris terakhir. Kapan entri itu dikirim kepada penerima?', ok: 'Benar. Pengirim cukup menulis nomornya.' },
        { teks: 'Apa yang terjadi jika penerima tidak memiliki kamus dari bait 1?', opsi: ['Penerima tidak dapat membongkar nomor 1', 'Penerima tetap dapat membaca seluruh lirik', 'Lirik itu menjadi lebih pendek'], benar: 'Penerima tidak dapat membongkar nomor 1', salah: 'Nomor hanya berarti jika penerima memiliki entrinya.', ok: 'Benar. Pengirim dan penerima harus memiliki kamus yang sama.' },
      ], 3200),
    ),
    tahap(
      uji(() => el('div', { class: 'lgm-tiga' }, [100, 30, 5].map((q) => foto(q).node)), [
        { teks: 'Ponsel dapat mengecilkan foto dengan membuang detail yang hampir tidak terlihat. Versi mana yang cukup jelas dan hemat kuota untuk grup kelas?', opsi: ['Versi 100%', 'Versi 30%', 'Versi 5%'], benar: 'Versi 30%', salah: (o) => (o === 'Versi 5%' ? 'Versi 5% sangat kecil, tetapi motifnya sudah tidak jelas. Versi itu hanya cocok jika fotonya dilihat sekilas.' : 'Versi 100% berukuran enam kali versi 30%, padahal di layar ponsel keduanya hampir sama.'), ok: 'Benar. Ukurannya hanya 0,5 MB, dan motifnya masih jelas.' },
        { teks: 'Versi mana yang cocok untuk dicetak sebagai spanduk?', opsi: ['Versi 100%', 'Versi 30%', 'Versi 5%'], benar: 'Versi 100%', salah: 'Cetakan yang besar memperlihatkan semua detail, termasuk bagian yang kabur.', ok: 'Benar. Spanduk memerlukan semua detail foto.' },
        { teks: 'Detail foto yang sudah dibuang tidak dapat dikembalikan. Bagaimana dengan lirik yang dimampatkan dengan kamus?', opsi: ['Lirik itu dapat dibongkar persis seperti aslinya, jadi termasuk kompresi tanpa kehilangan', 'Lirik itu juga kehilangan sebagian kata, jadi termasuk kompresi dengan kehilangan'], benar: 'Lirik itu dapat dibongkar persis seperti aslinya, jadi termasuk kompresi tanpa kehilangan', salah: 'Ingat pesan Sekar pada soal 1. Apakah ada kata yang hilang setelah pesan itu dibongkar?', ok: 'Benar. Kompresi foto tadi disebut kompresi dengan kehilangan.' },
      ], 3000),
      lengkapi({ teks: 'Pilih T jika konten harus dimampatkan tanpa kehilangan. Pilih K jika konten boleh dimampatkan dengan kehilangan.', adegan: () => el('div', { class: 'lgm-konten' }, KONTEN.map(([n], i) => el('div', null, el('span', null, n), lubang(i)))), opsi: ['T', 'K'], jawab: Object.fromEntries(KONTEN.map(([, v], i) => [i, v])), salah: 'Bayangkan satu huruf, satu angka, atau satu titik gambar berubah. Apakah kontennya masih dapat dipakai?', ok: 'Benar. Teks, angka, dan program harus tetap persis sama.' }),
      uji(() => null, [{ teks: 'Mengapa teks dan angka tidak boleh dimampatkan dengan kehilangan?', opsi: ['Karena satu huruf atau angka yang berubah dapat mengubah artinya', 'Karena teks selalu lebih besar daripada foto', 'Karena teks tidak dapat dimampatkan sama sekali'], benar: 'Karena satu huruf atau angka yang berubah dapat mengubah artinya', salah: 'Bayangkan satu angka pada nomor rekening berubah. Apa akibatnya?', ok: 'Benar. Mata dan telinga hampir tidak menyadari detail foto dan bunyi yang hilang, tetapi arti teks dapat berubah.' }], 3200),
    ),
  ]),
};
