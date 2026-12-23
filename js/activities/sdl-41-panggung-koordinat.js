// Panggung Koordinat — SD Lanjut (10–12 tahun), koordinat x dan y.
// The stage has 8 columns and 5 rows; commands change the x and y of a figure.

import { button, dua, duaTim, el, kabar, kisi, kolom, langkah, lengkapi, lubang, panel, program, ronde, stepper, tabel, tahap, tanya, tulisProgram, uji, ulangi } from './sdl-kit.js';

const W = 8, H = 5, T = { kupu: '🦋', lebah: '🐝', katak: '🐸', bunga: '🌻', batu: '🪨', jamur: '🍄' };
const pergi = (x, y) => `b|PERGI KE ({${x}}, {${y}})`, geser = (s, n) => `${s === 'x' ? 'h' : 'o'}|${n < 0 ? 'KURANGI' : 'TAMBAH'} {${s}} {${Math.abs(n)}}`;
const panggung = (opsi) => kisi(W, H, { tirai: true, ...opsi });
const koor = (a, b) => el('span', { class: 'kol-koor' }, '(', lubang(a), ',', lubang(b), ')');
const emoji = (e) => el('span', { class: 'sl-emoji' }, e);
const luar = ([x, y]) => x < 1 || x > W || y < 1 || y > H;

// Runs one command from position p.
function terap([x, y], teks) {
  const m = teks.match(/PERGI KE \(\{(\d+)\}, \{(\d+)\}\)/);
  if (m) return [Number(m[1]), Number(m[2])];
  const [, k, s, n] = teks.match(/(TAMBAH|KURANGI) \{(\w)\} \{(\d+)\}/), d = (k === 'TAMBAH' ? 1 : -1) * Number(n);
  return s === 'x' ? [x + d, y] : [x, y + d];
}
// The commands in running order: [line on the program, text].
function urai(isi) {
  const h = [];
  let b = 0;
  for (const x of isi) {
    if (typeof x === 'string') { h.push([b++, x]); continue; }
    const kali = Number(x.kepala.match(/\d+/)[0]), awal = b + 1;
    for (let r = 0; r < kali; r++) x.isi.forEach((t, i) => h.push([awal + i, t]));
    b += 1 + x.isi.length;
  }
  return h;
}
// Walks a figure through a program, one command at a time; stops outside.
function jalan(pg, id, awal, isi, { p, ms = 750, sound, tiap, done } = {}) {
  let pos = awal, stop = false;
  const h = urai(isi);
  pg.hapusGaris();
  langkah(pg, h.length + 1, ms, (i) => {
    if (stop || i === h.length) { p?.nyala(-1); return; }
    const [b, t] = h[i], baru = terap(pos, t);
    p?.nyala(b);
    pg.garis(pos, baru);
    pg.pindah(id, ...baru);
    pos = baru;
    sound?.tap();
    tiap?.(i, baru);
    if (luar(baru)) stop = true;
  }, () => done?.(pos, luar(pos)));
}

const LETAK = { kupu: [2, 4], lebah: [5, 5], katak: [6, 1], bunga: [7, 3] }, NAMA = { kupu: 'Kupu-kupu', lebah: 'Lebah', katak: 'Katak', bunga: 'Bunga' };
const panggung4 = (opsi) => { const pg = panggung(opsi); Object.entries(LETAK).forEach(([k, a]) => pg.taruh(k, T[k], ...a)); return pg; };

function taruhBenda(wrap, ctx, next) {
  const pesan = kabar(), tugas = [['batu', 'batu', 3, 1], ['jamur', 'jamur', 1, 3]];
  let i = 0;
  const teks = () => `Sekarang, taruh sebuah ${tugas[i][1]} di petak (${tugas[i][2]}, ${tugas[i][3]}). Ketuk petaknya.`, p = tanya(teks());
  const pg = panggung4({ tinggi: 56, lebar: 70, onPetak: (x, y) => {
    if (i === 2) return;
    const [id, nama, tx, ty] = tugas[i];
    if (x !== tx || y !== ty) { ctx.mistake(); pesan.salah(x === ty && y === tx ? `Itu petak (${x}, ${y}). Angka pertama adalah kolom, dan angka kedua adalah baris.` : `Itu petak (${x}, ${y}). Cari kolom ${tx} lebih dulu, lalu naik ke baris ${ty}.`); return; }
    pg.taruh(id, T[id], x, y);
    pesan.ok(`Benar. ${nama[0].toUpperCase()}${nama.slice(1)} berada di kolom ${x} dan baris ${y}.`);
    if (++i === 2) next(2600); else { ctx.sound.good(); p.textContent = teks(); }
  } });
  wrap.append(p, pg, pesan.node);
}

const KATAK = [pergi(1, 1), geser('x', 4), geser('y', 2), geser('x', -2), geser('y', 1)];
const TIGA = {
  kupu: [pergi(1, 1), ulangi('ULANGI {3} KALI', geser('x', 2), geser('y', 1))],
  lebah: [pergi(8, 5), ulangi('ULANGI {2} KALI', geser('x', -3), geser('y', -2))],
  katak: [pergi(6, 2), ulangi('ULANGI {2} KALI', geser('x', 2), geser('y', -1))],
};
const tebakAkhir = (k, nama, opsi, benar, salah) => uji((ctx) => {
  const pg = panggung().taruh(k, T[k], ...terap([0, 0], TIGA[k][0])), p = program(TIGA[k], { judul: `Program ${nama}` });
  const node = dua(p.node, pg);
  node.main = () => jalan(pg, k, terap([0, 0], TIGA[k][0]), TIGA[k], { p, sound: ctx.sound });
  return node;
}, (a) => [{ teks: `Program ${nama} memakai kartu ULANGI. Tebak dulu tempat akhirnya sebelum program dijalankan. Di petak mana ${nama} berhenti?`, opsi, benar, salah, ok: `Benar. Sekarang, lihat jalan ${nama}.`, sesudah: a.main }], 6800);

// Writing a program with the cards of the palette.
const tulisAdegan = (wrap, ctx, next) => {
  const pesan = kabar(), pg = panggung().taruh('bunga', T.bunga, 5, 3).taruh('kupu', T.kupu, 3, 2);
  const tp = tulisProgram({ palet: [geser('x', 4), geser('x', -4), geser('x', 2), geser('x', -2), geser('y', 2), geser('y', -2)], maks: 6, judul: 'Program kupu-kupu', awal: [], sound: ctx.sound, onUbah: (x) => { b.disabled = !x.length; pesan.hapus(); } });
  const b = button('▶ Jalankan adegan', () => {
    if (b.disabled) return;
    b.disabled = true;
    tp.kunci();
    pg.pindah('kupu', 3, 2);
    const lewat = [];
    let pos = [3, 2];
    jalan(pg, 'kupu', [3, 2], tp.isi, { p: tp.p, sound: ctx.sound, tiap: (_, q) => { while (pos[0] !== q[0] || pos[1] !== q[1]) { pos = [pos[0] + Math.sign(q[0] - pos[0]), pos[1] + Math.sign(q[1] - pos[1])]; lewat.push(pos); } }, done: (akhir, keluar) => {
      const ada = (f) => lewat.some(([x, y]) => f(x, y));
      const salah = keluar ? 'Kupu-kupu keluar dari panggung. Periksa angka pada perintah terakhir yang menyala.' : ada((x, y) => x === 5 && y === 3) ? 'Kupu-kupu melewati petak bunga. Bunga harus dikelilingi, bukan dilewati.'
        : akhir[0] !== 3 || akhir[1] !== 2 ? `Kupu-kupu berhenti di petak (${akhir}), padahal ia harus kembali ke petak (3, 2).`.replace(',', ', ') : !(ada((x, y) => x === 5 && y > 3) && ada((x, y) => x === 5 && y < 3) && ada((x, y) => y === 3 && x > 5) && ada((x, y) => y === 3 && x < 5)) ? 'Kupu-kupu belum mengelilingi bunga. Jalurnya harus melewati semua sisi bunga.' : null;
      if (salah) { ctx.mistake(); pesan.salah(salah); tp.kunci(false); b.disabled = false; return; }
      pesan.ok('Hebat! Kupu-kupu mengelilingi bunga, lalu kembali ke petak (3, 2).');
      next(3000);
    } });
  }, 'primary');
  b.disabled = true;
  wrap.append(tanya('Sekarang, kamu menjadi sutradara. Tulis program supaya kupu-kupu di petak (3, 2) terbang mengelilingi bunga, lalu kembali ke petak itu. Kupu-kupu tidak boleh melewati petak bunga.'), dua(pg, tp.node, tp.kartu), b, pesan.node);
};

// ---------- Sutradara dan Pemrogram ----------
// The fewest commands from a to b when stones cannot be crossed.
function terpendek(a, b, batu) {
  const kunci = (p) => p.join(), dilihat = new Set([kunci(a)]);
  let baris = [a];
  for (let n = 0; baris.length; n++) {
    const lagi = [];
    for (const p of baris) {
      if (kunci(p) === kunci(b)) return n;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let i = 1; i < 8; i++) { const q = [p[0] + dx * i, p[1] + dy * i]; if (luar(q) || batu.has(kunci(q))) break; if (!dilihat.has(kunci(q))) { dilihat.add(kunci(q)); lagi.push(q); } }
    }
    baris = lagi;
  }
  return 0;
}
const main2 = duaTim('koordinat', {
  tirai: false,
  sembunyi(wrap, t) {
    let tahapKe = 0;
    const r = { batu: new Set() }, pesan = kabar();
    const TEKS = [`${t.a} menjadi sutradara. Ketuk petak tempat kupu-kupu berangkat.`, `${t.a}, sekarang ketuk petak tujuannya. Bunga akan ditaruh di sana.`, `${t.a}, taruh paling banyak 4 batu untuk menghalangi jalan. Ketuk batu untuk mengambilnya lagi.`];
    const p = tanya(TEKS[0]);
    const pg = panggung({ tinggi: 54, lebar: 72, onPetak: (x, y) => {
      const k = [x, y].join();
      if (tahapKe === 0) { r.awal = [x, y]; pg.taruh('kupu', T.kupu, x, y); tahapKe = 1; } else if (tahapKe === 1) { if (k === r.awal.join()) { pesan.info('Tujuan harus berbeda dari petak awal.'); return; } r.tujuan = [x, y]; pg.taruh('bunga', T.bunga, x, y); tahapKe = 2; b.disabled = false; } else {
        if (r.batu.has(k)) { r.batu.delete(k); pg.buang(k); } else if (k === r.awal.join() || k === r.tujuan.join()) return; else if (r.batu.size === 4) { pesan.info('Batunya sudah habis. Ketuk batu lain untuk mengambilnya.'); return; } else { r.batu.add(k); pg.taruh(k, T.batu, x, y); }
      }
      pesan.hapus(); t.ctx.sound.tap(); p.textContent = TEKS[tahapKe];
    } });
    const b = button('Adegan kami siap', () => { if (b.disabled) return; r.min = terpendek(r.awal, r.tujuan, r.batu); if (!r.min) { pesan.salah('Bunga tidak dapat didatangi karena semua jalannya tertutup batu. Ambil satu batu.'); return; } t.siap(r); }, 'primary');
    b.disabled = true;
    wrap.append(p, pg, b, pesan.node);
  },
  tebak(wrap, t) {
    const r = t.rahasia, pesan = kabar(), pg = panggung().taruh('bunga', T.bunga, ...r.tujuan);
    r.batu.forEach((k) => pg.taruh(k, T.batu, ...k.split(',').map(Number)));
    pg.taruh('kupu', T.kupu, ...r.awal);
    const tp = tulisProgram({ palet: [], maks: 6, sound: t.ctx.sound, onUbah: (x) => { b.disabled = !x.length; } });
    const n = stepper({ nilai: 2, min: 1, max: 7, label: 'banyak petak' });
    const kartu = panel('Pilih angka, lalu ketuk perintahnya', n.node, el('div', { class: 'row' }, [['TAMBAH x', 'x', 1], ['KURANGI x', 'x', -1], ['TAMBAH y', 'y', 1], ['KURANGI y', 'y', -1]].map(([l, s, d]) => button(l, () => tp.tambah(geser(s, d * n.nilai))))));
    const b = button('▶ Jalankan program', () => {
      if (b.disabled) return;
      b.disabled = true;
      tp.kunci();
      let kena = false, pos = r.awal;
      jalan(pg, 'kupu', r.awal, tp.isi, { p: tp.p, sound: t.ctx.sound, tiap: (_, q) => { while (pos.join() !== q.join()) { pos = [pos[0] + Math.sign(q[0] - pos[0]), pos[1] + Math.sign(q[1] - pos[1])]; if (r.batu.has(pos.join())) kena = true; } }, done: (akhir, keluar) => {
        kartu.remove(); b.remove();
        const m = tp.isi.length, tepat = !keluar && !kena && akhir.join() === r.tujuan.join();
        if (!tepat) { t.selesai(0, keluar ? 'Kupu-kupu keluar dari panggung.' : kena ? 'Kupu-kupu menabrak batu.' : 'Kupu-kupu tidak berhenti di petak bunga.'); return; }
        t.selesai(Math.max(1, 3 - (m - r.min)), m === r.min ? `Kupu-kupu tiba dengan ${m} perintah. Itu program yang paling pendek.` : `Kupu-kupu tiba dengan ${m} perintah, padahal ${r.min} perintah sudah cukup.`);
      } });
    }, 'primary');
    b.disabled = true;
    wrap.append(tanya(`${t.b} menjadi pemrogram. Tulis program sependek mungkin supaya kupu-kupu tiba di bunga tanpa melewati batu. Program yang paling pendek mendapat 3 poin.`), dua(pg, tp.node, kartu), b, pesan.node);
  },
});

export default {
  id: 'sdl-41-panggung-koordinat',
  title: 'Panggung Koordinat',
  topic: 'Koordinat x dan y',
  jenjang: 'sd-lanjut', age: '10–12 tahun', icon: '🎭',
  source: null,
  rounds: 5, maxPlayers: 4,
  goal: 'Membaca koordinat, lalu menulis program yang menggerakkan tokoh di panggung.',
  extraModes: [{ id: 'sutradara', icon: '🎬', label: 'Sutradara dan Pemrogram', desc: 'Satu tim menaruh tokoh, tujuan, dan batu. Tim lain menulis program sependek mungkin untuk memindahkan tokoh itu.', create: main2 }],
  create: ronde('sl koordinat', [
    tahap(
      lengkapi({ teks: 'Koordinat ditulis dengan dua angka, yaitu nilai x untuk kolom dan nilai y untuk baris. Isi koordinat setiap tokoh.',
        adegan: () => dua(panggung4(), panel('Koordinat tokoh', el('div', { class: 'sl-baris-tokoh' }, Object.keys(LETAK).flatMap((k, i) => [el('span', { class: 'kol-koor' }, emoji(T[k]), NAMA[k]), koor(i * 2, i * 2 + 1)])))),
        opsi: [1, 2, 3, 4, 5, 6, 7, 8], jawab: { 0: 2, 1: 4, 2: 5, 3: 5, 4: 6, 5: 1, 6: 7, 7: 3 },
        salah: 'Angka pertama dibaca dari nomor di bawah panggung, dan angka kedua dibaca dari nomor di sebelah kiri.', ok: 'Benar. Semua tokoh sudah memiliki koordinat.' }),
      taruhBenda),
    tahap(
      lengkapi({ teks: 'Jalankan program katak baris demi baris. Isi nilai x dan y setelah setiap perintah.',
        adegan: () => { const pg = panggung({ lebar: 40 }).taruh('katak', T.katak, 1, 1), p = program(KATAK, { judul: 'Program katak' }); return { node: dua(p.node, tabel(['Setelah perintah', 'x', 'y'], [[1, 1, 1], ...[2, 3, 4, 5].map((n) => [n, `?${n}x`, `?${n}y`])], 'kecil').node, pg), pg, p }; },
        opsi: [1, 2, 3, 4, 5, 6], jawab: { '2x': 5, '2y': 1, '3x': 5, '3y': 3, '4x': 3, '4y': 3, '5x': 3, '5y': 4 },
        salah: 'Perintah x hanya mengubah nilai x, dan perintah y hanya mengubah nilai y. Nilai yang lain tetap sama dengan baris sebelumnya.', ok: 'Benar. Sekarang, lihat jalur katak di panggung.', tombol: 'Periksa dan jalankan',
        sesudah: ({ pg, p }, selesai, ctx) => jalan(pg, 'katak', [1, 1], KATAK, { p, sound: ctx.sound, done: () => selesai() }) }),
      uji(() => program(KATAK, { judul: 'Program katak' }).node, [
        { teks: 'Perintah nomor berapa saja yang tidak mengubah nilai y?', opsi: ['1 dan 2', '2 dan 4', '3 dan 5'], benar: '2 dan 4', salah: 'Cari perintah yang hanya memuat huruf x.', ok: 'Benar. Perintah nomor 2 dan 4 hanya mengubah nilai x.' }])),
    tahap(
      tebakAkhir('kupu', 'kupu-kupu', ['(3, 2)', '(6, 3)', '(7, 4)'], '(7, 4)', 'Isi kartu ULANGI dijalankan 3 kali, jadi x bertambah 6 dan y bertambah 3.'),
      tebakAkhir('lebah', 'lebah', ['(5, 3)', '(2, 1)', '(1, 2)'], '(2, 1)', 'Isi kartu ULANGI dijalankan 2 kali, jadi x berkurang 6 dan y berkurang 4.'),
      uji((ctx) => { const pg = panggung().taruh('katak', T.katak, 6, 2), p = program(TIGA.katak, { judul: 'Program katak' }), node = dua(p.node, pg); node.main = () => jalan(pg, 'katak', [6, 2], TIGA.katak, { p, sound: ctx.sound }); return node; }, (a) => [
        { teks: 'Program katak membuat katak keluar dari panggung. Pada putaran nomor berapa katak keluar?', opsi: [1, 2], benar: 2, salah: 'Setelah putaran pertama, katak berada di petak (8, 1). Petak itu masih ada di panggung.', ok: 'Benar. Pada putaran ke-2, nilai x menjadi 10. Panggung hanya memiliki 8 kolom.', sesudah: a.main, jeda: 5200 },
        { teks: 'Perubahan mana yang membuat katak tetap berada di panggung?', opsi: ['ULANGI 2 KALI menjadi ULANGI 1 KALI', 'TAMBAH x 2 menjadi TAMBAH x 3', 'KURANGI y 1 menjadi KURANGI y 2'], benar: 'ULANGI 2 KALI menjadi ULANGI 1 KALI', salah: 'Dengan perubahan itu, katak tetap keluar dari panggung. Hitung lagi nilai x dan y.', ok: 'Benar. Dengan satu putaran, katak berhenti di petak (8, 1).' }])),
    tahap(
      lengkapi({ teks: 'Lebah di petak (2, 5) ingin hinggap di bunga. Lengkapi angka pada kedua program supaya masing-masing membawa lebah ke bunga.',
        adegan: () => { const pg = panggung().taruh('bunga', T.bunga, 7, 3).taruh('lebah', T.lebah, 2, 5), A = program(['h|TAMBAH {x} {?0}', 'o|KURANGI {y} {?1}'], { judul: 'Program A' }), B = program(['b|PERGI KE ({?2}, {?3})'], { judul: 'Program B' }); return { node: dua(pg, kolom(A.node, B.node)), pg, A }; },
        opsi: [1, 2, 3, 4, 5, 6, 7, 8], jawab: { 0: 5, 1: 2, 2: 7, 3: 3 }, salah: 'Program A memerlukan selisih antara petak lebah dan petak bunga. Program B memerlukan koordinat bunga.', ok: 'Benar. Kedua program membawa lebah ke petak (7, 3).', tombol: 'Periksa dan jalankan',
        sesudah: ({ pg, A }, selesai, ctx) => jalan(pg, 'lebah', [2, 5], [geser('x', 5), geser('y', -2)], { p: A, sound: ctx.sound, done: () => selesai() }) }),
      uji((ctx) => { const pg = panggung().taruh('bunga', T.bunga, 7, 3).taruh('lebah', T.lebah, 1, 4), isi = [geser('x', 5), geser('y', -2)], A = program(isi, { judul: 'Program A' }), B = program([pergi(7, 3)], { judul: 'Program B' }), node = dua(pg, kolom(A.node, B.node));
        node.a = () => jalan(pg, 'lebah', [1, 4], isi, { p: A, sound: ctx.sound }); node.b = () => { pg.pindah('lebah', 1, 4); jalan(pg, 'lebah', [1, 4], [pergi(7, 3)], { p: B, sound: ctx.sound }); }; return node; }, (a) => [
        { teks: 'Sekarang, lebah berangkat dari petak (1, 4). Program A dijalankan lagi. Di petak mana lebah berhenti?', opsi: ['(7, 3)', '(6, 2)', '(5, 2)'], benar: '(6, 2)', salah: 'Hitung 1 + 5 untuk nilai x dan 4 − 2 untuk nilai y.', ok: 'Benar. Program A tidak lagi membawa lebah ke bunga.', sesudah: a.a, jeda: 3400 },
        { teks: 'Program mana yang selalu membawa lebah ke bunga dari petak mana pun?', opsi: ['program A', 'program B'], benar: 'program B', salah: 'Program A bergantung pada petak awal lebah.', ok: 'Benar. PERGI KE menyebut petak tujuan, sehingga petak awal tidak berpengaruh.', sesudah: a.b }], 3400)),
    tahap(
      tulisAdegan,
      lengkapi({ teks: 'Katak melompat naik seperti tangga dari petak (1, 1) sampai petak (5, 5). Setiap anak tangga hanya satu petak. Lengkapi programnya.',
        adegan: () => { const pg = panggung().taruh('katak', T.katak, 1, 1); [1, 2, 3, 4].forEach((i) => { pg.petak(i + 1, i).classList.add('on'); pg.petak(i + 1, i + 1).classList.add('on'); }); const p = program([pergi(1, 1), ulangi('ULANGI {?0} KALI', 'h|TAMBAH {x} {?1}', 'o|TAMBAH {y} {?2}')], { judul: 'Program katak' }); return { node: dua(p.node, pg), pg, p }; },
        opsi: [1, 2, 3, 4, 5], jawab: { 0: 4, 1: 1, 2: 1 }, salah: 'Setiap putaran menggeser katak satu petak ke kanan dan satu petak ke atas. Hitung banyak anak tangganya.', ok: 'Benar. Lihat katak menaiki tangga.', tombol: 'Periksa dan jalankan',
        sesudah: ({ pg, p }, selesai, ctx) => jalan(pg, 'katak', [1, 1], [pergi(1, 1), ulangi('ULANGI {4} KALI', geser('x', 1), geser('y', 1))], { p, ms: 550, sound: ctx.sound, done: () => selesai() }) })),
  ]),
};
