// Sandiwara Radio Sekolah — SD Lanjut (10–12 tahun), pesan antartokoh.
// A role reacts only to messages that match one of its rules exactly.

import { adu, dua, el, kabar, ketika, kolom, langkah, lengkapi, lubang, orang, panel, program, ronde, shake, tabel, tahap, tanya, uji } from './sdl-kit.js';

const TERIMA = (p) => `KETIKA MENERIMA {${p}}`;
const ABEL = { pagi: ['p|BUNYIKAN {kokok ayam}'], 'hujan turun': ['p|MULAI BUNYI {hujan}'], guntur: ['p|BUNYIKAN {petir}'], 'hujan reda': ['p|HENTIKAN BUNYI {hujan}', 'p|BUNYIKAN {kicau burung}'] };
const TOGAR = { pagi: ['u|MAINKAN {lagu riang}'], 'hujan turun': ['u|MAINKAN {lagu pelan}'], 'hujan reda': ['u|MAINKAN {lagu riang}'], selesai: ['u|MAINKAN {lagu penutup}'] };
const aturan = (judul, a) => program(Object.entries(a).map(([p, isi]) => ketika(TERIMA(p), ...isi)), { judul, nomor: false }).node;
const NASKAH = ['k|SIARKAN {pagi}', 'b|UCAPKAN {Pak Tani berangkat ke ladang.}', 'k|SIARKAN {hujan turun}', 'b|UCAPKAN {Pak Tani berteduh di gubuk.}', 'k|SIARKAN {petir}', 'b|UCAPKAN {Ia menunggu dengan sabar.}', 'k|SIARKAN {hujan reda}', 'b|UCAPKAN {Pak Tani pulang dengan gembira.}', 'k|SIARKAN {selesai}'];
const isiPil = (t) => t.match(/\{(.*)\}/)[1];
const bunyi = (isi) => isi.map((t) => (t.includes('HENTIKAN') ? 'hujan berhenti' : isiPil(t))).join(', lalu ');

// The three roles with a bubble each; siar(message, rules) shows who reacts.
function studio() {
  const S = { galuh: ['Galuh', 'pencerita', orang('Galuh', 'anak_p', { baju: '#e377a2' }), '🎙️'], abel: ['Abel', 'efek bunyi', orang('Abel', 'anak_l', { baju: '#f28e2b' }), '📦'], togar: ['Togar', 'pemain musik', orang('Togar', 'anak_l', { baju: '#4f86c6' }), '🎹'] };
  const b = {}, kotak = {};
  const node = el('div', { class: 'srd-studio' }, Object.entries(S).map(([k, [, tugas, o, e]]) => (kotak[k] = el('div', { class: 'srd-tokoh' }, b[k] = el('span', { class: 'srd-balon' }, '…'), el('span', { class: 'srd-diri' }, o, el('i', null, e)), el('small', null, tugas)))));
  const kata = (k, t, kelas = '') => { b[k].textContent = t; b[k].className = `srd-balon ${kelas}`; kotak[k].classList.toggle('gerak', kelas === 'ada'); };
  return { node, kata, siar(pesan, abel = ABEL, togar = TOGAR) {
    kata('galuh', `Pesan: ${pesan}`, 'pesan');
    const hasil = [['abel', abel], ['togar', togar]].map(([k, a]) => { const ada = a[pesan]; kata(k, ada ? bunyi(ada) : 'diam', ada ? 'ada' : 'diam'); return ada; });
    node.classList.toggle('sepi', !hasil.some(Boolean));
    return hasil.some(Boolean);
  } };
}
// Plays the script line by line.
function putar(st, p, naskah, sound, done, abel, togar, ms = 1100) {
  langkah(st.node, naskah.length + 1, ms, (i) => {
    if (i === naskah.length) { p?.nyala(-1); return; }
    p?.nyala(i);
    const t = naskah[i];
    if (t.includes('SIARKAN')) { if (st.siar(isiPil(t), abel, togar)) sound.good(); else { sound.bad(); p?.tandai(i); } } else { st.node.classList.remove('sepi'); st.kata('galuh', isiPil(t), 'ada'); sound.tap(); }
  }, done);
}

const OPSI_A = ['diam', 'petir', 'bunyi hujan', 'kicau burung', 'kokok ayam'], OPSI_T = ['lagu penutup', 'diam', 'lagu riang', 'lagu pelan'];
const naskahGaluh = (opsi) => program(NASKAH, { judul: 'Naskah Galuh', ...opsi });
const tabelSiaran = (isi) => tabel(['Baris', 'Abel', 'Togar'], NASKAH.map((t, i) => (i % 2 ? [i + 1, '–', '–'] : isi ? [i + 1, ...isi[i]] : i ? [i + 1, `?${i + 1}a`, `?${i + 1}t`] : [1, 'kokok ayam', 'lagu riang'])), 'kecil');
const HASIL = { 0: ['kokok ayam', 'lagu riang'], 2: ['bunyi hujan', 'lagu pelan'], 4: ['diam', 'diam'], 6: ['kicau burung', 'lagu riang'], 8: ['diam', 'lagu penutup'] };

function sisipkan(wrap, ctx, next) {
  const pesan = kabar(), tempat = el('div');
  let beres = false;
  const p = naskahGaluh({ onBaris: (i, b) => {
    if (beres) return;
    if (i !== 6 && i !== 7) { ctx.mistake(); shake(b); pesan.salah(i < 6 ? 'Pada baris itu, hujan belum reda. Pelangi muncul setelah hujan reda.' : 'Pada baris itu, Pak Tani sudah pulang dan sandiwara sudah selesai.'); return; }
    if (i === 7) { ctx.mistake(); shake(b); pesan.salah('Pada baris 8, Pak Tani sudah pulang. Pelangi harus muncul sebelum itu.'); return; }
    beres = true;
    const isi = NASKAH.slice(); isi.splice(7, 0, 'k|SIARKAN {pelangi}');
    const q = program(isi, { judul: 'Naskah Galuh yang baru' });
    q.tandai(7, 'betul');
    tempat.replaceChildren(q.node);
    pesan.ok('Benar. Adegan pelangi disisipkan sesudah baris 7.');
    next(3000);
  } });
  tempat.append(p.node);
  wrap.append(tanya('Adegan pelangi terjadi setelah hujan reda dan sebelum Pak Tani pulang. Ketuk baris yang harus berada tepat sebelum SIARKAN pelangi.'), tempat, pesan.node);
}
const cekPesan = (n) => { const p = ['g', 'a', 't'].map((k) => n[k]); if (p.includes('hujan turun')) return ['g', 'a', 't'].filter((k) => n[k] === 'hujan turun'); return p.every((x) => x === p[0]) ? [] : ['g', 'a', 't'].filter((k) => n[k] !== p[0]); };
cekPesan.contoh = { g: 'pelangi', a: 'pelangi', t: 'pelangi', ab: 'kicau burung', tb: 'lagu riang' };

const RANTAI_T = { selesai: ['u|MAINKAN {lagu penutup}', 'k|SIARKAN {tepuk tangan}'] }, RANTAI_A = { 'tepuk tangan': ['p|BUNYIKAN {tepuk tangan}', 'k|SIARKAN {selesai}'] };
const aturanPenutup = () => dua(aturan('Aturan penutup Togar', RANTAI_T), aturan('Aturan penutup Abel', RANTAI_A));
const kotakRantai = (isi) => el('div', { class: 'srd-rantai' }, [['Togar memainkan', 'lagu penutup'], ['Togar menyiarkan', 2], ['Abel membunyikan', 3], ['Abel menyiarkan', 4], ['Togar memainkan', 5]].map(([a, b], i) => el('div', null, el('small', null, `${i + 1}. ${a}`), typeof b === 'number' ? (isi ? el('b', null, isi[b]) : lubang(b)) : el('b', null, b))));

// ---------- Naskah Tim ----------
const CERITA = [
  { judul: 'Pasar Pagi', naskah: ['k|SIARKAN {pasar buka}', 'b|UCAPKAN {Bu Sari menata sayurnya.}', 'k|SIARKAN {pembeli datang}', 'b|UCAPKAN {Pasar makin ramai.}', 'k|SIARKAN {angin kencang}', 'b|UCAPKAN {Semua orang berteduh.}', 'k|SIARKAN {pasar tutup}'], mirip: ['angin', 'pasar ramai'], bunyi: ['lonceng', 'suara orang banyak', 'desir angin'], lagu: ['lagu riang', 'lagu tegang', 'lagu penutup'] },
  { judul: 'Malam di Hutan', naskah: ['k|SIARKAN {malam tiba}', 'b|UCAPKAN {Pak Hutan menyalakan senter.}', 'k|SIARKAN {ranting patah}', 'b|UCAPKAN {Siapa di sana?}', 'k|SIARKAN {burung hantu datang}', 'b|UCAPKAN {Ternyata hanya burung hantu.}', 'k|SIARKAN {matahari terbit}'], mirip: ['malam', 'burung hantu'], bunyi: ['suara jangkrik', 'bunyi krek', 'suara burung hantu'], lagu: ['lagu pelan', 'lagu tegang', 'lagu riang'] },
  { judul: 'Lomba Perahu', naskah: ['k|SIARKAN {lomba dimulai}', 'b|UCAPKAN {Semua perahu melaju.}', 'k|SIARKAN {ombak besar}', 'b|UCAPKAN {Perahu merah oleng.}', 'k|SIARKAN {garis akhir}', 'b|UCAPKAN {Perahu biru menang!}', 'k|SIARKAN {pemenang diumumkan}'], mirip: ['ombak', 'lomba selesai'], bunyi: ['peluit', 'deru ombak', 'tepuk tangan'], lagu: ['lagu semangat', 'lagu tegang', 'lagu kemenangan'] },
];
const naskahTim = adu('sandiwara', {
  teks: ({ judul }) => `Sandiwara hari ini berjudul "${judul}". Tim 1 menulis aturan Abel, dan Tim 2 menulis aturan Togar. Pilih pesan yang tepat untuk setiap bunyi dan lagu. Bacalah nama pesannya dengan teliti.`,
  baru: (ctx, babak) => CERITA[babak % CERITA.length],
  sisi(c, i, siap) {
    const nama = i ? 'Togar' : 'Abel', aksi = i ? c.lagu.map((x) => `u|MAINKAN {${x}}`) : c.bunyi.map((x) => `p|BUNYIKAN {${x}}`), pesan = [...c.naskah.filter((t) => t.includes('SIARKAN')).map(isiPil), ...c.mirip].sort();
    const tempat = el('div', { class: 'sl-kolom' });
    lengkapi({ teks: '', adegan: () => dua(i ? null : null, program(aksi.map((a, x) => ketika(`KETIKA MENERIMA {?${x}}`, a)), { judul: `Aturan ${nama}`, nomor: false }).node, program(c.naskah, { judul: 'Naskah Galuh' }).node), opsi: pesan, jawab: {}, ok: '', tombol: 'Aturan kami siap',
      sesudah: () => {} , onUbah: (n) => { tempat.nilai = { ...n }; } })(tempat, { sound: { tap() {} }, mistake() {} }, () => {});
    tempat.querySelector('.prompt').remove(); tempat.querySelector('.pk-kabar').remove();
    const b = tempat.querySelector(':scope > .btn');
    b.addEventListener('pointerup', () => setTimeout(() => { if (!b.isConnected) { const a = {}; aksi.forEach((x, k) => { (a[tempat.nilai[k]] ??= []).push(x); }); siap(a); } }));
    return tempat;
  },
  ulang: '🔁 Sandiwara berikutnya',
  banding: (a, b, c, papan) => new Promise((r) => {
    const st = studio(), p = program(c.naskah, { judul: 'Naskah Galuh' });
    const wadah = papan[0].parentElement;
    wadah.replaceChildren(p.node, st.node);
    wadah.classList.add('siaran');
    putar(st, p, c.naskah, { good() {}, bad() {}, tap() {} }, () => {
      const pesan = c.naskah.filter((t) => t.includes('SIARKAN')).map(isiPil), sepi = pesan.filter((x) => !a[x] && !b[x]);
      r({ poin: [pesan.filter((x) => a[x]).length, pesan.filter((x) => b[x]).length], pesan: `${sepi.length ? `Pesan yang tidak ditanggapi: ${sepi.join(', ')}.` : 'Semua pesan ditanggapi.'} Setiap tim mendapat satu poin untuk setiap pesan yang ditanggapinya. Apakah bunyi dan lagunya sudah cocok dengan cerita?` });
    }, a, b, 1300);
  }),
});

export default {
  id: 'sdl-46-sandiwara-radio',
  title: 'Sandiwara Radio Sekolah',
  topic: 'Pesan antartokoh',
  jenjang: 'sd-lanjut', age: '10–12 tahun', icon: '📻',
  source: null,
  rounds: 5, maxPlayers: 4,
  goal: 'Mengatur sandiwara dengan perintah SIARKAN dan aturan KETIKA MENERIMA.',
  extraModes: [{ id: 'naskah-tim', icon: '🎙️', label: 'Naskah Tim', desc: 'Setiap tim menyusun aturan untuk pemeran yang berbeda. Sandiwara dijalankan setelah semua aturan digabungkan.', create: naskahTim }],
  create: ronde('sl sandiwara', [
    uji(() => { const st = studio(), n = dua(aturan('Aturan Abel, pembuat efek bunyi', ABEL), kolom(st.node), aturan('Aturan Togar, pemain musik', TOGAR)); n.st = st; return n; }, (a) => [
      { teks: 'Galuh menyiarkan pesan "pagi". Pemeran hanya bergerak jika memiliki aturan untuk pesan itu. Siapa yang menanggapinya?', opsi: ['hanya Abel', 'hanya Togar', 'Abel dan Togar'], benar: 'Abel dan Togar', salah: 'Cari KETIKA MENERIMA pagi pada kedua papan aturan.', ok: 'Benar. Abel membunyikan kokok ayam, dan Togar memainkan lagu riang.', sesudah: () => a.st.siar('pagi'), jeda: 3200 },
      { teks: 'Sekarang, Galuh menyiarkan pesan "selesai". Siapa yang menanggapinya?', opsi: ['hanya Abel', 'hanya Togar', 'Abel dan Togar'], benar: 'hanya Togar', salah: 'Cari KETIKA MENERIMA selesai pada kedua papan aturan.', ok: 'Benar. Abel tidak memiliki aturan untuk pesan itu, jadi ia diam.', sesudah: () => a.st.siar('selesai'), jeda: 3200 },
      { teks: 'Bunyi hujan berhenti saat Abel menerima pesan apa?', opsi: ['hujan turun', 'hujan reda', 'guntur'], benar: 'hujan reda', salah: 'Cari perintah HENTIKAN BUNYI hujan.', ok: 'Benar. Setelah hujan berhenti, Abel membunyikan kicau burung.', sesudah: () => a.st.siar('hujan reda') }], 3200),
    tahap(
      lengkapi({ teks: 'Galuh membacakan naskahnya. Isi hal yang dilakukan oleh Abel dan Togar saat setiap pesan disiarkan. Pilih "diam" jika pemeran tidak bergerak.',
        adegan: () => dua(kolom(el('b', { class: 'sl-judul' }, 'Aturan kedua pemeran'), tabel(['Ketika menerima', 'Abel', 'Togar'], [...new Set([...Object.keys(ABEL), ...Object.keys(TOGAR)])].map((k) => [k, ABEL[k] ? bunyi(ABEL[k]) : 'tidak ada aturan', TOGAR[k] ? bunyi(TOGAR[k]) : 'tidak ada aturan']), 'kecil srd-aturan').node), naskahGaluh().node, tabelSiaran().node),
        opsi: (i) => (i.endsWith('a') ? OPSI_A : OPSI_T), jawab: { '3a': 'bunyi hujan', '3t': 'lagu pelan', '5a': 'diam', '5t': 'diam', '7a': 'kicau burung', '7t': 'lagu riang', '9a': 'diam', '9t': 'lagu penutup' },
        salah: (k) => (k.some((x) => x[0] === '5') ? 'Pada baris 5, nama pesannya adalah "petir". Adakah aturan yang menunggu nama itu persis?' : 'Cocokkan nama pesan pada baris itu dengan nama pada aturan pemeran.'), ok: 'Benar. Sekarang, dengarkan sandiwaranya.' }),
      (wrap, ctx, next) => { const st = studio(), p = naskahGaluh(), n = dua(p.node, st.node); wrap.append(tanya('Perhatikan setiap pemeran saat sandiwara berlangsung.'), n); putar(st, p, NASKAH, ctx.sound, () => { if (!wrap.isConnected) return; wrap.replaceChildren(); uji(dua(naskahGaluh().node, tabelSiaran(HASIL).node), [
        { teks: 'Bunyi hujan terdengar mulai baris berapa sampai baris berapa?', opsi: ['3 sampai 5', '3 sampai 7', '5 sampai 7'], benar: '3 sampai 7', salah: 'Bunyi hujan dimulai saat hujan turun dan berhenti saat hujan reda.', ok: 'Benar. Bunyi hujan dimulai pada baris 3 dan berhenti pada baris 7.' },
        { teks: 'Pada baris berapa Abel dan Togar sama-sama diam, padahal ada pesan yang disiarkan?', opsi: [3, 5, 9], benar: 5, salah: 'Lihat baris dengan dua kata "diam".', ok: 'Benar. Tidak ada pemeran yang menanggapi pesan pada baris 5.' }])(wrap, ctx, next); }); }),
    tahap(
      uji(() => dua(naskahGaluh().node, aturan('Aturan Abel', ABEL), panel('Catatan latihan', el('div', { class: 'srd-catatan' }, el('span', null, '✅ Kokok ayam terdengar.'), el('span', null, '✅ Bunyi hujan terdengar.'), el('span', null, '❌ Bunyi petir tidak terdengar.'), el('span', null, '✅ Kicau burung terdengar.')))), [
        { teks: 'Bunyi petir tidak terdengar. Pesan mana di naskah Galuh yang tidak ditanggapi oleh siapa pun?', opsi: ['hujan turun', 'petir', 'hujan reda'], benar: 'petir', salah: 'Cari pesan yang namanya tidak ada pada aturan mana pun.', ok: 'Benar. Tidak ada aturan yang menunggu pesan "petir".' },
        { teks: 'Aturan Abel untuk pesan mana yang tidak pernah dijalankan?', opsi: ['pagi', 'guntur', 'hujan reda'], benar: 'guntur', salah: 'Cari nama pesan pada aturan Abel yang tidak pernah disiarkan oleh Galuh.', ok: 'Benar. Galuh menyiarkan "petir", sedangkan Abel menunggu "guntur".' }]),
      lengkapi({ teks: 'Perbaiki aturan Abel supaya bunyi petir terdengar saat Galuh membacakan naskahnya.',
        adegan: () => dua(naskahGaluh().node, program([ketika('KETIKA MENERIMA {?0}', 'p|BUNYIKAN {petir}')], { judul: 'Kartu perbaikan untuk Abel', nomor: false }).node), opsi: ['guntur', 'petir', 'hujan turun'], jawab: { 0: 'petir' }, salah: 'Nama pada aturan harus sama persis dengan nama pesan pada baris 5 naskah Galuh.', ok: 'Benar. Mengganti baris 5 menjadi SIARKAN guntur juga dapat memperbaikinya.' })),
    tahap(
      lengkapi({ teks: 'Bu Utari ingin menambahkan adegan pelangi. Buat pesan baru, lalu buat aturan Abel dan Togar yang menanggapinya. Pilih sendiri bunyi dan lagunya.',
        adegan: () => dua(program(['k|SIARKAN {?g}'], { judul: 'Baris baru di naskah Galuh', nomor: false }).node, program([ketika('KETIKA MENERIMA {?a}', 'p|BUNYIKAN {?ab}')], { judul: 'Aturan baru Abel', nomor: false }).node, program([ketika('KETIKA MENERIMA {?t}', 'u|MAINKAN {?tb}')], { judul: 'Aturan baru Togar', nomor: false }).node),
        opsi: { g: ['pelangi', 'pelangi muncul', 'hujan turun'], a: ['pelangi muncul', 'hujan turun', 'pelangi'], t: ['hujan turun', 'pelangi', 'pelangi muncul'], ab: ['kicau burung', 'gemericik air', 'denting lonceng'], tb: ['lagu riang', 'lagu pelan', 'lagu ceria'] }, jawab: cekPesan,
        salah: (k, n) => (k.some((x) => n[x] === 'hujan turun') ? 'Pesan "hujan turun" sudah dipakai, dan pesan itu akan memulai bunyi hujan lagi.' : 'Nama pesan pada ketiga kartu harus sama persis. Jika tidak, pesan itu tidak ditanggapi.'), ok: 'Benar. Ketiga kartu memakai nama pesan yang sama.' }),
      sisipkan),
    tahap(
      lengkapi({ teks: 'Pemeran yang menerima pesan juga boleh menyiarkan pesan baru. Galuh menyiarkan pesan "selesai". Lengkapi urutan kejadiannya.',
        adegan: () => kolom(aturanPenutup(), kotakRantai()), opsi: ['tepuk tangan', 'lagu penutup', 'selesai'], jawab: { 2: 'tepuk tangan', 3: 'tepuk tangan', 4: 'selesai', 5: 'lagu penutup' }, salah: 'Baca aturan Togar dari atas ke bawah, lalu lihat pemeran yang menunggu pesan Togar.', ok: 'Benar. Pesan "selesai" disiarkan lagi oleh Abel.' }),
      uji(() => kolom(aturanPenutup(), kotakRantai({ 2: 'tepuk tangan', 3: 'tepuk tangan', 4: 'selesai', 5: 'lagu penutup' })), [
        { teks: 'Kapan sandiwara itu berhenti?', opsi: ['Setelah tepuk tangan pertama', 'Setelah lagu penutup kedua', 'Tidak pernah berhenti'], benar: 'Tidak pernah berhenti', salah: 'Setelah Togar memainkan lagu penutup lagi, apa yang ia siarkan?', ok: 'Benar. Keempat kejadian itu terus berulang.' },
        { teks: 'Perintah mana yang harus dihapus supaya sandiwara berakhir dengan tepuk tangan?', opsi: ['MAINKAN lagu penutup', 'BUNYIKAN tepuk tangan', 'SIARKAN selesai pada aturan Abel'], benar: 'SIARKAN selesai pada aturan Abel', salah: 'Cari perintah yang memulai lagi rangkaian itu.', ok: 'Benar. Tanpa perintah itu, sandiwara berakhir setelah tepuk tangan.' }])),
  ]),
};
