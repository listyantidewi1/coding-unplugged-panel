// Buku Gambar Bergerak — SD Lanjut (10–12 tahun), bingkai, jeda, dan perulangan.
// Still frames shown one after another look like movement.

import { acak, button, dua, duaTim, el, kabar, kolom, lengkapi, lubang, lukis, onTap, panel, program, ronde, stepper, tabel, tahap, tanya, ulangi, uji } from './sdl-kit.js';

const SENYUM = '<circle r="13" fill="#f6b93b" stroke="#a86a00" stroke-width="2"/><circle cx="-4.5" cy="-3" r="1.8" fill="#1e293b"/><circle cx="4.5" cy="-3" r="1.8" fill="#1e293b"/><path d="M-6,3Q0,9 6,3" stroke="#1e293b" stroke-width="2" fill="none"/>';
const Y = (t) => 150 - t * 32;
// One page with levels 0 to 4.
const bola = (t) => `<rect x="2" y="2" width="106" height="170" rx="8" fill="#fffdf0" stroke="#64748b" stroke-width="3"/><g font-size="13">${[0, 1, 2, 3, 4].map((n) => `<path d="M24,${Y(n) + 15}H102" stroke="#d9d2b0" stroke-width="1.5" stroke-dasharray="4 4"/><text x="13" y="${Y(n)}">${n}</text>`).join('')}</g><path d="M6,${Y(0) + 15}H104" stroke="#8a5a2b" stroke-width="4"/>${t === null ? '' : `<g transform="translate(62,${Y(t)})">${SENYUM}</g>`}`;
const bola1 = (t, ukuran = 6) => el('div', { class: 'bkg-isi', style: { width: `${ukuran}em` } }, svg(110, 174, bola(t)));
const svg = (w, h, html) => { const d = el('div'); d.innerHTML = `<svg viewBox="0 0 ${w} ${h}">${html}</svg>`; return d; };
const burung = (k, ukuran = 9) => el('div', { class: 'bkg-isi', style: { width: `${ukuran}em` } }, svg(190, 84, `<rect x="2" y="2" width="186" height="80" rx="8" fill="#eaf6fd" stroke="#64748b" stroke-width="3"/>${[1, 2, 3, 4, 5, 6].map((n) => `<rect x="${n * 29 - 19}" y="10" width="29" height="42" fill="#fff" stroke="#a9cfe6"/><text x="${n * 29 - 5}" y="67" font-size="15">${n}</text>`).join('')}<g transform="translate(${k * 29 - 5},31) scale(-1,1)"><text font-size="25">🐦</text></g>`));
const petak = (p, tokoh, ukuran = 6, garis = true) => el('div', { class: 'bkg-isi', style: { width: `${ukuran}em` } }, svg(110, 110, `<rect x="2" y="2" width="106" height="106" rx="8" fill="#fffdf0" stroke="#64748b" stroke-width="3"/>${garis ? [1, 2, 3].map((i) => `<path d="M${7 + i * 24},7V103M7,${7 + i * 24}H103" stroke="#d9d2b0" stroke-width="1.5"/>`).join('') : ''}${p ? `<text x="${7 + (p[0] - 0.5) * 24}" y="${7 + (p[1] - 0.5) * 24}" font-size="19">${tokoh}</text>` : ''}`));
const deret = (daftar, rupa, { ketuk, cls = '' } = {}) => el('div', { class: `bkg-deret ${cls}` }, daftar.map((x, i) => { const n = el('div', { class: 'bkg-bingkai' }, rupa(x, i), el('small', null, `bingkai ${i + 1}`)); if (ketuk) { n.classList.add('ketuk'); onTap(n, () => ketuk(i, n)); } return n; }));

// A screen that shows the frames one after another.
function pemutar(rupa, awal) {
  const kaca = el('div', { class: 'bkg-kaca' }, rupa(awal));
  let jalan = 0;
  kaca.putar = (daftar, ms, kali = 1) => new Promise((ok) => {
    const saya = ++jalan, n = daftar.length * kali;
    let i = 0;
    (function maju() {
      if (!kaca.isConnected || saya !== jalan) return;
      if (i === n) { ok(); return; }
      kaca.replaceChildren(rupa(daftar[i % daftar.length])); i++;
      setTimeout(maju, ms);
    }());
  });
  kaca.henti = () => { jalan++; };
  return kaca;
}

// Fill the empty pages by tapping a level, then flip the book.
const isiBola = ({ teks, daftar, jawab, salah, ok, kali = 2 }) => (wrap, ctx, next) => {
  const isi = daftar.slice(), pesan = kabar(), wadah = el('div', { class: `bkg-deret ${daftar.length > 6 ? 'banyak' : ''}` });
  let kunci = false;
  function gambar() {
    wadah.replaceChildren(...isi.map((t, i) => {
      const g = bola1(t, daftar.length > 6 ? 5.6 : 7.4), n = el('div', { class: `bkg-bingkai ${i in jawab ? 'isian' : ''}` }, g, el('small', null, `bingkai ${i + 1}`));
      if (i in jawab && !kunci) g.append(el('div', { class: 'bkg-tingkat' }, [4, 3, 2, 1, 0].map((l) => onTap(el('button', { type: 'button', 'aria-label': `bingkai ${i + 1} tingkat ${l}` }), () => { if (kunci) return; isi[i] = l; ctx.sound.tap(); pesan.hapus(); gambar(); }))));
      return n;
    }));
  }
  gambar();
  const b = button('Periksa dan putar', () => {
    if (kunci) return;
    if (isi.includes(null)) { pesan.info('Masih ada bingkai yang kosong. Ketuk salah satu tingkat pada bingkai itu.'); return; }
    const k = Object.keys(jawab).find((i) => isi[i] !== jawab[i]);
    if (k !== undefined) { ctx.mistake(); pesan.salah(`${salah} Periksa bingkai ${Number(k) + 1}.`); return; }
    kunci = true; b.remove(); gambar();
    const kaca = pemutar((t) => bola1(t, 9), isi[0]);
    wadah.replaceWith(kaca); pesan.ok(ok);
    kaca.putar(isi, 330, kali).then(() => next(1200));
  }, 'primary');
  wrap.append(tanya(teks), wadah, b, pesan.node);
};

const PLUTHFI = (n) => program([ulangi('UNTUK SETIAP {bingkai} DALAM {buku}', 'b|TAMPILKAN {bingkai}', `o|TUNGGU {${n}} detik`)], { judul: 'Program Luthfi' }).node;
const PYUNI = (k = 3, d = 1) => program([ulangi(`ULANGI {${k}} KALI`, ulangi('UNTUK SETIAP {bingkai} DALAM {buku}', 'b|TAMPILKAN {bingkai}', `o|TUNGGU {${d}} detik`))], { judul: 'Program Yuni' }).node;
// Compare two ways to make the animation shorter.
function bandingkan(wrap, ctx, next) {
  const pesan = kabar(), sudah = new Set();
  const satu = (nama, ket, daftar, ms) => { const k = pemutar((t) => bola1(t, 8), 4); return panel(nama, k, el('small', null, ket), button('▶ Putar', () => { k.putar(daftar, ms).then(() => { sudah.add(nama); if (sudah.size === 2 && !kotak.childElementCount) tanyakan(); }); })); };
  const kotak = el('div', { class: 'sd-opsi' });
  let selesai = false;
  function tanyakan() {
    p.textContent = 'Gerakan pada buku Luthfi tampak patah-patah. Mengapa?';
    const opsi = ['Si Bulat turun dua tingkat sekaligus', 'Jedanya terlalu pendek', 'Bukunya terlalu tebal'];
    kotak.append(...opsi.map((o, i) => button(o, () => { if (selesai) return; if (i) { ctx.mistake(); pesan.salah('Bandingkan letak Si Bulat pada satu bingkai dan bingkai berikutnya.'); return; } selesai = true; pesan.ok('Benar. Memendekkan jeda membuat animasi lebih singkat, tetapi gerakannya tetap halus.'); next(3000); })));
  }
  const p = tanya('Yuni memendekkan jeda, sedangkan Luthfi membuang bingkai 2 dan bingkai 4. Putar kedua animasi itu dan bandingkan gerakannya.');
  wrap.append(p, dua(satu('Cara Yuni', '5 bingkai, jeda 1 detik', [4, 3, 2, 1, 0], 1000), satu('Cara Luthfi', '3 bingkai, jeda 2 detik', [4, 2, 0], 2000)), kotak, pesan.node);
}

const SALAH4 = [1, 2, 4, 3, 5, 6];
function tukar(wrap, ctx, next) {
  const pesan = kabar(), isi = SALAH4.slice(), kaca = pemutar((k) => burung(k, 15), 1), tempat = el('div');
  let pilih = null, kunci = false;
  const gambar = () => tempat.replaceChildren(deret(isi, (k) => burung(k, 8.4), { ketuk: (i, n) => {
    if (kunci) return;
    if (pilih === null) { pilih = i; n.classList.add('pilih'); ctx.sound.tap(); return; }
    if (pilih === i) { pilih = null; n.classList.remove('pilih'); return; }
    [isi[pilih], isi[i]] = [isi[i], isi[pilih]]; pilih = null; ctx.sound.hop(); pesan.hapus(); gambar();
  } }));
  gambar();
  const b = button('▶ Putar', () => {
    if (kunci) return;
    kunci = true;
    kaca.putar(isi, 420, 2).then(() => {
      const mundur = isi.findIndex((k, i) => i && k !== isi[i - 1] + 1);
      if (mundur < 0) { b.remove(); pesan.ok('Benar. Burung maju satu kolom pada setiap bingkai, jadi gerakannya mulus.'); next(2600); return; }
      kunci = false; ctx.mistake(); pesan.salah(`Gerakannya belum mulus. Lihat perpindahan dari bingkai ${mundur} ke bingkai ${mundur + 1}.`);
    });
  }, 'primary');
  wrap.append(tanya('Perbaiki buku Luthfi. Ketuk dua bingkai untuk menukar letaknya, lalu putar animasinya.'), kaca, tempat, b, pesan.node);
}

const TOKOH = ['🐜', '🐢', '🚗', '🦋', '👻', '🐸'];
const dekat = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
function buatBuku(wrap, ctx, next) {
  const isi = Array(8).fill(null), pesan = kabar(), wadah = el('div', { class: 'bkg-deret empat' });
  let tokoh = 0;
  const gambar = () => wadah.replaceChildren(...isi.map((p, i) => {
    const g = petak(p, TOKOH[tokoh], 6.6);
    g.append(el('div', { class: 'bkg-petak' }, Array.from({ length: 16 }, (_, k) => onTap(el('button', { type: 'button', 'aria-label': `bingkai ${i + 1} petak ${k + 1}` }), () => { isi[i] = [k % 4 + 1, Math.floor(k / 4) + 1]; ctx.sound.tap(); pesan.hapus(); gambar(); }))));
    return el('div', { class: `bkg-bingkai ${p ? '' : 'isian'}` }, g, el('small', null, `bingkai ${i + 1}`));
  }));
  const ganti = button(`Ganti tokoh: ${TOKOH[0]}`, () => { tokoh = (tokoh + 1) % TOKOH.length; ganti.textContent = `Ganti tokoh: ${TOKOH[tokoh]}`; gambar(); });
  gambar();
  wrap.append(tanya('Buat animasimu sendiri. Ketuk satu petak pada setiap bingkai. Tokohmu hanya boleh berpindah satu petak, juga dari bingkai 8 kembali ke bingkai 1.'), wadah, el('div', { class: 'sd-opsi' }, ganti, button('Bukuku siap', () => {
    if (isi.includes(null)) { pesan.info(`Bingkai ${isi.indexOf(null) + 1} masih kosong.`); return; }
    const k = isi.findIndex((p, i) => dekat(p, isi[(i + 1) % 8]) > 1);
    if (k >= 0) { ctx.mistake(); pesan.salah(`Dari bingkai ${k + 1} ke bingkai ${(k + 1) % 8 + 1}, tokohmu berpindah lebih dari satu petak.`); return; }
    if (isi.every((p) => dekat(p, isi[0]) === 0)) { pesan.info('Tokohmu belum bergerak. Pindahkan ke petak lain pada beberapa bingkai.'); return; }
    wrap.replaceChildren(); lama(isi, TOKOH[tokoh])(wrap, ctx, next);
  }, 'primary')), pesan.node);
}
const lama = (isi, tokoh) => (wrap, ctx, next) => {
  const pesan = kabar(), prog = el('div'), hitung = el('p', { class: 'bkg-hitung' }), kaca = pemutar((p) => petak(p, tokoh, 10), isi[0]);
  const ubah = () => { prog.replaceChildren(program([ulangi(`ULANGI {${k.nilai}} KALI`, ulangi('UNTUK SETIAP {bingkai} DALAM {buku}', 'b|TAMPILKAN {bingkai}', `o|TUNGGU {${d.nilai}} detik`))], { judul: 'Programmu' }).node); hitung.textContent = `${k.nilai} putaran × 8 bingkai × ${d.nilai} detik = …`; j.replaceChildren(...pilihan()); pesan.hapus(); };
  const k = stepper({ nilai: 2, min: 1, max: 4, label: 'banyak ulangan', onUbah: () => ubah() }), d = stepper({ nilai: 1, min: 1, max: 3, label: 'jeda (detik)', onUbah: () => ubah() });
  const j = el('div', { class: 'sd-opsi' });
  let beres = false;
  const pilihan = () => { const h = k.nilai * 8 * d.nilai; return [...new Set([h, k.nilai * 8 + d.nilai, k.nilai + 8 + d.nilai, h + 8])].sort((a, b) => a - b).map((n) => button(`${n} detik`, () => {
    if (beres) return;
    if (n !== h) { ctx.mistake(); pesan.salah('Kalikan banyak putaran, banyak bingkai, dan jeda.'); return; }
    beres = true; k.mati = d.mati = true; j.remove(); hitung.textContent = `${k.nilai} putaran × 8 bingkai × ${d.nilai} detik = ${h} detik`;
    pesan.ok('Benar. Di sini, animasimu diputar lebih cepat supaya gerakannya terlihat jelas.');
    kaca.putar(isi, 240, 3).then(() => next(1500));
  })); };
  wrap.append(tanya('Atur banyak ulangan dan jedanya, lalu hitung lama seluruh animasimu.'), dua(prog, kolom(k.node, d.node), kaca), hitung, j, pesan.node);
  ubah();
};

const LINTASAN = () => { let p; do { p = [[acak.int(1, 4), acak.int(1, 4)]]; const [dx, dy] = acak.pick([[1, 0], [-1, 0], [0, 1], [0, -1]]); let ar = [dx, dy]; while (p.length < 8) { const q = p.at(-1), r = [q[0] + ar[0], q[1] + ar[1]]; if (r.some((v) => v < 1 || v > 4)) { ar = acak.pick([[ar[1], ar[0]], [-ar[1], -ar[0]]]); continue; } p.push(r); } } while (new Set(p.map(String)).size < 7); return p; };
const cariSalah = duaTim('bingkai', {
  sembunyi(wrap, t) {
    const isi = LINTASAN(), tokoh = acak.pick(TOKOH), pesan = kabar(), wadah = el('div', { class: 'bkg-deret empat' });
    let ubah = null;
    const gambar = () => wadah.replaceChildren(...isi.map((p, i) => {
      const g = petak(ubah?.i === i ? ubah.p : p, tokoh, 5.6);
      if (i > 0 && i < 7) g.append(el('div', { class: 'bkg-petak' }, Array.from({ length: 16 }, (_, k) => onTap(el('button', { type: 'button', 'aria-label': `bingkai ${i + 1} petak ${k + 1}` }), () => {
        const q = [k % 4 + 1, Math.floor(k / 4) + 1];
        if (dekat(q, p) === 0) { ubah = null; pesan.hapus(); gambar(); return; }
        if (dekat(q, isi[i - 1]) < 2 || dekat(q, isi[i + 1]) < 2) { pesan.info('Petak itu terlalu dekat. Pilih petak yang lebih jauh supaya kesalahannya jelas.'); return; }
        ubah = { i, p: q }; t.ctx.sound.tap(); pesan.hapus(); gambar();
      }))));
      return el('div', { class: `bkg-bingkai ${ubah?.i === i ? 'pilih' : ''}` }, g, el('small', null, `bingkai ${i + 1}`));
    }));
    gambar();
    wrap.append(tanya(`${t.a}, pindahkan tokoh pada satu bingkai, yaitu salah satu dari bingkai 2 sampai 7, ke petak yang salah. ${t.b} tidak boleh melihat layar.`), wadah, button('Animasi kami siap', () => { if (!ubah) { pesan.info('Ketuk petak yang salah pada salah satu bingkai.'); return; } t.siap({ isi: isi.map((p, i) => (i === ubah.i ? ubah.p : p)), i: ubah.i, tokoh }); }, 'primary'), pesan.node);
  },
  tebak(wrap, t) {
    const { isi, i, tokoh } = t.rahasia, no = el('b', null, 'bingkai 1');
    let kali = 0, sudah = false;
    const kaca = pemutar(([p, n]) => { no.textContent = `bingkai ${n}`; return petak(p, tokoh, 12); }, [isi[0], 1]);
    const b = button('▶ Putar animasi', () => { if (sudah) return; kali++; b.textContent = '▶ Putar lagi'; kaca.putar(isi.map((p, x) => [p, x + 1]), 600); }, 'primary');
    const opsi = el('div', { class: 'sd-opsi' }, isi.map((_, x) => button(x + 1, () => {
      if (sudah) return;
      if (!kali) { b.click(); return; }
      sudah = true; opsi.remove(); b.remove(); kaca.henti();
      kaca.replaceWith(deret(isi, (p) => petak(p, tokoh, 5.6), { cls: 'empat' })); no.remove();
      t.selesai(x === i ? Math.max(1, 4 - kali) : 0, x === i ? `Tepat. Bingkai ${i + 1} yang salah.` : `Bingkai yang salah adalah bingkai ${i + 1}.`);
    })));
    wrap.append(tanya(`${t.b}, putar animasinya, lalu ketuk nomor bingkai yang salah. Makin sedikit kalian memutarnya, makin banyak poinnya.`), kolom(kaca, no), b, opsi);
  },
});

export default {
  id: 'sdl-55-gambar-bergerak',
  title: 'Buku Gambar Bergerak',
  topic: 'Animasi',
  jenjang: 'sd-lanjut', age: '10–12 tahun', icon: '🎞️',
  source: null,
  rounds: 5, maxPlayers: 4,
  goal: 'Menyusun bingkai, mengatur jeda, dan memutar animasi dengan perulangan.',
  extraModes: [{ id: 'cari-bingkai', icon: '🔎', label: 'Cari Bingkai yang Salah', desc: 'Satu tim membuat animasi dengan satu bingkai yang salah. Tim lain memutar animasinya dan mencari bingkai itu.', create: cariSalah }],
  create: ronde('sl bingkai', [
    tahap(isiBola({ teks: 'Pada buku Yuni, Si Bulat jatuh sampai ke lantai. Dua bingkai masih kosong. Ketuk tingkat tempat Si Bulat berada pada kedua bingkai itu.', daftar: [4, 3, null, null, 0], jawab: { 2: 2, 3: 1 }, salah: 'Si Bulat turun satu tingkat pada setiap bingkai.', ok: 'Benar. Semua gambarnya diam, tetapi Si Bulat tampak jatuh.', kali: 3 }),
      uji(() => deret([4, 3, 2, 1, 0], (t) => bola1(t, 6)), [
        { teks: 'Dari satu bingkai ke bingkai berikutnya, Si Bulat turun berapa tingkat?', opsi: [1, 2, 4], benar: 1, salah: 'Bandingkan bingkai 1 dan bingkai 2.', ok: 'Benar. Perubahannya selalu satu tingkat.' },
        { teks: 'Mengapa letak Si Bulat hanya boleh berubah sedikit pada setiap bingkai?', opsi: ['Supaya gerakannya tampak halus', 'Supaya kertasnya hemat', 'Supaya animasinya lebih singkat'], benar: 'Supaya gerakannya tampak halus', salah: 'Bayangkan Si Bulat langsung berpindah dari tingkat 4 ke tingkat 0.', ok: 'Benar. Jika perubahannya besar, Si Bulat tampak melompat.' }])),
    tahap(
      lengkapi({ teks: 'Luthfi menulis program untuk memutar buku Yuni di layar. Lengkapi waktu tampil setiap bingkai.', adegan: () => dua(PLUTHFI(2), tabel(['Bingkai', 'Mulai (detik)', 'Selesai (detik)'], [[1, 0, 2], [2, 2, 4], [3, '?a', '?b'], [4, '?c', '?d'], [5, '?e', '?f']]).node), opsi: [4, 5, 6, 7, 8, 10, 12], jawab: { a: 4, b: 6, c: 6, d: 8, e: 8, f: 10 }, salah: 'Setiap bingkai mulai saat bingkai sebelumnya selesai, lalu tampil selama 2 detik.', ok: 'Benar. Animasi itu berlangsung selama 5 × 2 = 10 detik.' }),
      uji(() => PLUTHFI(1), [{ teks: 'Yuni mengganti angka pada baris TUNGGU menjadi 1. Berapa detik lama animasi lima bingkai itu sekarang?', opsi: [1, 5, 10], benar: 5, salah: 'Kalikan banyak bingkai dengan jeda yang baru.', ok: 'Benar. 5 bingkai × 1 detik = 5 detik.' }]),
      uji(() => dua(PLUTHFI(2), deret([4, 2, 0], (t) => bola1(t, 6))), [{ teks: 'Luthfi memiliki cara lain. Ia hanya memakai tiga bingkai, sedangkan jedanya tetap 2 detik. Berapa detik lama animasinya?', opsi: [3, 5, 6], benar: 6, salah: 'Kalikan banyak bingkai yang tersisa dengan 2 detik.', ok: 'Benar. 3 bingkai × 2 detik = 6 detik.' }]),
      bandingkan),
    tahap(isiBola({ teks: 'Yuni ingin Si Bulat memantul terus. Sesudah bingkai 8, program kembali ke bingkai 1. Lengkapi bingkai 6, 7, dan 8.', daftar: [4, 3, 2, 1, 0, null, null, null], jawab: { 5: 1, 6: 2, 7: 3 }, salah: 'Sesudah menyentuh lantai, Si Bulat naik satu tingkat pada setiap bingkai.', ok: 'Benar. Sekarang, Si Bulat memantul tiga kali.', kali: 3 }),
      uji(() => dua(PYUNI(), deret([4, 3, 2, 1, 0, 1, 2, 3], (t) => bola1(t, 5.8), { cls: 'empat' })), [
        { teks: 'Mengapa Si Bulat berada di tingkat 3 pada bingkai 8, bukan di tingkat 4?', opsi: ['Bingkai berikutnya adalah bingkai 1, yang menampilkan tingkat 4', 'Si Bulat sudah lelah', 'Bukunya hanya memiliki tiga tingkat'], benar: 'Bingkai berikutnya adalah bingkai 1, yang menampilkan tingkat 4', salah: 'Setelah bingkai 8, bingkai mana yang ditampilkan?', ok: 'Benar. Kalau tingkat 4 tampil dua kali, Si Bulat tampak berhenti sejenak di atas.' },
        { teks: 'Selama program berjalan, berapa kali Si Bulat menyentuh lantai?', opsi: [1, 3, 8], benar: 3, salah: 'Si Bulat menyentuh lantai satu kali pada setiap putaran.', ok: 'Benar. Program mengulang buku sebanyak 3 kali.' }], 2800),
      lengkapi({ teks: 'Hitung lama seluruh animasi Yuni.', adegan: () => dua(PYUNI(), el('div', { class: 'bkg-hitung' }, lubang(0), 'putaran ×', lubang(1), 'bingkai ×', lubang(2), 'detik =', lubang(3), 'detik')), opsi: [1, 3, 5, 8, 11, 12, 24], jawab: { 0: 3, 1: 8, 2: 1, 3: 24 }, salah: 'Banyak putaran dan jeda tertulis pada program. Buku yang baru memiliki 8 bingkai.', ok: 'Benar. 3 × 8 × 1 = 24 detik.' })),
    tahap(
      lengkapi({ teks: 'Luthfi membuat buku tentang burung yang terbang ke kanan. Saat diputar, burung itu tampak tersentak mundur. Tulis nomor kolom burung pada setiap bingkai.', adegan: () => deret(SALAH4, (k, i) => kolom(burung(k, 11), lubang(i)), { cls: 'tiga' }), opsi: [1, 2, 3, 4, 5, 6], jawab: Object.fromEntries(SALAH4.map((k, i) => [i, k])), salah: 'Lihat angka di bawah petak tempat burung berada.', ok: 'Benar. Sekarang, bandingkan urutan angkanya.' }),
      uji(() => deret(SALAH4, (k) => burung(k, 11), { cls: 'tiga' }), [{ teks: 'Pada bingkai nomor berapa burung tampak mundur?', opsi: [3, 4, 5], benar: 4, salah: 'Cari bingkai yang nomor kolomnya lebih kecil daripada bingkai sebelumnya.', ok: 'Benar. Burung berpindah dari kolom 4 ke kolom 3.' }]),
      tukar),
    buatBuku,
  ]),
};
