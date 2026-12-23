// Baju untuk Karnaval — SD Awal (7–9 tahun), mendaftar semua kemungkinan.
// Pair three tops with two bottoms, in a tidy order so that none is missed.

import { beruntun, button, dnd, el, gb, kabar, nomor, onTap, ronde, shake, tanya } from './sda-kit.js';

const ATASAN = ['merah', 'kuning', 'hijau'], BAWAHAN = ['celana', 'sarung'], KEPALA = { topi: 'topi', ikat: 'ikat kepala' };
const nama = ([a, b, k]) => `baju ${a} dengan ${b}${k ? ` dan ${KEPALA[k]}` : ''}`;
const setelan = ([a, b, k], cls = '') => el('span', { class: `krn-orang ${cls}` }, k ? gb(`kepala-${k}`, `tutup ${k}`) : null, gb('raut-senang', 'muka'), gb(`bawah-${b}`, 'bawah'), gb(`kaus-${a}`, 'kaus'));
const kunci = (p) => p.join('-');

function catatanDea(wrap, ctx, next) {
  const CATATAN = [['merah', 'celana'], ['hijau', 'sarung'], ['kuning', 'celana'], ['merah', 'celana'], ['kuning', 'sarung']];
  const pesan = kabar();
  let pilih = [], beres = false;
  const kartu = CATATAN.map((p, i) => {
    const k = el('button', { class: 'pk-kartu krn-kartu', type: 'button' }, setelan(p), nomor(i + 1));
    return onTap(k, () => {
      if (beres) return;
      pilih = pilih.includes(i) ? pilih.filter((x) => x !== i) : [...pilih, i];
      k.classList.toggle('pilih', pilih.includes(i));
      ctx.sound.tap();
      if (pilih.length < 2) return;
      const [a, b] = pilih;
      if (kunci(CATATAN[a]) !== kunci(CATATAN[b])) {
        ctx.mistake();
        pesan.salah(`Nomor ${a + 1} adalah ${nama(CATATAN[a])}, sedangkan nomor ${b + 1} adalah ${nama(CATATAN[b])}.`);
        pilih.forEach((x) => { kartu[x].classList.remove('pilih'); shake(kartu[x]); });
        pilih = [];
        return;
      }
      beres = true;
      ctx.sound.good();
      pesan.ok('Benar. Nomor 1 dan nomor 4 sama-sama baju merah dengan celana.');
      setTimeout(() => {
        if (!deret.isConnected) return;
        kartu[3].classList.add('coret');
        wrap.replaceChildren();
        beruntun(wrap, ctx, deret, [
          { teks: 'Pasangan yang ditulis dua kali hanya dihitung satu kali. Berapa pasangan yang berbeda pada catatan Dea?', opsi: [3, 4, 5, 6], benar: 4, salah: 'Hitung semua pasangan, tetapi jangan hitung nomor 4.', ok: 'Benar. Ada 4 pasangan yang berbeda.' },
          { teks: 'Regu Dea berisi enam anak. Cukupkah 4 pasangan itu supaya setiap anak memakai pasangan yang berbeda?', opsi: ['cukup', 'belum cukup'], benar: 'belum cukup', salah: 'Bandingkan 4 pasangan dan 6 anak.', ok: 'Benar. Dea masih harus mencari pasangan yang lain.' },
        ], () => next(2600));
      }, 1900);
    });
  });
  const deret = el('div', { class: 'krn-deret' }, kartu);
  wrap.append(tanya('Dea mencatat lima pasangan baju, tetapi catatannya acak. Ada pasangan yang ditulis dua kali. Ketuk dua pasangan yang sama.'), deret, pesan.node);
}

function catatRapi(wrap, ctx, next) {
  const pesan = kabar();
  let sisa = 4;
  const kotak = (a, b, n) => { const isi = a === 'merah'; return el('div', { class: `krn-kotak ${isi ? 'isi' : ''}`, 'data-drop': isi ? null : `${a}-${b}`, 'data-a': a }, nomor(n), isi ? setelan([a, b]) : el('span', { class: 'krn-tanya' }, gb(`kaus-${a}`), el('b', null, '?'))); };
  let n = 0;
  const pohon = el('div', { class: 'krn-pohon' }, ATASAN.map((a) => el('div', { class: 'krn-cabang' }, el('div', { class: 'krn-atas' }, gb(`kaus-${a}`), el('b', null, `baju ${a}`)), el('div', { class: 'krn-anak' }, BAWAHAN.map((b) => kotak(a, b, ++n))))));
  const tray = el('div', { class: 'krn-tray' }, BAWAHAN.map((b) => el('div', { class: 'krn-potong', 'data-drag': '', 'data-b': b }, gb(`bawah-${b}`), el('b', null, b))));
  const papan = el('div', { class: 'krn-papan' }, pohon, tray);
  dnd(papan, (item, target) => {
    const b = item.dataset.b, a = target.dataset.a, saudara = [...target.parentNode.children].find((x) => x !== target);
    if (saudara.dataset.b === b || target.dataset.b) { ctx.mistake(); shake(target); pesan.salah(target.dataset.b ? 'Kotak itu sudah terisi.' : `Pasangan ${nama([a, b])} sudah ada di sebelahnya.`); return; }
    target.dataset.b = b;
    target.classList.add('isi');
    target.lastChild.replaceWith(setelan([a, b]));
    ctx.sound.tap();
    pesan.hapus();
    if (--sisa) return;
    pesan.ok('Rapi sekali! Setiap baju sudah dipasangkan dengan celana dan sarung.');
    ctx.sound.good();
    setTimeout(() => {
      if (!pohon.isConnected) return;
      wrap.replaceChildren();
      beruntun(wrap, ctx, pohon, [
        { teks: 'Berapa banyak pasangan seluruhnya?', opsi: [4, 5, 6, 8], benar: 6, salah: 'Setiap baju memiliki 2 pasangan. Hitung 2 + 2 + 2.', ok: 'Benar. 2 + 2 + 2 = 6, jadi cukup untuk enam anak.' },
        { teks: 'Catatan Dea hanya berisi merah dengan celana, hijau dengan sarung, kuning dengan celana, dan kuning dengan sarung. Pasangan mana yang terlewat?', opsi: ['Merah dengan sarung, dan hijau dengan celana.', 'Merah dengan sarung, dan kuning dengan celana.', 'Hijau dengan sarung, dan merah dengan celana.'], benar: 'Merah dengan sarung, dan hijau dengan celana.', salah: 'Cocokkan catatan Dea dengan diagram satu per satu.', ok: 'Benar. Pasangan yang terlewat mudah ditemukan kalau catatannya rapi.' },
      ], () => next(3000));
    }, 1900);
  });
  wrap.append(tanya('Bu Hasna mengajarkan cara mencatat yang rapi. Ambil satu baju, lalu pasangkan dengan setiap bawahan. Seret celana dan sarung ke kotak yang kosong.'), papan, pesan.node);
}

// Dress a child and fill a table of pairs. Repeated pairs are marked, not counted.
const isiTabel = ({ atasan, sudah = [], teks, soal }) => (wrap, ctx, next) => {
  const pesan = kabar();
  let a = null, b = null;
  const ada = new Set(sudah.map(kunci));
  const sel = {};
  const tabel = el('div', { class: 'krn-tabel', style: { '--n': atasan.length } }, el('span'), atasan.map((x) => el('b', null, `baju ${x}`)),
    BAWAHAN.flatMap((y) => [el('b', null, y), ...atasan.map((x) => (sel[`${x}-${y}`] = el('div', { class: 'krn-sel' }, ada.has(`${x}-${y}`) ? setelan([x, y]) : null)))]));
  const coba = el('div', { class: 'krn-coba' });
  const pilih = (jenis, daftar) => el('div', { class: 'krn-pilih' }, daftar.map((x) => onTap(el('button', { class: 'pk-kartu', type: 'button', 'data-x': x }, gb(jenis === 'a' ? `kaus-${x}` : `bawah-${x}`), el('b', null, x)), (e) => {
    if (jenis === 'a') a = x; else b = x;
    [...e.currentTarget.parentNode.children].forEach((k) => k.classList.toggle('pilih', k === e.currentTarget));
    ctx.sound.tap();
    gambar();
  })));
  const gambar = () => { coba.replaceChildren(a && b ? setelan([a, b]) : el('span', { class: 'krn-tanya' }, a ? gb(`kaus-${a}`) : b ? gb(`bawah-${b}`) : null, el('b', null, '?'))); catat.disabled = !(a && b); };
  const catat = button('Catat', () => {
    if (!a || !b) return;
    const k = `${a}-${b}`;
    if (ada.has(k)) { ctx.mistake(); shake(sel[k]); pesan.salah(`Pasangan ${nama([a, b])} sudah ada di tabel, jadi tidak dihitung lagi.`); return; }
    ada.add(k);
    sel[k].append(setelan([a, b]));
    ctx.sound.good();
    const sisa = atasan.length * 2 - ada.size;
    pesan.ok(sisa ? `Pasangan baru dicatat, yaitu ${nama([a, b])}. Masih ada ${sisa} pasangan lagi.` : 'Semua kotak tabel sudah terisi.');
    if (sisa) return;
    catat.disabled = true;
    setTimeout(() => { if (!tabel.isConnected) return; wrap.replaceChildren(); beruntun(wrap, ctx, tabel, soal, () => next(2800)); }, 1700);
  }, 'primary');
  gambar();
  wrap.append(tanya(teks), el('div', { class: 'pk-dua krn-dua' }, el('div', { class: 'krn-buat' }, pilih('a', atasan), pilih('b', BAWAHAN), el('div', { class: 'pk-baris krn-jadi' }, coba, catat)), tabel), pesan.node);
};

function penutupKepala(wrap, ctx, next) {
  const pesan = kabar(), temuan = [];
  let b = null, k = null;
  const ada = new Set();
  const kotak = [1, 2, 3, 4].map((n) => el('div', { class: 'krn-kotak' }, nomor(n)));
  const coba = el('div', { class: 'krn-coba' });
  const pilih = (daftar, ambil) => el('div', { class: 'krn-pilih' }, daftar.map(([x, gambarX, label]) => onTap(el('button', { class: 'pk-kartu', type: 'button' }, gb(gambarX), el('b', null, label)), (e) => {
    ambil(x);
    [...e.currentTarget.parentNode.children].forEach((y) => y.classList.toggle('pilih', y === e.currentTarget));
    ctx.sound.tap();
    gambar();
  })));
  const gambar = () => { coba.replaceChildren(b && k ? setelan(['merah', b, k]) : el('span', { class: 'krn-tanya' }, gb('kaus-merah'), el('b', null, '?'))); catat.disabled = !(b && k); };
  const catat = button('Catat', () => {
    if (!b || !k || temuan.length === 4) return;
    const s = ['merah', b, k];
    if (ada.has(kunci(s))) { ctx.mistake(); shake(coba); pesan.salah(`Setelan ${nama(s)} sudah dicatat.`); return; }
    ada.add(kunci(s));
    kotak[temuan.length].append(setelan(s));
    temuan.push(s);
    ctx.sound.good();
    if (temuan.length < 4) { pesan.ok(`Setelan baru dicatat. Masih ada ${4 - temuan.length} setelan lagi untuk baju merah.`); return; }
    pesan.ok('Semua setelan dengan baju merah sudah dicatat.');
    setTimeout(() => {
      if (!deret.isConnected) return;
      wrap.replaceChildren();
      beruntun(wrap, ctx, deret, [
        { teks: 'Baju merah memiliki 4 setelan. Berapa setelan untuk baju merah, baju kuning, dan baju hijau seluruhnya?', opsi: [7, 8, 12, 16], benar: 12, salah: 'Baju kuning dan baju hijau juga memiliki 4 setelan. Hitung 4 + 4 + 4.', ok: 'Benar. 4 + 4 + 4 = 12.' },
        { teks: 'Regu kelas 3 berisi 12 anak. Cukupkah 12 setelan itu supaya setiap anak memakai setelan yang berbeda?', opsi: ['cukup', 'belum cukup'], benar: 'cukup', salah: 'Bandingkan 12 setelan dan 12 anak.', ok: 'Benar. Setiap anak mendapat satu setelan yang berbeda.' },
      ], () => next(2800));
    }, 1700);
  }, 'primary');
  const deret = el('div', { class: 'krn-deret' }, kotak);
  gambar();
  wrap.append(tanya('Sekarang setiap anak juga memakai penutup kepala, yaitu topi atau ikat kepala. Catat semua setelan yang berbeda dengan baju merah. Ketuk bawahan dan penutup kepala, lalu tekan Catat.'),
    el('div', { class: 'pk-dua krn-dua' }, el('div', { class: 'krn-buat' }, pilih(BAWAHAN.map((x) => [x, `bawah-${x}`, x]), (x) => { b = x; }), pilih(Object.keys(KEPALA).map((x) => [x, `kepala-${x}`, KEPALA[x]]), (x) => { k = x; }), el('div', { class: 'pk-baris krn-jadi' }, coba, catat)), deret), pesan.node);
}

const enam = ATASAN.flatMap((a) => BAWAHAN.map((b) => [a, b]));

export default {
  id: 'sda-27-baju-karnaval',
  title: 'Baju untuk Karnaval',
  topic: 'Semua kemungkinan',
  jenjang: 'sd-awal',
  age: '7–9 tahun',
  icon: '👕',
  source: null,
  rounds: 5,
  maxPlayers: 4,
  goal: 'Anak mendaftar semua pasangan baju dengan urutan yang rapi sehingga tidak ada pasangan yang terulang atau terlewat.',
  create: ronde('baju-karnaval', [catatanDea, catatRapi,
    isiTabel({ atasan: ATASAN, teks: 'Sekarang isi tabel pasangan sendiri. Ketuk satu baju dan satu bawahan, lalu tekan Catat. Lakukan sampai semua kotak tabel terisi.', soal: [
      { teks: 'Baris celana berisi 3 pasangan, dan baris sarung berisi 3 pasangan. Berapa pasangan seluruhnya?', opsi: [5, 6, 9], benar: 6, salah: 'Hitung 3 + 3.', ok: 'Benar. 3 + 3 = 6, sama dengan 2 + 2 + 2.' }] }),
    isiTabel({ atasan: [...ATASAN, 'ungu'], sudah: enam, teks: 'Dua anak baru masuk ke regu Dea, dan Bu Hasna menemukan baju ungu. Catat pasangan baru dengan baju ungu. Ketuk baju dan bawahan, lalu tekan Catat.', soal: [
      { teks: 'Tadi ada 6 pasangan. Sekarang ada berapa pasangan?', opsi: [7, 8, 9, 12], benar: 8, salah: 'Baju ungu menambah 2 pasangan. Hitung 6 + 2.', ok: 'Benar. 6 + 2 = 8.' },
      { teks: 'Regu Dea sekarang berisi delapan anak. Cukupkah pasangannya?', opsi: ['cukup', 'belum cukup'], benar: 'cukup', salah: 'Bandingkan 8 pasangan dan 8 anak.', ok: 'Benar. Setiap anak mendapat pasangan yang berbeda.' }] }),
    penutupKepala]),
};
