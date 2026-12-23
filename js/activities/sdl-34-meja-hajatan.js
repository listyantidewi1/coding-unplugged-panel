// Meja dan Kursi Hajatan — SD Lanjut (10–12 tahun), dari pola ke aturan umum.
// Tables are pushed together; each free side gets a chair. The rule becomes a machine.

import { button, dua, el, kabar, kolom, langkah, lengkapi, lubang, lukis, orang, ronde, tabel, tahap, tanya, ucap, uji } from './sdl-kit.js';

const kursi = (x, y, r, c = '') => `<g class="mjh-kursi ${c}" transform="translate(${x},${y}) rotate(${r})"><rect x="-13" y="-9" width="26" height="20" rx="5"/><rect x="-14" y="-14" width="28" height="8" rx="4" class="s"/></g>`;
// Tables seen from above. p = chairs on each long side of one table.
function meja(n, { p = 1, kosong = false, baru = false, lebar = 86, tinggi = 26, hitung = false } = {}) {
  const L = 80 * p, w = Math.max(n * L, 400) + 100, x0 = (w - n * L) / 2;
  let s = '', no = 0;
  for (let i = 0; i < n; i++) {
    s += `<rect class="mjh-meja ${baru && i === n - 1 ? 'baru' : ''}" x="${x0 + i * L + 1.5}" y="42" width="${L - 3}" height="76" rx="6"/>`;
    if (!kosong) for (let j = 0; j < p; j++) for (const [y, r] of [[22, 0], [138, 180]]) { const x = x0 + i * L + 80 * j + 40; s += kursi(x, y, r, baru && i === n - 1 ? 'baru' : ''); if (hitung) s += `<text x="${x}" y="${y}" font-size="13" class="mjh-no">${++no}</text>`; }
  }
  if (!kosong) for (const [x, r] of [[x0 - 20, -90], [x0 + n * L + 20, 90]]) { s += kursi(x, 80, r, baru && r > 0 ? 'pindah' : ''); if (hitung) s += `<text x="${x}" y="80" font-size="13" class="mjh-no">${++no}</text>`; }
  return lukis(w, 160, s, { cls: 'mjh', lebar, tinggi });
}
const hasil = (n, p = 1) => 2 * p * n + 2;

function tambahMeja(wrap, ctx, next) {
  const pesan = kabar(), t = tabel(['Banyak meja', 1, 2, 3, 4, 5], [['Banyak kursi', '', '', '', '', '']]);
  const tempat = el('div', { class: 'mjh-tempat' }, meja(1, { hitung: true }));
  let n = 1;
  t.isi(0, 1, 4);
  const b = button('＋ Tambah satu meja', () => {
    n++;
    ctx.sound.tap();
    tempat.replaceChildren(meja(n, { baru: true, hitung: true }));
    t.isi(0, n, hasil(n));
    pesan.info(`${n} meja memerlukan ${hasil(n)} kursi.`);
    if (n < 3) return;
    b.disabled = true;
    setTimeout(() => {
      if (!wrap.isConnected) return;
      wrap.replaceChildren();
      const node = kolom(tempat, t.node);
      uji(node, [
        { teks: 'Sekarang, tebak dulu. Jika meja ditambah lagi menjadi 4 meja, berapa kursi yang diperlukan?', opsi: [8, 9, 10, 12], benar: 10, salah: 'Lihat bilangan pada tabel. Dari 1 meja ke 2 meja, kursinya bertambah berapa?', ok: 'Benar. 4 meja memerlukan 10 kursi.', sesudah: () => { tempat.replaceChildren(meja(4, { baru: true, hitung: true })); t.isi(0, 4, 10); } },
        { teks: 'Berapa kursi yang diperlukan untuk 5 meja?', opsi: [11, 12, 14, 15], benar: 12, salah: 'Tambahkan lagi dengan bilangan yang sama seperti sebelumnya.', ok: 'Benar. 5 meja memerlukan 12 kursi.', sesudah: () => { tempat.replaceChildren(meja(5, { baru: true, hitung: true })); t.isi(0, 5, 12); } },
      ])(wrap, ctx, next);
    }, 2200);
  }, 'primary');
  wrap.append(tanya('Setiap sisi meja yang kosong mendapat satu kursi. Tekan tombol untuk menambah meja, lalu perhatikan banyak kursinya.'), kolom(tempat, t.node), b, pesan.node);
}

// The rule machine: blanks a and b, tested against the table and against new numbers.
const mesin = (p) => {
  const uji5 = el('div', { class: 'mjh-uji' });
  return { node: kolom(el('div', { class: 'mjh-mesin' }, el('span', { class: 'masuk' }, p === 1 ? 'banyak meja' : 'banyak meja panjang'), el('i', null, '➜'), el('span', { class: 'badan' }, lubang('a'), ' × ', p === 1 ? 'banyak meja' : 'banyak meja panjang', ' + ', lubang('b')), el('i', null, '➜'), el('span', { class: 'keluar' }, 'banyak kursi')), uji5), uji5 };
};
const aturan = ({ p, teks, coba, ok }) => lengkapi({
  teks, adegan: () => { const m = mesin(p), t = tabel([p === 1 ? 'Banyak meja' : 'Banyak meja panjang', 1, 2, 3, 4, ...(p === 1 ? [5] : [])], [['Banyak kursi', ...[1, 2, 3, 4, ...(p === 1 ? [5] : [])].map((n) => hasil(n, p))]]); return { ...m, node: kolom(meja(3, { p, tinggi: 22 }), t.node, m.node) }; },
  opsi: [1, 2, 3, 4, 5, 6], jawab: { a: 2 * p, b: 2 },
  salah: (k, n) => `Uji untuk 1 meja: ${n.a} × 1 + ${n.b} = ${+n.a + +n.b}. Uji untuk 2 meja: ${n.a} × 2 + ${n.b} = ${2 * n.a + +n.b}. Hasilnya belum cocok dengan tabel.`,
  tombol: 'Uji aturanku', ok,
  sesudah: (a, selesai, ctx) => langkah(a.node, coba.length, 1100, (i) => { a.uji5.append(el('span', null, `${2 * p} × ${coba[i]} + 2 = ${hasil(coba[i], p)}`)); ctx.sound.tap(); }, selesai),
});

export default {
  id: 'sdl-34-meja-hajatan',
  title: 'Meja dan Kursi Hajatan',
  topic: 'Pola menjadi aturan',
  jenjang: 'sd-lanjut',
  age: '10–12 tahun',
  icon: '🪑',
  source: null,
  rounds: 5,
  maxPlayers: 4,
  goal: 'Murid menemukan pola pada banyak kursi, menuliskannya sebagai aturan umum, lalu memakai aturan itu untuk meja yang banyak.',
  create: ronde('sl meja-hajatan', [
    tambahMeja,
    uji(() => meja(4, { baru: true, tinggi: 38 }), [
      { teks: 'Meja kuning baru saja ditambahkan. Kursi hijau adalah kursi baru. Setiap kali satu meja ditambahkan, kursinya bertambah berapa?', opsi: [1, 2, 3, 4], benar: 2, salah: 'Hitung kursi yang berwarna hijau.', ok: 'Benar. Kursi baru hanya ada di sisi atas dan sisi bawah meja baru.' },
      { teks: 'Satu meja memiliki empat sisi. Mengapa kursinya tidak bertambah empat?', opsi: ['Satu sisi menempel pada meja lama, dan kursi ujung hanya berpindah', 'Kursinya habis disewa', 'Meja baru lebih kecil daripada meja lama'], benar: 'Satu sisi menempel pada meja lama, dan kursi ujung hanya berpindah', salah: 'Lihat sisi kiri meja kuning dan kursi oranye di ujung kanan.', ok: 'Benar. Kursi oranye berasal dari ujung meja yang lama.' },
      { teks: 'Berapa pun banyak mejanya, berapa kursi yang ada di kedua ujung susunan?', opsi: [1, 2, 4], benar: 2, salah: 'Hitung kursi di ujung kiri dan ujung kanan saja.', ok: 'Benar. Satu kursi di ujung kiri dan satu kursi di ujung kanan.' },
    ]),
    aturan({ p: 1, teks: 'Ubah pola itu menjadi aturan. Ketuk kotak kosong, lalu pilih angkanya supaya aturan cocok dengan semua isi tabel.', coba: [4, 5, 12], ok: 'Aturanmu cocok! Aturan ini juga berlaku untuk banyak meja yang belum pernah digambar.' }),
    uji(() => ucap(orang('Pak Sugeng', 'bapak', { baju: '#59a14f' }), 'Banyak kursi = 2 × banyak meja + 2. Sekarang, kita tidak perlu menggambar lagi.'), [
      { teks: 'Pak Sugeng menyewa 20 meja. Berapa kursi yang diperlukan?', opsi: [22, 40, 42, 80], benar: 42, salah: 'Hitung 2 × 20 dulu, lalu tambah 2.', ok: 'Benar. 2 × 20 + 2 = 42.' },
      { teks: 'Tamunya 30 orang. Paling sedikit, berapa meja yang harus disewa?', opsi: [13, 14, 15, 16], benar: 14, salah: 'Coba setiap pilihan dengan aturan. Hasilnya harus paling sedikit 30.', ok: 'Benar. 2 × 14 + 2 = 30.' },
      { teks: 'Tamunya 35 orang. Paling sedikit, berapa meja yang harus disewa?', opsi: [15, 16, 17, 18], benar: 17, salah: 'Enam belas meja memuat 34 kursi. Apakah itu cukup?', ok: 'Benar. 17 meja memuat 36 kursi.' },
      { teks: 'Dengan 17 meja dan 35 tamu, berapa kursi yang kosong?', opsi: [0, 1, 2], benar: 1, salah: '17 meja memuat 36 kursi, sedangkan tamunya 35 orang.', ok: 'Benar. 36 − 35 = 1.' },
    ]),
    tahap(
      uji(() => { const t = tabel(['Banyak meja panjang', 1, 2, 3, 4], [['Banyak kursi', 6, 10, '', '']]), k = kolom(meja(3, { p: 2, tinggi: 30 }), t.node); k.t = t; return k; }, (k) => [
        { teks: 'Ini meja panjang. Setiap sisi panjangnya memuat dua kursi. Berapa kursi untuk 3 meja panjang?', opsi: [12, 14, 16], benar: 14, salah: 'Hitung kursi pada gambar.', ok: 'Benar. 3 meja panjang memerlukan 14 kursi.', sesudah: () => k.t.isi(0, 3, 14) },
        { teks: 'Berapa kursi untuk 4 meja panjang?', opsi: [16, 17, 18, 20], benar: 18, salah: 'Lihat tabel. Setiap tambahan satu meja panjang, kursinya bertambah 4.', ok: 'Benar. 14 + 4 = 18.', sesudah: () => k.t.isi(0, 4, 18) },
      ], 2200),
      aturan({ p: 2, teks: 'Tulis aturan untuk meja panjang. Aturan itu harus cocok dengan semua isi tabel.', coba: [5, 10], ok: 'Aturanmu cocok! 10 meja panjang memerlukan 42 kursi.' }),
      uji(() => dua(kolom(meja(2, { p: 2, tinggi: 24, lebar: 42 }), el('b', null, '2 meja panjang')), kolom(meja(4, { tinggi: 24, lebar: 42 }), el('b', null, '4 meja persegi'))), [
        { teks: '10 meja panjang dan 20 meja persegi sama-sama memuat 42 kursi. Mengapa?', opsi: ['Satu meja panjang sama dengan dua meja persegi yang dirapatkan', 'Semua meja selalu memuat 42 kursi', 'Kursi meja panjang lebih kecil'], benar: 'Satu meja panjang sama dengan dua meja persegi yang dirapatkan', salah: 'Bandingkan kedua gambar di atas.', ok: 'Benar. Jadi, 10 meja panjang sama dengan 20 meja persegi.' },
      ]),
    ),
  ]),
};
