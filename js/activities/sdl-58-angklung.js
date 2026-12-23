// Angklung Berprogram — SD Lanjut (10–12 tahun), lagu sebagai daftar nada yang diulang.
// A song is a list of notes; loops and a procedure play the lists.

import { button, dua, duaTim, el, fungsi, kabar, kolom, langkah, lengkapi, lubang, onTap, panel, program, ronde, tabel, tahap, tanya, tulisProgram, ulangi, uji } from './sdl-kit.js';

const F = { 1: 523.25, 2: 587.33, 3: 659.25, 5: 783.99, 6: 880 }, NAMA = { 1: 'do', 2: 're', 3: 'mi', 5: 'sol', 6: 'la' };
const SAPA = [1, 2, 3, 5], AYUN = [6, 5, 3, 5], PULANG = [3, 2, 1, 1], RIANG = [5, 6, 5, 3], TURUN = [2, 3, 2, 1];
const bunyi = (ctx, n) => { if (F[n]) ctx.sound.nada(F[n]); };
const gambar = () => { const d = el('span', { class: 'akl-gambar' }); d.innerHTML = '<svg viewBox="0 0 60 78"><path d="M8,6V70M52,6V70M4,12H56" stroke="#a8742f" stroke-width="4"/><path d="M14,20l10,-6V62H14z" fill="#e8c77e" stroke="#a8742f" stroke-width="2"/><path d="M32,34l10,-6V62H32z" fill="#e8c77e" stroke="#a8742f" stroke-width="2"/><rect x="2" y="62" width="56" height="10" rx="4" fill="#d9ab5a" stroke="#a8742f" stroke-width="2"/></svg>'; return d; };
// Five angklungs that can be played.
function angklung(ctx, onNada) {
  const b = {};
  const node = el('div', { class: 'akl-lima' }, [1, 2, 3, 5, 6].map((n) => { b[n] = el('button', { class: 'akl-satu', type: 'button' }, gambar(), el('b', null, n), el('small', null, NAMA[n])); return onTap(b[n], () => { goyang(n); onNada?.(n); }); }));
  const goyang = (n) => { bunyi(ctx, n); if (!b[n]) return; b[n].classList.remove('bunyi'); requestAnimationFrame(() => b[n].classList.add('bunyi')); };
  return { node, goyang };
}
const kotak = (isi, cls = '') => el('span', { class: `akl-nada ${cls}` }, isi);
const daftar = (nama, isi) => el('div', { class: 'akl-daftar' }, el('b', null, nama), '=', isi.map((n) => (n instanceof Node ? n : kotak(n))));
const SETIAP = (d) => ulangi(`UNTUK SETIAP {nada} DALAM {${d}}`, 't|BUNYIKAN {nada}');
const M = (d) => `u|mainkan({${d}})`;

// Boxes for the notes, four by four; the song is entered with the angklungs.
function strip(banyak) {
  const k = Array.from({ length: banyak }, () => kotak(''));
  const node = el('div', { class: 'akl-strip' }, Array.from({ length: Math.ceil(banyak / 4) }, (_, i) => el('div', null, k.slice(i * 4, i * 4 + 4))));
  return { node, k };
}
const putar = (node, k, isi, a, selesai, ms = 430) => langkah(node, isi.length, ms, (i) => { k.forEach((x, j) => x.classList.toggle('nyala', j === i)); a.goyang(isi[i]); }, () => { k.forEach((x) => x.classList.remove('nyala')); selesai(); });

const mainkan = ({ teks, atas, lagu, salah, ok }) => (wrap, ctx, next) => {
  const pesan = kabar(), isi = [], s = strip(lagu.length);
  let kunci = false;
  const a = angklung(ctx, (n) => { if (kunci || isi.length === lagu.length) return; s.k[isi.length].textContent = n; s.k[isi.length].classList.remove('salah'); isi.push(n); pesan.hapus(); cek.disabled = isi.length < lagu.length; });
  const hapus = button('⌫ Hapus satu', () => { if (kunci || !isi.length) return; isi.pop(); s.k[isi.length].textContent = ''; s.k[isi.length].classList.remove('salah'); cek.disabled = true; ctx.sound.tap(); });
  const cek = button('Periksa dan putar', () => {
    if (cek.disabled || kunci) return;
    const i = lagu.findIndex((n, x) => isi[x] !== n);
    if (i >= 0) { ctx.mistake(); s.k.slice(i).forEach((x, j) => { if (j) x.textContent = ''; else x.classList.add('salah'); }); isi.length = i; cek.disabled = true; pesan.salah(`Nada ke-${i + 1} belum tepat. ${salah} Lanjutkan mulai dari nada itu.`); return; }
    kunci = true; tombol.remove(); pesan.ok(ok);
    putar(s.node, s.k, lagu, a, () => next(1200));
  }, 'primary');
  cek.disabled = true;
  const tombol = el('div', { class: 'sd-opsi' }, hapus, cek);
  wrap.append(tanya(teks), atas(), s.node, a.node, tombol, pesan.node);
};
const DUA = () => panel('Dua daftar nada', daftar('sapa', SAPA), daftar('ayun', AYUN));
const TIGA = () => panel('Tiga daftar nada', daftar('sapa', SAPA), daftar('ayun', AYUN), daftar('pulang', PULANG));
const PROG2 = () => program([ulangi('ULANGI {2} KALI', SETIAP('sapa')), ulangi('ULANGI {2} KALI', SETIAP('ayun'))], { judul: 'Program' }).node;
const PROSEDUR = () => program([fungsi('PROSEDUR mainkan({daftar})', SETIAP('daftar'))], { judul: 'Kartu prosedur', nomor: false }).node;
const BAMBU = () => program([ulangi('ULANGI {2} KALI', M('sapa')), ulangi('ULANGI {2} KALI', M('ayun')), M('sapa'), M('pulang')], { judul: 'Lagu Bambu Bernyanyi' }).node;
const L3 = ['sapa', 'sapa', 'ayun', 'ayun', 'sapa', 'pulang'], ISI = { sapa: SAPA, ayun: AYUN, pulang: PULANG }, LAGU3 = L3.flatMap((d) => ISI[d]);
const LILIS = [RIANG, RIANG, RIANG, TURUN, TURUN, RIANG].flat();
const deret = (isi) => { const s = strip(isi.length); isi.forEach((n, i) => { s.k[i].textContent = n; }); return s; };
// Play a finished song after the blanks are right.
const dengar = (lagu) => (a, selesai, ctx) => { const s = deret(lagu), k = angklung(ctx); (a.node ?? a).replaceChildren(kolom(s.node, k.node)); putar(s.node, s.k, lagu, k, () => selesai(1000), 380); };

// Free composition: two lists and a short program.
const PILIH = [1, 2, 3, 5, 6, 0], NM = ['loncat', 'tidur'];
const kartuLagu = NM.flatMap((n) => [M(n), `u|ULANGI {2} KALI mainkan({${n}})`, `u|ULANGI {3} KALI mainkan({${n}})`]);
const kali = (c) => Number(c.match(/\{(\d)\}/)?.[1] ?? 1), nm = (c) => NM.find((n) => c.includes(n));
const susun = (prog, d) => prog.flatMap((c) => Array.from({ length: kali(c) }, () => d[nm(c)]).flat());
function perancang(ctx, maks, onUbah) {
  const d = { loncat: [1, 3, 5, 3], tidur: [2, 1, 0, 0] };
  let mati = false;
  const baris = NM.map((n) => daftar(n, d[n].map((v, i) => { const k = el('button', { class: 'akl-nada ketuk', type: 'button' }, v); return onTap(k, () => { if (mati) return; d[n][i] = PILIH[(PILIH.indexOf(d[n][i]) + 1) % PILIH.length]; k.textContent = d[n][i]; bunyi(ctx, d[n][i]); onUbah?.(); }); })));
  const w = tulisProgram({ palet: kartuLagu, maks, judul: 'Program lagu', sound: ctx.sound, onUbah });
  return { d, w, node: dua(kolom(panel('Daftar nada', baris, el('small', null, 'Ketuk kotak untuk mengganti nadanya. Angka 0 berarti diam satu ketukan.')), w.kartu), w.node), kunci() { mati = true; w.kunci(); } };
}
const cekProgram = (w, d) => (!w.isi.length ? 'Programnya masih kosong. Ketuk kartu untuk mengisinya.' : !w.isi.some((c) => kali(c) > 1) ? 'Pakailah ULANGI paling sedikit satu kali.' : susun(w.isi, d).every((n) => !n) ? 'Lagumu belum memiliki bunyi. Isi daftar nadanya.' : '');
function tulisLagu(wrap, ctx, next) {
  const pesan = kabar(), p = tanya('Tulis lagumu sendiri. Isi kedua daftar nada, lalu susun programnya. Pakailah ULANGI paling sedikit satu kali.'), r = perancang(ctx, 5, () => pesan.hapus());
  const b = button('Laguku siap', () => {
    if (b.disabled) return;
    const m = cekProgram(r.w, r.d);
    if (m) { pesan.info(m); return; }
    b.disabled = true; b.remove(); r.kunci();
    const lagu = susun(r.w.isi, r.d), h = lagu.length;
    p.textContent = 'Hitung banyak ketukan lagumu tanpa memutarnya. Setiap daftar berisi 4 ketukan, termasuk ketukan diam.';
    let beres = false;
    const o = el('div', { class: 'sd-opsi' }, [...new Set([h, h + 4, Math.max(4, h - 4), r.w.isi.length * 4])].sort((x, y) => x - y).map((n) => button(`${n} ketukan`, () => {
      if (beres) return;
      if (n !== h) { ctx.mistake(); pesan.salah('Hitung dulu berapa kali daftar dimainkan, lalu kalikan dengan 4.'); return; }
      beres = true; ctx.sound.good();
      wrap.replaceChildren();
      const s = deret(lagu), a = angklung(ctx), ps = kabar(), lagi = button('▶ Putar lagi', () => { if (lagi.main) return; lagi.main = true; putar(s.node, s.k, lagu, a, () => { lagi.main = false; }); }), sls = button('Selesai', () => { if (sls.disabled) return; sls.disabled = true; next(300); }, 'primary');
      wrap.append(tanya('Benar. Dengarkan lagumu, lalu mainkan bersama temanmu dengan angklung, gelas, atau suara.'), s.node, a.node, el('div', { class: 'sd-opsi' }, lagi, sls), ps.node);
      lagi.main = true; putar(s.node, s.k, lagu, a, () => { lagi.main = false; });
    })));
    wrap.insertBefore(o, pesan.node);
  }, 'primary');
  wrap.append(p, r.node, b, pesan.node);
}

const kiriman = duaTim('angklung', {
  sembunyi(wrap, t) {
    const pesan = kabar(), r = perancang(t.ctx, 3, () => pesan.hapus());
    wrap.append(tanya(`${t.a}, tulis lagu pendek untuk dikirim. ${t.b} tidak boleh mendengarkan dulu.`), r.node, button('Kirim lagu kami', () => { const m = cekProgram(r.w, r.d) || (susun(r.w.isi, r.d).length > 24 ? 'Lagunya terlalu panjang. Buatlah paling banyak 24 ketukan.' : ''); if (m) { pesan.info(m); return; } t.siap({ prog: r.w.isi.slice(), d: { ...r.d } }); }, 'primary'), pesan.node);
  },
  tebak(wrap, t) {
    const { prog, d } = t.rahasia, penuh = susun(prog, d), lagu = penuh.filter(Boolean), s = strip(lagu.length), isi = [];
    let salah = 0, sudah = false;
    const a = angklung(t.ctx, (n) => {
      if (sudah) return;
      if (n !== lagu[isi.length]) { salah++; s.k[isi.length].classList.add('salah'); hitung.textContent = `Nada yang salah: ${salah}`; return; }
      s.k[isi.length].classList.remove('salah'); s.k[isi.length].textContent = n; isi.push(n);
      if (isi.length < lagu.length) return;
      sudah = true;
      const x = deret(penuh); s.node.replaceWith(x.node);
      putar(x.node, x.k, penuh, a, () => t.selesai(Math.max(1, 5 - salah), salah ? `Lagunya selesai dimainkan dengan ${salah} nada yang salah.` : 'Seluruh lagu dimainkan tanpa salah.'));
    });
    const hitung = el('small', { class: 'akl-hitung' }, 'Nada yang salah: 0');
    wrap.append(tanya(`${t.b}, baca program ini, lalu mainkan lagunya dengan angklung. Lewati angka 0 karena itu tanda diam. Makin sedikit nada yang salah, makin banyak poinnya.`), dua(panel('Daftar nada', NM.map((n) => daftar(n, d[n]))), program(prog, { judul: 'Program lagu' }).node), s.node, a.node, hitung);
  },
});

export default {
  id: 'sdl-58-angklung',
  title: 'Angklung Berprogram',
  topic: 'Lagu sebagai daftar nada',
  jenjang: 'sd-lanjut', age: '10–12 tahun', icon: '🎵',
  source: null,
  rounds: 5, maxPlayers: 4,
  goal: 'Memainkan lagu dari program dan meringkas bagian yang berulang.',
  extraModes: [{ id: 'lagu-kiriman', icon: '💌', label: 'Lagu Kiriman', desc: 'Satu tim menulis program lagu. Tim lain memainkannya dengan tombol nada, lalu layar memeriksa urutannya.', create: kiriman }],
  create: ronde('sl angklung', [
    tahap(mainkan({ teks: 'Setiap angklung hanya memiliki satu nada. Jalankan program itu dengan mengetuk angklung sesuai urutan nadanya.', atas: () => dua(panel('Daftar nada', daftar('sapa', SAPA)), program([SETIAP('sapa')], { judul: 'Program' }).node), lagu: SAPA, salah: 'Baca daftar sapa dari kiri ke kanan.', ok: 'Benar. Program membaca daftar dari kiri ke kanan.' }),
      uji(() => { const n = dua(DUA(), program([SETIAP('sapa')], { judul: 'Program' }).node); n.ganti = () => n.lastElementChild.replaceWith(program([SETIAP('ayun')], { judul: 'Program' }).node); return n; }, (a) => [
        { teks: 'Berapa kali perintah BUNYIKAN dijalankan?', opsi: [1, 4, 5], benar: 4, salah: 'Perintah itu dijalankan satu kali untuk setiap isi daftar.', ok: 'Benar. Daftar sapa berisi 4 nada.' },
        { teks: 'Ada lima angklung, yaitu 1, 2, 3, 5, dan 6. Pemegang nada mana yang tidak berbunyi?', opsi: [1, 5, 6], benar: 6, salah: 'Cari angka yang tidak ada dalam daftar sapa.', ok: 'Benar. Angka 6 tidak ada dalam daftar sapa.' },
        { teks: 'Sekarang program memakai daftar ayun. Berapa kali pemegang nada 5 berbunyi?', opsi: [1, 2, 4], benar: 2, salah: 'Hitung angka 5 dalam daftar ayun.', ok: 'Benar. Angka 5 muncul dua kali.', mulai: () => a.ganti() }])),
    tahap(mainkan({ teks: 'Program ini mengulang setiap daftar. Mainkan seluruh lagunya dengan angklung.', atas: () => dua(PROG2(), DUA()), lagu: [SAPA, SAPA, AYUN, AYUN].flat(), salah: 'Setiap daftar dimainkan 2 kali, mulai dari sapa.', ok: 'Benar. Dengarkan lagunya.' }),
      lengkapi({ teks: 'Lengkapi hitungannya. Bandingkan banyak angka yang ditulis tanpa ULANGI dan dengan ULANGI.', adegan: () => dua(PROG2(), kolom(DUA(), tabel(null, [['Banyak bunyi seluruh lagu', '?0'], ['Banyak bunyi nada 5', '?1'], ['Angka yang ditulis tanpa ULANGI', '?2'], ['Angka yang ditulis dengan ULANGI', '?3']]).node)), opsi: [3, 4, 6, 8, 12, 16], jawab: { 0: 16, 1: 6, 2: 16, 3: 8 }, salah: 'Setiap daftar berisi 4 nada dan dimainkan 2 kali. Hitung juga angka 5 pada kedua daftar.', ok: 'Benar. ULANGI membuat lagu yang panjang dapat ditulis dengan singkat.' })),
    tahap(lengkapi({ teks: 'Prosedur mainkan membunyikan semua nada dalam daftar yang diberikan. Isi daftar yang dimainkan pada lagu ini secara berurutan.', adegan: () => dua(kolom(PROSEDUR(), TIGA()), BAMBU(), panel('Urutan daftar', el('div', { class: 'akl-urut' }, L3.map((_, i) => el('span', null, i + 1, '. ', lubang(i)))))), opsi: ['sapa', 'ayun', 'pulang'], jawab: Object.fromEntries(L3.map((d, i) => [i, d])), salah: 'Baris di dalam ULANGI dijalankan 2 kali sebelum program pindah ke bawahnya.', ok: 'Benar. Dengarkan lagu Bambu Bernyanyi.', sesudah: dengar(LAGU3), tombol: 'Periksa dan putar' }),
      uji(() => dua(TIGA(), BAMBU()), [
        { teks: 'Berapa kali prosedur mainkan dipanggil?', opsi: [3, 4, 6], benar: 6, salah: 'Hitung juga panggilan yang diulang.', ok: 'Benar. 2 + 2 + 1 + 1 = 6 kali.' },
        { teks: 'Berapa banyak bunyi dalam lagu itu?', opsi: [12, 20, 24], benar: 24, salah: 'Setiap panggilan membunyikan 4 nada.', ok: 'Benar. 6 × 4 = 24 bunyi.' },
        { teks: 'Nada mana yang paling sering berbunyi?', opsi: [1, 3, 5], benar: 5, salah: 'Hitung nada itu pada setiap daftar, lalu kalikan dengan banyak panggilannya.', ok: 'Benar. Nada 5 berbunyi 7 kali.' }])),
    tahap(lengkapi({ teks: 'Lilis menulis lagu sebagai satu deretan panjang. Lagu itu dapat disusun dari dua daftar pendek. Isi nada kedua daftar itu.', adegan: () => kolom(panel('Lagu Lilis', deret(LILIS).node), panel('Dua daftar nada', daftar('riang', [0, 1, 2, 3].map((i) => lubang(`r${i}`))), daftar('turun', [0, 1, 2, 3].map((i) => lubang(`t${i}`))))), opsi: [1, 2, 3, 5, 6], jawab: Object.fromEntries([...RIANG.map((n, i) => [`r${i}`, n]), ...TURUN.map((n, i) => [`t${i}`, n])]), salah: 'Daftar riang adalah bagian yang membuka lagu. Daftar turun adalah bagian lain yang juga berulang.', ok: 'Benar. Lagu Lilis hanya memiliki dua bagian yang berbeda.' }),
      lengkapi({ teks: 'Lengkapi program ringkas supaya menghasilkan lagu yang sama.', adegan: () => kolom(panel('Lagu Lilis', deret(LILIS).node), dua(panel('Dua daftar nada', daftar('riang', RIANG), daftar('turun', TURUN)), program([ulangi('ULANGI {?0} KALI', 'u|mainkan({?1})'), ulangi('ULANGI {?2} KALI', 'u|mainkan({?3})'), 'u|mainkan({?4})'], { judul: 'Program ringkas' }).node)), opsi: { 0: [1, 2, 3, 4], 1: ['riang', 'turun'], 2: [1, 2, 3, 4], 3: ['riang', 'turun'], 4: ['riang', 'turun'] }, jawab: { 0: 3, 1: 'riang', 2: 2, 3: 'turun', 4: 'riang' }, salah: 'Hitung berapa kali setiap bagian muncul berturut-turut dari awal lagu.', ok: 'Benar. Dengarkan hasil program ringkasmu.', sesudah: dengar(LILIS), tombol: 'Periksa dan putar' }),
      uji(() => dua(panel('Lagu Lilis', deret(LILIS).node), panel('Dua daftar nada', daftar('riang', RIANG), daftar('turun', TURUN))), [{ teks: 'Lilis menulis 24 angka. Berapa angka yang dimuat kedua daftar itu?', opsi: [4, 8, 12], benar: 8, salah: 'Setiap daftar memuat 4 angka.', ok: 'Benar. Bagian yang berulang cukup ditulis satu kali.' }])),
    tulisLagu,
  ]),
};
