// Tebak Provinsi, Tebak Huruf — SMP, information theory. Yes/no questions that
// halve the 38 provinces beat an answerer who keeps as many provinces as
// possible, a bit is one such answer, and letters that can be guessed from
// their neighbours carry little information.

import { acak, button, dua, el, kabar, kolom, lengkapi, lubang, onTap, orang, panel, pas, ronde, shake, tabel, tahap, tanya, ucap, uji } from './sdl-kit.js';

export const GRUP = { sum: 'Sumatera', jaw: 'Jawa', nus: 'Bali dan Nusa Tenggara', kal: 'Kalimantan', sul: 'Sulawesi', mal: 'Maluku', pap: 'Papua' };
// Name, island group, column and row on the tile map; the number is the place in the alphabet.
export const PROV = [
  ['Aceh', 'sum', 1, 1], ['Bali', 'nus', 10, 8], ['Banten', 'jaw', 6, 7], ['Bengkulu', 'sum', 3, 4], ['DI Yogyakarta', 'jaw', 8, 8], ['Gorontalo', 'sul', 12, 2], ['Jakarta', 'jaw', 7, 6], ['Jambi', 'sum', 4, 4],
  ['Jawa Barat', 'jaw', 7, 7], ['Jawa Tengah', 'jaw', 8, 7], ['Jawa Timur', 'jaw', 9, 7], ['Kalimantan Barat', 'kal', 7, 3], ['Kalimantan Selatan', 'kal', 9, 4], ['Kalimantan Tengah', 'kal', 8, 3], ['Kalimantan Timur', 'kal', 9, 3], ['Kalimantan Utara', 'kal', 9, 2],
  ['Kepulauan Bangka Belitung', 'sum', 5, 4], ['Kepulauan Riau', 'sum', 4, 2], ['Lampung', 'sum', 5, 6], ['Maluku', 'mal', 14, 5], ['Maluku Utara', 'mal', 14, 3], ['Nusa Tenggara Barat', 'nus', 11, 8], ['Nusa Tenggara Timur', 'nus', 12, 8], ['Papua', 'pap', 18, 3],
  ['Papua Barat', 'pap', 16, 3], ['Papua Barat Daya', 'pap', 15, 3], ['Papua Pegunungan', 'pap', 18, 4], ['Papua Selatan', 'pap', 18, 5], ['Papua Tengah', 'pap', 17, 4], ['Riau', 'sum', 3, 3], ['Sulawesi Barat', 'sul', 11, 4], ['Sulawesi Selatan', 'sul', 11, 5],
  ['Sulawesi Tengah', 'sul', 11, 3], ['Sulawesi Tenggara', 'sul', 12, 5], ['Sulawesi Utara', 'sul', 13, 2], ['Sumatera Barat', 'sum', 2, 3], ['Sumatera Selatan', 'sum', 4, 5], ['Sumatera Utara', 'sum', 2, 2],
].map(([nama, g, x, y], i) => ({ no: i + 1, nama, g, x, y }));
const AWAL = [...new Set(PROV.map((p) => p.nama[0]))].sort();
// Largest number of provinces that is left after each halving question.
export const belah = (n) => { const a = [n]; while (a.at(-1) > 1) a.push(Math.ceil(a.at(-1) / 2)); return a; };
export const bit = (n) => belah(n).length - 1;

export const SPANDUK = [['vokal', 'SEMOGA KALIAN MERAIH CITA-CITA'], ['konsonan', 'DOA KAMI SELALU MENYERTAIMU'], ['selang', 'SAMPAI JUMPA DI SEKOLAH YANG BARU']];
const JENIS = { vokal: 'huruf vokal', konsonan: 'huruf konsonan', selang: 'berselang-seling' };
const KALIMAT = ['SELAMAT DATANG MURID BARU', 'BUKU ADALAH JENDELA DUNIA', 'MARI MERAWAT TANAMAN SEKOLAH', 'HEMAT AIR MULAI HARI INI', 'KANTIN SEHAT TANPA PLASTIK', 'BERANI JUJUR SETIAP HARI', 'TERIMA KASIH BAPAK DAN IBU GURU', 'AYO MEMBACA BUKU SETIAP PAGI', 'JAGA KEBERSIHAN RUANG KELAS', 'SELAMAT JALAN KAKAK KELAS', 'BUANG SAMPAH PADA TEMPATNYA', 'RAJIN MENABUNG PANGKAL KAYA'];
const ABJAD = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'], VOKAL = [...'AIUEO'], KONSONAN = ABJAD.filter((h) => !VOKAL.includes(h));
const huruf = (h) => /[A-Z]/.test(h);
// Which places of the sentence have lost their letter.
export function luntur(teks, jenis) {
  let n = 0;
  return [...teks].map((h) => huruf(h) && (n++, jenis === 'vokal' ? VOKAL.includes(h) : jenis === 'konsonan' ? !VOKAL.includes(h) : n % 2 === 0));
}

// ---------- provinces ----------
const peta = (mungkin, { onKetuk, sorot } = {}) => el('div', { class: 'tbp-peta' }, PROV.map((p) => {
  const b = el(onKetuk ? 'button' : 'span', { class: `tbp-petak g-${p.g} ${mungkin.has(p.no) ? '' : 'gugur'} ${sorot === p.no ? 'sorot' : ''}`, type: onKetuk ? 'button' : null, 'data-no': p.no, title: p.nama, style: { gridColumn: p.x, gridRow: p.y } }, p.no);
  return onKetuk ? onTap(b, () => onKetuk(p)) : b;
}), Object.entries(GRUP).map(([g, n]) => el('i', { class: `tbp-nama n-${g}` }, n)));
const daftar = (mungkin, { onKetuk, sorot } = {}) => el('div', { class: 'tbp-daftar' }, PROV.map((p) => {
  const b = el(onKetuk ? 'button' : 'span', { class: `tbp-prov g-${p.g} ${mungkin.has(p.no) ? '' : 'gugur'} ${sorot === p.no ? 'sorot' : ''}`, type: onKetuk ? 'button' : null, 'data-no': p.no }, el('b', null, p.no), p.nama);
  return onKetuk ? onTap(b, () => onKetuk(p)) : b;
}));
const semua = () => new Set(PROV.map((p) => p.no));
const papan = (...a) => el('div', { class: 'tbp-papan' }, peta(...a), daftar(...a));
const catat = (no, teks, ya, sisa) => el('span', { class: ya ? 'ya' : 'tidak' }, `${no}. ${teks} ${ya ? 'Ya' : 'Tidak'}, sisa ${sisa}`);

// Children ask about the number, the island group, or the first letter until
// one province is left. Without `rahasia` the answerer has not chosen one and
// always gives the answer that keeps the most provinces.
function menebak(ctx, { rahasia = null, onSelesai }) {
  const mungkin = semua(), pesan = kabar(), log = el('div', { class: 'tbp-log' }), hitung = el('p', { class: 'tbp-hitung' }), kanan = el('div', { class: 'tbp-kanan' });
  let n = 0, angka = 8, beres = false;
  const teksAngka = el('b', { class: 'tbp-angka' }, angka);
  const atur = (v) => { if (beres) return; angka = Math.max(1, Math.min(37, v)); teksAngka.textContent = angka; ctx.sound.tap(); };
  function jawab(teks, cocok) {
    if (beres) return;
    const M = PROV.filter((p) => mungkin.has(p.no)), y = M.filter(cocok).length;
    if (!y || y === M.length) { pesan.info('Jawaban pertanyaan itu sudah dapat dipastikan, jadi tidak ada provinsi yang gugur. Pertanyaan itu tidak dihitung. Pilih pertanyaan lain.'); return; }
    const ya = rahasia ? cocok(rahasia) : y * 2 === M.length ? acak.next() < 0.5 : y * 2 > M.length;
    M.forEach((p) => { if (cocok(p) !== ya) mungkin.delete(p.no); });
    n++;
    log.prepend(catat(n, teks, ya, mungkin.size));
    ctx.sound.tap();
    if (mungkin.size === 1) { beres = true; tanyaan.remove(); }
    gambar();
    if (beres) { const p = PROV.find((x) => mungkin.has(x.no)); onSelesai(n, p, pesan); return; }
    pesan.info(`${ya ? 'Ya' : 'Tidak'}. Masih ada ${mungkin.size} provinsi yang mungkin.`);
  }
  const kecil = (t, d) => onTap(el('button', { class: 'tbp-geser', type: 'button', 'aria-label': d < 0 ? 'kurangi nomor' : 'tambah nomor' }, t), () => atur(angka + d));
  const pil = (t, ket, cocok, cls = '') => onTap(el('button', { class: `tbp-pil ${cls}`, type: 'button' }, t), () => jawab(ket, cocok));
  const tanyaan = el('div', { class: 'tbp-tanya' },
    el('div', { class: 'tbp-baris' }, 'Apakah nomornya', el('span', { class: 'tbp-atur' }, kecil('−', -1), teksAngka, kecil('＋', 1)), 'atau kurang?', button('Tanyakan', () => { const a = angka; jawab(`Nomornya ${a} atau kurang?`, (p) => p.no <= a); }, 'primary')),
    el('div', { class: 'tbp-baris' }, 'Apakah termasuk kelompok …?', Object.entries(GRUP).map(([g, t]) => pil(t, `Termasuk kelompok ${t}?`, (p) => p.g === g, `g-${g}`))),
    el('div', { class: 'tbp-baris' }, 'Apakah huruf awalnya …?', AWAL.map((h) => pil(h, `Huruf awalnya ${h}?`, (p) => p.nama[0] === h))));
  function gambar() {
    hitung.replaceChildren('Pertanyaan: ', el('b', null, n), 'Provinsi tersisa: ', el('b', { 'data-sisa': mungkin.size }, mungkin.size));
    const o = { sorot: beres ? [...mungkin][0] : null, onKetuk: beres ? null : (p) => atur(p.no) };
    kanan.replaceChildren(papan(mungkin, o));
  }
  gambar();
  pesan.info('Ketuk nomor provinsi untuk mengganti angka pada pertanyaan pertama.');
  return { node: el('div', { class: 'tbp-main' }, el('div', { class: 'tbp-kiri' }, tanyaan, hitung, pesan.node, log), kanan), pesan, mungkin };
}
const langkahTebak = ({ teks, licik, batas = 99 }) => (wrap, ctx, next) => {
  const mulai = () => {
    const x = menebak(ctx, { rahasia: licik ? null : ctx.rand.pick(PROV), onSelesai(n, p, pesan) {
      if (n > batas) {
        ctx.mistake();
        pesan.salah(`Kamu membutuhkan ${n} pertanyaan, padahal batasnya ${batas}. Pilih pertanyaan yang membagi provinsi menjadi dua bagian yang hampir sama besar.`);
        x.node.querySelector('.tbp-kiri').append(button('🔁 Coba lagi', mulai, 'primary'));
        return;
      }
      pesan.ok(licik ? `Hebat! Penjawab licik menyerah sesudah ${n} pertanyaan. Ia terpaksa menyebut ${p.nama}, dan semua jawabannya cocok dengan provinsi itu.` : `Provinsi rahasianya adalah ${p.nama}. Kamu menemukannya dengan ${n} pertanyaan.`);
      next(4200);
    } });
    wrap.replaceChildren(tanya(teks), x.node);
  };
  mulai();
};

// A chain of boxes; '?a' is a blank.
const rantai = (isi, judul, cls = '') => el('div', { class: `tbp-rantai ${cls}` }, judul ? el('b', { class: 'tbp-judul' }, judul) : null, el('div', { class: 'tbp-kotak' }, isi.map((v, i) => el('div', null, el('small', null, i ? `ke-${i}` : 'awal'), String(v)[0] === '?' ? lubang(v.slice(1)) : el('b', null, v)))));
const cabang = (teks, ya, tidak) => el('div', { class: 'tbp-cabang' }, el('b', null, teks), el('div', null, [['Ya', ya], ['Tidak', tidak]].map(([t, v]) => el('span', { class: t === 'Ya' ? 'ya' : 'tidak' }, `${t}, sisa`, typeof v === 'string' ? lubang(v.slice(1)) : el('b', null, v)))));
const licikNode = () => orang('Penjawab licik', 'anak_l', { baju: '#7c3aed' });
const duaTanya = (a, b, c, d) => kolom(cabang('Apakah provinsinya di Pulau Jawa?', a, b), cabang('Apakah nomornya 19 atau kurang?', c, d));

// ---------- faded banners ----------
// Tiles of a sentence. mati[i] marks a lost letter; tap a blank, then a letter.
function spanduk(ctx, { teks, mati, isi = {}, judul, tuts, onUbah }) {
  let aktif = mati.findIndex((m, i) => m && !isi[i]), kunci = false;
  const kosong = mati.flatMap((m, i) => (m ? [i] : [])), kain = el('div', { class: 'tbp-kain' });
  const papanTuts = tuts ? el('div', { class: `tbp-tuts ${tuts.length < 8 ? 'sedikit' : ''}` }, tuts.map((h) => onTap(el('button', { type: 'button', 'data-h': h }, h), () => tulis(h))), onTap(el('button', { type: 'button', class: 'hapus', 'aria-label': 'hapus huruf' }, '⌫'), () => tulis(''))) : null;
  function tulis(h) {
    if (kunci || aktif < 0) return;
    ctx.sound.tap();
    if (h) { isi[aktif] = h; aktif = kosong.find((i) => i > aktif && !isi[i]) ?? kosong.find((i) => !isi[i]) ?? aktif; } else if (isi[aktif]) delete isi[aktif]; else { aktif = kosong[Math.max(0, kosong.indexOf(aktif) - 1)]; delete isi[aktif]; }
    gambar(); onUbah?.();
  }
  function gambar(akhir) {
    let i = 0;
    kain.replaceChildren(...(judul ? [el('b', { class: 'tbp-judul' }, judul)] : []), el('div', { class: 'tbp-kata-kata' }, teks.split(' ').map((w) => {
      const k = [...w].map((h) => {
        const j = i++;
        if (!huruf(h)) return el('i', { class: 'tbp-hubung' }, h);
        if (!mati[j]) return el('span', { class: 'tbp-huruf' }, h);
        if (akhir) return el('span', { class: `tbp-huruf ${isi[j] === h ? 'betul' : 'lepas'}` }, h);
        return onTap(el('button', { class: `tbp-huruf luntur ${isi[j] ? 'isi' : ''} ${j === aktif && !kunci ? 'aktif' : ''}`, type: 'button', 'data-i': j, 'aria-label': isi[j] ?? 'huruf luntur' }, isi[j] ?? ''), () => { if (kunci) return; aktif = j; gambar(); });
      });
      i++;
      return el('span', { class: 'tbp-kata' }, k);
    })));
  }
  gambar();
  return {
    node: el('div', { class: 'tbp-spanduk' }, kain, papanTuts), isi, banyak: kosong.length, terisi: () => kosong.filter((i) => isi[i]).length, tepat: () => kosong.filter((i) => isi[i] === teks[i]).length,
    buka() { kunci = true; papanTuts?.remove(); gambar(true); },
  };
}
const TUTS = { vokal: VOKAL, konsonan: KONSONAN, selang: ABJAD };
// Fill what you can; the screen then shows the whole sentence and counts.
const pulihkan = (ctx, [jenis, teks], judul, onSelesai) => {
  const pesan = kabar(), S = spanduk(ctx, { teks, mati: luntur(teks, jenis), judul, tuts: TUTS[jenis], onUbah: () => pesan.hapus() });
  const cek = button('Selesai, buka spanduknya', () => {
    if (S.terisi() * 2 < S.banyak) { pesan.info(`Isi dulu paling sedikit separuh kotaknya. Kamu sudah mengisi ${S.terisi()} dari ${S.banyak} kotak.`); return; }
    cek.remove(); S.buka(); ctx.sound.good();
    pesan.ok(`Spanduk itu berbunyi “${teks}”. Kamu memulihkan ${S.tepat()} dari ${S.banyak} huruf yang luntur.`);
    onSelesai(S.tepat(), S.banyak);
  }, 'primary');
  return [S.node, cek, pesan.node];
};
const langkahSpanduk = (k) => (wrap, ctx, next) => {
  const pakai = ['huruf vokal', 'huruf konsonan', 'setiap huruf kedua'][k];
  wrap.append(tanya(`Pada spanduk ${k + 1}, ${pakai} hilang karena catnya luntur. Ketuk kotak yang kosong, lalu pilih hurufnya. Kotak yang tidak dapat kamu tebak boleh dikosongkan.`), ...pulihkan(ctx, SPANDUK[k], `Spanduk ${k + 1}`, () => next(5000)));
};
const tigaSpanduk = () => el('div', { class: 'tbp-tiga' }, SPANDUK.map(([j, t], k) => { const m = luntur(t, j); return el('div', null, el('b', null, `Spanduk ${k + 1}`), el('code', null, [...t].map((h, i) => (m[i] ? '_' : h)).join(''))); }));

// ---------- short messages ----------
// The receiver on screen knows these words and restores a word only when one
// of them fits.
export const KAMUS = ['di', 'ke', 'ya', 'kami', 'kamu', 'kita', 'buku', 'guru', 'pagi', 'meja', 'kelas', 'murid', 'papan', 'siang', 'besok', 'kantin', 'pulang', 'datang', 'belajar', 'bermain', 'membaca', 'menulis', 'sekolah', 'latihan', 'pramuka', 'pertandingan', 'membersihkan', 'perpustakaan'];
export const PESAN = 'kami belajar di perpustakaan sekolah';
export const cocok = (pola) => KAMUS.filter((k) => k.length === pola.length && [...pola].every((h, i) => h === '_' || h === k[i]));
const TARGET = 20;
function pengirim(wrap, ctx, next) {
  const hilang = new Set(), pesan = kabar(), kain = el('div', { class: 'tbp-kain' }), skor = el('p', { class: 'tbp-hitung' });
  let kunci = false, keliru = [];
  const pola = () => { let i = 0; return PESAN.split(' ').map((w) => { const p = [...w].map((h) => (hilang.has(i++) ? '_' : h)).join(''); i++; return p; }); };
  function gambar() {
    let i = 0;
    kain.replaceChildren(el('div', { class: 'tbp-kata-kata' }, PESAN.split(' ').map((w, k) => { const x = el('span', { class: `tbp-kata ${keliru.includes(k) ? 'keliru' : ''}` }, [...w].map((h) => { const j = i++; return onTap(el('button', { class: `tbp-huruf ${hilang.has(j) ? 'dicoret' : ''}`, type: 'button', 'data-i': j, 'aria-pressed': String(hilang.has(j)) }, h.toUpperCase()), () => { if (kunci) return; if (hilang.has(j)) hilang.delete(j); else hilang.add(j); keliru = []; pesan.hapus(); ctx.sound.tap(); gambar(); }); })); i++; return x; })));
    skor.replaceChildren('Huruf yang dihilangkan: ', el('b', null, hilang.size), 'Target: ', el('b', null, TARGET));
  }
  const kirim = button('✉️ Kirim pesan', () => {
    if (kunci) return;
    const P = pola(), M = P.map(cocok);
    keliru = M.flatMap((m, k) => (m.length > 1 ? [k] : []));
    gambar();
    if (keliru.length) { const k = keliru[0]; ctx.mistake(); shake(kain); pesan.salah(`Skornya 0 karena penerima bingung. ${P[k].toUpperCase()} cocok dengan kata ${M[k].slice(0, 3).join(', ')}${M[k].length > 3 ? ', dan lainnya' : ''}. Kembalikan huruf yang membedakannya.`); return; }
    if (hilang.size < TARGET) { pesan.info(`Penerima memulihkan pesan itu dengan benar, jadi skormu ${hilang.size}. Hilangkan lebih banyak huruf sampai skormu paling sedikit ${TARGET}.`); return; }
    kunci = true; kirim.remove();
    pesan.ok(`Hebat! Penerima tetap memulihkan pesan itu, jadi skormu ${hilang.size}. Huruf yang tersisa sudah cukup untuk membedakan setiap kata.`);
    next(4200);
  }, 'primary');
  gambar();
  wrap.append(tanya(`Sekarang kamu menjadi pengirim. Ketuk huruf yang ingin dihilangkan. Penerima di layar hanya mengenal kata pada daftar, dan setiap kata harus tetap dapat dipulihkan. Hilangkan paling sedikit ${TARGET} huruf.`),
    kain, skor, el('div', { class: 'tbp-kamus' }, el('b', null, 'Kata yang dikenal penerima:'), KAMUS.map((k) => el('span', null, k))), kirim, pesan.node);
}
// Restore a message exactly.
function pulihkanTepat(ctx, { teks, mati, tuts = ABJAD, judul, tombol = 'Periksa', onPeriksa }) {
  const pesan = kabar(), S = spanduk(ctx, { teks, mati, judul, tuts, onUbah: () => pesan.hapus() });
  const cek = button(tombol, () => { if (S.terisi() < S.banyak) { pesan.info(`Masih ada ${S.banyak - S.terisi()} kotak yang kosong.`); return; } onPeriksa(S, pesan, cek); }, 'primary');
  return [S.node, cek, pesan.node];
}
const penerima = (wrap, ctx, next) => {
  const teks = 'BESOK KITA LATIHAN MENARI';
  wrap.append(tanya('Dalam permainan Pesan Hemat, pengirim menghilangkan sebagian huruf dari kalimatnya. Kamu menjadi penerima. Pulihkan kalimat tentang kegiatan di sekolah ini sampai sama persis.'), ...pulihkanTepat(ctx, { teks, mati: luntur(teks, 'vokal'), tuts: VOKAL, judul: 'Pesan hemat', onPeriksa(S, pesan, cek) {
    const beda = S.banyak - S.tepat();
    if (beda) { ctx.mistake(); pesan.salah(`Masih ada ${beda} huruf yang belum sesuai. Baca kalimatnya dengan suara pelan, lalu cari kata yang terdengar janggal.`); return; }
    cek.remove(); S.buka(); pesan.ok(`Benar. Tulisanmu sama persis, jadi skor kalian ${S.banyak}, yaitu banyak huruf yang dihilangkan.`); next(3600);
  } }));
};

// ---------- extra modes ----------
const layar = (root) => { const wrap = el('div', { class: 'act pk sl tebak-huruf' }); root.append(wrap); pas(wrap); return wrap; };
const bebas = (licik) => (root, ctx) => {
  const wrap = layar(root);
  const mulai = () => {
    const x = menebak(ctx, { rahasia: licik ? null : acak.pick(PROV), onSelesai(n, p, pesan) {
      const menang = n <= 6;
      if (licik && !menang) { ctx.sound.bad(); pesan.salah(`Penjawab licik menyebut ${p.nama} sesudah ${n} pertanyaan. Kamu kalah karena memakai lebih dari 6 pertanyaan. Coba bagi provinsi yang tersisa menjadi dua bagian yang hampir sama besar.`); }
      else { ctx.sound.win(); pesan.ok(licik ? `Kamu menang! Penjawab licik terpaksa menyebut ${p.nama} sesudah ${n} pertanyaan. Semua jawabannya cocok dengan provinsi itu.` : `Provinsi rahasianya adalah ${p.nama}. Kamu menemukannya dengan ${n} pertanyaan. ${menang ? 'Hebat!' : 'Dengan strategi membagi dua, 6 pertanyaan selalu cukup.'}`); }
      x.node.querySelector('.tbp-kiri').append(button(licik ? '🔁 Main lagi' : '🔁 Provinsi lain', mulai, 'primary'));
    } });
    wrap.replaceChildren(tanya(licik ? 'Penjawab licik belum memilih provinsi. Ia tidak berbohong, tetapi selalu memilih jawaban yang menyisakan provinsi paling banyak. Temukan provinsinya dalam 6 pertanyaan.' : 'Komputer menyimpan satu provinsi rahasia. Ajukan pertanyaan yang jawabannya ya atau tidak sampai hanya satu provinsi yang masih mungkin.'), x.node);
  };
  mulai();
};

const lawanKomputer = (root, ctx) => {
  const wrap = layar(root);
  function mulai() {
    let punya = null, sisa = PROV.map((p) => p.no), n = 0;
    const pesan = kabar(), log = el('div', { class: 'tbp-log' }), kiri = el('div', { class: 'tbp-kiri' }), kanan = el('div', { class: 'tbp-kanan' });
    const p = tanya('Pilih satu provinsi rahasia dengan mengetuknya. Komputer akan menebaknya dalam paling banyak 6 pertanyaan.');
    const jawab = (ya, m, b) => {
      if ((punya.no <= m) !== ya) { shake(b); ctx.sound.bad(); pesan.salah(`Jawaban harus jujur. Nomor provinsimu adalah ${punya.no}, yaitu ${punya.nama}.`); return; }
      sisa = sisa.filter((x) => (x <= m) === ya); n++;
      log.prepend(catat(n, `Nomornya ${m} atau kurang?`, ya, sisa.length)); ctx.sound.tap(); pesan.hapus(); gambar();
    };
    function gambar() {
      const M = new Set(sisa);
      if (!punya) { kiri.replaceChildren(ucap(orang('Komputer', 'anak_p', { baju: '#0f766e' }), 'Aku akan membagi dua provinsi yang tersisa pada setiap pertanyaan.')); kanan.replaceChildren(papan(M, { onKetuk: (x) => { punya = x; ctx.sound.tap(); p.textContent = 'Jawab pertanyaan komputer dengan jujur. Provinsi yang tidak cocok dengan jawabanmu akan digelapkan.'; gambar(); } })); return; }
      kanan.replaceChildren(papan(M, { sorot: punya.no }));
      const rahasia = el('p', { class: 'tbp-hitung' }, 'Rahasiamu: ', el('b', null, `${punya.no}. ${punya.nama}`), 'Provinsi tersisa: ', el('b', null, sisa.length));
      if (sisa.length === 1) { ctx.sound.win(); pesan.ok(`Komputer menebak ${PROV[sisa[0] - 1].nama} dengan tepat. Ia hanya membutuhkan ${n} pertanyaan.`); kiri.replaceChildren(rahasia, pesan.node, button('🔁 Main lagi', mulai, 'primary'), log); return; }
      const m = sisa[Math.ceil(sisa.length / 2) - 1];
      const tombol = (t, ya) => { const b = button(t, () => jawab(ya, m, b), 'primary'); return b; };
      kiri.replaceChildren(el('div', { class: 'tbp-cabang' }, el('b', null, `Komputer bertanya, “Apakah nomornya ${m} atau kurang?”`), el('div', null, tombol('Ya', true), tombol('Tidak', false))), rahasia, pesan.node, log);
    }
    gambar();
    wrap.replaceChildren(p, el('div', { class: 'tbp-main' }, kiri, kanan));
  }
  mulai();
};

const palingSedikit = (root, ctx) => {
  const wrap = layar(root);
  let skor = [], tim = 2;
  function awal() {
    skor = [];
    wrap.replaceChildren(tanya('Setiap tim menebak satu provinsi rahasia. Tim dengan pertanyaan paling sedikit menang. Berapa tim yang akan bermain?'), el('div', { class: 'row' }, [2, 3, 4].map((n) => button(`${n} tim`, () => { tim = n; main(0); }, 'primary'))));
  }
  function main(k) {
    const x = menebak(ctx, { rahasia: acak.pick(PROV), onSelesai(n, p, pesan) {
      skor[k] = n; ctx.sound.win(); pesan.ok(`Provinsi rahasianya adalah ${p.nama}. Tim ${k + 1} membutuhkan ${n} pertanyaan.`);
      const kiri = x.node.querySelector('.tbp-kiri');
      if (k + 1 < tim) { kiri.append(button(`Giliran Tim ${k + 2} ➜`, () => main(k + 1), 'primary')); return; }
      const min = Math.min(...skor), M = skor.flatMap((s, i) => (s === min ? [i + 1] : []));
      kiri.append(papanSkor(), el('p', { class: 'reveal' }, M.length > 1 ? `${new Intl.ListFormat('id').format(M.map((i) => `Tim ${i}`))} seri dengan ${min} pertanyaan.` : `Tim ${M[0]} menang dengan ${min} pertanyaan.`), button('🔁 Main lagi', awal, 'primary'));
    } });
    wrap.replaceChildren(tanya(`Tim ${k + 1}, tebak provinsi rahasia dengan pertanyaan sesedikit mungkin.`), x.node);
  }
  const papanSkor = () => el('p', { class: 'pk-skor' }, skor.map((s, i) => el('span', null, `Tim ${i + 1}: ${s}`)));
  awal();
};

const spandukLuntur = (root, ctx) => {
  const wrap = layar(root);
  let urut = [];
  function mulai() {
    if (urut.length < 3) urut = acak.shuffle([...KALIMAT]);
    const S = ['vokal', 'konsonan', 'selang'].map((j) => [j, urut.pop()]), hasil = [];
    const main = (k) => {
      const lanjut = button(k < 2 ? 'Spanduk berikutnya ➜' : 'Bandingkan ketiganya ➜', () => (k < 2 ? main(k + 1) : akhir()), 'primary');
      wrap.replaceChildren(tanya(`Spanduk ${k + 1} dari 3 kehilangan ${S[k][0] === 'selang' ? 'huruf secara berselang-seling' : JENIS[S[k][0]]}. Ketuk kotak yang kosong, lalu pilih hurufnya. Kotak yang tidak dapat kamu tebak boleh dikosongkan.`), ...pulihkan(ctx, S[k], `Spanduk ${k + 1}`, (a, b) => { hasil[k] = [a, b]; wrap.append(lanjut); }));
    };
    const akhir = () => {
      const p = hasil.map(([a, b]) => Math.round((100 * a) / b)), min = Math.min(...p), sulit = S.filter((_, i) => p[i] === min).map(([j]) => j);
      ctx.sound.win();
      wrap.replaceChildren(tanya('Bandingkan banyak huruf yang kamu pulihkan pada ketiga spanduk.'), tabel(['Huruf yang luntur', 'Dipulihkan', 'Persentase'], S.map(([j], i) => [JENIS[j], `${hasil[i][0]} dari ${hasil[i][1]}`, el('span', { class: 'tbp-batang' }, el('i', { style: { width: `${p[i]}%` } }), el('b', null, `${p[i]}%`))]), 'kiri').node,
        el('p', { class: 'reveal' }, sulit.length > 1 ? 'Beberapa spanduk sama sulitnya bagimu. Coba tiga spanduk lain, lalu bandingkan lagi.' : `Spanduk yang kehilangan ${sulit[0] === 'selang' ? 'huruf secara berselang-seling' : JENIS[sulit[0]]} paling sulit bagimu.${sulit[0] === 'konsonan' ? ' Huruf konsonan memang membawa lebih banyak informasi daripada huruf vokal.' : ''}`), button('🔁 Spanduk lain', mulai, 'primary'));
    };
    main(0);
  }
  mulai();
};

const pesanHemat = (root, ctx) => {
  const wrap = layar(root), skor = [0, 0];
  const papanSkor = () => el('p', { class: 'pk-skor' }, skor.map((s, i) => el('span', null, `Tim ${i + 1}: ${s}`)));
  function tulis(k) {
    let teks = '';
    const isi = el('div', { class: 'tbp-ketik' }), pesan = kabar();
    const gambar = () => { isi.replaceChildren(teks || el('i', null, 'Pesanmu muncul di sini.'), el('span', { class: 'tbp-kursor' })); };
    const tambah = (h) => { if ((h === ' ' && (!teks || teks.endsWith(' '))) || teks.length >= 40) return; teks += h; ctx.sound.tap(); pesan.hapus(); gambar(); };
    gambar();
    wrap.replaceChildren(tanya(`Tim ${k + 1} menjadi pengirim. Tim ${2 - k} menutup mata. Ketik satu kalimat tentang kegiatan di sekolah yang terdiri atas 4 sampai 6 kata.`), papanSkor(), isi,
      el('div', { class: 'tbp-tuts' }, ABJAD.map((h) => onTap(el('button', { type: 'button', 'data-h': h }, h), () => tambah(h))), onTap(el('button', { type: 'button', class: 'spasi' }, 'spasi'), () => tambah(' ')), onTap(el('button', { type: 'button', class: 'hapus', 'aria-label': 'hapus huruf' }, '⌫'), () => { teks = teks.slice(0, -1); ctx.sound.tap(); gambar(); })),
      el('div', { class: 'row' }, button('🎲 Pilihkan kalimat', () => { teks = acak.pick(KALIMAT); pesan.hapus(); gambar(); }), button('Kalimatku sudah siap ➜', () => {
        const t = teks.trim(), n = t ? t.split(' ').length : 0;
        if (n < 4 || n > 6) { pesan.info(`Kalimatmu berisi ${n} kata. Tulis 4 sampai 6 kata.`); return; }
        coret(k, t);
      }, 'primary')), pesan.node);
  }
  function coret(k, teks) {
    const mati = [...teks].map(() => false), kain = el('div', { class: 'tbp-kain' }), hitung = el('p', { class: 'tbp-hitung' }), pesan = kabar();
    const gambar = () => {
      let i = 0;
      kain.replaceChildren(el('div', { class: 'tbp-kata-kata' }, teks.split(' ').map((w) => { const x = el('span', { class: 'tbp-kata' }, [...w].map((h) => { const j = i++; return onTap(el('button', { class: `tbp-huruf ${mati[j] ? 'dicoret' : ''}`, type: 'button', 'data-i': j }, h), () => { mati[j] = !mati[j]; ctx.sound.tap(); pesan.hapus(); gambar(); }); })); i++; return x; })));
      hitung.replaceChildren('Huruf yang dihilangkan: ', el('b', null, mati.filter(Boolean).length));
    };
    gambar();
    wrap.replaceChildren(tanya(`Tim ${k + 1}, ketuk huruf yang ingin kamu hilangkan. Jika Tim ${2 - k} memulihkan pesan itu sama persis, skormu adalah banyak huruf yang dihilangkan. Jika berbeda, skormu 0.`), kain, hitung, button('Sembunyikan pesan ➜', () => {
      if (!mati.some(Boolean)) { pesan.info('Hilangkan paling sedikit satu huruf.'); return; }
      wrap.replaceChildren(tanya(`Pesan sudah disembunyikan. Tim ${2 - k}, buka mata kalian dan bersiaplah menjadi penerima.`), button('Buka pesan hemat ➜', () => terima(k, teks, mati), 'primary'));
    }, 'primary'), pesan.node);
  }
  function terima(k, teks, mati) {
    wrap.replaceChildren(tanya(`Tim ${2 - k} menjadi penerima. Isi semua huruf yang hilang, lalu periksa. Kalian hanya dapat memeriksa satu kali.`), papanSkor(), ...pulihkanTepat(ctx, { teks, mati, judul: `Pesan dari Tim ${k + 1}`, onPeriksa(S, pesan, cek) {
      const n = S.banyak, sama = S.tepat() === n;
      cek.remove(); S.buka(); if (sama) { skor[k] += n; ctx.sound.win(); } else ctx.sound.bad();
      if (sama) pesan.ok(`Tulisannya sama persis. Tim ${k + 1} mendapat ${n} poin.`); else pesan.salah(`Ada ${n - S.tepat()} huruf yang berbeda, jadi Tim ${k + 1} mendapat 0 poin. Kalimat aslinya adalah “${teks}”.`);
      wrap.querySelector('.pk-skor').replaceWith(papanSkor());
      wrap.append(button(k ? '🔁 Ronde berikutnya' : 'Tukar peran ➜', () => tulis(1 - k), 'primary'));
    } }));
  }
  tulis(0);
};

const BIT = [2, 4, 8, 16, 38, 100, 1000, 1e6];
const kartuBit = () => el('div', { class: 'tbp-bit' }, BIT.map((n, i) => el('div', null, el('b', null, n.toLocaleString('id-ID')), el('small', null, 'pilihan'), lubang(i), el('small', null, 'bit'))));
const satu = (teks, benar, lain, salah, ok) => ({ teks, opsi: acak.shuffle([benar, ...lain]), benar, salah, ok });

export default {
  id: 'smp-06-tebak-huruf',
  title: 'Tebak Provinsi, Tebak Huruf',
  topic: 'Teori informasi: bit, strategi membagi dua, dan huruf yang mudah ditebak',
  jenjang: 'smp',
  age: '13–15 tahun',
  icon: '❓',
  source: { name: 'aktivitas Twenty Guesses dalam buku CS Unplugged karya Tim Bell, Ian H. Witten, dan Mike Fellows', url: 'https://www.csunplugged.org/en/topics/information-theory/' },
  rounds: 8,
  maxPlayers: 4,
  goal: 'Murid menyusun pertanyaan yang membagi dua pilihan, menghitung banyak bit untuk sejumlah pilihan, dan menunjukkan bahwa huruf yang mudah ditebak hanya membawa sedikit informasi.',
  extraModes: [
    { id: 'provinsi', icon: '🗺️', label: 'Tebak Provinsi', desc: 'Komputer menyimpan satu provinsi rahasia. Ajukan pertanyaan tentang nomor, kelompok pulau, atau huruf awalnya.', create: bebas(false) },
    { id: 'licik', icon: '🦊', label: 'Penjawab Licik', desc: 'Komputer belum memilih provinsi dan selalu memberi jawaban yang menyisakan provinsi paling banyak. Kalahkan komputer dalam 6 pertanyaan.', create: bebas(true) },
    { id: 'komputer', icon: '🤖', label: 'Lawan Komputer', desc: 'Pilih satu provinsi. Komputer menebaknya dengan strategi membagi dua dalam paling banyak 6 pertanyaan.', create: lawanKomputer },
    { id: 'tim', icon: '🤝', label: 'Paling Sedikit Bertanya', desc: 'Dua sampai empat tim bergiliran menebak provinsi rahasia. Tim dengan pertanyaan paling sedikit menang.', create: palingSedikit },
    { id: 'spanduk', icon: '🎏', label: 'Spanduk Luntur', desc: 'Pulihkan tiga spanduk yang kehilangan huruf vokal, huruf konsonan, atau huruf berselang-seling. Lalu, bandingkan hasilnya.', create: spandukLuntur },
    { id: 'pesan', icon: '✉️', label: 'Pesan Hemat', desc: 'Satu tim mengetik pesan dan memilih huruf yang dihilangkan. Tim lain memulihkannya sampai sama persis.', create: pesanHemat },
  ],
  create: ronde('sl tebak-huruf', [
    tahap(
      langkahTebak({ teks: 'Panitia memilih satu provinsi secara rahasia. Ajukan pertanyaan yang jawabannya ya atau tidak sampai hanya satu provinsi yang masih mungkin.' }),
    ),
    tahap(
      lengkapi({ teks: 'Penjawab licik belum memilih provinsi apa pun. Berapa provinsi yang tersisa untuk setiap jawaban? Gunakan peta untuk menghitungnya.', adegan: () => dua(duaTanya('?a', '?b', '?c', '?d'), peta(semua())), opsi: [6, 7, 12, 19, 26, 32], jawab: { a: 6, b: 32, c: 19, d: 19 }, salah: (k) => (k.some((x) => x < 'c') ? 'Hitung petak pada kelompok Jawa di peta. Lalu, kurangkan hasilnya dari 38.' : 'Nomor 1 sampai 19 mendapat jawaban ya. Berapa nomor yang mendapat jawaban tidak?'), ok: 'Benar. Pertanyaan pertama menyisakan 6 atau 32 provinsi. Pertanyaan kedua selalu menyisakan 19 provinsi.' }),
      uji(() => dua(ucap(licikNode(), 'Aku selalu memilih jawaban yang menyisakan provinsi paling banyak.'), duaTanya(6, 32, 19, 19)), [
        { teks: 'Apa jawaban penjawab licik untuk pertanyaan “Apakah provinsinya di Pulau Jawa?”', opsi: ['Ya', 'Tidak', 'Ya dan tidak sama saja baginya'], benar: 'Tidak', salah: 'Bandingkan 6 provinsi dan 32 provinsi. Mana yang lebih banyak?', ok: 'Benar. Jawaban tidak menyisakan 32 provinsi.' },
        { teks: 'Apa jawabannya untuk pertanyaan “Apakah nomornya 19 atau kurang?”', opsi: ['Ya', 'Tidak', 'Ya dan tidak sama saja baginya'], benar: 'Ya dan tidak sama saja baginya', salah: 'Bandingkan banyak provinsi yang tersisa untuk jawaban ya dan jawaban tidak.', ok: 'Benar. Kedua jawaban menyisakan 19 provinsi.' },
        satu('Pertanyaan mana yang lebih baik untuk melawan penjawab licik?', 'Pertanyaan tentang nomor, karena sisanya paling banyak 19 provinsi', ['Pertanyaan tentang Pulau Jawa, karena sisanya bisa hanya 6 provinsi', 'Keduanya sama baiknya, karena sama-sama menyingkirkan provinsi'], 'Penjawab licik tidak akan memberi jawaban yang menguntungkan bagimu. Bandingkan sisa yang paling banyak pada kedua pertanyaan.', 'Benar. Pertanyaan yang baik membagi provinsi menjadi dua bagian yang sama besar.'),
      ], 3400),
    ),
    tahap(
      lengkapi({ teks: 'Setiap pertanyaan membagi provinsi yang tersisa menjadi dua bagian yang hampir sama besar. Penjawab licik memilih bagian yang lebih besar. Isi banyak provinsi yang tersisa.', adegan: () => rantai([38, '?1', '?2', '?3', '?4', '?5', '?6'], 'Sisa provinsi sesudah setiap pertanyaan'), opsi: [1, 2, 3, 4, 5, 9, 10, 18, 19], jawab: { 1: 19, 2: 10, 3: 5, 4: 3, 5: 2, 6: 1 }, salah: 'Bagi dua angka sebelumnya. Jika hasilnya tidak sama besar, ambil bagian yang lebih besar. Misalnya, 19 dibagi menjadi 9 dan 10, jadi sisanya 10.', ok: 'Benar. Dengan strategi ini, provinsi apa pun pasti tertebak dalam 6 pertanyaan.' }),
      langkahTebak({ teks: 'Buktikan strategi itu. Kalahkan penjawab licik dalam paling banyak 6 pertanyaan.', licik: true, batas: 6 }),
    ),
    tahap(
      uji(() => el('div', { class: 'tbp-pola' }, [1, 2, 3, 4, 5].map((i) => el('div', null, el('small', null, `ke-${i}`), el('span', { class: 'ya' }, 'Ya'), el('span', { class: 'tidak' }, 'Tidak')))), [
        { teks: 'Setiap jawaban hanya memiliki dua kemungkinan, yaitu ya atau tidak. Berapa pola yang dapat dibentuk oleh lima jawaban?', opsi: [10, 25, 32, 38], benar: 32, salah: 'Kalikan angka 2 sebanyak lima kali.', ok: 'Benar. 2 × 2 × 2 × 2 × 2 = 32 pola.' },
        satu('Provinsinya ada 38, sedangkan pola jawabannya hanya 32. Apa akibatnya bagi penebak?', 'Paling sedikit dua provinsi memiliki pola jawaban yang sama', ['Enam pola jawaban tidak terpakai', 'Setiap provinsi memiliki pola jawaban sendiri'], 'Bayangkan 38 orang duduk di 32 kursi. Apa yang pasti terjadi?', 'Benar. Penebak tidak dapat membedakan provinsi yang pola jawabannya sama.'),
      ]),
      uji(() => rantai([38, 19, 10, 5, 3, '…'], 'Sisa provinsi saat melawan penjawab licik'), [
        { teks: 'Penjawab licik selalu dapat menyisakan paling sedikit separuh provinsi. Berapa provinsi yang masih tersisa sesudah 5 pertanyaan?', opsi: [0, 1, 2, 3], benar: 2, salah: 'Sesudah 4 pertanyaan masih tersisa 3 provinsi. Bagi dua lagi, lalu ambil bagian yang lebih besar.', ok: 'Benar. Masih ada 2 provinsi yang mungkin, jadi 5 pertanyaan tidak cukup.' },
      ]),
    ),
    tahap(
      lengkapi({ teks: 'Jawaban yang membagi dua semua pilihan memberi informasi sebanyak 1 bit. Berapa bit yang dibutuhkan untuk menunjuk satu pilihan?', adegan: kartuBit, opsi: [1, 2, 3, 4, 5, 6, 7, 10, 20], jawab: Object.fromEntries(BIT.map((n, i) => [i, bit(n)])), salah: (k) => (k.some((i) => i < 4) ? 'Bagi dua banyak pilihannya sampai tersisa satu. Hitung berapa kali kamu membaginya.' : 'Kalikan angka 2 berulang kali sampai hasilnya sama dengan atau lebih besar daripada banyak pilihannya.'), ok: 'Benar. Satu dari sejuta pilihan pun dapat ditemukan dengan 20 pertanyaan.' }),
      uji(() => tabel(['Banyak pilihan', '2', '4', '8', '16'], [['Banyak bit', 1, 2, 3, 4]]).node, [
        satu('Banyak pilihannya selalu menjadi dua kali lipat. Apa yang terjadi pada banyak bitnya?', 'Banyak bitnya hanya bertambah 1', ['Banyak bitnya juga menjadi dua kali lipat', 'Banyak bitnya tidak berubah'], 'Bandingkan angka pada baris kedua dari kiri ke kanan.', 'Benar. Satu bit tambahan cukup untuk menunjuk satu dari dua kali lipat pilihan.'),
      ]),
    ),
    tahap(
      langkahSpanduk(0), langkahSpanduk(1), langkahSpanduk(2),
      lengkapi({ teks: 'Lengkapi papan perbandingan ketiga spanduk. Tanda garis bawah menunjukkan huruf yang luntur.', adegan: () => kolom(tigaSpanduk(), tabel(['', 'Spanduk 1', 'Spanduk 2', 'Spanduk 3'], [['Banyak huruf seluruhnya', 26, 24, 28], ['Huruf yang luntur', '?a', '?b', '?c'], ['Persentase yang luntur', '?d', '?e', '?f']], 'kiri').node), opsi: (i) => (i < 'd' ? [10, 11, 12, 13, 14, 15] : ['25%', '40%', '50%', '60%']), jawab: { a: 13, b: 12, c: 14, d: '50%', e: '50%', f: '50%' }, salah: (k) => (k.some((x) => x < 'd') ? 'Hitung garis bawah pada setiap spanduk. Tanda hubung pada CITA-CITA bukan huruf.' : 'Bandingkan banyak huruf yang luntur dengan banyak huruf seluruhnya.'), ok: 'Benar. Ketiga spanduk kehilangan tepat separuh hurufnya.' }),
      uji(() => tigaSpanduk(), [
        { teks: 'Ketiga spanduk kehilangan separuh hurufnya. Namun, kebanyakan orang paling sulit memulihkan spanduk 2. Jenis huruf apa yang luntur pada spanduk itu?', opsi: ['Huruf vokal', 'Huruf konsonan', 'Huruf berselang-seling'], benar: 'Huruf konsonan', salah: 'Lihat huruf yang masih tersisa pada spanduk 2, yaitu O, A, A, I, dan seterusnya.', ok: 'Benar. Spanduk 2 hanya menyisakan huruf vokal.' },
      ]),
    ),
    tahap(
      lengkapi({ teks: 'Satu huruf juga dapat ditebak dengan strategi membagi dua. Ada 5 huruf vokal dan 21 huruf konsonan. Isi banyak huruf yang masih mungkin.', adegan: () => kolom(rantai([5, '?a', '?b', '?c'], 'Huruf vokal'), rantai([21, '?p', '?q', '?r', '?s', '?t'], 'Huruf konsonan')), opsi: [1, 2, 3, 4, 5, 6, 10, 11], jawab: { a: 3, b: 2, c: 1, p: 11, q: 6, r: 3, s: 2, t: 1 }, salah: 'Bagi dua angka sebelumnya. Jika hasilnya tidak sama besar, ambil bagian yang lebih besar.', ok: 'Benar. Satu huruf vokal membutuhkan 3 pertanyaan, dan satu huruf konsonan membutuhkan 5 pertanyaan.' }),
      lengkapi({ teks: 'Berapa pertanyaan yang paling banyak dibutuhkan jika setiap huruf yang luntur ditebak satu per satu?', adegan: () => tabel(['', 'Huruf yang luntur', 'Pertanyaan per huruf', 'Paling banyak'], [['Spanduk 1', '13 vokal', '?a', '?b'], ['Spanduk 2', '12 konsonan', '?c', '?d']], 'kiri'), opsi: (i) => ({ a: [2, 3, 5], c: [3, 4, 5], b: [16, 26, 39, 65], d: [17, 36, 48, 60] })[i], jawab: { a: 3, b: 39, c: 5, d: 60 }, salah: (k) => (k.some((x) => 'ac'.includes(x)) ? 'Huruf vokal membutuhkan 3 pertanyaan. Huruf konsonan membutuhkan 5 pertanyaan.' : 'Kalikan banyak huruf yang luntur dengan banyak pertanyaan per huruf.'), ok: 'Benar. 13 × 3 = 39 dan 12 × 5 = 60.' }),
      uji(() => tabel(['', 'Huruf yang luntur', 'Paling banyak'], [['Spanduk 1', '13 vokal', '39 pertanyaan'], ['Spanduk 2', '12 konsonan', '60 pertanyaan']], 'kiri').node, [
        { teks: 'Spanduk mana yang kehilangan lebih banyak informasi?', opsi: ['Spanduk 1', 'Spanduk 2', 'Keduanya sama'], benar: 'Spanduk 2', salah: 'Makin banyak pertanyaan yang dibutuhkan, makin banyak informasi yang hilang.', ok: 'Benar. Hurufnya yang hilang lebih sedikit, tetapi informasinya lebih banyak.' },
      ]),
      uji(() => el('div', { class: 'tbp-kain' }, el('span', { class: 'tbp-kata' }, [...'SEKOLA'].map((h) => el('span', { class: 'tbp-huruf' }, h)), el('span', { class: 'tbp-huruf luntur' }))), [
        { teks: 'Kata ini kehilangan huruf terakhirnya. Huruf apa yang membentuk kata bahasa Indonesia?', opsi: ['H', 'K', 'N', 'R'], benar: 'H', salah: 'Baca seluruh kata dengan huruf itu. Apakah kata itu ada dalam bahasa Indonesia?', ok: 'Benar. Hanya huruf H yang cocok, yaitu SEKOLAH.', sesudah: () => {} },
        { teks: 'Berapa pertanyaan yang kamu butuhkan untuk menebak huruf H itu?', opsi: [0, 1, 5, 21], benar: 0, salah: 'Hanya ada satu huruf yang mungkin. Apakah kamu masih perlu bertanya?', ok: 'Benar. Hurufnya sudah pasti, jadi kamu tidak perlu bertanya.' },
        { teks: 'Huruf yang mudah ditebak dari huruf di sekitarnya membawa informasi yang …', opsi: ['sedikit', 'banyak'], benar: 'sedikit', salah: 'Ingat, huruf H tadi tertebak tanpa satu pertanyaan pun.', ok: 'Benar. Karena itu, teks dapat dimampatkan dan ponsel dapat menebak kata berikutnya.' },
      ], 3400),
    ),
    tahap(
      penerima, pengirim,
      uji(() => el('div', { class: 'tbp-tiga' }, [['Pesan 1', 'K_TA B_L_J_R D_ S_K_L_H'], ['Pesan 2', 'TEMUI W_Y_N DI RUANG _7']].map(([a, b]) => el('div', null, el('b', null, a), el('code', null, b)))), [
        satu('Kata seperti apa yang hurufnya sebaiknya tidak dihilangkan?', 'Nama orang dan angka, karena sulit ditebak dari kata lain', ['Kata yang sering dipakai, karena semua orang mengenalnya', 'Kata yang panjang, karena hurufnya banyak'], 'Bandingkan kedua pesan itu. Bagian mana yang tidak dapat kamu pastikan?', 'Benar. Nama orang dan angka membawa banyak informasi.'),
        satu('Dalam pesan singkat, orang menulis “dgn” dan “tdk”. Mengapa singkatan itu tetap dapat dibaca?', 'Huruf konsonannya cukup untuk mengenali kata yang sering dipakai', ['Huruf vokal tidak pernah membawa informasi', 'Kata yang pendek tidak memiliki huruf vokal'], 'Kata apa yang kamu baca dari “dgn”? Petunjuk apa yang kamu pakai?', 'Benar. Kata lain di dalam kalimat juga membantu pembaca.'),
      ], 3400),
    ),
  ]),
};
