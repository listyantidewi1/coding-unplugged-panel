// Mesin Pengenal Angka — SD Lanjut (10–12 tahun), mengenali pola dari ciri.
// Digits are 3 × 5 cells; the machine counts the cells that differ.

import { button, dua, duaTim, el, kabar, kolom, lengkapi, lubang, lukis, onTap, panel, ronde, tabel, tahap, tanya, uji } from './sdl-kit.js';

const ANGKA = ['111101101101111', '110010010010111', '111001111100111', '111001111001111', '101101111001001', '111100111001111', '111100111101111', '111001001001001', '111101111101111', '111101111001111'];
const AMPLOP = '111001011001111', LIMA = '111100110001111', LURUS = '111101111001001', Q = '001101111001001', MIRING = '111001010100100';
const beda = (a, b) => [...a].filter((x, i) => x !== b[i]).length;

// The cells of one digit; tandai(b) rings the cells that differ from b.
function piksel(pola, { warna = '#26364a', cls = '', onUbah } = {}) {
  const isi = [...pola];
  const n = el('div', { class: `pka-kisi ${cls}`, style: { '--w': warna } }, isi.map((x, i) => { const s = el(onUbah ? 'button' : 'i', { class: x === '1' ? 'on' : '', type: onUbah ? 'button' : null, 'aria-label': onUbah ? `kotak ${i + 1}` : null }); if (onUbah) onTap(s, () => { if (n.kunci) return; isi[i] = isi[i] === '1' ? '0' : '1'; s.classList.toggle('on', isi[i] === '1'); onUbah(isi.join('')); }); return s; }));
  n.tandai = (b) => [...n.children].forEach((s, i) => s.classList.toggle('beda', isi[i] !== b[i]));
  return n;
}
const BIRU = '#274b8f', MERAH = '#a33a3a';
const contoh = (d, isi, pola = ANGKA[d], w) => { const g = piksel(pola, { warna: w }); const k = el('div', { class: 'pka-contoh' }, el('b', null, `Angka ${d}`), g, isi ? el('span', null, isi, ' kotak') : null); k.kisi = g; return k; };
const tulisan = (pola, judul = 'Tulisan pada amplop') => el('div', { class: 'pka-contoh tulisan' }, el('b', null, judul), piksel(pola, { warna: BIRU }));
const jepret = (d) => lukis(60, 100, `<rect x="2" y="2" width="56" height="96" rx="4" fill="#fffdf0" stroke="#d9b95b" stroke-width="2"/><path d="${d}" fill="none" stroke="#274b8f" stroke-width="7"/>`, { cls: 'pka-tangan', tinggi: 26, lebar: 14 });
const SEMBILAN = 'M44,30Q40,14 26,18Q12,24 18,38Q28,50 44,34L44,86', TUJUH = 'M12,20Q30,18 47,18Q36,36 26,50Q17,66 18,86';

// Blanks under the examples; after an answer the different cells are ringed.
const hitungBeda = ({ teks, tulis, daftar, tetap = {}, judul, awalan, ok }) => {
  const isi = daftar.filter((d) => !(d in tetap));
  return lengkapi({ teks,
    adegan: () => { const k = daftar.map((d) => contoh(d, d in tetap ? el('b', null, tetap[d]) : lubang(d))); return { node: el('div', { class: 'pka-deret' }, awalan?.(), tulisan(tulis, judul), el('div', { class: `pka-semua n${daftar.length}` }, k)), k, tandai: (ds) => daftar.forEach((d, i) => { if (ds.includes(String(d))) k[i].kisi.tandai(tulis); }) }; },
    opsi: [0, 1, 2, 3, 4, 5, 6, 7], jawab: Object.fromEntries(isi.map((d) => [d, beda(tulis, ANGKA[d])])),
    salah: 'Bandingkan kotak yang letaknya sama satu per satu. Hitung kotak yang satu berwarna dan yang lain putih.', ok,
    sesudah: ({ tandai }, selesai) => { tandai(isi.map(String)); selesai(3200); } });
};
const susun = (tulis, daftar, judul, baru) => () => el('div', { class: 'pka-deret' }, tulisan(tulis, judul), el('div', { class: `pka-semua n${daftar.length}` }, daftar.map((d) => { const k = contoh(d, el('b', null, beda(tulis, ANGKA[d]))); k.kisi.tandai(tulis); return k; }), baru));

// What the machine answers: the digits with the fewest different cells.
function baca(pola) {
  const n = ANGKA.map((a) => beda(a, pola)), kecil = Math.min(...n);
  return { n, kecil, jawab: n.map((x, i) => (x === kecil ? i : -1)).filter((x) => x >= 0) };
}
const papanMesin = (pola, r) => el('div', { class: 'pka-semua n10' }, ANGKA.map((a, d) => { const k = contoh(d, el('b', null, r.n[d])); k.kisi.tandai(pola); if (r.jawab.includes(d)) k.classList.add('terpilih'); return k; }));
const kata = (r) => (r.jawab.length === 1 ? `Jawaban mesin adalah angka ${r.jawab[0]} karena hanya berbeda ${r.kecil} kotak.` : `Mesin ragu-ragu antara angka ${r.jawab.join(' dan ')} karena sama-sama berbeda ${r.kecil} kotak.`);

function cobaSendiri(wrap, ctx, next) {
  let pola = '0'.repeat(15), sudah = 0;
  const pesan = kabar(), hasil = el('div');
  const g = piksel(pola, { warna: BIRU, cls: 'besar', onUbah: (p) => { pola = p; ctx.sound.tap(); baca1.disabled = [...pola].filter((x) => x === '1').length < 4; } });
  const baca1 = button('Minta mesin membaca', () => {
    if (baca1.disabled) return;
    const r = baca(pola);
    hasil.replaceChildren(papanMesin(pola, r));
    pesan.info(kata(r)); ctx.sound.good();
    if (!sudah++) wrap.insertBefore(lanjut, pesan.node);
  }, 'primary');
  baca1.disabled = true;
  const lanjut = button('Selesai mencoba', () => { lanjut.remove(); baca1.remove(); g.kunci = true; pesan.ok('Hebat! Mesin selalu memilih contoh dengan kotak berbeda yang paling sedikit.'); next(2600); });
  wrap.append(tanya('Sekarang, tulis sebuah angka dengan gayamu sendiri. Ketuk kotak untuk mewarnainya, lalu lihat apakah mesin membacanya dengan benar.'), dua(g, hasil), baca1, pesan.node);
}

const tebakMesin = duaTim('pengenal', {
  tirai: false,
  sembunyi(wrap, t) {
    let pola = '0'.repeat(15);
    const g = piksel(pola, { warna: BIRU, cls: 'besar', onUbah: (p) => { pola = p; t.ctx.sound.tap(); siap.disabled = [...pola].filter((x) => x === '1').length < 5; } });
    const siap = button('Tulisan kami siap', () => { if (!siap.disabled) t.siap(pola); }, 'primary');
    siap.disabled = true;
    wrap.append(tanya(`${t.a}, tulis sebuah angka yang miring atau kurang rapi. Ketuk kotak untuk mewarnainya. Pakai paling sedikit lima kotak.`), g, siap);
  },
  tebak(wrap, t) {
    const pola = t.rahasia, r = baca(pola);
    let sudah = false;
    const contohSemua = el('div', { class: 'pka-semua n10 pilih' }, ANGKA.map((_, d) => { const k = contoh(d); onTap(k, () => {
      if (sudah) return;
      sudah = true;
      const benar = r.jawab.includes(d), p = papanMesin(pola, r);
      p.children[d].classList.add('ditebak');
      contohSemua.replaceWith(p);
      t.selesai(benar ? 1 : 0, `${kata(r)} ${benar ? 'Tebakannya tepat.' : `Tebakannya angka ${d}, yang berbeda ${r.n[d]} kotak.`}`);
    }); return k; }));
    wrap.append(tanya(`${t.b}, mesin akan membandingkan tulisan ini dengan kesepuluh contoh. Ketuk contoh yang menurut kalian menjadi jawaban mesin.`), el('div', { class: 'pka-deret' }, tulisan(pola, `Tulisan ${t.a}`), contohSemua));
  },
});

const kecil = (p, w) => piksel(p, { warna: w, cls: 'kecil' });
const tabelPQ = () => tabel(['Tulisan', el('span', { class: 'pka-kepala' }, 'Angka 4', kecil(ANGKA[4])), el('span', { class: 'pka-kepala' }, 'Angka 9', kecil(ANGKA[9])), el('span', { class: 'pka-kepala' }, 'Angka 9 yang baru', kecil(LURUS, MERAH)), 'Jawaban mesin'],
  [['P', LURUS], ['Q', Q]].map(([h, p]) => [el('span', { class: 'pka-kepala baris' }, h, kecil(p, BIRU)), `?${h}4`, `?${h}9`, `?${h}n`, `?${h}j`]), 'kecil');

export default {
  id: 'sdl-45-pengenal-angka',
  title: 'Mesin Pengenal Angka',
  topic: 'Mengenali pola dari ciri',
  jenjang: 'sd-lanjut', age: '10–12 tahun', icon: '🔢',
  source: null,
  rounds: 5, maxPlayers: 4,
  goal: 'Menjadi mesin yang membaca angka dengan menghitung kotak yang berbeda.',
  extraModes: [{ id: 'tebak-mesin', icon: '🤖', label: 'Tebak Jawaban Mesin', desc: 'Satu tim menulis angka yang miring atau kurang rapi. Tim lain menebak jawaban mesin sebelum hitungannya ditampilkan.', create: tebakMesin }],
  create: ronde('sl pengenal', [
    tahap(
      hitungBeda({ teks: 'Mesin membandingkan tulisan dengan contoh, kotak demi kotak. Berapa kotak yang berbeda dari setiap contoh?', tulis: AMPLOP, daftar: [3, 8, 9], ok: 'Benar. Kotak yang berbeda diberi tanda merah.' }),
      uji(susun(AMPLOP, [3, 8, 9]), [{ teks: 'Tulisan itu paling mirip dengan contoh angka berapa?', opsi: [3, 8, 9], benar: 3, salah: 'Cari contoh dengan kotak berbeda yang paling sedikit.', ok: 'Benar. Contoh angka 3 hanya berbeda 1 kotak.' }])),
    tahap(
      hitungBeda({ teks: 'Mesin selalu membandingkan tulisan dengan kesepuluh contoh. Hitung kotak yang berbeda untuk empat contoh yang belum diisi.', tulis: LIMA, daftar: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], tetap: { 0: 4, 1: 6, 2: 5, 4: 5, 7: 7, 8: 3 }, ok: 'Benar. Sekarang, semua perbandingan sudah lengkap.' }),
      uji(susun(LIMA, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]), [
        { teks: 'Apa jawaban mesin untuk tulisan ini?', opsi: [3, 5, 6, 9], benar: 5, salah: 'Jawaban mesin adalah contoh yang paling sedikit bedanya.', ok: 'Benar. Contoh angka 5 hanya berbeda 1 kotak.' },
        { teks: 'Dua angka mana yang hampir terpilih?', opsi: ['3 dan 8', '6 dan 9', '0 dan 1'], benar: '6 dan 9', salah: 'Cari contoh dengan beda paling sedikit setelah angka 5.', ok: 'Benar. Keduanya hanya berbeda 2 kotak.' }])),
    tahap(
      hitungBeda({ teks: 'Seorang pengirim menulis angka 9 dengan kaki yang lurus. Hitung kotak yang berbeda dari contoh angka 4 dan angka 9.', tulis: LURUS, daftar: [4, 9], judul: 'Menurut mesin', awalan: () => el('div', { class: 'pka-contoh' }, el('b', null, 'Tulisan tangan'), jepret(SEMBILAN)), ok: 'Benar. Contoh lain berbeda paling sedikit 3 kotak.' }),
      uji(susun(LURUS, [4, 9], 'Menurut mesin'), [
        { teks: 'Apa jawaban mesin untuk tulisan ini?', opsi: [4, 9], benar: 4, salah: 'Mesin tidak tahu maksud pengirim. Mesin hanya menghitung kotak.', ok: 'Benar. Mesin menjawab 4, padahal pengirim menulis angka 9.' },
        { teks: 'Mengapa mesin salah menebak?', opsi: ['Contoh angka 9 di mesin memiliki kaki yang melengkung', 'Tulisan itu terlalu kecil', 'Mesin tidak memiliki contoh angka 9'], benar: 'Contoh angka 9 di mesin memiliki kaki yang melengkung', salah: 'Lihat dua kotak yang berbeda pada contoh angka 9.', ok: 'Benar. Angka 9 berkaki lurus lebih mirip dengan contoh angka 4.' }])),
    tahap(
      lengkapi({ teks: 'Pak Harun menambahkan contoh baru, yaitu angka 9 yang kakinya lurus. Hitung kotak yang berbeda, lalu tentukan jawaban mesin untuk tulisan P dan Q.',
        adegan: () => tabelPQ(), opsi: (i) => (i[1] === 'j' ? [4, 9] : [0, 1, 2, 3, 4, 5]), jawab: { P4: 1, P9: 2, Pn: 0, Pj: 9, Q4: 1, Q9: 4, Qn: 2, Qj: 4 },
        salah: (k) => (k.every((x) => x[1] === 'j') ? 'Pilih contoh dengan bilangan yang paling kecil pada baris itu.' : 'Bandingkan lagi kotak yang letaknya sama. Jika semuanya sama, tulis 0.'), ok: 'Benar. Mesin sekarang membaca tulisan P sebagai angka 9.' }),
      uji(() => { const t = tabelPQ(); const v = { P4: 1, P9: 2, Pn: 0, Pj: 9, Q4: 1, Q9: 4, Qn: 2, Qj: 4 }; t.node.querySelectorAll('.sl-lubang').forEach((b) => b.replaceWith(String(v[b.dataset.i]))); return t.node; }, [
        { teks: 'Tulisan Q adalah angka 4. Apakah contoh baru itu membuat mesin salah membaca tulisan Q?', opsi: ['Ya, mesin menjawab 9', 'Tidak, mesin tetap menjawab 4'], benar: 'Tidak, mesin tetap menjawab 4', salah: 'Lihat bilangan paling kecil pada baris Q.', ok: 'Benar. Tulisan Q masih paling mirip dengan contoh angka 4.' },
        { teks: 'Jadi, jawaban mesin bergantung pada apa?', opsi: ['Contoh yang disimpannya', 'Warna tinta', 'Banyak amplop'], benar: 'Contoh yang disimpannya', salah: 'Apa yang ditambahkan oleh Pak Harun sehingga jawaban mesin berubah?', ok: 'Benar. Dengan contoh yang lebih beragam, mesin mengenali lebih banyak gaya tulisan.' }])),
    tahap(
      hitungBeda({ teks: 'Ilma menulis angka 7 dengan miring karena terburu-buru. Hitung kotak yang berbeda dari ketiga contoh.', tulis: MIRING, daftar: [7, 2, 3], judul: 'Menurut mesin', awalan: () => el('div', { class: 'pka-contoh' }, el('b', null, 'Tulisan tangan'), jepret(TUJUH)), ok: 'Benar. Contoh lain berbeda paling sedikit 6 kotak.' }),
      uji(susun(MIRING, [7, 2, 3], 'Menurut mesin'), [
        { teks: 'Apa jawaban mesin untuk tulisan miring ini?', opsi: [2, 3, 7], benar: 2, salah: 'Pilih contoh dengan kotak berbeda yang paling sedikit.', ok: 'Benar. Mesin menjawab 2, padahal kamu dapat membacanya sebagai angka 7.' },
        { teks: 'Usul mana yang membantu mesin membaca tulisan miring?', opsi: ['Menambahkan contoh angka yang miring', 'Menghapus contoh angka 2', 'Mengganti warna kotaknya'], benar: 'Menambahkan contoh angka yang miring', salah: 'Jika contoh angka 2 dihapus, mesin tidak dapat lagi membaca angka 2.', ok: 'Benar. Mesin juga dapat meminta bantuan petugas jika kotak yang berbeda masih banyak.' }]),
      cobaSendiri),
  ]),
};
