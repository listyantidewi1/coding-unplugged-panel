// Kardus Bantuan — SD Lanjut (10–12 tahun), dua strategi untuk masalah yang sama.
// Goods go into boxes of 10 kg, in order of arrival or from the heaviest.

import { acak, adu, dnd, dua, el, kabar, kolom, langkah, lengkapi, onTap, ronde, shake, tabel, tahap, tanya, uji } from './sdl-kit.js';

const MUAT = 10, G = { roti: '🍞', pakaian: '👕', sabun: '🧼', kentang: '🥔', obat: '💊', 'air minum': '💧', biskuit: '🍪', beras: '🍚', 'makanan kaleng': '🥫', 'mi instan': '🍜', wortel: '🥕' };
const barang = (teks) => teks.split(', ').map((t, i) => { const [, nama, kg] = t.match(/^(.*) (\d+)$/); return { h: 'ABCDEFGHIJ'[i], nama, kg: Number(kg) }; });
const SATU = barang('roti 3, pakaian 4, sabun 2, kentang 5, obat 1, air minum 6, biskuit 3, beras 7, makanan kaleng 5, mi instan 4');
const DUA = barang('biskuit 3, sabun 2, pakaian 4, kentang 5, wortel 2, air minum 6, roti 3, makanan kaleng 5');
const TIGA = barang('pakaian 4, roti 3, biskuit 3, mi instan 4, roti 3, biskuit 3');
const urut = (b) => b.slice().sort((x, y) => y.kg - x.kg || x.h.localeCompare(y.h));
const WARNA = ['#fbd38d', '#a3d9a5', '#9fc7ef', '#f3b3b3', '#d5bdf0', '#a5e0db', '#f7dc8a', '#d9c2a7', '#f5b8d6', '#c5cfdb'];
const warna = (b) => WARNA['ABCDEFGHIJ'.indexOf(b.h)];
const jumlah = (k) => k.reduce((n, b) => n + b.kg, 0);
const tujuan = (kardus, b) => { const i = kardus.findIndex((k) => jumlah(k) + b.kg <= MUAT); return i < 0 ? kardus.length : i; };
const isi = (daftar) => daftar.reduce((k, b) => { const i = tujuan(k, b); (k[i] ??= []).push(b); return k; }, []);
const kartu = (b) => el('span', { class: 'krd-barang', 'data-h': b.h, style: { background: warna(b) } }, el('b', null, b.h), el('i', null, G[b.nama]), el('span', null, b.nama), el('em', null, `${b.kg} kg`));

// The boxes as rows of 10 cells.
function rak(banyak) {
  const kardus = Array.from({ length: banyak }, () => []);
  const baris = kardus.map((_, i) => el('div', { class: 'krd-kardus', 'data-drop': i, 'data-i': i }));
  const gambar = (i, n = baris[i]) => n.replaceChildren(el('small', null, `Kardus ${i + 1}`), el('div', { class: 'krd-petak' }, kardus[i].map((b, x) => el('span', { class: x === kardus[i].length - 1 ? 'baru' : '', style: { flex: b.kg, background: warna(b) } }, b.h)), el('span', { class: 'krd-sisa', style: { flex: MUAT - jumlah(kardus[i]) } })), el('em', null, `${jumlah(kardus[i])} kg`));
  baris.forEach((_, i) => gambar(i));
  return { kardus, baris, node: el('div', { class: 'krd-rak' }, baris), taruh(i, b) { kardus[i].push(b); gambar(i); }, dipakai: () => kardus.filter((k) => k.length) };
}

// Children place the goods one by one with the four steps.
function posko(daftar, banyak, { ctx, salah, selesai }) {
  const r = rak(banyak), pesan = kabar(), antre = el('div', { class: 'krd-antre' }), meja = el('div', { class: 'krd-posko' }, antre, r.node);
  let n = 0, akhir = 0;
  const gambar = () => antre.replaceChildren(...daftar.map((b, i) => { const k = kartu(b); if (i < n) k.classList.add('sudah'); if (i === n) { k.classList.add('kini'); k.dataset.drag = ''; } return k; }));
  const taruh = (i) => {
    if (n >= daftar.length || performance.now() - akhir < 250) return;
    akhir = performance.now();
    const b = daftar[n], isiK = r.kardus.filter((k, x) => k.length || x < r.dipakai().length), mau = tujuan(isiK, b);
    if (i !== mau) {
      salah(); shake(r.baris[i]);
      pesan.salah(jumlah(r.kardus[i]) + b.kg > MUAT ? `Kardus ${i + 1} tidak muat. ${jumlah(r.kardus[i])} kg ditambah ${b.kg} kg lebih dari 10 kg.` : `Periksa kardus mulai dari kardus 1. Barang ${b.h} masih muat di kardus nomor yang lebih kecil.`);
      return;
    }
    r.taruh(i, b); n++;
    ctx.sound.hop();
    pesan.info(`Barang ${b.h} masuk ke kardus ${i + 1}. Isinya menjadi ${jumlah(r.kardus[i])} kg.`);
    gambar();
    if (n === daftar.length) selesai(r, pesan);
  };
  gambar();
  dnd(meja, (_, t) => taruh(Number(t.dataset.drop)));
  r.baris.forEach((b, i) => onTap(b, () => taruh(i)));
  return { meja, pesan, r };
}
const isiKardus = (teks, daftar, banyak, ok) => (wrap, ctx, next) => {
  const p = posko(daftar, banyak, { ctx, salah: () => ctx.mistake(), selesai: (r, pesan) => { pesan.ok(ok); next(3000); } });
  wrap.append(tanya(teks), p.meja, p.pesan.node);
};
// Tap the goods from the heaviest to the lightest.
const urutkan = (teks, daftar) => (wrap, ctx, next) => {
  const mau = urut(daftar), pesan = kabar(), hasil = el('div', { class: 'krd-antre krd-hasil' });
  let n = 0;
  const kotak = el('div', { class: 'krd-antre' }, daftar.map((b) => onTap(kartu(b), (e) => {
    const k = e.currentTarget;
    if (k.classList.contains('sudah') || n >= mau.length) return;
    if (b !== mau[n]) { ctx.mistake(); shake(k); pesan.salah(b.kg === mau[n].kg ? 'Beratnya sama. Dahulukan barang yang datang lebih dulu, yaitu huruf yang lebih awal.' : 'Masih ada barang yang lebih berat.'); return; }
    n++; k.classList.add('sudah'); hasil.append(kartu(b)); pesan.hapus();
    if (n === mau.length) { pesan.ok('Benar. Semua barang sudah berurutan dari yang terberat.'); next(2400); } else ctx.sound.tap();
  })));
  kotak.classList.add('ketuk');
  wrap.append(tanya(teks), kotak, hasil, pesan.node);
};
const rakJadi = (judul, daftar, banyak) => { const r = rak(banyak ?? isi(daftar).length); isi(daftar).forEach((k, i) => k.forEach((b) => r.taruh(i, b))); return kolom(el('b', { class: 'sl-judul' }, judul), r.node); };
const banding = (d) => dua(rakJadi('Strategi A: urutan datang', d), rakJadi('Strategi B: dari yang terberat', urut(d)));
// The screen fills the boxes by itself.
const jalankanA = (teks, daftar, banyak, ok) => (wrap, ctx, next) => {
  const r = rak(banyak), antre = el('div', { class: 'krd-antre' }, daftar.map(kartu)), pesan = kabar();
  const b = el('button', { class: 'btn primary', type: 'button' }, '▶ Jalankan strategi A');
  onTap(b, () => {
    if (b.disabled) return;
    b.disabled = true;
    langkah(r.node, daftar.length, 800, (i) => { r.taruh(tujuan(r.dipakai(), daftar[i]), daftar[i]); antre.children[i].classList.add('sudah'); ctx.sound.hop(); }, () => { pesan.info(ok); next(3400); });
  });
  wrap.append(tanya(teks), el('div', { class: 'krd-posko' }, antre, r.node), b, pesan.node);
};

const main2 = adu('kardus', {
  teks: ({ st }) => `Kedua tim mengisi kardus untuk kiriman yang sama. Tim 1 memakai strategi ${st[0]}, dan Tim 2 memakai strategi ${st[1]}. Masukkan barang ke kardus pertama yang masih muat.`,
  baru(ctx, babak) {
    const nama = Object.keys(G), beda = babak % 3 !== 2;
    let d;
    for (let i = 0; i < 400; i++) { d = barang(Array.from({ length: 8 }, () => `${acak.pick(nama)} ${acak.int(2, 7)}`).join(', ')); if (isi(d).length <= 5 && isi(urut(d)).length <= 5 && (isi(d).length !== isi(urut(d)).length) === beda) break; }
    return { d, st: babak % 2 ? ['B', 'A'] : ['A', 'B'] };
  },
  sisi({ d, st }, i, siap, ctx) {
    let keliru = 0;
    const p = posko(st[i] === 'A' ? d : urut(d), 5, { ctx, salah: () => { keliru++; ctx.sound.bad(); }, selesai: (r) => { p.pesan.info(''); siap({ kardus: r.dipakai().length, keliru }); } });
    return kolom(el('b', null, st[i] === 'A' ? 'Strategi A: urutan datang' : 'Strategi B: dari yang terberat'), p.meja, p.pesan.node);
  },
  ulang: '🔁 Kiriman baru dan tukar strategi',
  banding: (a, b, { st }) => ({ poin: [a.keliru <= b.keliru ? 1 : 0, b.keliru <= a.keliru ? 1 : 0], pesan: `Strategi ${st[0]} memerlukan ${a.kardus} kardus, dan strategi ${st[1]} memerlukan ${b.kardus} kardus. Bahaslah penyebabnya. Satu poin untuk tim yang paling sedikit keliru.` }),
});

export default {
  id: 'sdl-43-kardus-bantuan',
  title: 'Kardus Bantuan',
  topic: 'Membandingkan dua strategi',
  jenjang: 'sd-lanjut', age: '10–12 tahun', icon: '📦',
  source: null,
  rounds: 5, maxPlayers: 4,
  goal: 'Mencoba dua strategi mengisi kardus, lalu membandingkan hasilnya.',
  extraModes: [{ id: 'adu-strategi', icon: '⚔️', label: 'Adu Strategi', desc: 'Dua tim mengisi kardus untuk kiriman yang sama dengan dua strategi yang berbeda, lalu membahas perbedaan hasilnya.', create: main2 }],
  create: ronde('sl kardus', [
    tahap(
      isiKardus('Setiap kardus memuat paling berat 10 kg. Strategi A mengikuti urutan datang. Masukkan barang yang menyala ke kardus pertama yang masih muat, mulai dari kardus 1.', SATU, 6, 'Semua barang sudah masuk ke kardus dengan strategi A.'),
      uji(() => rakJadi('Hasil strategi A', SATU, 6), [
        { teks: 'Berapa kardus yang dipakai strategi A?', opsi: [4, 5, 6], benar: 5, salah: 'Hitung kardus yang berisi barang.', ok: 'Benar. Strategi A memerlukan 5 kardus.' },
        { teks: 'Beras (H) masuk ke kardus 4. Mengapa beras tidak dapat masuk ke kardus 2 atau kardus 3?', opsi: ['Sisa ruang di kedua kardus itu kurang dari 7 kg', 'Beras tidak boleh dicampur', 'Kardus 2 dan kardus 3 masih kosong'], benar: 'Sisa ruang di kedua kardus itu kurang dari 7 kg', salah: 'Saat beras datang, kardus 2 berisi 8 kg dan kardus 3 berisi 6 kg.', ok: 'Benar. Sisa ruangnya hanya 2 kg dan 4 kg, padahal berat beras 7 kg.' }])),
    tahap(
      urutkan('Strategi B mulai dari barang yang terberat. Ketuk barang satu per satu dari yang terberat sampai yang teringan. Jika beratnya sama, dahulukan barang yang datang lebih dulu.', SATU),
      isiKardus('Sekarang, masukkan barang yang sudah berurutan ini. Caranya tetap sama, yaitu ke kardus pertama yang masih muat.', urut(SATU), 6, 'Semua barang sudah masuk ke kardus dengan strategi B.'),
      uji(() => rakJadi('Hasil strategi B', urut(SATU), 6), [{ teks: 'Berapa kardus yang dipakai strategi B?', opsi: [4, 5, 6], benar: 4, salah: 'Hitung kardus yang berisi barang.', ok: 'Benar. Strategi B memerlukan 4 kardus.' }])),
    tahap(
      lengkapi({ teks: 'Bandingkan hasil kedua strategi untuk kiriman pertama. Lengkapi tabelnya.',
        adegan: () => kolom(banding(SATU), tabel(['', 'Strategi A', 'Strategi B'], [['Kardus yang dipakai', '?a1', '?b1'], ['Kardus yang penuh', '?a2', '?b2'], ['Ruang kosong seluruhnya (kg)', '?a3', '?b3']], 'kecil kiri').node),
        opsi: [0, 2, 4, 5, 10], jawab: { a1: 5, b1: 4, a2: 2, b2: 4, a3: 10, b3: 0 }, salah: 'Kardus penuh berisi tepat 10 kg. Ruang kosong adalah jumlah petak putih pada semua kardus yang dipakai.', ok: 'Benar. Strategi B tidak menyisakan ruang kosong.' }),
      uji(() => banding(SATU), [
        { teks: 'Berat semua barang adalah 40 kg. Dapatkah barang itu dimuat dalam 3 kardus?', opsi: ['Dapat, dengan strategi lain', 'Tidak dapat, karena 3 kardus hanya memuat 30 kg'], benar: 'Tidak dapat, karena 3 kardus hanya memuat 30 kg', salah: 'Hitung berat paling banyak yang dapat dimuat oleh 3 kardus.', ok: 'Benar. Untuk kiriman ini, 4 kardus adalah jumlah yang paling sedikit.' },
        { teks: 'Mengapa strategi A menyisakan lebih banyak ruang kosong?', opsi: ['Saat barang berat datang, sisa ruang di kardus terlalu sempit', 'Kardus strategi A lebih kecil', 'Barang pada strategi A lebih berat'], benar: 'Saat barang berat datang, sisa ruang di kardus terlalu sempit', salah: 'Barang dan kardusnya sama. Hanya urutannya yang berbeda.', ok: 'Benar. Pada strategi B, barang ringan mengisi ruang yang tersisa.' },
        { teks: 'Apa yang harus dilakukan sebelum strategi B dapat dipakai?', opsi: ['Semua barang ditunggu, lalu diurutkan menurut beratnya', 'Semua kardus diisi setengah dulu'], benar: 'Semua barang ditunggu, lalu diurutkan menurut beratnya', salah: 'Bagaimana Kak Wisnu mengetahui barang yang terberat?', ok: 'Benar. Strategi A dapat langsung dipakai saat barang datang satu per satu.' }])),
    tahap(
      jalankanA('Datang kiriman kedua, padahal kardus tinggal 3 buah. Jalankan strategi A lebih dulu, lalu hitung kardus yang diperlukan.', DUA, 4, 'Strategi A memerlukan 4 kardus. Makanan kaleng (H) tidak mendapat tempat di 3 kardus pertama.'),
      isiKardus('Sekarang, coba strategi B. Barangnya sudah diurutkan dari yang terberat. Masukkan ke kardus pertama yang masih muat.', urut(DUA), 4, 'Semua barang sudah masuk ke kardus dengan strategi B.'),
      uji(() => banding(DUA), [{ teks: 'Kardus tinggal 3 buah. Strategi mana yang harus dipilih supaya semua barang terangkut?', opsi: ['strategi A', 'strategi B'], benar: 'strategi B', salah: 'Strategi A memerlukan 4 kardus.', ok: 'Benar. Strategi B memuat semua barang dalam 3 kardus.' }])),
    tahap(
      isiKardus('Mutia menduga bahwa strategi B selalu lebih hemat. Uji dugaannya dengan kiriman ketiga. Mulailah dengan strategi A, yaitu urutan datang.', TIGA, 4, 'Strategi A memerlukan 2 kardus, dan keduanya penuh.'),
      isiKardus('Sekarang, pakai strategi B untuk kiriman yang sama. Barangnya sudah diurutkan dari yang terberat.', urut(TIGA), 4, 'Semua barang sudah masuk ke kardus dengan strategi B.'),
      uji(() => banding(TIGA), [
        { teks: 'Apakah dugaan Mutia benar?', opsi: ['Benar, strategi B selalu lebih hemat', 'Keliru, untuk kiriman ini strategi A lebih hemat'], benar: 'Keliru, untuk kiriman ini strategi A lebih hemat', salah: 'Bandingkan banyak kardus yang dipakai kedua strategi.', ok: 'Benar. Satu contoh seperti ini cukup untuk menunjukkan bahwa strategi B tidak selalu menang.' },
        { teks: 'Mengapa ruang 2 kg di kardus 1 pada strategi B terbuang?', opsi: ['Semua barang yang tersisa beratnya 3 kg', 'Kardus 1 sudah ditutup', 'Barangnya sudah habis'], benar: 'Semua barang yang tersisa beratnya 3 kg', salah: 'Lihat berat barang B, C, E, dan F.', ok: 'Benar. Tidak ada barang seberat 2 kg atau kurang untuk mengisinya.' }])),
  ]),
};
