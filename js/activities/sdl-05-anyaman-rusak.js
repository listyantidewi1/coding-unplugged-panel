// Anyaman yang Rusak — SD Lanjut, deteksi dan koreksi kesalahan data. Bu Siti
// protects a woven pattern in three ways: one guard square (parity), sending
// it three times (majority), and a guard row plus guard column. The round
// ends with a table that compares the extra squares and what each way can do.

import { acak, button, dua, el, kabar, kolom, lengkapi, lubang, onTap, orang, panel, pas, pilihSemua, ronde, shake, tabel, tahap, tanya, ucap, uji } from './sdl-kit.js';

const angka = (s) => [...s].map(Number);
const gelap = (l) => l.reduce((a, b) => a + (b ?? 0), 0);
// The motif with a guard column and a guard row.
export function denganPenjaga(motif) {
  const baris = motif.map((b) => [...b, gelap(b) % 2]);
  return [...baris, baris[0].map((_, k) => gelap(baris.map((b) => b[k])) % 2)];
}
const PITA = { P: '1101000', Q: '0100100', R: '1110110' };
const TIBA = ['01101101', '10010011', '11100000', '00110000'];
const TIGA = ['1011101', '1001100', '1001001'], BENAR = '1001101';
const TIKAR_A = ['101100', '011001', '110011', '001010'].map(angka);
const TIKAR_B = ['0110101', '1101001', '0111011', '1001000', '0001111'].map(angka);
const siti = () => orang('Bu Siti', 'ibu_hijab', { baju: '#4b5563', warna: '#7b2d9b' }), rosna = () => orang('Bu Rosna', 'ibu', { baju: '#2a9d8f' });

// A woven piece. Squares hold 1 (dark), 0 (light) or null (still empty).
// jaga(r, c) marks the guard squares, onKetuk(r, c) makes squares buttons.
function anyam(isi, { jaga = () => false, onKetuk, bolehKetuk = () => true, nomor = false, tepi = false, hitung = false, onTepi, kecil = false } = {}) {
  const v = isi.map((b) => b.slice()), R = v.length, C = v[0].length;
  const nama = (k, n) => (tepi && k === n - 1 ? 'penjaga' : k + 1);
  const sel = v.map((b, r) => b.map((_, c) => { const bisa = onKetuk && bolehKetuk(r, c); const x = el(bisa ? 'button' : 'span', { class: `ayt-sel ${jaga(r, c) ? 'jaga' : ''}`, type: bisa ? 'button' : null, 'aria-label': bisa ? `baris ${r + 1} kolom ${c + 1}` : null }); return bisa ? onTap(x, () => onKetuk(r, c, api)) : x; }));
  const label = (jenis, k, n) => { const x = el(onTepi ? 'button' : 'span', { class: `ayt-nomor ${nama(k, n) === 'penjaga' ? 'p' : ''}`, type: onTepi ? 'button' : null, 'data-tepi': `${jenis}${k}`, 'aria-label': onTepi ? `${jenis} ${nama(k, n)}` : null }, nama(k, n)); return onTepi ? onTap(x, () => onTepi(jenis, k, x)) : x; };
  const jmlB = v.map(() => el('span', { class: 'ayt-jumlah' })), jmlK = v[0].map(() => el('span', { class: 'ayt-jumlah' }));
  const gambar = () => {
    sel.forEach((b, r) => b.forEach((x, c) => { x.classList.toggle('gelap', v[r][c] === 1); x.classList.toggle('kosong', v[r][c] === null); }));
    const tulis = (x, l) => { const n = gelap(l); x.textContent = hitung ? n : ''; x.classList.toggle('ganjil', Boolean(hitung) && n % 2 === 1); };
    jmlB.forEach((x, r) => tulis(x, v[r])); jmlK.forEach((x, c) => tulis(x, v.map((b) => b[c])));
  };
  const api = {
    v, sel,
    atur(r, c, x) { v[r][c] = x; gambar(); },
    ganti(r, c) { api.atur(r, c, v[r][c] === 1 ? 0 : 1); },
    hitung(on) { hitung = on; gambar(); },
    baris: (r) => gelap(v[r]), kolom: (c) => gelap(v.map((b) => b[c])),
    node: el('div', { class: `ayt ${kecil ? 'kecil' : ''}`, style: { 'grid-template-columns': `${tepi ? 'auto ' : ''}repeat(${C}, auto) auto` } },
      nomor || tepi ? [tepi ? el('span') : null, v[0].map((_, c) => label('kolom', c, C)), el('span')] : null,
      v.map((_, r) => [tepi ? label('baris', r, R) : null, sel[r], jmlB[r]]), tepi ? [el('span'), jmlK, el('span')] : null),
  };
  gambar();
  return api;
}
const pita = (s, o = {}) => anyam([angka(s)], { jaga: (_, c) => c === 7, ...o });
const bantuan = (...papan) => { let on = false; const b = button('🔢 Tampilkan banyak kotak gelap', () => { on = !on; b.textContent = on ? '🔢 Sembunyikan banyak kotak gelap' : '🔢 Tampilkan banyak kotak gelap'; papan.forEach((p) => p.hitung(on)); }); return b; };
const tujuan = (r, c, nR = 5, nK = 7) => `${r === nR - 1 ? 'baris penjaga' : `baris ${r + 1}`}, ${c === nK - 1 ? 'kolom penjaga' : `kolom ${c + 1}`}`;

// Colour the empty squares. benar(r, c) is the right colour; every tap switches a square.
const warnai = ({ teks, papan, benar, salah, ok, scene, bantu = true, jeda = 3000 }) => (wrap, ctx, next) => {
  const pesan = kabar();
  let beres = false;
  const P = papan((r, c, x) => { if (beres) return; x.sel[r][c].classList.remove('salah'); x.ganti(r, c); ctx.sound.tap(); pesan.hapus(); cek.disabled = P.some((p) => p.v.flat().includes(null)); });
  const cek = button('Periksa', () => {
    if (cek.disabled || beres) return;
    const keliru = P.flatMap((p, i) => p.v.flatMap((b, r) => b.map((x, c) => (x === benar(i, r, c) ? null : [i, r, c])).filter(Boolean)));
    if (keliru.length) { ctx.mistake(); keliru.forEach(([i, r, c]) => { P[i].sel[r][c].classList.add('salah'); shake(P[i].sel[r][c]); }); pesan.salah(salah); return; }
    beres = true; P.forEach((p) => p.hitung(bantu)); tolong?.remove(); cek.remove(); pesan.ok(ok); next(jeda);
  }, 'primary');
  cek.disabled = true;
  const tolong = bantu ? bantuan(...P) : null;
  const alat = el('div', { class: 'row' }, tolong, cek);
  wrap.append(tanya(teks), scene(P.map((p) => p.node), alat), scene.length > 1 ? '' : alat, pesan.node);
};

// Find the one broken square: first the odd row, then the odd column, then the square.
const cariRusak = (wrap, ctx, next) => {
  const pesan = kabar(), dapat = {};
  let beres = false;
  const p = tanya('');
  const arah = () => { p.textContent = dapat.baris === undefined || dapat.kolom === undefined ? 'Tikar B tiba dengan satu kotak yang rusak. Hitung kotak gelapnya, lalu ketuk nomor baris yang ganjil dan nomor kolom yang ganjil.' : 'Kotak yang rusak terletak di persilangan baris ganjil dan kolom ganjil. Ketuk kotak itu.'; };
  const a = anyam(TIKAR_B, {
    tepi: true, jaga: (r, c) => r === 4 || c === 6,
    onTepi(jenis, k, x) {
      if (beres || dapat[jenis] !== undefined) return;
      const n = a[jenis](k), nama = x.textContent === 'penjaga' ? `${jenis} penjaga` : `${jenis} ${k + 1}`, awal = nama[0].toUpperCase() + nama.slice(1);
      if (n % 2 === 0) { ctx.mistake(); shake(x); pesan.salah(`${awal} memiliki ${n} kotak gelap. Banyaknya genap.`); return; }
      dapat[jenis] = k; ctx.sound.good(); x.classList.add('pilih');
      a.sel.forEach((b, r) => b.forEach((s, c) => { if ((jenis === 'baris' ? r : c) === k) s.classList.add('sorot'); }));
      pesan.ok(`Benar. ${awal} memiliki ${n} kotak gelap. Banyaknya ganjil.`); arah();
    },
    onKetuk(r, c) {
      if (beres) return;
      if (dapat.baris === undefined || dapat.kolom === undefined) { pesan.info('Cari baris ganjil dan kolom ganjil lebih dulu. Ketuk nomornya di tepi tikar.'); return; }
      if (r !== dapat.baris || c !== dapat.kolom) { ctx.mistake(); shake(a.sel[r][c]); pesan.salah(`Kotak itu terletak di ${tujuan(r, c)}. Cari kotak yang berada di baris ganjil dan kolom ganjil sekaligus.`); return; }
      beres = true; a.sel[r][c].classList.add('ketemu'); a.hitung(true); tolong.remove();
      pesan.ok('Tepat! Kotak yang rusak terletak di baris 3 kolom 2.'); next(3000);
    },
  });
  const tolong = bantuan(a);
  arah();
  wrap.append(p, dua(panel('Tikar B', a.node), el('div', { class: 'row' }, tolong)), pesan.node);
};

// A strip that children may break themselves.
const cobaRusak = (ctx) => {
  const ket = el('b', { class: 'ayt-ket' });
  const tulis = (x) => { const n = x.baris(0); ket.textContent = `Banyak kotak gelap: ${n} (${n % 2 ? 'ganjil, jadi kerusakan diketahui' : 'genap, jadi pita tampak utuh'})`; };
  const x = pita('10110010', { onKetuk: (r, c, a) => { a.ganti(r, c); a.sel[r][c].classList.toggle('ubah'); ctx.sound.tap(); tulis(a); } });
  tulis(x);
  return panel('Pita percobaan', x.node, ket);
};

// ---------- extra modes ----------
const CARA = [
  { nama: 'Cara 1', ket: 'satu kotak penjaga', tambah: 1 },
  { nama: 'Cara 2', ket: 'mengirim tiga kali', tambah: 24 },
  { nama: 'Cara 3', ket: 'penjaga baris dan kolom', tambah: 8 },
];
// What is sent for a 3 × 4 motif: a list of woven pieces.
const kiriman = (motif, cara) => (cara === 0 ? [[...motif.map((b) => [...b]), [gelap(motif.flat()) % 2]]] : cara === 1 ? [0, 1, 2].map(() => motif.map((b) => [...b])) : [denganPenjaga(motif)]);

const kirimanSendiri = (root, ctx) => {
  const wrap = el('div', { class: 'act pk sl anyaman-rusak' });
  root.append(wrap); pas(wrap);
  const catat = CARA.map(() => ({ kirim: 0, temu: 0 }));
  let giliran = 0;
  const rekap = () => tabel(['Cara', 'Kotak tambahan', 'Kiriman', 'Kotak rusak ditemukan'], CARA.map((c, i) => [`${c.nama}: ${c.ket}`, c.tambah, `${catat[i].kirim} kali`, `${catat[i].temu} kali`]), 'kecil').node;
  function susun() {
    const a = `Tim ${giliran % 2 + 1}`, b = `Tim ${(giliran + 1) % 2 + 1}`;
    const m = anyam([0, 1, 2].map(() => [0, 0, 0, 0]), { onKetuk: (r, c, x) => { x.ganti(r, c); ctx.sound.tap(); } });
    wrap.replaceChildren(
      tanya(`${a}, ketuk kotak untuk menyusun motif, lalu pilih cara menjaganya. Layar akan merusak satu kotak. ${b}, jangan melihat layar dulu.`),
      dua(kolom(m.node, button('🎲 Motif acak', () => { m.v.forEach((x, r) => x.forEach((_, c) => m.atur(r, c, acak.int(0, 1)))); ctx.sound.tap(); })), el('div', { class: 'ayt-cara' }, CARA.map((c, i) => button(`${c.nama}: ${c.ket}`, () => tirai(m.v.map((x) => x.slice()), i, a, b))))),
      rekap());
  }
  function tirai(motif, cara, a, b) {
    ctx.sound.hop();
    wrap.replaceChildren(el('div', { class: 'pk-tirai' }, '📦'), tanya(`Motif ${a} sudah dikirim dengan ${CARA[cara].nama}, dan satu kotaknya rusak. ${b}, sekarang kalian boleh melihat layar.`), button(`${b} siap memeriksa`, () => periksa(motif, cara, b), 'primary'));
  }
  function periksa(motif, cara, b) {
    const isi = kiriman(motif, cara), semua = isi.flatMap((k, i) => k.flatMap((x, r) => x.map((_, c) => [i, r, c]))), rusak = acak.pick(semua), pesan = kabar();
    isi[rusak[0]][rusak[1]][rusak[2]] ^= 1;
    let beres = false;
    const ketuk = (i) => (r, c, x) => {
      if (beres) return;
      beres = true;
      const tepat = String([i, r, c]) === String(rusak);
      catat[cara].kirim++; if (tepat) catat[cara].temu++;
      P[rusak[0]].sel[rusak[1]][rusak[2]].classList.add('ketemu');
      if (!tepat) x.sel[r][c].classList.add('ubah');
      if (cara === 2) P[0].hitung(true);
      const sebab = ['Dengan Cara 1, kalian hanya tahu bahwa ada kotak yang rusak. Letaknya harus ditebak.', 'Kotak yang rusak berbeda dari kotak yang sama pada dua kiriman lainnya.', 'Kotak yang rusak terletak di persilangan baris ganjil dan kolom ganjil.'][cara];
      ctx.sound[tepat ? 'win' : 'bad']();
      (tepat ? pesan.ok : pesan.salah)(`${tepat ? 'Tepat, itu kotak yang rusak.' : 'Bukan itu. Pilihan kalian bertanda jingga, dan kotak yang rusak bertanda merah.'} ${sebab}`);
      wrap.querySelector('.ayt-alat')?.remove();
      wrap.append(rekap(), button('🔁 Tukar peran', () => { giliran++; susun(); }, 'primary'));
      wrap.scrollTop = 0;
    };
    const P = isi.map((k, i) => (cara === 0 ? satuPenjaga(k, ketuk(i)) : anyam(k, { onKetuk: ketuk(i), tepi: cara === 2, jaga: (r, c) => cara === 2 && (r === 3 || c === 4) })));
    const teks = ['Ada satu kotak yang rusak. Hanya ada satu kotak penjaga, yaitu kotak yang terpisah.', 'Motif yang sama dikirim tiga kali. Satu kotak pada salah satu kiriman rusak.', 'Ada satu kotak yang rusak. Periksa banyak kotak gelap pada setiap baris dan kolom.'][cara];
    wrap.replaceChildren(tanya(`${teks} ${b}, kalian hanya boleh mengetuk satu kali. Ketuk kotak yang rusak.`), pesan.node, dua(P.map((p, i) => (cara === 1 ? panel(`Kiriman ${i + 1}`, p.node) : p.node))), cara === 2 ? el('div', { class: 'row ayt-alat' }, bantuan(...P)) : '');
  }
  susun();
};
// Cara 1 for a mat: the motif and one separate guard square.
function satuPenjaga(k, onKetuk) {
  const m = anyam(k.slice(0, 3), { onKetuk }), j = anyam([k[3]], { jaga: () => true, onKetuk: (r, c, x) => onKetuk(3, 0, { sel: [, , , x.sel[0]] }) });
  return { sel: [...m.sel, j.sel[0]], hitung() {}, node: kolom(m.node, el('div', { class: 'ayt-satu' }, 'penjaga ', j.node)) };
}

const duaRusak = (root, ctx) => {
  const wrap = el('div', { class: 'act pk sl anyaman-rusak' });
  root.append(wrap); pas(wrap);
  let lama = -1;
  function mulai() {
    let cara; do cara = acak.int(0, 2); while (cara === lama && acak.next() < 0.7);
    lama = cara;
    const m7 = Array.from({ length: 7 }, () => acak.int(0, 1));
    const isi = cara === 0 ? [[[...m7, gelap(m7) % 2]]] : cara === 1 ? [0, 1, 2].map(() => [m7.slice()]) : [denganPenjaga([0, 1, 2, 3].map(() => Array.from({ length: 6 }, () => acak.int(0, 1))))];
    const semua = acak.shuffle(isi.flatMap((k, i) => k.flatMap((x, r) => x.map((_, c) => [i, r, c])))), R = semua.slice(0, 2);
    R.forEach(([i, r, c]) => { isi[i][r][c] ^= 1; });
    const P = isi.map((k) => (cara === 2 ? anyam(k, { tepi: true, jaga: (r, c) => r === 4 || c === 6 }) : anyam(k, { jaga: (_, c) => cara === 0 && c === 7, nomor: cara === 1 })));
    const tahu = cara !== 0, samaNomor = cara === 1 && R[0][2] === R[1][2];
    const sebab = cara === 0 ? 'Banyak kotak gelapnya tetap genap, jadi pita itu tampak utuh.'
      : cara === 1 ? (samaNomor ? `Ketiga pita tidak sama. Namun, kedua kerusakan terletak di kotak nomor ${R[0][2] + 1}, jadi warna terbanyak justru salah.` : 'Ketiga pita tidak sama, dan warna yang terbanyak masih menunjukkan pola yang benar.')
        : `${R[0][1] === R[1][1] ? 'Dua kolom menjadi ganjil, tetapi barisnya tidak diketahui.' : R[0][2] === R[1][2] ? 'Dua baris menjadi ganjil, tetapi kolomnya tidak diketahui.' : 'Dua baris dan dua kolom menjadi ganjil, jadi letak kedua kotak itu belum pasti.'}`;
    const alat = cara === 1 ? '' : el('div', { class: 'row' }, bantuan(...P));
    wrap.replaceChildren();
    uji(() => kolom(P.map((p, i) => (cara === 1 ? el('div', { class: 'ayt-satu' }, `Pita ${i + 1} `, p.node) : p.node)), alat), [{ teks: `Layar merusak dua kotak pada kiriman dengan ${CARA[cara].nama}, yaitu ${CARA[cara].ket}. Dapatkah Bu Rosna mengetahui bahwa kiriman itu rusak?`, opsi: ['Ya, kerusakannya diketahui', 'Tidak, kiriman itu tampak utuh'], benar: tahu ? 'Ya, kerusakannya diketahui' : 'Tidak, kiriman itu tampak utuh', salah: cara === 1 ? 'Bandingkan ketiga pita kotak demi kotak.' : 'Hitung kotak gelapnya. Apakah ada yang ganjil?', ok: `Benar. ${sebab}`, sesudah: () => R.forEach(([i, r, c]) => P[i].sel[r][c].classList.add('ketemu')) }], 200)(wrap, ctx, () => { ctx.sound.good(); wrap.append(button('Kiriman berikutnya', mulai, 'primary')); });
  }
  mulai();
};

// ---------- the four questions ----------
const contoh = () => el('div', { class: 'ayt-contoh' }, el('b', null, 'Contoh'), [['10110010', 'Motifnya memiliki 4 kotak gelap. Kotak penjaganya terang.'], ['01100101', 'Motifnya memiliki 3 kotak gelap. Kotak penjaganya gelap.']].map(([p, t]) => el('div', null, pita(p, { kecil: true }).node, el('span', null, t))));
const tigaPita = () => el('div', { class: 'ayt-tiga' }, TIGA.map((p, i) => el('div', { class: 'ayt-satu' }, `Pita ${i + 1} `, anyam([angka(p)], { nomor: !i }).node)));
const banding = (isi) => tabel(['Cara', 'Kotak tambahan', 'Tahu bahwa ada satu kotak yang rusak', 'Tahu letak kotak yang rusak'], [['Cara 1: satu kotak penjaga', 1, 'ya', 'tidak'], ['Cara 2: mengirim tiga kali', 48, 'ya', 'ya'], ['Cara 3: penjaga baris dan kolom', 11, 'ya', 'ya']].map((b, r) => (isi ? b : [b[0], `?t${r}`, `?r${r}`, `?l${r}`])), 'ayt-banding');

export default {
  id: 'sdl-05-anyaman-rusak',
  title: 'Anyaman yang Rusak',
  topic: 'Deteksi dan koreksi kesalahan data',
  jenjang: 'sd-lanjut',
  age: '10–12 tahun',
  icon: '🧺',
  source: { name: 'aktivitas Card Flip Magic dalam buku CS Unplugged karya Tim Bell, Ian H. Witten, dan Mike Fellows', url: 'https://www.csunplugged.org/en/topics/error-detection-and-correction/' },
  rounds: 4,
  maxPlayers: 4,
  goal: 'Murid mencoba tiga cara untuk menjaga pola anyaman, menemukan kotak yang rusak, lalu membandingkan ketiga cara itu.',
  extraModes: [
    { id: 'kirim', icon: '📦', label: 'Kiriman Sendiri', desc: 'Satu tim menyusun motif dan memilih satu dari tiga cara. Layar merusak satu kotak, lalu tim lain mencarinya.', create: kirimanSendiri },
    { id: 'dua-rusak', icon: '💥', label: 'Dua Kotak Rusak', desc: 'Layar merusak dua kotak. Tim memutuskan apakah kerusakan itu masih dapat diketahui.', create: duaRusak },
  ],
  create: ronde('sl anyaman-rusak', [
    tahap(
      warnai({
        teks: 'Bu Siti menambahkan satu kotak penjaga di ujung kanan pita. Banyak kotak gelap pada setiap pita, termasuk kotak penjaga, harus genap. Ketuk kotak penjaga sampai warnanya tepat.',
        papan: (ketuk) => Object.values(PITA).map((p) => anyam([[...angka(p), null]], { jaga: (_, c) => c === 7, bolehKetuk: (_, c) => c === 7, onKetuk: ketuk })),
        benar: (i, _, c) => [...angka(Object.values(PITA)[i]), gelap(angka(Object.values(PITA)[i])) % 2][c],
        scene: (P) => dua(contoh(), el('div', { class: 'ayt-tiga' }, P.map((n, i) => el('div', { class: 'ayt-satu' }, `Pita ${'PQR'[i]} `, n)))),
        salah: 'Hitung kotak gelap pada pita yang ditandai, termasuk kotak penjaganya. Banyaknya harus genap.', ok: 'Benar. Sekarang, setiap pita memiliki kotak gelap yang banyaknya genap.' }),
      lengkapi({ teks: 'Empat pita tiba di rumah Bu Rosna. Pada setiap pita, paling banyak satu kotak yang rusak. Tulis banyak kotak gelapnya, lalu tentukan keadaan pita itu.',
        adegan: () => tabel(['Pita', 'Kotak yang tiba', 'Banyak kotak gelap', 'Keadaan'], TIBA.map((p, i) => [i + 1, pita(p, { kecil: true }).node, `?n${i}`, `?k${i}`])),
        opsi: (i) => (i[0] === 'n' ? [1, 2, 3, 4, 5, 6] : ['rusak', 'tampak utuh']), jawab: Object.fromEntries(TIBA.flatMap((p, i) => { const n = gelap(angka(p)); return [[`n${i}`, n], [`k${i}`, n % 2 ? 'rusak' : 'tampak utuh']]; })),
        salah: (k) => (k.some((x) => x[0] === 'n') ? 'Hitung lagi kotak gelapnya. Kotak penjaga ikut dihitung.' : 'Bu Siti selalu mengirim pita yang banyak kotak gelapnya genap. Apa artinya jika banyaknya ganjil?'), ok: 'Benar. Pita yang banyak kotak gelapnya ganjil pasti rusak.' }),
      uji(() => kolom(ucap(rosna(), 'Pita 1 rusak.'), pita(TIBA[0]).node), [{ teks: 'Pita 1 memiliki 5 kotak gelap, jadi pita itu rusak. Dapatkah Bu Rosna mengetahui kotak mana yang rusak?', opsi: ['Ya, pasti kotak yang pertama', 'Ya, pasti kotak penjaganya', 'Tidak, karena kotak mana pun dapat membuat jumlahnya ganjil'], benar: 'Tidak, karena kotak mana pun dapat membuat jumlahnya ganjil', salah: 'Bayangkan satu kotak yang lain berubah warna. Apakah jumlahnya juga menjadi ganjil?', ok: 'Benar. Ada 8 kemungkinan letak kerusakan.' }], 3000),
      (wrap, ctx, next) => uji(() => cobaRusak(ctx), [{ teks: 'Ketuk kotak pada pita percobaan untuk merusaknya. Jika dua kotak pada sebuah pita rusak, apakah kerusakan itu akan diketahui?', opsi: ['Ya, karena ada dua kotak yang berubah', 'Tidak, karena banyak kotak gelapnya tetap genap'], benar: 'Tidak, karena banyak kotak gelapnya tetap genap', salah: 'Rusaklah dua kotak pada pita percobaan, lalu baca keterangannya.', ok: 'Benar. Itulah sebabnya pita yang genap hanya disebut tampak utuh.' }], 3200)(wrap, ctx, next),
    ),
    tahap(
      pilihSemua({ teks: 'Bu Siti mengirim pita yang sama tiga kali tanpa kotak penjaga. Setiap pita tiba dengan satu kotak yang rusak. Pada nomor berapa saja ketiga pita itu tidak sama?', adegan: tigaPita, opsi: [1, 2, 3, 4, 5, 6, 7], benar: [3, 5, 7], salah: 'Bandingkan ketiga pita dari atas ke bawah untuk setiap nomor kotak.', ok: 'Benar. Ketiga pita tidak sama pada kotak nomor 3, 5, dan 7.' }),
      warnai({
        teks: 'Pada setiap nomor kotak, pilih warna yang muncul paling sering. Ketuk kotak pada pita yang kosong sampai polanya benar.', bantu: false,
        papan: (ketuk) => [anyam([Array(7).fill(null)], { onKetuk: ketuk })], benar: (_, __, c) => Number(BENAR[c]),
        scene: ([n]) => kolom(tigaPita(), el('div', { class: 'ayt-satu hasil' }, 'Pola yang benar ', n)),
        salah: 'Lihat kotak yang ditandai. Warna yang benar muncul pada dua atau tiga pita.', ok: 'Benar. Pola itu dapat diperbaiki tanpa bertanya kepada Bu Siti.' }),
      lengkapi({ teks: 'Hitung biaya cara ini. Satu motif terdiri atas 7 kotak, dan motif itu dikirim tiga kali.', adegan: () => el('div', { class: 'ayt-hitung' }, el('span', null, 'Kotak yang dikirim: ', lubang('a')), el('span', null, 'Kotak tambahan selain motifnya: ', lubang('b'))), opsi: [7, 10, 14, 21, 28], jawab: { a: 21, b: 14 }, salah: 'Kotak yang dikirim adalah 3 × 7. Kurangi dengan 7 kotak motif untuk mendapat kotak tambahannya.', ok: 'Benar. Cara ini memerlukan 14 kotak tambahan hanya untuk 7 kotak motif.' }),
    ),
    tahap(
      warnai({
        teks: 'Isi kolom penjaga, lalu isi baris penjaga. Banyak kotak gelap pada setiap baris dan setiap kolom harus genap.',
        papan: (ketuk) => [anyam([...TIKAR_A.map((b) => [...b, null]), Array(7).fill(null)], { tepi: true, jaga: (r, c) => r === 4 || c === 6, bolehKetuk: (r, c) => r === 4 || c === 6, onKetuk: ketuk })],
        benar: (_, r, c) => denganPenjaga(TIKAR_A)[r][c], scene: ([n], alat) => dua(kolom(ucap(siti(), 'Mengirim tiga kali terlalu boros. Aku akan memakai kolom penjaga dan baris penjaga.'), alat), panel('Tikar A', n)),
        salah: 'Periksa kotak yang ditandai. Hitung kotak gelap pada baris atau kolomnya.', ok: 'Benar. Setiap baris dan setiap kolom memiliki kotak gelap yang banyaknya genap.' }),
      cariRusak,
      uji(() => { const a = anyam(TIKAR_B, { tepi: true, jaga: (r, c) => r === 4 || c === 6, hitung: true }); a.sel[2][1].classList.add('ketemu'); return a.node; }, [{ teks: 'Seharusnya, kotak di baris 3 kolom 2 berwarna apa?', opsi: ['gelap', 'terang'], benar: 'terang', salah: 'Kotak itu berubah warna saat disalin. Warna yang tampak sekarang adalah warna yang keliru.', ok: 'Benar. Jika kotak itu terang, baris 3 dan kolom 2 menjadi genap lagi.' }]),
    ),
    tahap(
      lengkapi({ teks: 'Bu Siti ingin mengirim motif 24 kotak yang terdiri atas 4 baris dan 6 kolom. Lengkapi tabel untuk membandingkan ketiga cara tadi.', adegan: () => banding(false), opsi: (i) => (i[0] === 't' ? [1, 10, 11, 24, 48] : ['ya', 'tidak']), jawab: { t0: 1, r0: 'ya', l0: 'tidak', t1: 48, r1: 'ya', l1: 'ya', t2: 11, r2: 'ya', l2: 'ya' }, salah: (k) => (k[0][0] === 't' ? 'Cara 2 mengirim motifnya dua kali lagi. Cara 3 memerlukan 4 penjaga baris, 6 penjaga kolom, dan 1 kotak pojok.' : 'Ingat pita yang rusak pada soal 1, tiga kiriman pada soal 2, dan Tikar B pada soal 3.'), ok: 'Benar. Sekarang, ketiga cara itu dapat dibandingkan.' }),
      uji(() => banding(true).node, [
        { teks: 'Cara mana yang dapat menunjukkan letak kerusakan dengan kotak tambahan paling sedikit?', opsi: ['Cara 1', 'Cara 2', 'Cara 3'], benar: 'Cara 3', salah: 'Pilih cara yang mengetahui letak kerusakan, lalu bandingkan kotak tambahannya.', ok: 'Benar. Cara 3 hanya memerlukan 11 kotak tambahan, sedangkan Cara 2 memerlukan 48.' },
        { teks: 'Apa yang terjadi jika kotak yang rusak pada Cara 3 adalah kotak penjaga?', opsi: ['Aturan genap tetap menemukannya, dan motifnya tidak rusak', 'Seluruh motif harus dikirim ulang', 'Kerusakan itu tidak dapat diketahui'], benar: 'Aturan genap tetap menemukannya, dan motifnya tidak rusak', salah: 'Kotak penjaga juga termasuk dalam sebuah baris dan sebuah kolom.', ok: 'Benar. Pada komputer, penjaga seperti ini disebut bit paritas.' }], 3200),
    ),
  ]),
};
