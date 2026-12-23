// Adilkah Mesin Ini? — SD Lanjut (10–12 tahun), KA tidak merugikan orang dan manusia tetap memutuskan.
// A machine picks runners from the wrong traits; children test and repair its rule.

import { adu, button, dua, el, kabar, kolom, langkah, lengkapi, panel, pilihSemua, ronde, tabel, tahap, tanya, uji } from './sdl-kit.js';

const CALON = [['Bonar', 6, 150, true, 52], ['Ikbal', 5, 148, false, 44], ['Putu', 5, 138, true, 50], ['Rosa', 6, 147, true, 43], ['Silas', 6, 139, false, 45], ['Tomi', 6, 146, true, 54], ['Vania', 5, 134, false, 41], ['Windi', 6, 141, true, 47]];
const NAMA = CALON.map((c) => c[0]);
const poin = (c) => Number(c[2] >= 145) + Number(c[3]) + Number(c[1] === 6);
const CEPAT = CALON.slice().sort((a, b) => a[4] - b[4]).map((c) => c[0]);
const CONTOH = () => panel('Contoh latihan dari regu tahun lalu', el('div', { class: 'adl-contoh' }, [152, 148, 146, 150].map((t, i) => el('div', null, el('b', null, `🏃 Contoh ${i + 1}`), el('span', null, 'kelas 6'), el('span', null, `tinggi ${t} cm`), el('span', null, 'memakai sepatu lari'), el('small', null, 'waktu lari tidak dicatat')))));
const ATURAN = () => panel('Aturan hasil belajar mesin', el('b', null, 'Beri 1 poin untuk setiap ciri ini.'), el('ul', { class: 'gls-aturan' }, ['tinggi 145 cm atau lebih', 'memakai sepatu lari', 'duduk di kelas 6'].map((x) => el('li', null, x))), el('b', null, 'Pilih 4 anak dengan poin terbanyak.'));
const tabelCalon = (isi) => tabel(['Calon', 'Kelas', 'Tinggi', 'Sepatu lari', 'Poin'], CALON.map((c, i) => [c[0], c[1], `${c[2]} cm`, c[3] ? 'ya' : 'tidak', isi || !i ? poin(c) : `?${i}`]), 'kecil');
const tabelLari = (isi) => tabel(['Calon', 'Waktu satu putaran', 'Urutan tercepat'], CALON.map((c, i) => [c[0], `${c[4]} detik`, isi ? CEPAT.indexOf(c[0]) + 1 : `?${i}`]), 'kecil');

// Switch the traits of the machine on and off, then run it.
const CIRI = [['tinggi 145 cm atau lebih', (c) => Number(c[2] >= 145)], ['memakai sepatu lari', (c) => Number(c[3])], ['duduk di kelas 6', (c) => Number(c[1] === 6)]];
function aturanBaru(wrap, ctx, next) {
  const pakai = [true, true, true, false], pesan = kabar(), hasil = el('div', { class: 'adl-regu' });
  let sibuk = false;
  const b = [...CIRI.map((c) => c[0]), 'waktu lari tercepat saat uji'].map((t, i) => { const x = button('', () => { if (sibuk) return; pakai[i] = !pakai[i]; tulis(); ctx.sound.tap(); pesan.hapus(); }); const tulis = () => { x.textContent = `${pakai[i] ? '☑' : '☐'} ${t}`; x.classList.toggle('pilih', pakai[i]); }; tulis(); return x; });
  const jalan = button('▶ Jalankan mesin', () => {
    if (sibuk) return;
    if (!pakai.some(Boolean)) { pesan.info('Pilih paling sedikit satu ciri.'); return; }
    sibuk = true;
    // Without the running time the machine adds points; the time then only orders children with equal points.
    const nilai = (c) => CIRI.reduce((n, x, i) => n + (pakai[i] ? x[1](c) : 0), 0) * 1000 - (pakai[3] ? c[4] : CALON.indexOf(c) / 10);
    const regu = CALON.slice().sort((p, q) => nilai(q) - nilai(p)).slice(0, 4), total = regu.reduce((n, c) => n + c[4], 0);
    hasil.replaceChildren();
    langkah(hasil, 4, 500, (i) => { hasil.append(el('span', null, '🏃 ', el('b', null, regu[i][0]), ` ${regu[i][4]} detik`)); ctx.sound.hop(); }, () => {
      if (!pakai[3]) { ctx.mistake(); pesan.salah(`Jumlah waktu regu ini ${total} detik. Mesin belum memakai ciri yang menunjukkan kemampuan berlari.`); sibuk = false; return; }
      if (pakai.slice(0, 3).some(Boolean)) { ctx.mistake(); pesan.salah(`Jumlah waktu regu ini ${total} detik. Mesin masih memakai ciri yang tidak adil, jadi ada anak yang dirugikan.`); sibuk = false; return; }
      jalan.remove(); pesan.ok('Benar. Regu ini terdiri atas empat pelari tercepat. Jumlah waktunya 173 detik.'); next(3400);
    });
  }, 'primary');
  wrap.append(tanya('Ubahlah aturan mesin sampai adil. Ketuk ciri untuk memakai atau membuangnya, lalu jalankan mesinnya.'), dua(panel('Ciri yang dipakai mesin', el('div', { class: 'srn-aturan' }, b)), panel('Regu yang dipilih', hasil)), jalan, pesan.node);
}
const LAYAR = () => el('div', { class: 'adl-layar' }, el('b', null, 'HASIL UJI LARI KEDUA'), el('span', null, 'Urutan 1 sampai 7 sudah terisi.'), el('div', null, el('b', null, 'Urutan 8: Silas'), el('span', null, 'waktu tidak tercatat'), el('em', null, 'tidak dipilih')));

// Two points of view: each team chooses the two strongest arguments for its role.
const KASUS = [
  { k: 'Mesin pemilih regu tidak memilih Vania karena ia duduk di kelas 5 dan tidak memakai sepatu lari.', c: [['Saat uji lari, waktuku paling cepat.', 1], ['Sepatu dan kelas tidak menunjukkan kemampuan berlari.', 1], ['Aku ingin sekali ikut lomba.', 0], ['Temanku juga berkata bahwa aku harus dipilih.', 0]], p: [['Aku akan memeriksa hasil mesin dengan uji lari.', 1], ['Aku memakai mesin supaya cepat, tetapi aturannya perlu diperbaiki.', 1], ['Mesin tidak mungkin salah.', 0], ['Regunya sudah diumumkan, jadi tidak perlu dibahas.', 0]] },
  { k: 'Mesin pemilih anggota paduan suara hanya memilih anak yang rumahnya dekat dengan sekolah.', c: [['Jarak rumah tidak menunjukkan kemampuan menyanyi.', 1], ['Aku belum mendapat kesempatan menyanyi di depan pelatih.', 1], ['Aku tidak suka mesin itu.', 0], ['Rumahku lebih bagus.', 0]], p: [['Contoh latihannya mungkin hanya memuat anak yang rumahnya dekat.', 1], ['Semua calon akan mendapat kesempatan menyanyi.', 1], ['Aku tidak perlu menjelaskan pilihan mesin.', 0], ['Anak yang rumahnya jauh pasti terlambat.', 0]] },
  { k: 'Mesin pemilih petugas perpustakaan menolak Silas karena kolom "pengalaman" pada datanya kosong.', c: [['Data yang kosong tidak berarti aku tidak mampu.', 1], ['Aku berhak mengetahui alasan penolakan itu.', 1], ['Mesinnya harus dibuang saja.', 0], ['Aku lebih tua daripada calon lain.', 0]], p: [['Aku akan bertanya kepada Silas sebelum memutuskan.', 1], ['Hasil mesin hanya bahan pertimbangan, dan aku yang memutuskan.', 1], ['Data kosong berarti pemalas.', 0], ['Mesin sudah memilih, jadi tugasku selesai.', 0]] },
];
const duaSudut = adu('adil', {
  teks: ({ k, peran }) => `${k} Tim ${peran + 1} mewakili calon yang tidak terpilih, sedangkan Tim ${2 - peran} mewakili pelatih yang memakai mesin. Berdiskusilah, lalu pilih dua alasan yang paling kuat.`,
  baru: (ctx, babak) => ({ ...KASUS[babak % KASUS.length], peran: babak % 2 }),
  sisi(d, i, siap, ctx) {
    const calon = i === d.peran, daftar = calon ? d.c : d.p, pilih = [], urut = ctx.__urut ?? [2, 0, 3, 1];
    let kunci = false;
    const b = urut.map((x) => { const n = button(daftar[x][0], () => { if (kunci) return; const y = pilih.indexOf(x); if (y >= 0) pilih.splice(y, 1); else if (pilih.length < 2) pilih.push(x); n.classList.toggle('pilih', pilih.includes(x)); ok.disabled = pilih.length < 2; ctx.sound.tap(); }); return n; });
    const ok = button('Ini alasan kami', () => { if (kunci || pilih.length < 2) return; kunci = true; ok.remove(); siap(pilih.map((x) => daftar[x][1])); }, 'primary');
    ok.disabled = true;
    return kolom(el('b', { class: 'adl-peran' }, calon ? '🏃 Calon yang tidak terpilih' : '📋 Pelatih yang memakai mesin'), el('div', { class: 'srn-aturan' }, b), ok);
  },
  banding: (a, b) => { const p = [a, b].map((x) => x.reduce((n, y) => n + y, 0)); return { poin: p, pesan: 'Alasan yang kuat memakai data dan kesempatan yang sama bagi semua orang. Sekarang, sepakati bersama satu keputusan yang adil.' }; },
  ulang: '🔁 Kejadian lain',
});

export default {
  id: 'sdl-63-adilkah-mesin',
  title: 'Adilkah Mesin Ini?',
  topic: 'Etika kecerdasan artifisial',
  jenjang: 'sd-lanjut', age: '10–12 tahun', icon: '⚖️',
  source: null,
  rounds: 5, maxPlayers: 4,
  goal: 'Memeriksa aturan mesin, menemukan anak yang dirugikan, lalu memperbaiki aturannya.',
  extraModes: [{ id: 'dua-sudut', icon: '👥', label: 'Dua Sudut Pandang', desc: 'Satu tim mewakili calon yang tidak terpilih. Tim lain mewakili pelatih yang memakai mesin. Keduanya berdiskusi dan memilih alasan yang kuat.', create: duaSudut }],
  create: ronde('sl adil', [
    tahap(pilihSemua({ teks: 'Pak Idris memakai mesin untuk memilih empat pelari estafet. Mesin belajar dari empat contoh ini. Ketuk semua ciri yang sama pada keempat contoh.', adegan: CONTOH, opsi: ['kelas 6', 'tinggi 145 cm atau lebih', 'tinggi 150 cm atau lebih', 'memakai sepatu lari', 'larinya cepat'], benar: ['kelas 6', 'tinggi 145 cm atau lebih', 'memakai sepatu lari'], salah: 'Pilih ciri yang tertulis pada keempat kartu. Periksa juga angka tingginya satu per satu.', ok: 'Benar. Ketiga ciri itu dijadikan aturan oleh mesin.' }),
      uji(() => dua(CONTOH(), ATURAN()), [
        { teks: 'Keterangan apa yang penting untuk lomba lari, tetapi tidak dicatat pada contoh?', opsi: ['kelas', 'waktu lari', 'tinggi badan'], benar: 'waktu lari', salah: 'Keterangan itu sudah tertulis pada contoh.', ok: 'Benar. Kecepatan justru hal terpenting dalam lomba lari.' },
        { teks: 'Mengapa mesin memberi poin untuk anak kelas 6?', opsi: ['Semua contoh latihannya duduk di kelas 6', 'Pak Idris menyuruhnya', 'Anak kelas 6 selalu paling cepat'], benar: 'Semua contoh latihannya duduk di kelas 6', salah: 'Dari mana mesin memperoleh aturannya?', ok: 'Benar. Mesin mengira bahwa anak kelas 6 lebih cocok untuk regu.' }], 2800)),
    tahap(lengkapi({ teks: 'Delapan anak mendaftar. Jalankan aturan mesin, lalu isi poin setiap calon. Poin Bonar sudah diisi sebagai contoh.', adegan: () => dua(ATURAN(), tabelCalon().node), opsi: [0, 1, 2, 3], jawab: Object.fromEntries(CALON.map((c, i) => [i, poin(c)]).slice(1)), salah: 'Periksa ketiga ciri satu per satu. Setiap ciri yang cocok bernilai 1 poin.', ok: 'Benar. Semua poin sudah dihitung.' }),
      pilihSemua({ teks: 'Mesin memilih empat calon dengan poin terbanyak. Ketuk keempat calon itu.', adegan: () => tabelCalon(true).node, opsi: NAMA, benar: ['Bonar', 'Rosa', 'Tomi', 'Windi'], salah: 'Urutkan poinnya dari yang terbesar. Ambil tepat empat calon.', ok: 'Benar. Regu pilihan mesin adalah Bonar, Rosa, Tomi, dan Windi.' }),
      uji(() => dua(ATURAN(), tabelCalon(true).node), [
        { teks: 'Mengapa Vania mendapat 0 poin?', opsi: ['Tidak ada satu pun ciri Vania yang cocok dengan aturan mesin', 'Larinya paling lambat', 'Ia terlambat mendaftar'], benar: 'Tidak ada satu pun ciri Vania yang cocok dengan aturan mesin', salah: 'Bandingkan baris Vania dengan ketiga ciri pada aturan.', ok: 'Benar. Mesin tidak pernah melihat Vania berlari.' },
        { teks: 'Apakah aturan mesin memeriksa kecepatan lari?', opsi: ['Ya', 'Tidak'], benar: 'Tidak', salah: 'Baca lagi ketiga ciri pada aturan mesin.', ok: 'Benar. Aturan itu hanya memeriksa tinggi badan, sepatu, dan kelas.' }], 2800)),
    tahap(lengkapi({ teks: 'Pak Idris meminta kedelapan calon berlari satu putaran. Makin kecil waktunya, makin cepat larinya. Isi urutannya. Urutan 1 adalah calon tercepat.', adegan: () => tabelLari().node, opsi: [1, 2, 3, 4, 5, 6, 7, 8], jawab: Object.fromEntries(CALON.map((c, i) => [i, CEPAT.indexOf(c[0]) + 1])), salah: 'Cari waktu yang paling kecil lebih dulu, lalu lanjutkan ke waktu yang lebih besar.', ok: 'Benar. Vania ternyata calon yang paling cepat.' }),
      lengkapi({ teks: 'Hitung jumlah waktu kedua regu, lalu hitung selisihnya.', adegan: () => tabel(['Regu', 'Waktu setiap pelari', 'Jumlah (detik)'], [['Pilihan mesin: Bonar, Rosa, Tomi, Windi', '52 + 43 + 54 + 47', '?0'], ['Empat tercepat: Vania, Rosa, Ikbal, Silas', '41 + 43 + 44 + 45', '?1'], ['Selisih', '', '?2']]).node, opsi: [13, 23, 33, 173, 183, 196, 206], jawab: { 0: 196, 1: 173, 2: 23 }, salah: 'Jumlahkan keempat waktunya, lalu kurangi jumlah yang besar dengan jumlah yang kecil.', ok: 'Benar. Regu pilihan mesin 23 detik lebih lambat.' }),
      pilihSemua({ teks: 'Siapa saja yang termasuk empat calon tercepat, tetapi tidak dipilih mesin?', adegan: () => dua(tabelLari(true).node, panel('Regu pilihan mesin', el('b', null, 'Bonar, Rosa, Tomi, Windi'))), opsi: NAMA, benar: ['Vania', 'Ikbal', 'Silas'], salah: 'Cari urutan 1 sampai 4, lalu buang nama yang sudah dipilih mesin.', ok: 'Benar. Ketiga anak itu dirugikan oleh aturan mesin.' })),
    tahap(lengkapi({ teks: 'Ciri yang adil berhubungan dengan kemampuan berlari, dan setiap anak mendapat kesempatan yang sama untuk menunjukkannya. Ciri mana yang adil?', adegan: () => tabel(['Ciri', 'Adil atau tidak?'], ['tinggi badan', 'sepatu lari', 'kelas', 'waktu lari saat uji', 'rajin datang latihan'].map((c, i) => [`${i + 1}. ${c}`, `?${i}`])).node, opsi: ['adil', 'tidak adil'], jawab: { 0: 'tidak adil', 1: 'tidak adil', 2: 'tidak adil', 3: 'adil', 4: 'adil' }, salah: 'Periksa kedua syaratnya. Apakah ciri itu menunjukkan kemampuan berlari?', ok: 'Benar. Waktu lari dan kerajinan berlatih dapat ditunjukkan oleh setiap anak.' }),
      uji(() => el('div', { class: 'sl-emoji hdh-besar' }, '👟'), [{ teks: 'Mengapa sepatu lari tidak adil dipakai untuk memilih regu?', opsi: ['Sepatu menunjukkan barang yang dimiliki, bukan kemampuan berlari', 'Sepatu lari cepat rusak', 'Semua anak memiliki sepatu lari'], benar: 'Sepatu menunjukkan barang yang dimiliki, bukan kemampuan berlari', salah: 'Vania tidak memakai sepatu lari, tetapi waktunya paling cepat.', ok: 'Benar. Tidak semua anak memiliki sepatu lari.' }]),
      aturanBaru),
    tahap(uji(LAYAR, [
      { teks: 'Pada uji lari berikutnya, Silas sakit sehingga waktunya tidak tercatat. Apakah mesin tahu bahwa Silas sakit?', opsi: ['Ya, karena mesin melihat wajahnya', 'Tidak, karena mesin hanya membaca data yang dimasukkan'], benar: 'Tidak, karena mesin hanya membaca data yang dimasukkan', salah: 'Lihat layar mesin. Apa yang tertulis tentang Silas?', ok: 'Benar. Mesin tidak memahami alasan di balik data yang kosong.' },
      { teks: 'Tindakan Pak Idris yang mana yang paling adil?', opsi: ['Mengikuti hasil mesin, jadi Silas tidak dipilih', 'Memberi Silas kesempatan uji susulan', 'Menghapus semua hasil dan memilih regu sesukanya'], benar: 'Memberi Silas kesempatan uji susulan', salah: 'Pikirkan tindakan yang memberi kesempatan sama tanpa merugikan calon lain.', ok: 'Benar. Manusia tetap memeriksa hasil mesin dan mengambil keputusan.' },
      { teks: 'Mengapa setiap anak berhak mendapat penjelasan tentang pilihan mesin?', opsi: ['Supaya kekeliruan mesin dapat ditemukan dan diperbaiki', 'Supaya anak itu berhenti bertanya', 'Supaya mesinnya terlihat pintar'], benar: 'Supaya kekeliruan mesin dapat ditemukan dan diperbaiki', salah: 'Ingat hal yang terjadi sesudah Vania bertanya kepada Pak Idris.', ok: 'Benar. Anak juga dapat menilai apakah keputusan itu adil.' }], 2800),
      pilihSemua({ teks: 'Sekolahmu akan memakai mesin pemilih. Ketuk semua aturan yang membuat pemakaiannya adil.', opsi: ['Guru memeriksa hasil mesin sebelum diumumkan.', 'Anak yang tidak terpilih boleh meminta penjelasan.', 'Hasil mesin tidak boleh diubah oleh siapa pun.', 'Contoh latihan mesin harus beragam.', 'Hanya anak yang memakai sepatu lari boleh mendaftar.'], benar: ['Guru memeriksa hasil mesin sebelum diumumkan.', 'Anak yang tidak terpilih boleh meminta penjelasan.', 'Contoh latihan mesin harus beragam.'], salah: 'Buanglah aturan yang merugikan sebagian anak atau yang membuat mesin menjadi pengambil keputusan.', ok: 'Benar. KA dibuat untuk membantu manusia, bukan untuk merugikan.', cls: 'panjang' })),
  ]),
};
