// Pentas Boneka Jari — SD Awal (7–9 tahun), dua program berjalan bersamaan.
// Two scripts run beat by beat. Speaking on the same beat clashes; a TUNGGU card
// makes one puppet wait.

import { beruntun, button, el, gb, kabar, onTap, ronde, shake, tanya } from './sda-kit.js';

const JENIS = { B: 'BICARA', G: 'GERAK', T: 'TUNGGU' };
const IKON = { B: '💬', G: '〰️', T: '⏸️' };
const T = ['T', ''];
const NAMA = ['Kelinci', 'Gajah'];
const kartu = ([j, isi], onKetuk) => {
  const b = el(onKetuk ? 'button' : 'div', { class: `bnk-kartu ${j}`, type: onKetuk ? 'button' : null }, el('span', null, IKON[j]), el('small', null, JENIS[j]), isi ? el('b', null, isi) : null);
  return onKetuk ? onTap(b, () => onKetuk(b)) : b;
};

function panggung() {
  const boneka = ['kelinci', 'gajah'].map((n) => { const k = el('div', { class: 'bnk-balon' }), b = el('div', { class: 'bnk-boneka' }, k, el('span', { class: 'bnk-badan' }, gb(`jari-${n}`))); return { k, b }; });
  const ketuk = el('span', { class: 'bnk-ketuk' });
  const tabrak = el('span', { class: 'bnk-tabrak' }, '💥');
  const node = el('div', { class: 'bnk-panggung' }, boneka[0].b, el('div', { class: 'bnk-tengah' }, ketuk, tabrak), boneka[1].b);
  const p = {
    node,
    tampil(n, a, b) {
      ketuk.textContent = n ? `👏 ${n}` : '';
      const bentrok = a?.[0] === 'B' && b?.[0] === 'B';
      node.classList.toggle('bentrok', bentrok);
      [a, b].forEach((c, i) => {
        const { k, b: badan } = boneka[i];
        k.textContent = c?.[0] === 'B' ? c[1] : c?.[0] === 'G' ? `(${c[1]})` : '';
        badan.className = `bnk-boneka ${c?.[0] === 'G' ? 'gerak' : c?.[0] === 'B' ? 'bicara' : ''}`;
      });
      return bentrok;
    },
  };
  p.tampil(0);
  return p;
}

// Script board: one row per puppet, one column per beat.
function papan(n, naskah, { sisip, onKartu, onTunggu } = {}) {
  const kepala = Array.from({ length: n }, (_, i) => el('b', { class: 'bnk-no' }, i + 1));
  const node = el('div', { class: 'bnk-papan', style: { '--n': n } }, el('span'), kepala);
  const sel = [[], []];
  const api = {
    node, naskah,
    gambar() {
      node.querySelectorAll('.bnk-sel, .bnk-nama').forEach((x) => x.remove());
      naskah.forEach((baris, i) => {
        node.append(el('div', { class: `bnk-nama ${NAMA[i]}` }, gb(`jari-${NAMA[i].toLowerCase()}`), el('b', null, NAMA[i])));
        for (let j = 0; j < n; j++) {
          const c = baris[j], bisa = sisip?.[i];
          const isi = el('div', { class: `bnk-sel ${i ? 'gajah' : 'kelinci'}` },
            bisa && j <= baris.length && baris.length < n ? onTap(el('button', { class: 'bnk-sisip', type: 'button', 'aria-label': `Sisipkan TUNGGU di ketukan ${j + 1}` }, '＋'), () => { baris.splice(j, 0, T); onTunggu?.(true); api.gambar(); }) : null,
            c ? kartu(c, bisa && c[0] === 'T' ? () => { baris.splice(j, 1); onTunggu?.(false); api.gambar(); } : onKartu?.[i] ? (b) => onKartu[i](j, b) : null) : el('div', { class: 'bnk-kartu kosong' }));
          sel[i][j] = isi;
          node.append(isi);
        }
      });
    },
    tandai(j, cls) { kepala.forEach((k, x) => { if (cls === 'nyala') k.classList.toggle('nyala', x === j); }); if (cls === 'bentrok') { kepala[j].classList.add('bentrok'); sel.forEach((s) => s[j]?.classList.add('bentrok')); } },
    bersih() { node.querySelectorAll('.bentrok').forEach((x) => x.classList.remove('bentrok')); kepala.forEach((k) => k.classList.remove('nyala')); },
  };
  api.gambar();
  return api;
}

// Plays both scripts. done(clashes, togetherBeats).
function mainkan(p, b, sound, done) {
  const n = Math.max(b.naskah[0].length, b.naskah[1].length);
  const bentrok = [], bersama = [];
  b.bersih();
  let j = 0;
  (function maju() {
    if (!p.node.isConnected) return;
    if (j === n) { b.tandai(-1, 'nyala'); p.tampil(0); done(bentrok, bersama); return; }
    const x = b.naskah[0][j], y = b.naskah[1][j];
    b.tandai(j, 'nyala');
    if (p.tampil(j + 1, x, y)) { bentrok.push(j + 1); b.tandai(j, 'bentrok'); sound.bad(); } else sound.stomp?.();
    if (x?.[0] === 'G' && y?.[0] === 'G') bersama.push(j + 1);
    j++;
    setTimeout(maju, 1150);
  }());
}

function bacaNaskah(wrap, ctx, next) {
  const p = panggung(), b = papan(2, [[['B', 'Halo, Gajah!'], ['G', 'melambai']], [['B', 'Halo, Kelinci!'], ['G', 'melambai']]]);
  const adegan = el('div', { class: 'bnk-susun' }, p.node, b.node);
  const pesan = kabar();
  const mulai = button('▶ Mulai pentas', () => {
    mulai.disabled = true;
    mainkan(p, b, ctx.sound, () => {
      wrap.replaceChildren();
      beruntun(wrap, ctx, adegan, [
        { teks: 'Suara kedua boneka bertabrakan pada ketukan nomor berapa?', opsi: ['1', '2'], benar: '1', salah: 'Cari ketukan dengan dua kartu BICARA.', ok: 'Benar. Pada ketukan 1, Kelinci dan Gajah berbicara bersama.' },
        { teks: 'Pada ketukan 2, kedua boneka melambai bersama. Menurut aturan pentas, bolehkah itu?', opsi: ['boleh', 'tidak boleh'], benar: 'boleh', salah: 'Yang tidak boleh adalah berbicara pada ketukan yang sama.', ok: 'Benar. Dua boneka boleh bergerak pada ketukan yang sama.' },
      ], () => next(2600));
    });
  }, 'primary');
  wrap.append(tanya('Setiap boneka memiliki naskah. Pada setiap ketukan, setiap boneka menjalankan satu kartu. Tekan tombol Mulai pentas, lalu perhatikan kedua boneka.'), adegan, mulai, pesan.node);
}

const pakaiTunggu = ({ n, naskah, sisip, teks, periksa, hore }) => (wrap, ctx, next) => {
  const pesan = kabar(), p = panggung();
  let sibuk = false, beres = false;
  const b = papan(n, naskah.map((x) => x.slice()), { sisip, onTunggu: () => { ctx.sound.tap(); pesan.hapus(); } });
  const mulai = button('▶ Mulai pentas', () => {
    if (sibuk || beres) return;
    sibuk = true;
    mulai.disabled = true;
    b.node.classList.add('kunci');
    pesan.hapus();
    mainkan(p, b, ctx.sound, (bentrok, bersama) => {
      sibuk = false;
      const salah = bentrok.length ? `Suara kedua boneka bertabrakan pada ketukan ${bentrok.join(' dan ')}. Tambahkan atau hapus kartu TUNGGU.` : periksa(b.naskah, bersama);
      if (salah) { ctx.mistake(); pesan.salah(salah); mulai.disabled = false; b.node.classList.remove('kunci'); return; }
      beres = true;
      pesan.ok(hore);
      next(3200);
    });
  }, 'primary');
  wrap.append(tanya(teks), el('div', { class: 'bnk-susun' }, p.node, b.node), mulai, pesan.node);
};

const WORTEL_K = [['B', 'Tolong aku!'], T, ['B', 'Wortel ini besar.'], T, ['G', 'menarik'], ['B', 'Terima kasih!']];
const WORTEL_G = [['B', 'Ada apa?'], ['B', 'Ayo, kita tarik!'], ['G', 'menarik'], ['B', 'Sama-sama!']];

function tanpaTunggu(wrap, ctx, next) {
  const p = panggung(), b = papan(7, [WORTEL_K.slice(), [WORTEL_G[0], T, WORTEL_G[1], WORTEL_G[2], T, WORTEL_G[3]]]);
  beruntun(wrap, ctx, el('div', { class: 'bnk-susun' }, p.node, b.node), [
    { teks: 'Kartu TUNGGU pertama pada naskah Gajah dilewati, jadi semua kartunya maju satu ketukan. Pada ketukan berapa saja suara mereka bertabrakan?', opsi: ['2, 4, dan 7', '1, 3, dan 6', '5'], benar: '1, 3, dan 6', salah: 'Cari kolom yang berisi dua kartu BICARA.', ok: 'Benar. Satu kartu TUNGGU yang hilang membuat tiga ketukan bertabrakan.', sesudah: () => [0, 2, 5].forEach((j) => b.tandai(j, 'bentrok')) },
    { teks: 'Gajah menarik wortel pada ketukan 4. Pada ketukan berapa Kelinci menarik wortel?', opsi: [3, 4, 5], benar: 5, salah: 'Cari kartu GERAK pada baris Kelinci.', ok: 'Benar. Mereka tidak lagi menarik wortel bersama-sama.' },
  ], () => next(2800));
}

function naskahJohan(wrap, ctx, next) {
  const pesan = kabar(), p = panggung();
  const naskah = [[['B', 'Ayo, kita makan!'], T, ['G', 'makan'], ['B', 'Enak, ya?'], T], [T, ['B', 'Ayo!'], T, ['G', 'makan'], ['B', 'Enak sekali!']]];
  let pilih = null, beres = false;
  const b = papan(5, naskah, { onKartu: { 1: (j, k) => {
    if (beres) return;
    if (pilih === null) { pilih = j; k.classList.add('pilih'); ctx.sound.tap(); pesan.info('Ketuk satu kartu Gajah lagi untuk menukarnya.'); return; }
    if (pilih === j) { pilih = null; k.classList.remove('pilih'); pesan.hapus(); return; }
    const [x, y] = [pilih, j].sort();
    pilih = null;
    if (x !== 2 || y !== 3) { ctx.mistake(); b.gambar(); pesan.salah('Kelinci makan pada ketukan 3. Cari kartu Gajah yang harus pindah ke ketukan 3.'); return; }
    [naskah[1][2], naskah[1][3]] = [naskah[1][3], naskah[1][2]];
    beres = true;
    b.gambar();
    pesan.ok('Kartunya sudah ditukar. Lihat pentasnya!');
    mainkan(p, b, ctx.sound, () => { pesan.ok('Kedua boneka makan bersama pada ketukan 3, dan suara mereka tidak bertabrakan.'); next(3200); });
  } } });
  wrap.append(tanya('Johan menulis naskah Gajah. Kedua boneka seharusnya makan pada ketukan yang sama, tetapi Gajah terlambat. Ketuk dua kartu Gajah untuk menukarnya.'), el('div', { class: 'bnk-susun' }, p.node, b.node), pesan.node);
}

// Extra mode: each team writes the script of one puppet; both fix clashes.
function duaTimPentas(root, ctx) {
  const wrap = el('div', { class: 'act pk boneka-jari dua-tim' });
  root.append(wrap);
  const N = 6;
  const KARTU = [[['B', 'Halo!'], ['B', 'Ayo, bermain!'], ['B', 'Aku senang!'], ['G', 'melompat'], T], [['B', 'Hai!'], ['B', 'Main apa?'], ['B', 'Seru sekali!'], ['G', 'melompat'], T]];
  function mulai() {
    const naskah = [[], []], pesan = kabar(), p = panggung();
    let latihan = 0, sibuk = false;
    const b = papan(N, naskah, { onKartu: [0, 1].map((i) => (j) => { if (sibuk) return; naskah[i].splice(j, 1); ctx.sound.tap(); gambar(); }) });
    const gambar = () => { b.bersih(); b.gambar(); main.disabled = naskah.some((x) => x.length < N); };
    const palet = [0, 1].map((i) => el('div', { class: `bnk-palet ${NAMA[i]}` }, el('b', null, `Tim ${i + 1} menulis naskah ${NAMA[i]}`), el('div', null, KARTU[i].map((c) => kartu(c, (k) => {
      if (sibuk) return;
      if (naskah[i].length === N) { shake(k); return; }
      naskah[i].push(c);
      ctx.sound.tap();
      gambar();
    })))));
    const main = button('▶ Mulai pentas', () => {
      if (sibuk) return;
      sibuk = true;
      main.disabled = true;
      latihan++;
      pesan.hapus();
      mainkan(p, b, ctx.sound, (bentrok, bersama) => {
        sibuk = false;
        main.disabled = false;
        const bicara = naskah.map((x) => x.filter((c) => c[0] === 'B').length);
        const kurang = bentrok.length ? `Suara bertabrakan pada ketukan ${bentrok.join(', ')}.` : bicara.some((x) => x < 2) ? 'Setiap boneka harus berbicara paling sedikit dua kali.' : !bersama.length ? 'Kedua boneka belum melompat pada ketukan yang sama.' : null;
        if (kurang) { ctx.sound.bad(); pesan.salah(`${kurang} Perbaiki naskahnya bersama-sama. Ketuk kartu di papan untuk menghapusnya.`); return; }
        ctx.sound.win();
        pesan.ok(`Pentasnya berhasil setelah ${latihan} kali latihan! Kedua boneka melompat bersama pada ketukan ${bersama.join(' dan ')}.`);
        main.replaceWith(button('🔁 Buat pentas baru', mulai, 'primary'));
        sibuk = true;
      });
    }, 'primary');
    main.disabled = true;
    wrap.replaceChildren(tanya('Setiap tim menulis enam kartu untuk bonekanya. Setiap boneka berbicara paling sedikit dua kali, dan kedua boneka melompat bersama paling sedikit satu kali. Ketuk kartu untuk menulisnya.'),
      el('div', { class: 'bnk-susun' }, p.node, b.node), el('div', { class: 'pk-dua bnk-tim' }, palet), main, pesan.node);
  }
  mulai();
}

export default {
  id: 'sda-28-boneka-jari',
  title: 'Pentas Boneka Jari',
  topic: 'Berjalan bersamaan',
  jenjang: 'sd-awal',
  age: '7–9 tahun',
  icon: '🎭',
  source: null,
  rounds: 5,
  maxPlayers: 4,
  goal: 'Anak menjalankan dua naskah secara bersamaan, lalu menaruh kartu TUNGGU supaya kedua boneka tidak berbicara pada ketukan yang sama.',
  extraModes: [{ id: 'pentas', icon: '👏', label: 'Pentas Dua Tim', desc: 'Setiap tim menulis naskah satu boneka, lalu memperbaiki ketukan yang bertabrakan bersama-sama.', create: duaTimPentas }],
  create: ronde('boneka-jari', [bacaNaskah,
    pakaiTunggu({ n: 3, naskah: [[['B', 'Halo, Gajah!'], ['G', 'melambai']], [['B', 'Halo, Kelinci!'], ['G', 'melambai']]], sisip: [true, true],
      teks: 'Kelinci harus menyapa lebih dulu, lalu Gajah membalas. Sesudah itu, keduanya melambai bersama. Ketuk tanda ＋ untuk menyisipkan kartu TUNGGU, lalu mulai pentasnya.',
      periksa: (x, bersama) => (!bersama.length ? 'Kedua boneka belum melambai pada ketukan yang sama.' : x[0][0][0] !== 'B' ? 'Kelinci harus menyapa lebih dulu.' : null),
      hore: 'Pentasnya rapi! Gajah menunggu saat Kelinci menyapa, dan Kelinci menunggu saat Gajah membalas.' }),
    pakaiTunggu({ n: 7, naskah: [WORTEL_K, WORTEL_G], sisip: [false, true],
      teks: 'Naskah Kelinci sudah benar. Sisipkan kartu TUNGGU pada naskah Gajah dengan tanda ＋. Suara mereka tidak boleh bertabrakan, dan keduanya harus menarik wortel bersama.',
      periksa: (x, bersama) => (!bersama.length ? 'Kedua boneka belum menarik wortel pada ketukan yang sama.' : null),
      hore: 'Wortelnya tercabut! Gajah berbicara pada ketukan 2, 4, dan 7, lalu keduanya menarik pada ketukan 5.' }),
    tanpaTunggu, naskahJohan]),
};
