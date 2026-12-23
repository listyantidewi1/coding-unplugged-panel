// Selamat, Kamu Menang? — SD Lanjut (10–12 tahun), mengenali pesan penipuan.
// All messages, numbers, and addresses are made up.

import { button, dua, el, kabar, kolom, lengkapi, lubang, lukis, onTap, orang, ronde, shake, tahap, tanya, uji } from './sdl-kit.js';

const TANDA = { A: ['🎁', 'Hadiah yang tidak masuk akal'], B: ['⏰', 'Desakan atau ancaman'], C: ['🔑', 'Permintaan rahasia atau uang'], D: ['❓', 'Pengirim atau tautan yang tidak dikenal'] };
const TAK = 'Nomor tidak dikenal';
// Parts of a message: plain text or [text, sign].
const PESAN = [
  { dari: TAK, isi: ['SELAMAT! Nomor Anda ', ['menang undian sepeda motor', 'A'], '. Ketuk tautan ', ['hadiah-kilat.contoh', 'D'], ' ', ['dalam 10 menit!', 'B']] },
  { dari: TAK, isi: ['Paket Anda tertahan. ', ['Bayar biaya Rp15.000', 'C'], ' ', ['hari ini juga', 'B'], ' lewat ', ['paket-cepat.contoh', 'D']], ok: 'Pesan ini meminta uang, mendesak, dan memakai tautan yang tidak dikenal.' },
  { dari: 'Bu Wali Kelas', kenal: 'kontak tersimpan', gbr: '👩‍🏫', isi: ['Rapat orang tua kelas V diadakan hari Sabtu pukul 08.00 di aula sekolah.'], ok: 'Pengirimnya dikenal, dan pesan ini tidak meminta apa pun.' },
  { dari: TAK, isi: ['Ini aku, Bimo. Nomorku baru. Tolong ', ['kirim kode 6 angka', 'C'], ' yang baru masuk ke ponselmu. ', ['Cepat, ya!', 'B']], ok: 'Pengirimnya memakai nomor yang tidak dikenal, meminta kode rahasia, dan mendesak.' },
  { dari: 'Akun tidak dikenal', isi: ['Mau ', ['1.000 permata gratis', 'A'], ' untuk gim kamu? ', ['Tulis nama akun dan kata sandimu', 'C'], ' di sini.'], ok: 'Hadiahnya tidak masuk akal, dan akun asing itu meminta kata sandi.' },
  { dari: 'Nenek', kenal: 'kontak tersimpan', gbr: '👵', isi: ['Selamat ulang tahun, Ardi! Nenek punya hadiah. Ambil di rumah Nenek hari Minggu, ya.'], ok: 'Nenek adalah kontak yang tersimpan, dan hadiah ulang tahun masuk akal.' },
  { dari: TAK, isi: ['PERINGATAN! Tabungan Anda ', ['akan diblokir hari ini', 'B'], '. ', ['Balas pesan ini dengan PIN Anda', 'C'], '.'], ok: 'Nomor asing itu mengancam dan meminta PIN.' },
  { dari: 'Grup Kelas V', kenal: 'grup dari sekolah', gbr: '🏫', isi: ['Formulir lomba menggambar dikumpulkan kepada Bu Guru paling lambat hari Jumat.'], ok: 'Grup ini berasal dari sekolah, dan formulirnya diserahkan langsung kepada guru.' },
];
const LICIK = { dari: TAK, isi: ['Halo, Ardi, murid kelas V. Ini guru olahraga barumu. Kamu terpilih mengikuti lomba lari. ', ['Kirim foto kartu keluargamu', 'C'], ' ', ['malam ini', 'B'], ', ya. ', ['Jangan beri tahu siapa pun dulu', 'E'], ' supaya menjadi kejutan.'], boleh: 'A', ok: 'Pesan itu mendesak, meminta dokumen keluarga, dan berasal dari nomor yang tidak dikenal.' };
const tandaPesan = (p) => [...new Set([...p.isi.filter(Array.isArray).map((x) => x[1]), ...(p.kenal ? [] : ['D'])])].filter((x) => x !== 'E').sort().join('');
// A message on a phone; terang shows the suspicious parts.
function pesanEl(p, no, terang) {
  const n = el('div', { class: `hdh-pesan ${p.kenal ? 'kenal' : ''}` }, el('div', { class: 'hdh-dari' }, el('span', null, p.gbr ?? '👤'), el('b', null, p.dari), p.kenal ? el('small', null, p.kenal) : null, no ? el('i', null, no) : null), el('p', null, p.isi.map((x) => (Array.isArray(x) ? el('mark', { 'data-h': x[1] }, x[0]) : x))));
  n.terang = () => n.classList.add('terang');
  if (terang) n.terang();
  return n;
}
const papanTanda = (onKetuk) => el('div', { class: 'hdh-papan' }, Object.entries(TANDA).map(([h, [e, t]]) => { const b = el(onKetuk ? 'button' : 'div', { class: 'hdh-tanda', type: onKetuk ? 'button' : null, 'data-h': h }, el('b', null, h), el('span', null, e), t); return onKetuk ? onTap(b, () => onKetuk(h, b)) : b; }));

// Children tick the signs and judge the message.
const periksa = (daftar, teks, nomor) => (wrap, ctx, next) => {
  const p = tanya(''), pesan = kabar(), tempat = el('div', { class: 'hdh-meja' }), baris = el('div', { class: 'row' });
  let i = 0;
  wrap.append(p, tempat, baris, pesan.node);
  function muat() {
    const m = daftar[i], mau = tandaPesan(m), pilih = new Set();
    let beres = false;
    p.textContent = teks(i);
    const k = pesanEl(m, nomor?.(i));
    k.dataset.mau = mau;
    const papan = papanTanda((h, b) => { if (beres) return; if (pilih.has(h)) pilih.delete(h); else pilih.add(h); b.classList.toggle('pilih', pilih.has(h)); b.classList.remove('salah'); ctx.sound.tap(); pesan.hapus(); });
    const jawab = (bahaya) => {
      if (beres) return;
      const keliru = Object.keys(TANDA).filter((h) => (pilih.has(h) !== mau.includes(h)) && h !== m.boleh);
      if (keliru.length || bahaya !== mau.length > 0) {
        ctx.mistake();
        papan.querySelectorAll('.hdh-tanda').forEach((b) => b.classList.toggle('salah', keliru.includes(b.dataset.h) && pilih.has(b.dataset.h)));
        const kurang = keliru.filter((h) => !pilih.has(h)), lebih = keliru.filter((h) => pilih.has(h));
        pesan.salah(lebih.length ? `Tanda ${lebih.join(' dan ')} tidak ada pada pesan ini. Baca lagi pengirim dan isinya.` : kurang.length ? `Masih ada ${kurang.length} tanda bahaya yang belum ditemukan. Perhatikan pengirim, tautan, dan permintaannya.` : bahaya ? 'Tidak ada tanda bahaya pada pesan ini.' : 'Pesan ini memiliki tanda bahaya, jadi pesan ini tidak aman.');
        return;
      }
      beres = true;
      k.terang();
      pesan.ok(`Benar. ${m.ok}`);
      baris.replaceChildren();
      if (++i === daftar.length) { next(3400); return; }
      ctx.sound.good();
      setTimeout(() => { if (p.isConnected) { pesan.hapus(); muat(); } }, 3400);
    };
    tempat.replaceChildren(k, papan);
    baris.replaceChildren(button('✅ Pesan ini aman', () => jawab(false)), button('⚠️ Pesan ini berbahaya', () => jawab(true)));
  }
  muat();
};

const LANGKAH = { Q: 'Jangan mengetuk tautan dan jangan membalas', R: 'Tunjukkan pesan itu kepada orang tuamu', P: 'Blokir pengirimnya, lalu laporkan' };
const kotakAlir = (x, y, w, t, warna) => `<rect x="${x - w / 2}" y="${y - 24}" width="${w}" height="48" rx="8" fill="${warna[0]}" stroke="${warna[1]}" stroke-width="2.5"/>${t.map((b, i) => `<text x="${x}" y="${y + (i - (t.length - 1) / 2) * 18}" font-size="16">${b}</text>`).join('')}`;
const tanyaAlir = (x, y, t) => `<path d="M${x - 130},${y}L${x},${y - 42}L${x + 130},${y}L${x},${y + 42}Z" fill="#fff0b8" stroke="#b8860b" stroke-width="2.5"/>${t.map((b, i) => `<text x="${x}" y="${y + (i - 0.5) * 18}" font-size="16">${b}</text>`).join('')}`;
const HIJAU = ['#dff0d4', '#3f7a32'], BIRU = ['#dcebfb', '#2b5797'], KRIM = ['#fffbeb', '#d97706'];
const bagan = () => lukis(900, 330, `<g fill="none" stroke="#5a6478" stroke-width="3"><path d="M160,44V66M160,150V188M290,108H330M160,272V286M290,230H376M470,254V310H700M260,310H700M780,132V286"/></g>
  <g font-size="16"><text x="308" y="94" style="fill:#166534">ya</text><text x="186" y="168" style="fill:#b91c1c">tidak</text><text x="326" y="216" style="fill:#b91c1c">tidak</text><text x="180" y="280" style="fill:#166534">ya</text></g>
  ${kotakAlir(160, 22, 160, ['Pesan masuk'], HIJAU)}${tanyaAlir(160, 108, ['Apakah ada', 'tanda bahaya?'])}${tanyaAlir(160, 230, ['Apakah pengirimnya', 'kamu kenal?'])}
  ${kotakAlir(600, 108, 530, ['Langkah pertama, kedua, dan ketiga'], KRIM)}${kotakAlir(470, 230, 200, ['Tanyakan dulu', 'kepada orang tuamu'], BIRU)}${kotakAlir(160, 306, 200, ['Baca, lalu balas', 'seperlunya'], BIRU)}${kotakAlir(780, 306, 140, ['Selesai'], HIJAU)}`, { tinggi: 40, lebar: 76 });

const PENIPU = () => el('div', { class: 'sl-orang' }, el('span', { class: 'sl-emoji' }, '👤'), el('b', null, 'penelepon'));
const telepon = (ucapan) => { const balon = el('div', { class: 'sl-kata hdh-jawab' }, '…'); const n = el('div', { class: 'hdh-telepon' }, el('div', { class: 'sl-ucap' }, PENIPU(), el('div', { class: 'sl-kata' }, ucapan)), el('div', { class: 'sl-ucap balik' }, balon, orang('Ardi', 'anak_l', { baju: '#4f86c6' }))); n.jawab = (t) => { balon.textContent = t; balon.classList.add('ada'); }; return n; };
const tanyaTelepon = (ucapan, teks, opsi, benar, salah, ok) => uji(() => telepon(ucapan), (a) => [{ teks, opsi, benar, salah, ok, sesudah: () => a.jawab(benar) }], 3000);

export default {
  id: 'sdl-48-hadiah-palsu',
  title: 'Selamat, Kamu Menang?',
  topic: 'Mengenali pesan penipuan',
  jenjang: 'sd-lanjut', age: '10–12 tahun', icon: '🎁',
  source: null,
  rounds: 5, maxPlayers: 4,
  goal: 'Menemukan empat tanda bahaya pada pesan, lalu memilih langkah yang aman.',
  create: ronde('sl hadiah', [
    tahap(
      lengkapi({ teks: 'Pesan ini masuk ke ponsel ibu Ardi. Empat bagiannya mencurigakan. Cocokkan setiap bagian dengan tanda bahayanya.',
        adegan: () => dua(pesanEl(PESAN[0], null, true), el('div', { class: 'hdh-cocok' }, ['Nomor tidak dikenal', 'menang undian sepeda motor', 'hadiah-kilat.contoh', 'dalam 10 menit!'].flatMap((t, i) => [el('span', null, t), lubang(i)])), papanTanda()),
        opsi: ['A', 'B', 'C', 'D'], jawab: { 0: 'D', 1: 'A', 2: 'D', 3: 'B' }, salah: 'Baca lagi keempat tanda bahaya. Satu tanda boleh dipakai dua kali.', ok: 'Benar. Pesan ini memiliki tiga jenis tanda bahaya.' }),
      uji(() => dua(pesanEl(PESAN[0], null, true), papanTanda()), [
        { teks: 'Tanda bahaya mana yang tidak ada pada pesan itu?', opsi: ['A', 'B', 'C', 'D'], benar: 'C', salah: 'Tanda itu ada pada pesan. Cari tanda yang belum dipakai.', ok: 'Benar. Permintaan rahasia atau uang biasanya baru muncul setelah tautannya diketuk.' },
        { teks: 'Keluarga Ardi tidak pernah mengikuti undian apa pun. Mengapa hal itu penting?', opsi: ['Orang tidak mungkin menang undian yang tidak pernah diikutinya', 'Undian hanya untuk orang dewasa', 'Sepeda motor terlalu mahal'], benar: 'Orang tidak mungkin menang undian yang tidak pernah diikutinya', salah: 'Pikirkan cara seseorang dapat memenangkan sebuah undian.', ok: 'Benar. Hadiah seperti itu hanyalah umpan.' }], 3000)),
    tahap(
      periksa(PESAN.slice(1), (i) => `Pesan ${i + 1} dari 7. Ketuk semua tanda bahaya pada pesan ini. Jika tidak ada, biarkan kosong. Setelah itu, putuskan apakah pesannya aman.`, (i) => i + 1),
      uji(() => el('div', { class: 'hdh-semua' }, PESAN.map((p, i) => pesanEl(p, i + 1, true))), [
        { teks: 'Tanda bahaya mana yang ada pada semua pesan berbahaya?', opsi: ['A', 'B', 'C', 'D'], benar: 'D', salah: 'Ada pesan berbahaya yang tidak memiliki tanda itu.', ok: 'Benar. Semua pesan berbahaya dikirim oleh pengirim yang tidak dikenal.' },
        { teks: 'Pesan dari Nenek juga menyebut hadiah. Mengapa pesan itu aman?', opsi: ['Nenek adalah kontak tersimpan dan tidak meminta rahasia', 'Pesan tentang hadiah selalu aman', 'Pesan itu sangat pendek'], benar: 'Nenek adalah kontak tersimpan dan tidak meminta rahasia', salah: 'Bandingkan pengirim dan permintaannya dengan pesan undian.', ok: 'Benar. Hadiah ulang tahun dari Nenek juga masuk akal.' },
        { teks: 'Pesan Grup Kelas V memiliki batas waktu. Mengapa batas waktu itu bukan desakan?', opsi: ['Waktunya masih beberapa hari dan tidak ada ancaman', 'Batas waktunya ditulis dengan huruf kecil', 'Hari Jumat adalah hari libur'], benar: 'Waktunya masih beberapa hari dan tidak ada ancaman', salah: 'Bandingkan dengan kata "hari ini juga" pada pesan paket.', ok: 'Benar. Formulirnya juga diserahkan langsung kepada guru.' }], 3000)),
    tahap(
      lengkapi({ teks: 'Bagan ini membantu Ardi mengingat langkah yang aman. Urutkan tiga langkah yang harus dilakukan jika ada tanda bahaya.',
        adegan: () => kolom(bagan(), el('div', { class: 'hdh-langkah' }, ['Langkah pertama', 'Langkah kedua', 'Langkah ketiga'].map((t, i) => el('div', null, el('b', null, t), lubang(i))))),
        opsi: [LANGKAH.P, LANGKAH.Q, LANGKAH.R], jawab: { 0: LANGKAH.Q, 1: LANGKAH.R, 2: LANGKAH.P }, salah: 'Jangan menyentuh apa pun lebih dulu. Orang tua perlu melihat pesannya sebelum pengirimnya diblokir.', ok: 'Benar. Urutan itu membuat kamu tetap aman.' }),
      uji(() => bagan(), [
        { teks: 'Mengapa pesan berbahaya harus ditunjukkan kepada orang tua sebelum pengirimnya diblokir?', opsi: ['Orang tua perlu melihat buktinya dan dapat membantu melaporkan', 'Orang tua ingin membalas pesan itu', 'Pesan itu akan hilang sendiri'], benar: 'Orang tua perlu melihat buktinya dan dapat membantu melaporkan', salah: 'Pikirkan kegunaan pesan itu bagi orang tuamu.', ok: 'Benar. Orang tua juga dapat memeriksa apakah ada hal yang telanjur dikirim.' },
        { teks: 'Ikuti bagan untuk pesan dari Nenek. Apa langkah terakhirnya sebelum selesai?', opsi: ['Baca, lalu balas seperlunya', 'Tanyakan dulu kepada orang tuamu', 'Blokir pengirimnya'], benar: 'Baca, lalu balas seperlunya', salah: 'Pesan dari Nenek tidak memiliki tanda bahaya, dan pengirimnya dikenal.', ok: 'Benar. Pesan yang aman boleh dibaca dan dibalas.' }], 3000)),
    tahap(
      tanyaTelepon('Selamat, Dik! Kamu menang ponsel baru. Sebutkan alamat rumahmu.', 'Penipu juga dapat menelepon. Pilih jawaban Ardi yang aman.', ['Rumah saya di Jalan Melati.', 'Maaf, saya tidak memberikan alamat.', 'Wah, ponselnya warna apa?'], 'Maaf, saya tidak memberikan alamat.', 'Jawaban itu memberikan informasi atau memperpanjang percakapan.', 'Benar. Ardi menolak dengan tenang dan sopan.'),
      tanyaTelepon('Cepat! Waktumu tinggal lima menit.', 'Penelepon itu mulai mendesak. Pilih jawaban Ardi yang aman.', ['Baik, sebentar, saya cari datanya.', 'Tolong tambah waktunya, ya.', 'Saya tidak mau terburu-buru.'], 'Saya tidak mau terburu-buru.', 'Penipu mendesak supaya kamu tidak sempat berpikir.', 'Benar. Orang yang berniat baik memberi waktu untuk berpikir.'),
      tanyaTelepon('Jangan beri tahu orang tuamu. Ini kejutan.', 'Sekarang, penelepon meminta Ardi menyimpan rahasia. Pilih jawaban Ardi yang aman.', ['Saya akan bertanya kepada Ibu sekarang.', 'Baik, saya simpan rahasianya.', 'Nanti saja saya beri tahu Ibu.'], 'Saya akan bertanya kepada Ibu sekarang.', 'Rahasia seperti itu berbahaya. Siapa yang harus segera tahu?', 'Benar. Orang tua harus tahu tentang telepon seperti itu.'),
      uji(() => el('div', { class: 'sl-emoji hdh-besar' }, '📞'), [{ teks: 'Apa yang harus dilakukan Ardi setelah jawaban terakhirnya?', opsi: ['Menutup telepon, lalu menceritakannya kepada orang tua', 'Menunggu penelepon menjelaskan hadiahnya', 'Memberikan nomor telepon temannya'], benar: 'Menutup telepon, lalu menceritakannya kepada orang tua', salah: 'Makin lama percakapannya, makin banyak kesempatan bagi penipu.', ok: 'Benar. Menutup telepon dari penipu bukanlah sikap yang tidak sopan.' }])),
    tahap(
      periksa([LICIK], () => 'Penipu yang licik mencari tahu nama dan kelas calon korbannya lebih dulu. Ketuk semua tanda bahaya pada pesan ini, lalu putuskan apakah pesannya aman.'),
      uji(() => pesanEl(LICIK, null, true), [
        { teks: 'Apa yang membuat pesan ini tampak meyakinkan?', opsi: ['Pengirimnya menyebut nama dan kelas Ardi, lalu mengaku sebagai guru', 'Pesannya panjang', 'Pesannya dikirim pada malam hari'], benar: 'Pengirimnya menyebut nama dan kelas Ardi, lalu mengaku sebagai guru', salah: 'Cari informasi yang membuat Ardi mengira bahwa pengirimnya orang sekolah.', ok: 'Benar. Informasi seperti itu dapat dicari oleh penipu.' },
        { teks: 'Pesan ini memiliki satu tanda bahaya baru. Apa tanda itu?', opsi: ['Meminta pesan itu dirahasiakan dari orang lain', 'Menyebut lomba lari', 'Memakai kata "halo"'], benar: 'Meminta pesan itu dirahasiakan dari orang lain', salah: 'Baca kalimat terakhir pada pesan itu.', ok: 'Benar. Orang dewasa yang berniat baik tidak meminta anak menyimpan rahasia dari orang tuanya.' },
        { teks: 'Bagaimana cara Ardi memastikan pesan itu tanpa membalasnya?', opsi: ['Meminta orang tua bertanya langsung kepada sekolah', 'Menelepon nomor pengirimnya', 'Mengirim foto yang lain dulu'], benar: 'Meminta orang tua bertanya langsung kepada sekolah', salah: 'Cara itu tetap menghubungi pengirimnya.', ok: 'Hebat! Wali kelas pasti mengetahui guru olahraga yang sebenarnya.' }], 3000)),
  ]),
};
