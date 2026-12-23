// Mesin Pemberi Saran — SD Lanjut (10–12 tahun), saran dari kesamaan pilihan dan kelemahannya.
// The machine looks for the reader whose choices are most alike.

import { button, dua, el, kabar, kepala, kolom, langkah, lengkapi, onTap, panel, ronde, tabel, tahap, tanya, uji } from './sdl-kit.js';

const BUKU = [['Rahasia Mercusuar', '🔦', 'misteri'], ['Detektif Durian', '🕵️', 'misteri'], ['Naga Kebun Teh', '🐉', 'fantasi'], ['Penyihir Hujan', '🧙', 'fantasi'], ['Roket Kaleng', '🚀', 'sains'], ['Dino di Halaman', '🦕', 'sains'], ['Gelak Pantun', '🤣', 'humor'], ['Hantu Penakut', '👻', 'humor']];
const WARNA = { misteri: '#4f86c6', fantasi: '#8e6bbf', sains: '#59a14f', humor: '#f28e2b' };
const BACA = { A: [1, 2, 5, 6], B: [3, 4, 8], C: [1, 3, 4, 7], D: [2, 5, 6], E: [3, 7, 8] }, HURUF = Object.keys(BACA);
const judul = (n) => BUKU[n - 1][0];
const sama = (p, h) => BACA[h].filter((n) => p.includes(n));
const bulat = (a) => el('span', { class: 'srn-nomor' }, a.map((n) => el('b', { style: { '--w': WARNA[BUKU[n - 1][2]] } }, n)));
const sampul = (n, { ketuk, kecil } = {}) => { const [j, e, k] = BUKU[n - 1], b = el(ketuk ? 'button' : 'div', { class: `srn-buku ${kecil ? 'kecil' : ''}`, style: { '--w': WARNA[k] }, ...(ketuk ? { type: 'button' } : {}) }, el('b', null, n), el('span', null, e), el('i', null, j), el('small', null, k)); return ketuk ? onTap(b, () => ketuk(n, b)) : b; };
const rak = (daftar = [1, 2, 3, 4, 5, 6, 7, 8], o) => el('div', { class: 'srn-rak' }, daftar.map((n) => sampul(n, o)));
const pembaca = () => el('div', { class: 'srn-pembaca' }, HURUF.map((h) => el('div', null, el('b', null, `Pembaca ${h}`), bulat(BACA[h]))));
const kartu = (nama, jenis, p) => panel(`Kartu ${nama}`, el('div', { class: 'srn-aku' }, kepala(jenis), bulat(p)));
const LANGKAH = () => panel('Tiga langkah mesin', el('ol', { class: 'smb-buku' }, el('li', null, 'Hitung banyak buku yang sama dengan setiap pembaca.'), el('li', null, 'Pilih pembaca dengan buku yang sama paling banyak.'), el('li', null, 'Sarankan buku kesukaan pembaca itu yang belum dibaca.')));
const hitung = (p, isi) => tabel(['Pembaca', 'Buku kesukaannya', 'Banyak buku yang sama'], HURUF.map((h) => [h, bulat(BACA[h]), isi === true || h === isi ? sama(p, h).length : `?${h}`]), 'kecil');
const kunci = (p, kecuali) => Object.fromEntries(HURUF.filter((h) => h !== kecuali).map((h) => [h, sama(p, h).length]));
const banyak = (nama) => ({ opsi: [0, 1, 2, 3, 4], salah: `Cocokkan nomor pada kartu ${nama} dengan nomor kesukaan setiap pembaca. Hitung nomor yang sama.` });
const T1 = [1, 2, 5], TS = [4, 8], T4 = [1, 2, 5, 6];

// The child picks three books and the machine runs its three steps.
function untukku(wrap, ctx, next) {
  const pilih = [], pesan = kabar(), p = tanya('Sekarang giliranmu. Ketuk tiga buku yang paling ingin kamu baca.');
  const r = rak(undefined, { ketuk: (n, b) => { if (go.jalan) return; const i = pilih.indexOf(n); if (i >= 0) pilih.splice(i, 1); else if (pilih.length < 3) pilih.push(n); else { pesan.info('Kamu sudah memilih tiga buku. Ketuk salah satunya untuk membatalkan.'); return; } b.classList.toggle('pilih', pilih.includes(n)); ctx.sound.tap(); pesan.hapus(); go.disabled = pilih.length < 3; } });
  const go = button('Jalankan mesin', () => {
    if (go.disabled || go.jalan) return;
    go.jalan = true; go.remove();
    pilih.sort();
    const t = hitung(pilih), hasil = HURUF.map((h) => sama(pilih, h).length), maks = Math.max(...hasil), mirip = HURUF.filter((h, i) => hasil[i] === maks);
    t.sel.forEach((b) => b[2].replaceChildren());
    p.textContent = 'Mesin menghitung banyak buku yang sama dengan setiap pembaca.';
    r.replaceWith(dua(kartu('milikmu', 'anak_l', pilih), t.node));
    langkah(t.node, 5, 650, (i) => { t.isi(i, 2, hasil[i]); ctx.sound.tap(); }, () => {
      mirip.forEach((h) => t.sel[HURUF.indexOf(h)].forEach((x) => x.classList.add('sorot')));
      const saran = [...new Set(mirip.flatMap((h) => BACA[h]))].filter((n) => !pilih.includes(n)).sort();
      p.textContent = `Pembaca yang paling mirip denganmu adalah Pembaca ${mirip.join(' dan Pembaca ')}. ${saran.length ? 'Inilah saran mesin. Apakah kamu tertarik membacanya?' : 'Semua buku kesukaannya sudah kamu pilih, jadi mesin kehabisan saran.'}`;
      if (saran.length) wrap.insertBefore(rak(saran, { kecil: true }), pesan.node);
      ctx.sound.good();
      const o = el('div', { class: 'sd-opsi' }, (saran.length ? ['Ya, aku tertarik', 'Tidak, aku ingin buku lain'] : ['Lanjut']).map((x) => button(x, () => { if (o.mati) return; o.mati = true; o.remove(); pesan.ok('Mesin boleh memberi saran, tetapi kamu yang memutuskan.'); next(2600); })));
      wrap.insertBefore(o, pesan.node);
    });
  }, 'primary');
  go.disabled = true;
  wrap.append(p, r, go, pesan.node);
}

const belum = [3, 4, 7, 8], penyuka = (n) => HURUF.filter((h) => BACA[h].includes(n));
const ATURAN = [
  { t: 'Sarankan buku dari jenis yang belum pernah dibaca.', h: [3, 4, 7, 8], k: 'Aturan ini memunculkan semua buku fantasi dan humor.' },
  { t: 'Sarankan buku kesukaan pembaca yang paling berbeda.', h: [3, 4, 7, 8], k: 'Pembaca B dan E tidak memiliki buku yang sama dengan Thoriq, jadi buku mereka menjadi kejutan.' },
  { t: 'Sarankan buku dari pembaca yang paling mirip saja.', h: [], k: 'Aturan ini tidak memberi buku baru karena semua buku Pembaca A sudah dibaca Thoriq.' },
];
function aturanBaru(wrap, ctx, next) {
  const pesan = kabar(), tempat = el('div', { class: 'srn-hasil' }), coba = new Set();
  let kunciAtur = false;
  const b = ATURAN.map((a, i) => button(a.t, () => {
    if (kunciAtur) return;
    ctx.sound.tap(); coba.add(i); b.forEach((x, j) => x.classList.toggle('pilih', i === j));
    tempat.replaceChildren(a.h.length ? rak(a.h, { kecil: true }) : el('b', null, 'Tidak ada saran baru.'));
    pesan.info(a.k); lanjut.hidden = coba.size < 3;
  }));
  const lanjut = button('Aku sudah mencoba semuanya', () => { if (kunciAtur) return; kunciAtur = true; lanjut.remove(); pesan.ok('Dua aturan pertama membuat saran mesin lebih beragam. Pikirkan juga satu aturan buatanmu sendiri.'); next(3200); }, 'primary');
  lanjut.hidden = true;
  wrap.append(tanya('Cobalah tiga aturan lain untuk Thoriq. Ketuk setiap aturan, lalu lihat buku yang disarankan mesin.'), dua(kartu('Thoriq', 'anak_l', T4), el('div', { class: 'srn-aturan' }, b)), tempat, lanjut, pesan.node);
}
const JENIS = () => panel('Jenis buku', tabel(null, Object.keys(WARNA).map((k) => [k, bulat(BUKU.map((b, i) => (b[2] === k ? i + 1 : 0)).filter(Boolean))])).node);

export default {
  id: 'sdl-60-saran-buku',
  title: 'Mesin Pemberi Saran',
  topic: 'Saran dari kesamaan pilihan',
  jenjang: 'sd-lanjut', age: '10–12 tahun', icon: '📚',
  source: null,
  rounds: 5, maxPlayers: 4,
  goal: 'Menjalankan mesin pemberi saran, menemukan kelemahannya, lalu memperbaikinya.',
  create: ronde('sl saran', [
    uji(() => kolom(rak(), pembaca()), [
      { teks: 'Setiap kartu mencatat buku kesukaan seorang pembaca. Buku mana yang disukai Pembaca B, Pembaca C, dan Pembaca E?', opsi: ['nomor 3', 'nomor 4', 'nomor 7'], benar: 'nomor 3', salah: 'Cari nomor yang ada pada ketiga kartu itu.', ok: 'Benar. Buku itu berjudul Naga Kebun Teh.' },
      { teks: 'Siapa yang menyukai kedua buku sains?', opsi: ['Pembaca A dan C', 'Pembaca A dan D', 'Pembaca D dan E'], benar: 'Pembaca A dan D', salah: 'Buku sains adalah nomor 5 dan 6.', ok: 'Benar. Nomor 5 dan 6 ada pada kedua kartu itu.' },
      { teks: 'Mengapa Bu Puspa memakai huruf, bukan nama pembaca?', opsi: ['Buku yang dibaca seseorang termasuk hal pribadi', 'Bu Puspa lupa nama mereka', 'Mesin tidak dapat membaca huruf'], benar: 'Buku yang dibaca seseorang termasuk hal pribadi', salah: 'Pikirkan perasaanmu jika semua orang dapat melihat daftar bacaanmu.', ok: 'Benar. Mesin tetap dapat bekerja tanpa mengetahui nama pembacanya.' }], 2800),
    tahap(lengkapi({ teks: 'Thoriq menyukai buku nomor 1, 2, dan 5. Jalankan langkah 1 mesin. Baris Pembaca D sudah diisi sebagai contoh.', adegan: () => dua(kolom(kartu('Thoriq', 'anak_l', T1), LANGKAH()), hitung(T1, 'D').node), ...banyak('Thoriq'), jawab: kunci(T1, 'D'), ok: 'Benar. Langkah 1 sudah selesai.' }),
      uji(() => dua(kolom(kartu('Thoriq', 'anak_l', T1), LANGKAH()), hitung(T1, true).node), [
        { teks: 'Jalankan langkah 2. Siapa pembaca yang paling mirip dengan Thoriq?', opsi: ['Pembaca A', 'Pembaca C', 'Pembaca D'], benar: 'Pembaca A', salah: 'Cari angka terbesar pada kolom terakhir.', ok: 'Benar. Mereka memiliki 3 buku yang sama.' },
        { teks: 'Jalankan langkah 3. Buku mana yang disarankan mesin kepada Thoriq?', opsi: ['3. Naga Kebun Teh', '5. Roket Kaleng', '6. Dino di Halaman'], benar: '6. Dino di Halaman', salah: 'Cari buku kesukaan Pembaca A yang belum ada pada kartu Thoriq.', ok: 'Benar. Buku lain kesukaan Pembaca A sudah dibaca Thoriq.' },
        { teks: 'Mesin tidak membaca isi buku. Dari mana mesin tahu bahwa buku itu mungkin cocok?', opsi: ['Dari pola pilihan pembaca lain yang mirip', 'Dari gambar sampulnya', 'Dari banyak halamannya'], benar: 'Dari pola pilihan pembaca lain yang mirip', salah: 'Ingat hal yang dihitung mesin pada langkah 1.', ok: 'Benar. Mesin hanya melihat pola pilihan.' }], 2800)),
    tahap(lengkapi({ teks: 'Tasya, adik kelas Thoriq, menyukai buku nomor 4 dan 8. Hitung banyak buku yang sama dengan setiap pembaca.', adegan: () => dua(kolom(kartu('Tasya', 'anak_p', TS), LANGKAH()), hitung(TS).node), ...banyak('Tasya'), jawab: kunci(TS), ok: 'Benar. Sekarang, lanjutkan ke langkah berikutnya.' }),
      uji(() => dua(kolom(kartu('Tasya', 'anak_p', TS), LANGKAH()), hitung(TS, true).node), [{ teks: 'Buku mana yang disarankan mesin kepada Tasya?', opsi: ['1. Rahasia Mercusuar', '3. Naga Kebun Teh', '7. Gelak Pantun'], benar: '3. Naga Kebun Teh', salah: 'Pembaca yang paling mirip dengan Tasya adalah Pembaca B. Buku mana yang belum dibaca Tasya?', ok: 'Benar. Pembaca B menyukai buku nomor 3, 4, dan 8.' }]),
      untukku),
    tahap(lengkapi({ teks: 'Sebulan kemudian, Thoriq sudah membaca empat buku, yaitu nomor 1, 2, 5, dan 6. Ia meminta saran lagi. Hitung lagi banyak buku yang sama.', adegan: () => dua(kartu('Thoriq', 'anak_l', T4), hitung(T4).node), ...banyak('Thoriq'), jawab: kunci(T4), ok: 'Benar. Pembaca A masih yang paling mirip.' }),
      uji(() => dua(kolom(kartu('Thoriq', 'anak_l', T4), JENIS()), hitung(T4, true).node), [
        { teks: 'Buku baru apa yang dapat disarankan dari kartu Pembaca A?', opsi: ['nomor 3', 'nomor 6', 'tidak ada'], benar: 'tidak ada', salah: 'Bandingkan kartu Thoriq dan kartu Pembaca A.', ok: 'Benar. Semua buku kesukaan Pembaca A dan Pembaca D sudah dibaca Thoriq.' },
        { teks: 'Jenis buku apa yang belum pernah dibaca Thoriq?', opsi: ['misteri dan sains', 'fantasi dan humor', 'sains dan humor'], benar: 'fantasi dan humor', salah: 'Buku yang belum dibacanya adalah nomor 3, 4, 7, dan 8.', ok: 'Benar. Buku nomor 3, 4, 7, dan 8 belum dibacanya.' },
        { teks: 'Mengapa mesin tidak pernah menyarankan buku fantasi dan humor kepada Thoriq?', opsi: ['Mesin hanya mengikuti pilihan pembaca yang mirip dengannya', 'Buku itu tidak bagus', 'Mesin tidak mengenal buku itu'], benar: 'Mesin hanya mengikuti pilihan pembaca yang mirip dengannya', salah: 'Lihat buku kesukaan Pembaca A dan Pembaca D.', ok: 'Benar. Sarannya berputar pada misteri dan sains saja.' },
        { teks: 'Apa ruginya jika Thoriq hanya mengikuti saran mesin?', opsi: ['Ia tidak pernah mencoba jenis buku lain yang mungkin disukainya', 'Ia harus membayar mesin', 'Ia lupa cara membaca'], benar: 'Ia tidak pernah mencoba jenis buku lain yang mungkin disukainya', salah: 'Pikirkan buku yang tidak pernah muncul dalam saran mesin.', ok: 'Benar. Aplikasi video dan lagu juga memiliki kelemahan seperti ini.' }], 2800)),
    tahap(lengkapi({ teks: 'Bu Puspa menambah aturan baru. Jika mesin kehabisan saran, mesin menyarankan buku yang belum dibaca dan disukai paling banyak pembaca. Hitung penyuka setiap buku.', adegan: () => dua(pembaca(), tabel(['Buku yang belum dibaca', 'Banyak penyuka'], belum.map((n) => [`${n}. ${judul(n)}`, `?${n}`])).node), opsi: [0, 1, 2, 3, 4], jawab: Object.fromEntries(belum.map((n) => [n, penyuka(n).length])), salah: 'Cari nomor buku itu pada kelima kartu pembaca.', ok: 'Benar. Sekarang, mesin dapat memberi saran lagi.' }),
      uji(() => tabel(['Buku yang belum dibaca', 'Banyak penyuka'], belum.map((n) => [`${n}. ${judul(n)}`, penyuka(n).length])).node, [{ teks: 'Menurut aturan baru, buku mana yang disarankan kepada Thoriq?', opsi: belum.map((n) => `${n}. ${judul(n)}`), benar: '3. Naga Kebun Teh', salah: 'Cari buku dengan penyuka paling banyak.', ok: 'Benar. Buku itu disukai oleh 3 pembaca.' }]),
      aturanBaru,
      uji(() => el('div', { class: 'srn-aku besar' }, kepala('anak_l'), el('span', { class: 'sl-emoji' }, '📚')), [
        { teks: 'Bagaimana cara menemukan bacaan baru tanpa bantuan mesin?', opsi: ['Bertanya kepada pustakawan atau melihat rak yang jarang dikunjungi', 'Membaca buku yang sama terus', 'Menunggu saran berikutnya'], benar: 'Bertanya kepada pustakawan atau melihat rak yang jarang dikunjungi', salah: 'Cara itu tidak memberimu bacaan baru.', ok: 'Benar. Orang lain dapat menceritakan hal yang tidak diketahui mesin.' },
        { teks: 'Siapa yang sebaiknya memutuskan buku yang dibaca Thoriq?', opsi: ['Mesin, karena mesin selalu tepat', 'Thoriq sendiri, karena ia tahu hal yang ingin dicobanya'], benar: 'Thoriq sendiri, karena ia tahu hal yang ingin dicobanya', salah: 'Mesin hanya mengetahui pola pilihan, bukan keinginan Thoriq.', ok: 'Benar. Mesin memberi saran, sedangkan Thoriq yang memutuskan.' }], 2800)),
  ]),
};
