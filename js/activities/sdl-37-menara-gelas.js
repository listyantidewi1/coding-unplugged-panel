// Menara Gelas Bertingkat — SD Lanjut (10–12 tahun), penghitung di dalam perulangan.
// The counter n decides how many cups go on each row.

import { button, dua, duaTim, el, kabar, kolom, langkah, lengkapi, lukis, panel, program, ronde, stepper, tabel, tahap, tanya, uji, ulangi } from './sdl-kit.js';

// rows[0] is the bottom row.
function menara(baris, { maks = 5, tinggi = 34, lebar = 34 } = {}) {
  const w = Math.max(maks, ...baris, 3) * 44 + 30, h = Math.max(baris.length, 4) * 42 + 16;
  const s = baris.map((n, r) => Array.from({ length: n }, (_, i) => { const x = w / 2 + (i - (n - 1) / 2) * 44, y = h - 10 - r * 42; return `<g class="${r === baris.length - 1 ? 'mng-baru' : ''}"><path d="M${x - 20},${y}L${x - 14},${y - 40}H${x + 14}L${x + 20},${y}Z" fill="#e15759" stroke="#a33a3a" stroke-width="2"/><path d="M${x - 17},${y - 8}H${x + 17}" stroke="#f3a5a6" stroke-width="3"/></g>`; }).join('')).join('');
  return lukis(w, h, `<path d="M4,${h - 7}H${w - 4}" stroke="#8b5e34" stroke-width="6"/>${s}`, { cls: 'mng-menara', tinggi, lebar });
}
const kotakN = (n) => el('div', { class: 'tkg-kotak' }, el('b', null, 'n'), el('span', null, n));
const jumlah = (r) => r.reduce((a, b) => a + b, 0);
// ATUR n = a, then k times: SUSUN n and change n by d (before = change first).
const hitung = (a, k, d, dulu = false) => { const r = []; let n = a; for (let i = 0; i < k; i++) { if (dulu) n += d; r.push(Math.max(0, n)); if (!dulu) n += d; } return { r, n }; };
const ubah = (d) => (d < 0 ? `o|KURANGI {n} {${-d}}` : `t|TAMBAH {n} {${d}}`);
const prog = (a, k, d, { dulu, judul } = {}) => { const isi = ['b|SUSUN {n} GELAS', ...(d ? [ubah(d)] : [])]; return program([`h|ATUR {n} MENJADI {${a}}`, ulangi(`ULANGI {${k}} KALI`, ...(dulu ? isi.reverse() : isi))], { judul }); };

function jalankanVito(wrap, ctx, next) {
  const pesan = kabar(), p = prog(5, 5, -1, { judul: 'Program Vito' });
  const t = tabel(['Putaran', 'n saat SUSUN', 'n sesudah KURANGI', 'Gelas tersusun'], [1, 2, 3, 4, 5].map((i) => [i, '', '', '']), 'kecil');
  const tempat = el('div', { class: 'mng-tempat' }, menara([])), kn = el('div', null, kotakN('?'));
  let langkahKe = 0, n = null;
  const r = [];
  const adegan = dua(kolom(p.node, kn), tempat, t.node);
  const b = button('Jalankan satu perintah', () => {
    ctx.sound.tap();
    const i = langkahKe++;
    if (i === 0) { n = 5; p.nyala(0); pesan.info('Kotak n sekarang berisi 5.'); } else {
      const put = Math.floor((i - 1) / 2), susun = (i - 1) % 2 === 0;
      p.nyala(susun ? 2 : 3);
      if (susun) { r.push(n); tempat.replaceChildren(menara(r)); t.isi(put, 1, n); t.isi(put, 3, jumlah(r)); pesan.info(`Putaran ${put + 1}: SUSUN membuat satu baris berisi ${n} gelas.`); } else { n--; t.isi(put, 2, n); pesan.info(`Putaran ${put + 1}: isi kotak n dikurangi 1. Sekarang, n berisi ${n}.`); }
    }
    kn.replaceChildren(kotakN(n));
    if (langkahKe < 11) return;
    b.disabled = true;
    p.nyala(-1);
    setTimeout(() => { if (!wrap.isConnected) return; wrap.replaceChildren(); uji(adegan, [
      { teks: 'Program sudah selesai. Kotak n sekarang berisi berapa?', opsi: [0, 1, 5], benar: 0, salah: 'Lihat baris terakhir pada tabel, yaitu isi n sesudah KURANGI.', ok: 'Benar. Pada putaran ke-5, isi n berubah dari 1 menjadi 0.' },
      { teks: 'Berapa gelas yang diperlukan untuk menara 5 baris ini?', opsi: [5, 10, 15, 20], benar: 15, salah: 'Jumlahkan 5 + 4 + 3 + 2 + 1.', ok: 'Benar. 5 + 4 + 3 + 2 + 1 = 15.' },
    ])(wrap, ctx, next); }, 1800);
  }, 'primary');
  wrap.append(tanya('Kotak n adalah penghitung. Isinya menentukan banyak gelas pada setiap baris. Tekan tombol untuk menjalankan program Vito selangkah demi selangkah.'), adegan, b, pesan.node);
}

const bentuk = (nama, r) => kolom(el('b', null, `Bentuk ${nama}`), menara(r, { tinggi: 26, lebar: 26 }));
const TIGA = { K: [5, 5, 0, false], L: [5, 5, -1, true], M: [1, 5, 1, false] };

// Free design: change three numbers and watch the tower.
function rancang(wrap, ctx, next) {
  const pesan = kabar(), layar = el('div', { class: 'mng-tempat' }), info = el('p', { class: 'sl-catatan' });
  let d = -1;
  const gambar = () => { const { r } = hitung(a.nilai, k.nilai, d); layar.replaceChildren(menara(r, { maks: 9, tinggi: 40, lebar: 44 })); info.textContent = `Banyak gelas: ${jumlah(r)}`; kode.replaceChildren(prog(a.nilai, k.nilai, d, { judul: 'Program menaraku' }).node); pesan.hapus(); return r; };
  const a = stepper({ nilai: 5, min: 1, max: 9, label: 'n mulai dari', onUbah: () => gambar() }), k = stepper({ nilai: 5, min: 2, max: 8, label: 'banyak putaran', onUbah: () => gambar() });
  const c = stepper({ nilai: -1, min: -3, max: 2, label: 'perubahan n', tulis: (x) => (x > 0 ? `+${x}` : String(x).replace('-', '−')), onUbah: (x) => { d = x; gambar(); } });
  const kode = el('div');
  gambar();
  const b = button('Menaraku siap', () => {
    const { r } = hitung(a.nilai, k.nilai, d), n = jumlah(r);
    const salah = a.nilai === k.nilai && d === -1 ? 'Bentuk ini sama dengan menara Vito. Ubah satu angka lagi.' : n > 30 ? `Menara ini memerlukan ${n} gelas, padahal kamu hanya memiliki 30 gelas.` : d > 0 ? 'Baris bawahnya lebih sempit daripada baris di atasnya. Menara ini tidak dapat berdiri.' : r.includes(0) ? 'Ada putaran yang menyusun 0 gelas. Kurangi banyak putarannya.' : null;
    if (salah) { ctx.mistake(); pesan.salah(salah); return; }
    b.disabled = true;
    [a, k, c].forEach((x) => { x.mati = true; });
    pesan.ok(`Menaramu berdiri dengan ${r.length} baris dan ${n} gelas. Programnya ada di samping gambar.`);
    next(4200);
  }, 'primary');
  wrap.append(tanya('Rancang menara dengan paling banyak 30 gelas. Bentuknya tidak boleh sama dengan menara Vito. Ubah tiga angka pada program, lalu lihat hasilnya.'), dua(kolom(a.node, k.node, c.node, info), layar, kode), b, pesan.node);
}

const bentukProgram = duaTim('sl menara-gelas dua', {
  tirai: false,
  sembunyi(wrap, t) {
    const r = [5], layar = el('div', { class: 'mng-tempat' });
    const gambar = () => { layar.replaceChildren(menara(r, { maks: 9, tinggi: 46, lebar: 60 })); siap.disabled = r.length < 3; info.textContent = `Banyak baris: ${r.length}. Banyak gelas: ${jumlah(r)}.`; };
    const info = el('p', { class: 'sl-catatan' });
    const a = stepper({ nilai: 5, min: 1, max: 9, label: 'gelas pada baris bawah', onUbah: (n) => { r.splice(0, r.length, n); d.mati = false; gambar(); } });
    const d = stepper({ nilai: -1, min: -3, max: 0, label: 'selisih setiap baris', tulis: (x) => String(x).replace('-', '−') });
    const tambah = button('＋ Tambah baris', () => { const n = r.at(-1) + d.nilai; if (n < 1 || r.length >= 8) { t.ctx.sound.bad(); return; } d.mati = true; r.push(n); t.ctx.sound.tap(); gambar(); });
    const siap = button(`Bentuknya siap. ${t.b}, tulis programnya`, () => t.siap({ r: r.slice() }), 'primary');
    gambar();
    wrap.append(tanya(`${t.a}, susun sebuah bentuk dari gelas. Pilih banyak gelas pada baris bawah dan selisihnya, lalu tambahkan paling sedikit tiga baris.`), layar, info, el('div', { class: 'row' }, a.node, d.node, tambah), siap);
  },
  tebak(wrap, t) {
    const { r } = t.rahasia, hasil = el('div', { class: 'mng-tempat' }, menara([], { maks: 9, tinggi: 34, lebar: 40 })), kode = el('div'), pesan = kabar();
    let coba = 0;
    const tulis = () => kode.replaceChildren(prog(a.nilai, k.nilai, d.nilai, { judul: `Program ${t.b}` }).node);
    const a = stepper({ nilai: 1, min: 1, max: 9, label: 'n mulai dari', onUbah: tulis }), k = stepper({ nilai: 1, min: 1, max: 8, label: 'banyak putaran', onUbah: tulis }), d = stepper({ nilai: 0, min: -3, max: 2, label: 'perubahan n', tulis: (x) => (x > 0 ? `+${x}` : String(x).replace('-', '−')), onUbah: tulis });
    tulis();
    const b = button('▶ Jalankan program', () => {
      coba++;
      b.disabled = true;
      const x = hitung(a.nilai, k.nilai, d.nilai).r;
      langkah(hasil, x.length, 500, (i) => { hasil.replaceChildren(menara(x.slice(0, i + 1), { maks: 9, tinggi: 34, lebar: 40 })); t.ctx.sound.tap(); }, () => {
        if (x.length === r.length && x.every((n, i) => n === r[i])) { b.remove(); pesan.node.remove(); t.selesai(Math.max(1, 4 - coba), `Hasil program sama dengan bentuk ${t.a}.`); return; }
        if (coba === 3) { b.remove(); pesan.node.remove(); t.selesai(0, `Hasilnya belum sama sesudah tiga kali mencoba. Baris bentuk itu berisi ${r.join(', ')} gelas.`); return; }
        b.disabled = false;
        t.ctx.sound.bad();
        pesan.salah('Hasilnya belum sama dengan bentuk yang diminta. Bandingkan setiap barisnya, lalu perbaiki angkanya.');
      });
    }, 'primary');
    wrap.append(tanya(`${t.b}, tulis program yang menghasilkan bentuk buatan ${t.a}. Kalian boleh menjalankannya paling banyak tiga kali.`), dua(panel(`Bentuk ${t.a}`, menara(r, { maks: 9, tinggi: 34, lebar: 40 })), panel('Hasil program', hasil), kolom(kode, a.node, k.node, d.node)), b, pesan.node);
  },
});

export default {
  id: 'sdl-37-menara-gelas',
  title: 'Menara Gelas Bertingkat',
  topic: 'Penghitung dalam perulangan',
  jenjang: 'sd-lanjut',
  age: '10–12 tahun',
  icon: '🥤',
  source: null,
  rounds: 5,
  maxPlayers: 4,
  goal: 'Murid menelusuri isi penghitung pada setiap putaran, menemukan akibat perubahan pada program, lalu merancang menara sendiri.',
  extraModes: [{ id: 'bentuk', icon: '🏗️', label: 'Bentuk dan Program', desc: 'Satu tim menyusun bentuk dari gelas, lalu tim lain menulis programnya.', create: bentukProgram }],
  create: ronde('sl menara-gelas', [
    jalankanVito,
    tahap(
      lengkapi({ teks: 'Vito ingin membuat menara 8 baris dengan 1 gelas di puncak. Isi dua angka yang harus diubah pada programnya.', adegan: () => program(['h|ATUR {n} MENJADI {?a}', ulangi('ULANGI {?b} KALI', 'b|SUSUN {n} GELAS', 'o|KURANGI {n} {1}')], { judul: 'Program menara 8 baris' }), opsi: [1, 5, 7, 8, 9], jawab: { a: 8, b: 8 }, salah: 'Pada menara 5 baris, kedua angkanya 5. Baris paling bawah berisi gelas sebanyak barisnya.', ok: 'Benar. Penghitung mulai dari 8, dan perulangannya berjalan 8 kali.' }),
      uji(() => menara([8, 7, 6, 5, 4, 3, 2, 1], { tinggi: 48, lebar: 60 }), [
        { teks: 'Berapa gelas yang diperlukan untuk menara 8 baris?', opsi: [28, 32, 36, 40], benar: 36, salah: 'Jumlahkan 8 + 7 + 6 + 5 + 4 + 3 + 2 + 1.', ok: 'Benar. Jumlahnya 36 gelas.' },
        { teks: 'Kelas Vito memiliki 50 gelas. Berapa baris menara paling tinggi yang dapat dibuat?', opsi: [8, 9, 10], benar: 9, salah: 'Menara 9 baris memerlukan 36 + 9 gelas. Menara 10 baris memerlukan 10 gelas lagi.', ok: 'Benar. Menara 9 baris memerlukan 45 gelas, sedangkan menara 10 baris memerlukan 55 gelas.' },
        { teks: 'Setelah menara 9 baris selesai, berapa gelas yang tersisa dari 50 gelas?', opsi: [4, 5, 6], benar: 5, salah: 'Menara 9 baris memerlukan 45 gelas.', ok: 'Benar. 50 − 45 = 5.' },
      ]),
    ),
    tahap(
      lengkapi({ teks: 'Tiga kelompok menulis program yang sedikit berbeda. Jalankan setiap program di dalam pikiranmu, lalu pasangkan dengan bentuk yang dihasilkannya.',
        adegan: () => kolom(dua(...Object.entries(TIGA).map(([h, x]) => prog(...x.slice(0, 3), { dulu: x[3], judul: `Program ${h}` }).node)), tabel(null, [[bentuk('X', [1, 2, 3, 4, 5]), bentuk('Y', [5, 5, 5, 5, 5]), bentuk('Z', [4, 3, 2, 1])], ['?X', '?Y', '?Z']], 'polos').node),
        opsi: ['K', 'L', 'M'], jawab: { X: 'M', Y: 'K', Z: 'L' }, salah: 'Periksa isi n saat SUSUN pertama kali dijalankan, lalu lihat perubahannya.', ok: 'Benar. Program M menambah n, program K tidak mengubah n, dan program L mengurangi n sebelum menyusun.' }),
      uji(() => dua(bentuk('X', [1, 2, 3, 4, 5]), prog(5, 5, -1, { dulu: true, judul: 'Program L' }).node, bentuk('Z', [4, 3, 2, 1])), [
        { teks: 'Bentuk X tidak dapat berdiri. Mengapa?', opsi: ['Baris bawahnya lebih sempit daripada baris di atasnya', 'Gelasnya terlalu sedikit', 'Barisnya terlalu banyak'], benar: 'Baris bawahnya lebih sempit daripada baris di atasnya', salah: 'Bandingkan banyak gelas pada baris paling bawah dan baris paling atas.', ok: 'Benar. Pada program M, penghitung bertambah, padahal seharusnya berkurang.' },
        { teks: 'Program L mengulang 5 kali, tetapi bentuk Z hanya memiliki 4 baris. Berapa gelas yang disusun pada putaran terakhir?', opsi: [0, 1, 5], benar: 0, salah: 'Pada program L, isi n dikurangi dulu, baru gelasnya disusun.', ok: 'Benar. Pada putaran terakhir, isi n sudah menjadi 0 sebelum gelas disusun.' },
      ]),
    ),
    tahap(
      lengkapi({ teks: 'Kelompok Jihan membuat menara berundak. Lengkapi tiga angka pada programnya.', adegan: () => dua(menara([7, 5, 3, 1], { maks: 7, tinggi: 40, lebar: 46 }), program(['h|ATUR {n} MENJADI {?a}', ulangi('ULANGI {?b} KALI', 'b|SUSUN {n} GELAS', 'o|KURANGI {n} {?c}')], { judul: 'Program menara berundak' }).node), opsi: [1, 2, 3, 4, 5, 6, 7], jawab: { a: 7, b: 4, c: 2 }, salah: (k) => (k.includes('a') ? 'Hitung gelas pada baris paling bawah.' : k.includes('b') ? 'Hitung banyak barisnya.' : 'Bandingkan banyak gelas pada dua baris yang bersusun.'), ok: 'Benar. Penghitung mulai dari 7 dan berkurang 2 pada setiap putaran.' }),
      uji(() => menara([7, 5, 3, 1], { maks: 7, tinggi: 42, lebar: 50 }), [
        { teks: 'Berapa gelas yang diperlukan untuk menara berundak ini?', opsi: [14, 15, 16, 17], benar: 16, salah: 'Jumlahkan 7 + 5 + 3 + 1.', ok: 'Benar. 7 + 5 + 3 + 1 = 16.' },
        { teks: 'Kelompok Jihan ingin menambah satu baris di bagian bawah. Baris baru itu berisi berapa gelas?', opsi: [8, 9, 10], benar: 9, salah: 'Setiap baris berbeda dua gelas dari baris di atasnya.', ok: 'Benar. Programnya menjadi ATUR n MENJADI 9 dan ULANGI 5 KALI.' },
      ]),
    ),
    rancang,
  ]),
};
