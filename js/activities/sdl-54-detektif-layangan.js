// Detektif Layang-Layang — SD Lanjut (10–12 tahun), penalaran dengan tabel logika.
// Children cross out impossible pairs until one owner is left.

import { button, dua, el, kabar, kepala, kolom, lengkapi, onTap, panel, ronde, tabel, tahap, tanya, uji } from './sdl-kit.js';

const ANAK = [['Asep', 'anak_l'], ['Tiur', 'anak_p'], ['Wening', 'anak_hijab'], ['Lukas', 'anak_l']], NAMA = ANAK.map((a) => a[0]);
const WARNA = ['merah', 'biru', 'kuning', 'hijau'], HEX = { merah: '#e15759', biru: '#4f86c6', kuning: '#f2b632', hijau: '#59a14f' };
const svg = (w, h, html) => { const d = el('span', { class: 'lgk-svg' }); d.innerHTML = `<svg viewBox="0 0 ${w} ${h}">${html}</svg>`; return d; };
const HIAS = { merah: '<path d="M10,24H38M6,34H42" stroke="#fff" stroke-width="5"/>', biru: '<path d="M24,17l3,7h7l-6,5 2,8-6-5-6,5 2-8-6-5h7z" fill="#fff"/>', kuning: '<g fill="#fff"><circle cx="24" cy="20" r="3"/><circle cx="17" cy="31" r="3"/><circle cx="31" cy="31" r="3"/><circle cx="24" cy="42" r="3"/></g>', hijau: '' };
const layangan = (w) => svg(48, 62, `<path d="M24,2L45,30L24,60L3,30Z" fill="${HEX[w]}" stroke="#334155" stroke-width="2"/>${HIAS[w]}<path d="M24,2V60M3,30H45" stroke="#334155" stroke-width="1.2" opacity=".6"/>`);
const gulungan = (w) => svg(48, 52, `<rect x="8" y="10" width="32" height="32" rx="3" fill="${HEX[w]}"/><path d="M9,18L39,22M9,26L39,30M9,34L39,38" stroke="#fff" stroke-width="1.6" opacity=".7"/><rect x="4" y="4" width="40" height="8" rx="3" fill="#c58b4e" stroke="#7a4d1f"/><rect x="4" y="40" width="40" height="8" rx="3" fill="#c58b4e" stroke="#7a4d1f"/>`);
const TANDA = { x: '✗', v: '✓' };

// The logic grid; a tap cycles empty, cross, tick.
function kotakLogika(baris, lajur, awal = {}, { onUbah } = {}) {
  const nilai = { ...awal }, sel = {};
  let mati = !onUbah;
  const cat = (k) => { sel[k].textContent = TANDA[nilai[k]] ?? ''; sel[k].className = `lgk-sel ${nilai[k] ?? ''}`; };
  const node = el('table', { class: 'lgk' }, el('thead', null, el('tr', null, el('th'), lajur.map((l) => el('th', null, l)))), el('tbody', null, baris.map((b, r) => el('tr', null, el('th', null, b), lajur.map((_, c) => {
    const k = `${r}${c}`;
    sel[k] = el('button', { class: 'lgk-sel', type: 'button', 'aria-label': `kotak baris ${r + 1} kolom ${c + 1}` });
    onTap(sel[k], () => { if (mati) return; if (nilai[k] === 'x') nilai[k] = 'v'; else if (nilai[k] === 'v') delete nilai[k]; else nilai[k] = 'x'; cat(k); onUbah(k); });
    cat(k);
    return el('td', null, sel[k]);
  })))));
  return { node, nilai, sel, kunci() { mati = true; } };
}
const barisAnak = () => ANAK.map(([n, j]) => el('div', { class: 'lgk-anak' }, kepala(j), el('b', null, n)));
const lajur = (f) => WARNA.map((w) => el('div', { class: 'lgk-warna' }, f(w), el('small', null, w)));
const keterangan = (daftar, aktif, huruf) => el('ol', { class: 'lgk-ket' }, daftar.map((t, i) => el('li', { class: i === aktif ? 'aktif' : aktif >= 0 && i < aktif ? 'sudah' : '' }, el('b', null, huruf ?? i + 1), t)));
const CARA = () => el('div', { class: 'lgk-cara' }, el('span', { class: 'lgk-sel x' }, '✗'), 'tidak mungkin', el('span', { class: 'lgk-sel v' }, '✓'), 'pasti');

// perlu: marks this step asks for. tahu: every mark that may already be deduced.
const tandai = ({ teks, ket, aktif, gambar, awal, perlu, tahu, ok, tambahan, huruf }) => (wrap, ctx, next) => {
  const pesan = kabar(), k = kotakLogika(barisAnak(), lajur(gambar), awal, { onUbah: () => { ctx.sound.tap(); pesan.hapus(); Object.values(k.sel).forEach((s) => s.classList.remove('salah')); } });
  const nama = (x) => `${NAMA[x[0]]} dan ${WARNA[x[1]]}`;
  const b = button('Periksa', () => {
    if (b.disabled) return;
    const buruk = Object.keys(k.nilai).find((x) => k.nilai[x] !== tahu[x]) ?? Object.keys(awal).find((x) => k.nilai[x] !== awal[x]), kurang = Object.keys(perlu).filter((x) => !k.nilai[x]);
    if (buruk) { ctx.mistake(); k.sel[buruk].classList.add('salah'); pesan.salah(!k.nilai[buruk] ? `Tanda pada kotak ${nama(buruk)} sudah benar. Jangan dihapus.` : tahu[buruk] ? `Periksa lagi kotak ${nama(buruk)}. Tandanya belum tepat.` : `Kotak ${nama(buruk)} belum dapat dipastikan dari keterangan yang ada.`); return; }
    if (kurang.length) { ctx.mistake(); pesan.salah(`Masih ada ${kurang.length} kotak yang harus ditandai pada langkah ini. ${Object.values(perlu).includes('v') ? 'Tanda ✓ membuat kotak lain di baris dan kolom yang sama menjadi ✗.' : 'Baca lagi keterangannya.'}`); return; }
    k.kunci(); b.remove(); ctx.sound.good(); pesan.ok(ok); next(2400);
  }, 'primary');
  wrap.append(tanya(teks), dua(kolom(keterangan(ket, aktif, huruf), tambahan?.() ?? null, CARA()), k.node), b, pesan.node);
};

const K1 = ['Layang-layang Asep tidak berwarna merah.', 'Layang-layang Tiur tidak berwarna biru dan tidak berwarna hijau.', 'Wening menerbangkan layang-layang kuning.', 'Layang-layang hijau bukan milik Lukas.'];
const bentuk = (jawab, tahu = [0, 1, 2, 3]) => Object.fromEntries(tahu.flatMap((r) => [0, 1, 2, 3].map((c) => [`${r}${c}`, jawab[r] === c ? 'v' : 'x'])));
const X = (...k) => Object.fromEntries(k.map((x) => [x, 'x']));
const T1 = bentuk([3, 0, 2, 1]);
const A0 = X('00'), A2 = X('00', '11', '13'), A3 = { ...A2, ...X('20', '21', '23', '02', '12', '32'), 22: 'v' }, A4 = { ...A3, ...X('33') };
const K2 = ['Warna gulungan benang setiap anak berbeda dari warna layang-layangnya.', 'Gulungan merah dimiliki oleh anak laki-laki.', 'Benang Tiur lebih panjang daripada benang pada gulungan biru.', 'Lukas pernah meminjam gulungan merah dari pemiliknya.'];
const B1 = X('03', '10', '22', '31'), B4 = { ...B1, ...X('20', '11', '30') };
const B5 = { ...B4, '00': 'v', 21: 'v', ...X('01', '02', '23') };
const T3 = { ...B5, 12: 'x', 13: 'v', 32: 'v', 33: 'x' };
const pemilik = (gambar, siapa) => el('div', { class: 'lgk-pemilik' }, WARNA.map((w, i) => el('div', null, gambar(w), el('small', null, w), el('b', null, siapa[i]))));
const LAYANG = () => pemilik(layangan, ['Tiur', 'Lukas', 'Wening', 'Asep']);
const catatanAnak = () => panel('Yang perlu diingat', LAYANG(), el('small', null, 'Asep dan Lukas adalah anak laki-laki. Tiur dan Wening adalah anak perempuan.'));
const tetap = (awal, gambar) => kotakLogika(barisAnak(), lajur(gambar), awal).node;

const PQR = ['Gulungan benang Wening berwarna biru.', 'Tiur dan pemilik gulungan kuning pulang bersama.', 'Gulungan hijau bukan milik Asep.'];
const tabelPQR = (isi) => tabel(['', 'Keterangan tambahan', 'Membantu?'], PQR.map((t, i) => ['PQR'[i], t, isi ? (i === 1 ? 'ya' : 'tidak') : `?${i}`])).node;

// Build a small case and test that exactly one answer is left.
const BENDA = [['topi', '🧢'], ['bola', '⚽'], ['buku', '📕'], ['payung', '☂️'], ['tas', '🎒'], ['gitar', '🎸']], ORANG = ['Asep', 'Tiur', 'Wening', 'Lukas', 'Bima', 'Sari'];
const URUT = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
function kasus(wrap, ctx, next) {
  const nama = [0, 1, 2], benda = [0, 1, 2], ket = [{ a: 0, ya: false, b: 0 }, { a: 1, ya: false, b: 0 }, null], pesan = kabar(), rumah = el('div', { class: 'lgk-buat' }), hasil = el('div', { class: 'lgk-hasil' });
  const kal = (k) => `${ORANG[nama[k.a]]} ${k.ya ? 'membawa' : 'tidak membawa'} ${BENDA[benda[k.b]][0]}.`;
  const cocok = () => URUT.filter((u) => ket.every((k) => !k || (u[k.a] === k.b) === k.ya));
  const putar = (daftar, i, n) => { let x = daftar[i]; do x = (x + 1) % n; while (daftar.includes(x)); daftar[i] = x; };
  function gambar() {
    const t = (teks, f) => button(teks, () => { f(); ctx.sound.tap(); pesan.hapus(); hasil.replaceChildren(); gambar(); });
    rumah.replaceChildren(el('div', { class: 'lgk-susun' }, el('b', null, 'Nama anak:'), nama.map((n, i) => t(ORANG[n], () => putar(nama, i, ORANG.length)))), el('div', { class: 'lgk-susun' }, el('b', null, 'Benda:'), benda.map((n, i) => t(`${BENDA[n][1]} ${BENDA[n][0]}`, () => putar(benda, i, BENDA.length)))),
      ...ket.map((k, i) => el('div', { class: 'lgk-susun' }, el('b', null, `Keterangan ${i + 1}:`), k ? [t(ORANG[nama[k.a]], () => { k.a = (k.a + 1) % 3; }), t(k.ya ? 'membawa' : 'tidak membawa', () => { k.ya = !k.ya; }), t(BENDA[benda[k.b]][0], () => { k.b = (k.b + 1) % 3; }), i === 2 ? t('✕ Hapus', () => { ket[2] = null; }) : null] : t('+ Tambah keterangan', () => { ket[2] = { a: 2, ya: false, b: 0 }; }))));
  }
  gambar();
  wrap.append(tanya('Sekarang, buat kasusmu sendiri. Setiap anak membawa tepat satu benda. Ketuk tombol untuk mengubah nama, benda, dan keterangan sampai jawabannya hanya satu.'), rumah, hasil, button('Uji kasusku', () => {
    const c = cocok();
    if (c.length !== 1) { ctx.mistake(); pesan.salah(c.length ? `Kasusmu masih memiliki ${c.length} kemungkinan jawaban. Ubah atau tambah keterangannya.` : 'Tidak ada jawaban yang cocok. Ada keterangan yang saling bertentangan.'); return; }
    ctx.sound.good();
    wrap.replaceChildren();
    const p2 = kabar(), k = kotakLogika(nama.map((n) => el('b', null, ORANG[n])), benda.map((n) => el('div', { class: 'lgk-warna' }, el('span', { class: 'sl-emoji' }, BENDA[n][1]), el('small', null, BENDA[n][0]))), {}, { onUbah: () => { ctx.sound.tap(); p2.hapus(); } });
    const b = button('Periksa', () => {
      if (b.disabled) return;
      const v = [0, 1, 2].map((r) => [0, 1, 2].filter((x) => k.nilai[`${r}${x}`] === 'v'));
      if (v.some((x) => x.length !== 1)) { p2.info('Beri satu tanda ✓ pada setiap baris.'); return; }
      if (v.some((x, r) => x[0] !== c[0][r])) { ctx.mistake(); p2.salah('Ada tanda yang bertentangan dengan keterangan. Periksa lagi keterangannya satu per satu.'); return; }
      k.kunci(); b.remove(); p2.ok('Benar. Kasus ini memiliki satu jawaban, dan jawabannya sudah ditemukan.'); next(2800);
    }, 'primary');
    wrap.append(tanya('Kasusmu memiliki tepat satu jawaban. Mintalah temanmu memecahkannya dengan tabel logika ini.'), dua(kolom(keterangan(ket.filter(Boolean).map(kal), -1), CARA()), k.node), b, p2.node);
  }, 'primary'), pesan.node);
}

export default {
  id: 'sdl-54-detektif-layangan',
  title: 'Detektif Layang-Layang',
  topic: 'Penalaran dengan tabel logika',
  jenjang: 'sd-lanjut', age: '10–12 tahun', icon: '🪁',
  source: null,
  rounds: 5, maxPlayers: 4,
  goal: 'Menggabungkan keterangan dengan tabel logika untuk menemukan pemilik setiap benda.',
  create: ronde('sl detektif', [
    tahap(
      tandai({ teks: 'Label nama pada empat layang-layang luntur. Setiap anak memiliki tepat satu layang-layang. Keterangan 1 sudah ditandai sebagai contoh. Ketuk kotak untuk menandai keterangan 2.', ket: K1.slice(0, 3), aktif: 1, gambar: layangan, awal: A0, perlu: A2, tahu: T1, ok: 'Benar. Layang-layang Tiur tidak mungkin biru atau hijau.' }),
      tandai({ teks: 'Tandai keterangan 3 dengan ✓. Setelah itu, beri tanda ✗ pada kotak lain di baris dan kolom yang sama.', ket: K1.slice(0, 3), aktif: 2, gambar: layangan, awal: A2, perlu: A3, tahu: T1, ok: 'Benar. Satu keterangan itu menghasilkan tujuh tanda.' }),
      uji(() => tetap(A3, layangan), [{ teks: 'Mengapa kotak lain di kolom kuning diberi tanda ✗?', opsi: ['Layang-layang kuning hanya memiliki satu pemilik, yaitu Wening', 'Anak lain tidak menyukai warna kuning', 'Kolom kuning sudah penuh'], benar: 'Layang-layang kuning hanya memiliki satu pemilik, yaitu Wening', salah: 'Ingat aturannya. Setiap layang-layang memiliki berapa pemilik?', ok: 'Benar. Jadi, anak lain tidak mungkin memilikinya.' }])),
    tahap(
      tandai({ teks: 'Penonton lain memberi keterangan 4. Tandai keterangan itu pada tabel.', ket: K1, aktif: 3, gambar: layangan, awal: A3, perlu: A4, tahu: T1, ok: 'Benar. Layang-layang Lukas tidak mungkin hijau.' }),
      uji(() => tetap(A4, layangan), [{ teks: 'Baris Tiur tinggal memiliki satu kotak kosong. Jadi, apa warna layang-layang Tiur?', opsi: WARNA, benar: 'merah', salah: 'Lihat kotak yang belum bertanda pada baris Tiur.', ok: 'Benar. Kemungkinan lain sudah dicoret.' }]),
      tandai({ teks: 'Lanjutkan sampai semua kotak bertanda dan setiap baris memiliki satu tanda ✓.', ket: K1, aktif: -1, gambar: layangan, awal: A4, perlu: T1, tahu: T1, ok: 'Benar. Semua pemilik layang-layang sudah ditemukan.' }),
      uji(() => dua(keterangan(K1, -1), LAYANG()), [{ teks: 'Keterangan nomor berapa yang menghasilkan tanda paling banyak?', opsi: [1, 2, 3, 4], benar: 3, salah: 'Cari keterangan yang langsung menyebut pemilik sebuah layang-layang.', ok: 'Benar. Keterangan 3 menghasilkan 1 tanda ✓ dan 6 tanda ✗.' }])),
    tahap(
      tandai({ teks: 'Empat gulungan benang juga kehilangan labelnya. Bacalah keterangan 1, lalu beri empat tanda ✗ dengan melihat pemilik layang-layangnya.', ket: K2, aktif: 0, gambar: gulungan, awal: {}, perlu: B1, tahu: T3, tambahan: catatanAnak, ok: 'Benar. Warna gulungan dan layang-layang setiap anak berbeda.' }),
      tandai({ teks: 'Sekarang, tandai keterangan 2, 3, dan 4. Siapa yang tidak mungkin memiliki gulungan merah atau gulungan biru?', ket: K2, aktif: -1, gambar: gulungan, awal: B1, perlu: B4, tahu: B5, tambahan: catatanAnak, ok: 'Benar. Orang yang meminjam sebuah benda bukan pemiliknya.' }),
      uji(() => tetap(B4, gulungan), [{ teks: 'Kolom merah tinggal memiliki satu kotak kosong. Siapa pemilik gulungan merah?', opsi: NAMA, benar: 'Asep', salah: 'Lihat kotak yang belum bertanda pada kolom merah.', ok: 'Benar. Gulungan merah milik Asep.' }]),
      tandai({ teks: 'Beri tanda ✓ untuk Asep, lalu lanjutkan sampai kamu menemukan pemilik gulungan biru. Biarkan kotak yang belum pasti tetap kosong.', ket: K2, aktif: -1, gambar: gulungan, awal: B4, perlu: B5, tahu: B5, ok: 'Benar. Gulungan biru milik Wening. Namun, tabelnya belum selesai.' })),
    tahap(
      lengkapi({ teks: 'Pemilik gulungan kuning dan hijau belum pasti. Tulis dua kemungkinan yang masih tersisa.', adegan: () => dua(tetap(B5, gulungan), tabel(['Kemungkinan', 'Gulungan kuning', 'Gulungan hijau'], [['pertama', '?a', '?b'], ['kedua', '?c', '?d']]).node), opsi: NAMA, jawab: Object.assign((n) => (n.a !== n.c && ['a', 'c'].every((i) => ['Tiur', 'Lukas'].includes(n[i])) && n.b === n.c && n.d === n.a ? [] : ['a', 'b', 'c', 'd'].filter((i) => !['Tiur', 'Lukas'].includes(n[i])).concat(n.a === n.c ? ['c'] : [], n.a === n.b ? ['b'] : [], n.c === n.d ? ['d'] : [])), { contoh: { a: 'Tiur', b: 'Lukas', c: 'Lukas', d: 'Tiur' } }), salah: 'Lihat baris yang belum memiliki tanda ✓. Kedua kemungkinan itu harus berbeda.', ok: 'Benar. Keterangan yang ada belum cukup untuk memilih salah satunya.' }),
      lengkapi({ teks: 'Kak Rama memperoleh tiga keterangan tambahan. Keterangan mana yang membantu menentukan pemilik gulungan kuning dan hijau?', adegan: () => dua(tetap(B5, gulungan), tabelPQR()), opsi: ['ya', 'tidak'], jawab: { 0: 'tidak', 1: 'ya', 2: 'tidak' }, salah: 'Periksa apakah keterangan itu mengisi kotak yang masih kosong.', ok: 'Benar. Hanya keterangan Q yang membantu.' }),
      uji(() => dua(tetap(B5, gulungan), tabelPQR(true)), [{ teks: 'Mengapa dua keterangan lainnya tidak membantu?', opsi: ['Isinya hanya mengulang hal yang sudah diketahui dari tabel', 'Isinya salah', 'Kalimatnya terlalu pendek'], benar: 'Isinya hanya mengulang hal yang sudah diketahui dari tabel', salah: 'Cari kotak Wening dan biru serta kotak Asep dan hijau pada tabel.', ok: 'Benar. Kotak untuk kedua keterangan itu sudah bertanda.' }]),
      tandai({ teks: 'Pakailah keterangan Q untuk menyelesaikan tabel.', ket: ['Tiur dan pemilik gulungan kuning pulang bersama.'], huruf: 'Q', aktif: 0, gambar: gulungan, awal: B5, perlu: T3, tahu: T3, ok: 'Benar. Gulungan kuning milik Lukas, dan gulungan hijau milik Tiur.' })),
    kasus,
  ]),
};
