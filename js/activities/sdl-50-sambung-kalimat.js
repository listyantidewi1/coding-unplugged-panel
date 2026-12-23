// Mesin Penyambung Kalimat — SD Lanjut (10–12 tahun), menebak kata berikutnya dari contoh.
// The machine board lists the words that follow each word in the example book.

import { acak, adu, button, dua, el, kabar, kolom, langkah, lengkapi, lubang, panel, ronde, tabel, tahap, tanya, uji } from './sdl-kit.js';

const DAMAR = ['Ibu memasak sayur di dapur', 'Ayah membaca koran di teras', 'Adik mencuci piring di dapur', 'Ibu mencuci sepeda di halaman', 'Ayah memasak nasi di dapur', 'Adik membaca buku di kamar'];
const ESTI = ['Ibu memetik cabai di kebun', 'Ayah menanam jagung di ladang', 'Adik memetik bunga di kebun', 'Ibu menjual cabai di pasar', 'Ayah menjual jagung di pasar', 'Adik menanam bunga di kebun'];
function lanjutan(buku) {
  const d = { MULAI: [] };
  for (const k of buku) { const w = ['MULAI', ...k.split(' ')]; for (let i = 0; i < w.length - 1; i++) (d[w[i]] ??= []).push(w[i + 1]); }
  return d;
}
const papan = (buku) => Object.fromEntries(Object.entries(lanjutan(buku)).map(([a, d]) => [a, Array.from({ length: 6 }, (_, i) => d[i % d.length])]));
const PD = papan(DAMAR), PE = papan(ESTI);
const unik = (a) => [...new Set(a)];
const BARIS_D = ['MULAI', 'Ibu', 'Ayah', 'Adik', 'memasak', 'membaca', 'mencuci', 'di'], BARIS_E = ['MULAI', 'Ibu', 'Ayah', 'Adik', 'memetik', 'menanam', 'menjual', 'di'];
const dadu = (n) => el('span', { class: 'smb-dadu' }, '⚀⚁⚂⚃⚄⚅'[n - 1]);
// The board; kosong maps a row to the cells left open.
const papanMesin = (p, baris, kosong = {}, judul) => { const t = tabel(['Kata terakhir', ...[1, 2, 3, 4, 5, 6].map(dadu)], baris.map((b) => [b, ...p[b].map((w, i) => (kosong[b]?.includes(i) ? `?${b}${i}` : w))]), 'kecil smb-papan'); return kolom(el('b', { class: 'sl-judul' }, judul), t.node); };
const kunci = (p, kosong) => Object.fromEntries(Object.entries(kosong).flatMap(([b, c]) => c.map((i) => [`${b}${i}`, p[b][i]])));
const buku = (daftar, judul) => panel(judul, el('ol', { class: 'smb-buku' }, daftar.map((k) => el('li', null, `${k}.`))));

// A sentence lane: dice above, words below.
const lajur = (nama, angka, isi) => el('div', { class: 'smb-lajur' }, el('b', null, nama), isi.map((w, i) => el('span', null, i === 3 ? el('small', null, 'tanpa dadu') : dadu(angka[i > 3 ? 3 : i]), typeof w === 'string' ? el('b', null, w) : lubang(w[0]))));
const kosongLajur = (h) => [[`${h}0`], [`${h}1`], [`${h}2`], 'di', [`${h}4`]];
const sambung = (p, angka) => { const h = [p.MULAI[angka[0] - 1]]; h.push(p[h[0]][angka[1] - 1]); h.push(p[h[1]][angka[2] - 1], 'di'); h.push(p.di[angka[3] - 1]); return h; };
const kunciLajur = (h, k) => ({ [`${h}0`]: k[0], [`${h}1`]: k[1], [`${h}2`]: k[2], [`${h}4`]: k[4] });
const KATA_D = { 0: ['Ibu', 'Ayah', 'Adik'], 1: ['memasak', 'membaca', 'mencuci'], 2: ['sayur', 'nasi', 'koran', 'buku', 'piring', 'sepeda'], 4: ['dapur', 'teras', 'halaman', 'kamar'] }, KATA_E = { 0: KATA_D[0], 1: ['memetik', 'menanam', 'menjual'], 2: ['cabai', 'jagung', 'bunga'], 4: ['kebun', 'ladang', 'pasar'] };
const SB = sambung(PD, [1, 1, 2, 6]), SC = sambung(PD, [6, 2, 4, 6]), SE = sambung(PE, [1, 1, 2, 6]);

const KOSONG1 = { Adik: [0, 1, 2], mencuci: [0, 1, 2], di: [0, 1, 2, 3, 4, 5] }, KOSONG4 = { Ibu: [0, 1, 2], di: [0, 1, 2, 3, 4, 5] };
const opsiBaris = (p) => (i) => unik([...p[i.slice(0, -1)], ...(i.startsWith('di') ? [] : ['membaca', 'memasak', 'mencuci', 'piring'].filter((w) => (p === PD) && (i.startsWith('Adik') ? w !== 'piring' : ['piring'].includes(w)))), ...(p === PE && i.startsWith('Ibu') ? ['menanam'] : [])]).sort();

const KARTU = [['P', 'Ayah memasak sayur di teras.', 'bisa'], ['Q', 'Ibu membaca koran di teras.', 'tidak bisa'], ['R', 'Adik mencuci sepeda di kamar.', 'bisa'], ['S', 'Ayah membaca buku di sekolah.', 'tidak bisa']];
const kartuKalimat = (isi) => el('div', { class: 'smb-kartu' }, KARTU.map(([h, k, j], i) => el('div', null, el('b', null, h), el('span', null, k), isi ? el('em', { class: j === 'bisa' ? 'ya' : '' }, j) : lubang(i))));

// The machine writes sentences word by word from any book.
const tulis = (d) => { const h = [acak.pick(d.MULAI)]; while (h.length < 5) h.push(acak.pick(d[h.at(-1)] ?? ['di'])); return h.join(' '); };
function mesinJalan(wrap, ctx, next) {
  const isi = [...DAMAR, 'Ayah mencuci piring di dapur'], d = lanjutan(isi), pesan = kabar(), hasil = el('ul', { class: 'smb-hasil' });
  let n = 0;
  const b = button('🎲 Minta mesin menulis', () => {
    if (b.disabled) return;
    b.disabled = true;
    const k = tulis(d).split(' '), li = el('li');
    hasil.append(li);
    langkah(li, k.length, 420, (i) => { li.textContent = k.slice(0, i + 1).join(' '); ctx.sound.tap(); }, () => {
      const ada = isi.includes(k.join(' '));
      li.append(el('small', null, ada ? ' (sama dengan buku contoh)' : ' (kalimat baru)'));
      if (++n < 4) { b.disabled = false; return; }
      b.remove(); pesan.ok('Mesin hanya memakai pasangan kata dari contohnya. Bacalah keempat kalimat itu. Adakah yang janggal?'); next(4200);
    });
  }, 'primary');
  wrap.append(tanya('Sekarang, mesin Damar memiliki tujuh kalimat contoh. Minta mesin menulis empat kalimat dengan dadu sungguhan.'), dua(buku(isi, 'Buku contoh Damar'), panel('Tulisan mesin', hasil)), b, pesan.node);
}

const TEMA = [
  { nama: 'Di rumah', s: ['Ibu', 'Kakak', 'Paman'], k: ['memasak', 'mencuci', 'membeli'], b: ['sayur', 'piring', 'ikan'], t: ['dapur', 'halaman', 'pasar'] },
  { nama: 'Di sekolah', s: ['Guru', 'Murid', 'Penjaga'], k: ['membaca', 'membawa', 'menyusun'], b: ['buku', 'kursi', 'bola'], t: ['kelas', 'perpustakaan', 'lapangan'] },
  { nama: 'Di kebun binatang', s: ['Gajah', 'Monyet', 'Petugas'], k: ['memakan', 'melempar', 'mencari'], b: ['pisang', 'topi', 'rumput'], t: ['kandang', 'kolam', 'pohon'] },
];
const aduBuku = adu('sambung', {
  teks: ({ nama }) => `Tema kalimatnya adalah "${nama}". Setiap tim menulis tiga kalimat contoh untuk mesinnya. Usahakan mesin kalian dapat menulis banyak kalimat baru yang masuk akal.`,
  baru: (ctx, babak) => TEMA[babak % TEMA.length],
  sisi(c, i, siap, ctx) {
    const nilai = [0, 1, 2].map((r) => ({ s: c.s[r], k: c.k[r], b: c.b[r], t: c.t[r] }));
    const isi = el('div', { class: 'smb-tulis' });
    const baris = nilai.map((n, r) => el('div', { class: 'smb-susun' }, el('b', null, `${r + 1}.`), ['s', 'k', 'b', 't'].flatMap((x) => { const b = button(n[x], () => { if (isi.kunci) return; n[x] = c[x][(c[x].indexOf(n[x]) + 1) % c[x].length]; b.textContent = n[x]; ctx.sound.tap(); }); return x === 't' ? [el('span', null, 'di'), b] : [b]; })));
    isi.append(...baris);
    const b = button('Buku contoh kami siap', () => { b.remove(); isi.kunci = true; siap(nilai.map((n) => `${n.s} ${n.k} ${n.b} di ${n.t}`)); }, 'primary');
    return kolom(el('small', null, 'Ketuk sebuah kata untuk menggantinya.'), isi, b);
  },
  ulang: '🔁 Tema baru',
  banding(a, b, c, papan) {
    const hasil = [a, b].map((bk, i) => { const d = lanjutan(bk), k = []; for (let x = 0; x < 80 && k.length < 4; x++) { const t = tulis(d); if (!k.includes(t)) k.push(t); } papan[i].append(panel('Tulisan mesin', el('ul', { class: 'smb-hasil' }, k.map((t) => el('li', null, t, el('small', null, bk.includes(t) ? ' (dari contoh)' : ' (baru)')))))); return k.filter((t) => !bk.includes(t)).length; });
    return { poin: hasil, pesan: 'Setiap kalimat baru bernilai satu poin. Bandingkan tulisan kedua mesin. Kalimat mana yang janggal, dan mengapa mesin menulisnya?' };
  },
});

export default {
  id: 'sdl-50-sambung-kalimat',
  title: 'Mesin Penyambung Kalimat',
  topic: 'Menebak kata berikutnya',
  jenjang: 'sd-lanjut', age: '10–12 tahun', icon: '💬',
  source: null,
  rounds: 5, maxPlayers: 4,
  goal: 'Membuat mesin yang menebak kata berikutnya dari contoh kalimat.',
  extraModes: [{ id: 'adu-buku', icon: '📚', label: 'Adu Buku Contoh', desc: 'Dua tim memberi contoh kalimat yang berbeda kepada mesin, lalu membandingkan kalimat buatan mesinnya.', create: aduBuku }],
  create: ronde('sl sambung', [
    tahap(
      lengkapi({ teks: 'Setiap baris papan mencatat kata yang muncul sesudah sebuah kata, sesuai urutan kalimat di buku contoh. Jika kotak masih tersisa, catatannya diulang. Isi kotak yang kosong.',
        adegan: () => dua(buku(DAMAR, 'Buku contoh Damar'), papanMesin(PD, BARIS_D, KOSONG1, 'Papan mesin Damar')), opsi: opsiBaris(PD), jawab: kunci(PD, KOSONG1), salah: 'Cari kata di kolom kiri pada buku contoh, mulai dari kalimat 1. Tulis kata yang muncul tepat sesudahnya.', ok: 'Benar. Papan mesin Damar sudah lengkap.' }),
      uji(() => dua(buku(DAMAR, 'Buku contoh Damar'), papanMesin(PD, ['di'], {}, 'Baris di')), [
        { teks: 'Pada baris "di", kata mana yang tertulis paling banyak?', opsi: ['teras', 'dapur', 'kamar'], benar: 'dapur', salah: 'Hitung kemunculan setiap kata pada baris itu.', ok: 'Benar. Kata "dapur" tertulis di 3 kotak.' },
        { teks: 'Mengapa kata "dapur" tertulis paling banyak?', opsi: ['Kata itu muncul sesudah "di" pada tiga kalimat contoh', 'Dapur adalah tempat paling besar', 'Damar paling suka dapur'], benar: 'Kata itu muncul sesudah "di" pada tiga kalimat contoh', salah: 'Lihat kalimat 1, 3, dan 5.', ok: 'Benar. Makin sering sebuah kata muncul di contoh, makin besar peluangnya terpilih.' }], 2800)),
    tahap(
      lengkapi({ teks: 'Mesin mulai dari baris MULAI. Angka dadu menunjuk kotak yang dibaca, lalu mesin pindah ke baris kata itu. Lanjutkan kalimat B dan C seperti contoh A.',
        adegan: () => dua(papanMesin(PD, BARIS_D, {}, 'Papan mesin Damar'), el('div', { class: 'smb-semua' }, lajur('A', [2, 1, 2, 2], sambung(PD, [2, 1, 2, 2])), lajur('B', [1, 1, 2, 6], kosongLajur('B')), lajur('C', [6, 2, 4, 6], kosongLajur('C')))),
        opsi: (i) => KATA_D[i[1]], jawab: { ...kunciLajur('B', SB), ...kunciLajur('C', SC) }, salah: 'Cari baris dengan kata terakhir yang sudah ditulis, lalu baca kotak di bawah angka dadunya.', ok: 'Benar. Mesin sudah menulis dua kalimat.' }),
      uji(() => dua(buku(DAMAR, 'Buku contoh Damar'), panel('Tulisan mesin', el('ul', { class: 'smb-hasil' }, el('li', null, 'A. Ayah membaca buku di teras.'), el('li', null, `B. ${SB.join(' ')}.`), el('li', null, `C. ${SC.join(' ')}.`)))), [
        { teks: 'Kalimat mana yang sama persis dengan kalimat di buku contoh?', opsi: ['A', 'B', 'C'], benar: 'C', salah: 'Bandingkan kalimat itu dengan keenam kalimat di buku contoh.', ok: 'Benar. Kalimat C sama dengan kalimat nomor 6. Kalimat A dan B adalah kalimat baru.' },
        { teks: 'Kalimat B terdengar janggal. Mengapa mesin tetap menulisnya?', opsi: ['Saat memilih tempat, mesin hanya melihat kata "di"', 'Mesin sedang bercanda', 'Kalimat itu ada di buku contoh'], benar: 'Saat memilih tempat, mesin hanya melihat kata "di"', salah: 'Baris mana yang dibaca mesin sebelum menulis kata "kamar"?', ok: 'Benar. Mesin tidak mengingat kata "memasak".' }], 2800)),
    tahap(
      lengkapi({ teks: 'Periksa setiap kalimat dengan papan mesin. Apakah mesin Damar bisa menulisnya?', adegan: () => dua(papanMesin(PD, BARIS_D, {}, 'Papan mesin Damar'), kartuKalimat()), opsi: ['bisa', 'tidak bisa'], jawab: Object.fromEntries(KARTU.map((k, i) => [i, k[2]])), salah: 'Periksa kata demi kata. Kata berikutnya harus ada di baris kata sebelumnya.', ok: 'Benar. Kalimat Q dan S tidak bisa ditulis mesin.' }),
      uji(() => dua(papanMesin(PD, BARIS_D, {}, 'Papan mesin Damar'), kartuKalimat(true)), [
        { teks: 'Kata mana yang menghentikan mesin pada kalimat Q?', opsi: ['Ibu', 'membaca', 'koran'], benar: 'membaca', salah: 'Lihat baris "Ibu" pada papan mesin.', ok: 'Benar. Kata "membaca" tidak pernah muncul sesudah kata "Ibu".' },
        { teks: 'Kata mana yang menghentikan mesin pada kalimat S?', opsi: ['buku', 'di', 'sekolah'], benar: 'sekolah', salah: 'Periksa apakah kata itu ada di buku contoh.', ok: 'Benar. Kata "sekolah" tidak ada di buku contoh Damar.' },
        { teks: 'Apakah mesin memahami arti kalimat yang ditulisnya?', opsi: ['Ya, karena kalimatnya rapi', 'Tidak, mesin hanya meniru pasangan kata dari contohnya'], benar: 'Tidak, mesin hanya meniru pasangan kata dari contohnya', salah: 'Mesin bisa menulis kalimat R yang janggal, tetapi tidak bisa menulis kalimat Q yang wajar.', ok: 'Benar. Karena itu, tulisan mesin harus selalu dibaca lagi oleh manusia.' }], 2800)),
    tahap(
      lengkapi({ teks: 'Buku contohnya diganti dengan buku Esti, jadi papan mesinnya harus dibuat lagi. Isi kotak yang kosong.', adegan: () => dua(buku(ESTI, 'Buku contoh Esti'), papanMesin(PE, BARIS_E, KOSONG4, 'Papan mesin Esti')), opsi: opsiBaris(PE), jawab: kunci(PE, KOSONG4), salah: 'Baca buku contoh Esti dari kalimat 1. Tulis kata yang muncul tepat sesudah kata di kolom kiri.', ok: 'Benar. Papan mesin Esti sudah lengkap.' }),
      lengkapi({ teks: 'Angka dadunya sama dengan kalimat B tadi, yaitu 1, 1, 2, dan 6. Tulis kalimat mesin Esti.', adegan: () => dua(papanMesin(PE, BARIS_E, {}, 'Papan mesin Esti'), el('div', { class: 'smb-semua' }, lajur('B Damar', [1, 1, 2, 6], SB), lajur('B Esti', [1, 1, 2, 6], kosongLajur('E')))), opsi: (i) => KATA_E[i[1]], jawab: kunciLajur('E', SE), salah: 'Mulai dari baris MULAI pada papan Esti, lalu ikuti angka dadunya.', ok: `Benar. Mesin Esti menulis "${SE.join(' ')}".` }),
      uji(() => dua(buku(DAMAR, 'Buku contoh Damar'), buku(ESTI, 'Buku contoh Esti')), [
        { teks: 'Angka dadunya sama, tetapi kalimatnya berbeda. Mengapa?', opsi: ['Papan mesinnya dibuat dari buku contoh yang berbeda', 'Dadu Esti rusak', 'Mesin Esti lebih pintar'], benar: 'Papan mesinnya dibuat dari buku contoh yang berbeda', salah: 'Apa yang diganti sebelum mesin Esti menulis?', ok: 'Benar. Angka dadu yang sama menunjuk kotak dengan kata yang lain.' },
        { teks: 'Dapatkah mesin Esti menulis kata "dapur"?', opsi: ['Dapat', 'Tidak dapat, karena kata itu tidak ada di buku contohnya'], benar: 'Tidak dapat, karena kata itu tidak ada di buku contohnya', salah: 'Cari kata "dapur" di buku contoh Esti.', ok: 'Benar. Mesin hanya mengenal kata dari contohnya.' }], 2800)),
    tahap(
      uji(() => dua(papanMesin(PD, ['Ayah'], {}, 'Baris Ayah pada papan Damar'), panel('Kalimat yang diinginkan', el('b', null, 'Ayah mencuci piring di dapur.'))), [{ teks: 'Damar ingin mesinnya dapat menulis kalimat itu. Mengapa mesin belum dapat menulisnya?', opsi: ['Kata "mencuci" belum pernah muncul sesudah kata "Ayah"', 'Kata "piring" tidak ada di buku contoh', 'Kalimatnya terlalu panjang'], benar: 'Kata "mencuci" belum pernah muncul sesudah kata "Ayah"', salah: 'Periksa baris "Ayah". Kata apa saja yang ada di sana?', ok: 'Benar. Baris "Ayah" hanya berisi "membaca" dan "memasak".' }]),
      lengkapi({ teks: 'Tulis kalimat contoh nomor 7 supaya mesin dapat menulis kalimat itu. Setelah itu, isi baris "Ayah" yang baru.',
        adegan: () => kolom(panel('Kalimat contoh nomor 7', el('div', { class: 'smb-tujuh' }, lubang('k0'), lubang('k1'), lubang('k2'), 'di', lubang('k4'))), tabel(['Baris Ayah', ...[1, 2, 3, 4, 5, 6].map(dadu)], [['sekarang', ...PD.Ayah], ['yang baru', ...[0, 1, 2, 3, 4, 5].map((i) => `?b${i}`)]], 'kecil').node),
        opsi: (i) => (i[0] === 'k' ? KATA_D[i[1]] : KATA_D[1]), jawab: Object.assign((n) => { const w = []; if (n.k0 !== 'Ayah') w.push('k0'); if (n.k1 !== 'mencuci') w.push('k1'); if (!w.length) ['membaca', 'memasak', 'mencuci'].forEach((v, i) => { if (n[`b${i}`] !== v) w.push(`b${i}`); if (n[`b${i + 3}`] !== v) w.push(`b${i + 3}`); }); return w; }, { contoh: { k0: 'Ayah', k1: 'mencuci', k2: 'piring', k4: 'dapur', b0: 'membaca', b1: 'memasak', b2: 'mencuci', b3: 'membaca', b4: 'memasak', b5: 'mencuci' } }),
        salah: (k) => (k[0][0] === 'k' ? 'Mesin perlu melihat kata "mencuci" tepat sesudah kata "Ayah".' : 'Baris itu sekarang memiliki tiga kata menurut urutan kalimat contoh, lalu diulang dari awal.'), ok: 'Benar. Mesin belajar dari contoh yang baru.' }),
      mesinJalan,
      uji(() => el('div', { class: 'sl-emoji hdh-besar' }, '📱'), [{ teks: 'Ponsel ibu Esti dan ponsel ayah Damar sering menawarkan kata yang berbeda. Mengapa?', opsi: ['Setiap ponsel belajar dari pesan yang diketik pemiliknya', 'Warna ponselnya berbeda', 'Ponsel ayah Damar lebih baru'], benar: 'Setiap ponsel belajar dari pesan yang diketik pemiliknya', salah: 'Ingat perbedaan mesin Damar dan mesin Esti.', ok: 'Benar. Contohnya berbeda, sehingga kata yang ditawarkan juga berbeda.' }])),
  ]),
};
