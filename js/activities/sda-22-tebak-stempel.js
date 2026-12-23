// Tebak Hasil Stempel — SD Awal (7–9 tahun), membaca program ULANGI.
// Predict the cloth, run the program, compare. Then write a program for a cloth.

import { beruntun, button, duaTim, el, gb, kabar, langkah, onTap, ronde, shake, tanya } from './sda-kit.js';

const NAMA = { daun: 'CAP daun', bunga: 'CAP bunga', bintang: 'CAP bintang', geser: 'GESER' };
const cap = (j) => gb(`cap-${j}`);
const kartu = (k, onKetuk) => {
  const b = el(onKetuk ? 'button' : 'div', { class: `cps-kartu ${k}`, type: onKetuk ? 'button' : null, 'aria-label': NAMA[k] }, k === 'geser' ? el('span', null, '➜') : cap(k), el('small', null, k === 'geser' ? 'GESER' : 'CAP'));
  return onKetuk ? onTap(b, () => onKetuk(b)) : b;
};
const blok = (n, kartu, cls = '') => el('div', { class: `cps-blok ${cls}` }, el('b', null, 'ULANGI ', n, ' KALI'), el('div', null, kartu));

function kain(n, onKotak) {
  const isi = {};
  const kotak = Array.from({ length: n }, (_, i) => {
    const c = el(onKotak ? 'button' : 'div', { class: 'cps-kotak', type: onKotak ? 'button' : null, 'aria-label': `Kotak ${i + 1}` }, el('span'));
    return onKotak ? onTap(c, () => onKotak(i + 1, c)) : c;
  });
  const alat = el('span', { class: 'cps-alat' }, gb('stempel'));
  const node = el('div', { class: 'cps-kain', style: { '--n': n } }, kotak.map((c, i) => el('div', { class: 'cps-kolom' }, el('span', { class: 'cps-atas' }), c, el('i', null, i + 1))));
  return {
    node, isi, kotak,
    cap(i, j) { if (j) isi[i] = j; else delete isi[i]; kotak[i - 1]?.firstChild.replaceChildren(...(j ? [cap(j)] : [])); },
    alat(i) { node.querySelectorAll('.cps-atas')[i - 1]?.append(alat); if (i > n) alat.remove(); },
    bersih() { for (let i = 1; i <= n; i++) this.cap(i, null); kotak.forEach((c) => c.classList.remove('beda', 'sama')); },
  };
}

// All steps of ULANGI n (cards), and the cloth it makes.
const jabar = (n, isi) => Array.from({ length: n }, () => isi.map((k, i) => [k, i])).flat();
function hasil(n, isi) {
  const h = {};
  let p = 1;
  for (const [k] of jabar(n, isi)) { if (k === 'geser') p++; else h[p] = k; }
  return { h, p };
}
function jalankan(k, kartuNode, n, isi, sound, done) {
  k.bersih();
  k.alat(1);
  let p = 1;
  const semua = jabar(n, isi);
  langkah(k.node, semua.length, 420, (i) => {
    const [c, j] = semua[i];
    kartuNode.forEach((x, y) => x.classList.toggle('nyala', y === j));
    if (c === 'geser') k.alat(++p); else { k.cap(p, c); sound.stomp?.(); }
  }, () => { kartuNode.forEach((x) => x.classList.remove('nyala')); done(); });
}

const tebak = ({ nama, n, isi, teks, soal, palet = ['daun', 'bunga', 'bintang'] }) => (wrap, ctx, next) => {
  const pesan = kabar();
  let alat = palet[0], sibuk = false;
  const { h } = hasil(n, isi);
  const node = isi.map((k) => kartu(k));
  const tebakan = kain(8, (i) => { if (sibuk) return; tebakan.cap(i, tebakan.isi[i] === alat ? null : alat); tebakan.kotak[i - 1].classList.remove('beda', 'sama'); ctx.sound.tap(); });
  const bukti = kain(8);
  bukti.alat(1);
  const pilih = el('div', { class: 'cps-palet' }, palet.map((j) => onTap(el('button', { class: `cps-pilih ${j === alat ? 'pilih' : ''}`, type: 'button', 'aria-label': NAMA[j] }, cap(j)), (e) => {
    alat = j;
    [...pilih.children].forEach((x) => x.classList.toggle('pilih', x === e.currentTarget));
  })));
  const jalan = button('▶ Jalankan', () => {
    if (sibuk) return;
    if (!Object.keys(tebakan.isi).length) { pesan.info('Isi kain tebakanmu dulu. Ketuk gambar cap, lalu ketuk kotak di kain.'); return; }
    sibuk = true;
    jalan.disabled = true;
    pesan.hapus();
    jalankan(bukti, node, n, isi, ctx.sound, () => {
      let beda = 0;
      tebakan.kotak.forEach((c, i) => { const sama = tebakan.isi[i + 1] === h[i + 1]; c.classList.toggle('beda', !sama); c.classList.toggle('sama', sama && Boolean(h[i + 1])); beda += !sama; });
      if (beda) { ctx.mistake(); pesan.salah(`Ada ${beda} kotak yang berbeda. Perhatikan kartu GESER, lalu perbaiki tebakanmu.`); sibuk = false; jalan.disabled = false; return; }
      ctx.sound.good();
      pesan.ok('Tebakanmu sama dengan hasilnya!');
      setTimeout(() => {
        if (!bukti.node.isConnected) return;
        wrap.replaceChildren();
        beruntun(wrap, ctx, el('div', { class: 'cps-susun' }, blok(n, node), bukti.node), soal, () => next(2600));
      }, 1600);
    });
  }, 'primary');
  wrap.append(tanya(teks), el('div', { class: 'cps-susun' }, el('div', { class: 'cps-atasan' }, el('b', { class: 'cps-nama' }, nama), blok(n, node), pilih),
    el('div', { class: 'cps-baris' }, el('b', null, 'Tebakanmu'), tebakan.node), el('div', { class: 'cps-baris' }, el('b', null, 'Hasilnya'), bukti.node)), jalan, pesan.node);
};

// Program editor: repeat count and up to `maks` cards.
function editor({ palet, maks, sound, pesan, sasaran, selesai }) {
  let n = 1, isi = [], node = [], sibuk = false;
  const kerja = kain(8);
  kerja.alat(1);
  const angka = el('span', { class: 'cps-n' }), dalam = el('div', { class: 'cps-isi' });
  const gambar = () => {
    angka.textContent = n;
    node = isi.map((k, i) => kartu(k, () => { if (sibuk) return; isi.splice(i, 1); gambar(); }));
    dalam.replaceChildren(...node, ...Array.from({ length: maks - isi.length }, () => el('div', { class: 'cps-kartu kosong' })));
    jalan.disabled = !isi.length;
  };
  const ubah = (d) => () => { if (sibuk) return; n = Math.max(1, Math.min(8, n + d)); sound.tap(); gambar(); };
  const jalan = button('▶ Jalankan', () => {
    if (sibuk || !isi.length) return;
    sibuk = true;
    pesan.hapus();
    jalankan(kerja, node, n, isi, sound, () => {
      const { h, p } = hasil(n, isi);
      const kotak = Array.from({ length: Math.max(8, p) }, (_, i) => i + 1);
      const beda = kotak.filter((i) => h[i] !== sasaran[i]);
      kerja.kotak.forEach((c, i) => c.classList.toggle('beda', beda.includes(i + 1)));
      sibuk = selesai(beda.length, n, isi) === true;
    });
  }, 'primary');
  const blokNode = el('div', { class: 'cps-blok edit' }, el('b', null, 'ULANGI ', button('−', ubah(-1), 'kecil'), angka, button('＋', ubah(1), 'kecil'), ' KALI'), dalam);
  const pilih = el('div', { class: 'cps-palet' }, [...palet, 'geser'].map((k) => kartu(k, (b) => { if (sibuk) return; if (isi.length === maks) { shake(b); return; } isi.push(k); sound.tap(); gambar(); })), jalan);
  gambar();
  return { node: [blokNode, pilih, el('div', { class: 'cps-baris' }, el('b', null, 'Hasilnya'), kerja.node)] };
}

function tulis(wrap, ctx, next) {
  const sasaran = hasil(2, ['daun', 'geser', 'daun', 'geser', 'bunga', 'geser']).h;
  const pesan = kabar();
  const contoh = kain(8);
  Object.entries(sasaran).forEach(([i, j]) => contoh.cap(Number(i), j));
  const e = editor({ palet: ['daun', 'bunga'], maks: 6, sound: ctx.sound, pesan, sasaran, selesai(beda, n) {
    if (beda) { ctx.mistake(); pesan.salah(`Ada ${beda} kotak yang belum sama dengan kain Zahra. Cari bagian yang berulang di kainnya.`); return false; }
    if (n === 1) { ctx.mistake(); pesan.salah('Kainnya sudah sama, tetapi kartunya banyak sekali. Pakai angka ulangan yang lebih besar.'); return false; }
    pesan.ok('Programnya benar. Bagian daun, daun, bunga muncul dua kali di kain Zahra.');
    next(3000);
    return true;
  } });
  wrap.append(tanya('Zahra sudah mencap kainnya. Tulis program yang menghasilkan kain itu. Ketuk kartu untuk mengisinya, lalu atur angka ulangannya.'),
    el('div', { class: 'cps-susun' }, el('div', { class: 'cps-baris' }, el('b', null, 'Kain Zahra'), contoh.node), e.node), pesan.node);
}

function panjang(wrap, ctx, next) {
  const kotak = (n, j) => el('div', { class: 'cps-kolom' }, el('div', { class: `cps-kotak ${j ? '' : 'tanya'}` }, el('span', null, j ? cap(j) : '?')), el('i', null, n));
  const sembilan = kotak(9), dua = kotak(20);
  const titik = () => el('b', { class: 'cps-titik' }, '...');
  const k = el('div', { class: 'cps-kain', style: { '--n': 10 } }, [1, 2, 3, 4, 5, 6].map((n) => kotak(n, n % 2 ? 'daun' : 'bunga')), titik(), sembilan, titik(), dua);
  const isi = (node, j) => () => { node.firstChild.classList.remove('tanya'); node.firstChild.firstChild.replaceChildren(cap(j)); };
  const dua2 = [[cap('daun'), 'daun'], [cap('bunga'), 'bunga']];
  beruntun(wrap, ctx, el('div', { class: 'cps-susun' }, blok(10, ['daun', 'geser', 'bunga', 'geser'].map((x) => kartu(x))), k), [
    { teks: 'Sekarang angka ulangannya 10, dan kainnya panjang sekali. Cap apa yang ada di kotak 9?', opsi: dua2, benar: 'daun', salah: 'Lihat cap di kotak 1, 3, dan 5. Semuanya bernomor ganjil.', ok: 'Benar. Kotak bernomor ganjil selalu berisi daun.', sesudah: isi(sembilan, 'daun') },
    { teks: 'Cap apa yang ada di kotak 20?', opsi: dua2.map(([, j]) => [cap(j), j]), benar: 'bunga', salah: 'Lihat cap di kotak 2, 4, dan 6. Semuanya bernomor genap.', ok: 'Benar. Kotak bernomor genap selalu berisi bunga.', sesudah: isi(dua, 'bunga') },
    { teks: 'Berapa banyak cap daun di kain itu?', opsi: [5, 10, 20], benar: 10, salah: 'Setiap putaran mencap satu daun. Berapa kali programnya berputar?', ok: 'Benar. Programnya berputar 10 kali, jadi ada 10 cap daun.' },
  ], () => next(2600));
}

const misteri = duaTim('stempel', {
  tirai: false,
  sembunyi(wrap, t) {
    let pola = [], n = 2;
    const contoh = kain(8);
    const gambar = () => {
      contoh.bersih();
      for (let i = 0; i < n; i++) pola.forEach((j, k) => { if (j !== 'kosong') contoh.cap(i * pola.length + k + 1, j); });
      angka.textContent = n;
      siap.disabled = pola.length < 1;
      banyak(0);
    };
    const angka = el('span', { class: 'cps-n' });
    const banyak = (d) => { const m = Math.min(4, Math.floor(8 / Math.max(1, pola.length))); const baru = Math.max(2, Math.min(m, n + d)); if (baru !== n) { n = baru; gambar(); } };
    const pilih = ['daun', 'bunga', 'bintang', 'kosong'].map((j) => onTap(el('button', { class: 'cps-pilih', type: 'button', 'aria-label': j }, j === 'kosong' ? el('b', null, 'kosong') : cap(j)), (e) => {
      if (pola.length === 4 || (j === 'kosong' && !pola.length)) { shake(e.currentTarget); return; }
      pola.push(j);
      t.ctx.sound.tap();
      gambar();
    }));
    const siap = button('Kainnya sudah siap', () => t.siap({ pola, n }), 'primary');
    wrap.append(tanya(`${t.a}, buat pola yang berulang. Ketuk satu sampai empat gambar untuk polanya, lalu atur banyak ulangannya.`),
      el('div', { class: 'cps-susun' }, el('div', { class: 'cps-palet' }, pilih, button('Ulangi dari awal', () => { pola = []; n = 2; gambar(); })),
        el('div', { class: 'cps-palet' }, el('b', { class: 'cps-ulang' }, 'Diulang ', button('−', () => banyak(-1), 'kecil'), angka, button('＋', () => banyak(1), 'kecil'), ' kali')), contoh.node), siap);
    gambar();
  },
  tebak(wrap, t) {
    const { pola, n } = t.rahasia, pesan = kabar(), sasaran = {};
    for (let i = 0; i < n; i++) pola.forEach((j, k) => { if (j !== 'kosong') sasaran[i * pola.length + k + 1] = j; });
    const contoh = kain(8);
    Object.entries(sasaran).forEach(([i, j]) => contoh.cap(Number(i), j));
    let coba = 0;
    const e = editor({ palet: ['daun', 'bunga', 'bintang'], maks: 8, sound: t.ctx.sound, pesan, sasaran, selesai(beda, m) {
      const benar = !beda && m > 1;
      if (benar || ++coba === 3) { t.selesai(benar ? 3 - coba : 0, benar ? 'Hasil programnya sama dengan kain itu.' : 'Hasil programnya belum sama setelah tiga kali mencoba.'); return true; }
      t.ctx.sound.bad();
      pesan.salah(beda ? `Ada ${beda} kotak yang berbeda. ${t.b} masih boleh mencoba ${3 - coba} kali.` : `Pakai angka ulangan yang lebih besar daripada 1. ${t.b} masih boleh mencoba ${3 - coba} kali.`);
      return false;
    } });
    wrap.append(tanya(`${t.b}, tulis program dengan kartu ULANGI supaya hasilnya sama dengan kain ini.`), el('div', { class: 'cps-susun' }, el('div', { class: 'cps-baris' }, el('b', null, 'Kain misteri'), contoh.node), e.node), pesan.node);
  },
});

export default {
  id: 'sda-22-tebak-stempel',
  title: 'Tebak Hasil Stempel',
  topic: 'Membaca perulangan',
  jenjang: 'sd-awal',
  age: '7–9 tahun',
  icon: '🌿',
  source: null,
  rounds: 5,
  maxPlayers: 4,
  goal: 'Anak membaca program dengan kartu ULANGI, menebak hasilnya sebelum dijalankan, lalu menulis program untuk pola yang sudah ada.',
  extraModes: [{ id: 'misteri', icon: '🧵', label: 'Kain Misteri', desc: 'Satu tim mencap kain dengan pola berulang, lalu tim lain menulis programnya.', create: misteri }],
  create: ronde('stempel', [
    tebak({ nama: 'Program A', n: 3, isi: ['daun', 'geser', 'bunga', 'geser'], teks: 'Baca program A, lalu tebak hasilnya. Ketuk gambar cap, lalu ketuk kotak di kain tebakan. Stempel mulai di kotak 1. Setelah itu, tekan Jalankan.', soal: [
      { teks: 'Di kotak nomor berapa stempel berhenti?', opsi: [6, 7, 8], benar: 7, salah: 'Lihat tempat stempel di atas kain.', ok: 'Benar. Kartu GESER dijalankan 6 kali, jadi stempel berpindah dari kotak 1 ke kotak 7.' },
      { teks: 'Berapa kotak yang masih kosong?', opsi: [1, 2, 3], benar: 2, salah: 'Hitung kotak yang tidak berisi cap.', ok: 'Benar, yaitu kotak 7 dan kotak 8.' }] }),
    tebak({ nama: 'Program B', n: 3, isi: ['bintang', 'geser'], teks: 'Sekarang tebak hasil program B. Ketuk gambar cap, lalu ketuk kotak di kain tebakan. Setelah itu, tekan Jalankan.', soal: [
      { teks: 'Di kotak nomor berapa stempel berhenti?', opsi: [3, 4, 5], benar: 4, salah: 'Lihat tempat stempel di atas kain.', ok: 'Benar. Stempel bergeser tiga kali, dari kotak 1 ke kotak 4.' }] }),
    tebak({ nama: 'Program C', n: 3, isi: ['bintang', 'geser', 'geser'], teks: 'Program C mirip dengan program B, tetapi ada satu kartu tambahan. Tebak hasilnya di kain tebakan, lalu tekan Jalankan.', soal: [
      { teks: 'Kartu apa yang membedakan program C dari program B?', opsi: ['CAP bintang', 'GESER', 'ULANGI'], benar: 'GESER', salah: 'Program B berisi CAP bintang dan GESER. Bandingkan dengan program C.', ok: 'Benar. Ada satu kartu GESER tambahan di dalam ulangan.' },
      { teks: 'Kotak nomor berapa yang kosong di antara bintang?', opsi: ['1 dan 3', '2 dan 4', '3 dan 5'], benar: '2 dan 4', salah: 'Lihat kotak yang dilompati stempel.', ok: 'Benar. Stempel melompati satu kotak pada setiap putaran.' }] }),
    tulis, panjang]),
};
