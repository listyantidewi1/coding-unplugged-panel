// Orang-orangan Sawah Otomatis — SD Awal (7–9 tahun), aturan kejadian.
// WHEN an event happens THEN Si Jaga acts; an event without a rule does nothing.

import { beruntun, dnd, el, gb, kabar, ronde, shake, tanya, tombol } from './sda-kit.js';

const KEJADIAN = { burung: ['🐦', 'burung hinggap'], hujan: ['🌧️', 'hujan turun'], reda: ['🌤️', 'hujan reda'], gelap: ['🌙', 'hari gelap'], terang: ['☀️', 'hari terang'], tikus: ['🐀', 'tikus datang'], angin: ['🍃', 'angin bertiup'] };
const TINDAKAN = { goyang: 'tangan bergoyang', buka: 'payung terbuka', tutup: 'payung tertutup', nyala: 'lampu menyala', padam: 'lampu padam', diam: 'diam saja' };
const ATURAN = { burung: 'goyang', hujan: 'buka', reda: 'tutup', gelap: 'nyala' };
const ikonK = (k) => el('span', { class: 'jga-emoji' }, KEJADIAN[k][0]);
const ikonT = (t) => (t === 'diam' ? el('span', { class: 'jga-emoji' }, '🤫') : gb(`t-${t}`));

// Si Jaga on the field, with its three states.
function sawah() {
  const s = { goyang: 0, payung: 0, lampu: 0 };
  const orang = el('span', { class: 'jga-orang' }), udara = el('span', { class: 'jga-udara' });
  const node = el('div', { class: 'jga-sawah' }, udara, el('span', { class: 'jga-padi kiri' }, gb('padi'), gb('padi')), orang, el('span', { class: 'jga-padi' }, gb('padi'), gb('padi')));
  const gambar = () => { orang.replaceChildren(gb(`jaga-${s.goyang}${s.payung}${s.lampu}`)); };
  gambar();
  return {
    node, s,
    kejadian(k) { udara.textContent = KEJADIAN[k][0]; if (k === 'gelap' || k === 'terang') node.classList.toggle('malam', k === 'gelap'); },
    tindakan(t) {
      s.goyang = t === 'goyang' ? 1 : 0;
      if (t === 'buka') s.payung = 1;
      if (t === 'tutup') s.payung = 0;
      if (t === 'nyala') s.lampu = 1;
      if (t === 'padam') s.lampu = 0;
      gambar();
      if (t === 'goyang') setTimeout(() => { s.goyang = 0; if (orang.isConnected) gambar(); }, 1200);
    },
  };
}
const kartuAturan = (k, t) => el('div', { class: 'jga-aturan' }, el('small', null, 'KETIKA'), ikonK(k), el('b', null, KEJADIAN[k][1]), el('small', null, 'MAKA'), t ? ikonT(t) : null, t ? el('b', null, TINDAKAN[t]) : el('span', { class: 'jga-kosong' }));
const semuaAturan = (a) => el('div', { class: 'jga-daftar' }, Object.entries(a).map(([k, t]) => kartuAturan(k, t)));

function susunAturan(wrap, ctx, next) {
  const PETUNJUK = { burung: 'Burung pipit memakan padi. Tindakan apa yang dapat mengusirnya?', hujan: 'Hujan turun. Tindakan apa yang melindungi Si Jaga dari air?', reda: 'Hujan sudah berhenti. Apakah payungnya masih diperlukan?', gelap: 'Hari sudah gelap. Tindakan apa yang membuat sawah terlihat?' };
  const pesan = kabar();
  let sisa = 4;
  const slot = Object.keys(ATURAN).map((k) => { const n = kartuAturan(k); n.dataset.drop = k; return n; });
  const papan = el('div', { class: 'jga-papan' }, el('div', { class: 'jga-daftar' }, slot), el('div', { class: 'jga-tray' }, ctx.rand.shuffle(Object.values(ATURAN)).map((t) => el('div', { class: 'jga-kartu', 'data-drag': '', 'data-t': t }, ikonT(t), el('b', null, TINDAKAN[t])))));
  dnd(papan, (item, target) => {
    const k = target.dataset.drop;
    if (ATURAN[k] !== item.dataset.t) { ctx.mistake(); shake(item); pesan.salah(PETUNJUK[k]); return; }
    item.classList.add('locked');
    target.querySelector('.jga-kosong').replaceWith(item);
    target.classList.add('lengkap');
    ctx.sound.tap();
    pesan.info(`Ketika ${KEJADIAN[k][1]}, maka ${TINDAKAN[ATURAN[k]]}.`);
    if (--sisa) return;
    pesan.ok('Keempat aturan Si Jaga sudah lengkap.');
    ctx.sound.good();
    setTimeout(() => {
      if (!papan.isConnected) return;
      wrap.replaceChildren();
      beruntun(wrap, ctx, semuaAturan(ATURAN), [{ teks: 'Tiba-tiba angin bertiup. Apa tindakan Si Jaga? Lihat aturannya.', opsi: ['goyang', 'buka', 'diam'].map((t) => [ikonT(t), TINDAKAN[t]]), benar: TINDAKAN.diam,
        salah: 'Cari kartu dengan kejadian angin bertiup. Adakah aturannya?', ok: 'Benar. Tidak ada aturan untuk angin bertiup, jadi Si Jaga diam saja.' }], () => next(2800));
    }, 2000);
  });
  wrap.append(tanya('Si Jaga menunggu kejadian, lalu menjalankan aturan yang cocok. Seret kartu tindakan ke aturan yang benar.'), papan, pesan.node);
}

function satuHari(wrap, ctx, next) {
  const HARI = [['pagi', 'burung'], ['pagi', 'burung'], ['siang', 'hujan'], ['siang', 'reda'], ['sore', 'burung'], ['malam', 'gelap']];
  const w = sawah();
  const kartu = HARI.map(([waktu, k]) => el('div', { class: `jga-kejadian ${waktu}` }, el('small', null, waktu), ikonK(k), el('b', null, KEJADIAN[k][1]), el('span', { class: 'jga-hasil' })));
  const adegan = el('div', { class: 'jga-susun' }, el('div', { class: 'jga-hari' }, kartu), w.node);
  const urut = ['goyang', 'buka', 'tutup', 'nyala'];
  beruntun(wrap, ctx, adegan, [
    ...HARI.map(([waktu, k], i) => ({
      teks: `Kejadian ${i + 1} adalah ${KEJADIAN[k][1]} pada ${waktu} hari. Apa tindakan Si Jaga?`,
      mulai: () => { kartu.forEach((c, j) => c.classList.toggle('nyala', j === i)); w.kejadian(k); },
      opsi: urut.map((t) => [ikonT(t), TINDAKAN[t]]), benar: TINDAKAN[ATURAN[k]], salah: `Ingat aturannya. Ketika ${KEJADIAN[k][1]}, apa yang dilakukan Si Jaga?`, ok: `Benar. Ketika ${KEJADIAN[k][1]}, maka ${TINDAKAN[ATURAN[k]]}.`,
      sesudah: () => { w.tindakan(ATURAN[k]); kartu[i].lastChild.append(ikonT(ATURAN[k])); }, jeda: 1500,
    })),
    { teks: 'Hari sudah selesai. Berapa kali tangan Si Jaga bergoyang hari itu?', mulai: () => kartu.forEach((c) => c.classList.remove('nyala')), opsi: [1, 2, 3, 4], benar: 3, salah: 'Hitung kejadian burung hinggap.', ok: 'Benar. Burung hinggap tiga kali.' },
    { teks: 'Pada akhir hari, bagaimana payung dan lampu Si Jaga?', opsi: ['Payung terbuka, dan lampu padam.', 'Payung tertutup, dan lampu menyala.', 'Payung terbuka, dan lampu menyala.'], benar: 'Payung tertutup, dan lampu menyala.', salah: 'Kejadian terakhir untuk payung adalah hujan reda. Kejadian terakhir untuk lampu adalah hari gelap.', ok: 'Benar. Hujan sudah reda, dan hari sudah gelap.' },
  ], () => next(2600));
}

function aturanBaru(wrap, ctx, next) {
  const w = sawah();
  w.tindakan('nyala');
  w.kejadian('terang');
  const aturan = el('div', { class: 'jga-daftar' });
  const pilihK = ['hujan', 'terang', 'tikus', 'angin'].map((k) => [ikonK(k), KEJADIAN[k][1]]), pilihT = ['goyang', 'buka', 'padam'].map((t) => [ikonT(t), TINDAKAN[t]]);
  const lagi = (d) => d.map(([n, l]) => [n.cloneNode(true), l]);
  beruntun(wrap, ctx, el('div', { class: 'pk-dua' }, w.node, aturan), [
    { teks: 'Keesokan harinya, matahari sudah bersinar, tetapi lampu Si Jaga masih menyala. Belum ada aturan untuk kejadian apa?', opsi: pilihK, benar: KEJADIAN.terang[1], salah: 'Lihat gambarnya. Kejadian apa yang baru saja terjadi di langit?', ok: 'Benar. Si Jaga belum memiliki aturan untuk hari terang.', sesudah: () => aturan.append(kartuAturan('terang')) },
    { teks: 'Lengkapi aturan barunya. Ketika hari terang, maka ...', opsi: pilihT, benar: TINDAKAN.padam, salah: 'Kalau hari sudah terang, apa yang tidak diperlukan lagi?', ok: 'Benar. Ketika hari terang, maka lampu padam.', sesudah: () => { w.tindakan('padam'); aturan.replaceChildren(kartuAturan('terang', 'padam')); } },
    { teks: 'Pada malam hari, ada hewan yang datang memakan padi, tetapi Si Jaga diam saja. Belum ada aturan untuk kejadian apa?', mulai: () => { w.kejadian('gelap'); w.tindakan('nyala'); w.kejadian('tikus'); }, opsi: lagi(pilihK), benar: KEJADIAN.tikus[1], salah: 'Lihat hewan di gambar.', ok: 'Benar. Si Jaga belum memiliki aturan untuk tikus.', sesudah: () => aturan.append(kartuAturan('tikus')) },
    { teks: 'Ketika tikus datang, tindakan apa yang dapat mengusirnya?', opsi: lagi(pilihT), benar: TINDAKAN.goyang, salah: 'Tikus tidak takut dengan tindakan itu. Pilih tindakan yang membuat kaleng di tangan Si Jaga berbunyi.', ok: 'Benar. Tangan yang bergoyang membunyikan kaleng, dan tikus pun lari.', sesudah: () => { w.tindakan('goyang'); aturan.lastChild.replaceWith(kartuAturan('tikus', 'goyang')); } },
  ], () => next(2800));
}

function tekanKejadian(wrap, ctx, next) {
  const a = { ...ATURAN, terang: 'padam', tikus: 'goyang' };
  const MISI = [['Buat payung Si Jaga terbuka dan lampunya menyala.', { payung: 1, lampu: 1 }], ['Buat payung Si Jaga tetap terbuka, tetapi lampunya padam.', { payung: 1, lampu: 0 }], ['Buat payung Si Jaga tertutup dan lampunya menyala.', { payung: 0, lampu: 1 }]];
  const pesan = kabar(), w = sawah(), p = tanya('');
  let i = 0, beres = false;
  const tulis = () => { p.textContent = `Misi ${i + 1}. ${MISI[i][0]} Ketuk tombol kejadian.`; };
  const tekan = (k, b) => {
    if (beres) return;
    w.kejadian(k);
    const t = a[k];
    if (!t) { shake(b); b.classList.add('tanpa'); pesan.salah(`Tidak ada aturan untuk ${KEJADIAN[k][1]}, jadi Si Jaga diam saja.`); return; }
    w.tindakan(t);
    ctx.sound.tap();
    pesan.info(`Ketika ${KEJADIAN[k][1]}, maka ${TINDAKAN[t]}.`);
    if (w.s.payung !== MISI[i][1].payung || w.s.lampu !== MISI[i][1].lampu) return;
    i++;
    if (i === MISI.length) { beres = true; pesan.ok('Semua misi selesai! Setiap kejadian hanya mengubah bagian yang disebut dalam aturannya.'); next(3000); return; }
    beres = true;
    ctx.sound.good();
    pesan.ok('Misi ini selesai!');
    setTimeout(() => { if (p.isConnected) { beres = false; pesan.hapus(); tulis(); } }, 1800);
  };
  tulis();
  wrap.append(p, w.node, el('div', { class: 'sd-opsi jga-tombol' }, Object.keys(KEJADIAN).map((k) => tombol(ikonK(k), KEJADIAN[k][1], (b) => tekan(k, b)))), pesan.node);
}

function tebakKejadian(wrap, ctx, next) {
  const LIHAT = ['goyang', 'buka', 'goyang', 'tutup', 'nyala'];
  const balik = Object.fromEntries(Object.entries(ATURAN).map(([k, t]) => [t, k]));
  const kolom = LIHAT.map((t) => el('div', { class: 'jga-kejadian' }, el('span', { class: 'jga-hasil' }, '?'), el('span', { class: 'jga-turun' }, '⬇️'), ikonT(t), el('b', null, TINDAKAN[t])));
  beruntun(wrap, ctx, el('div', { class: 'jga-hari' }, kolom), [
    ...LIHAT.map((t, i) => ({
      teks: `${i ? '' : 'Nyoman hanya melihat tindakan Si Jaga dari jauh. '}Kejadian apa yang membuat ${TINDAKAN[t]}?`, mulai: () => kolom.forEach((c, j) => c.classList.toggle('nyala', j === i)),
      opsi: Object.keys(ATURAN).map((k) => [ikonK(k), KEJADIAN[k][1]]), benar: KEJADIAN[balik[t]][1], salah: `Cari aturan yang tindakannya ${TINDAKAN[t]}.`, ok: `Benar, yaitu ${KEJADIAN[balik[t]][1]}.`,
      sesudah: () => kolom[i].firstChild.replaceChildren(ikonK(balik[t])), jeda: 1400,
    })),
    { teks: 'Payung Si Jaga sedang terbuka. Kejadian apa yang pasti sudah terjadi?', mulai: () => kolom.forEach((c) => c.classList.remove('nyala')), opsi: Object.keys(ATURAN).map((k) => [ikonK(k), KEJADIAN[k][1]]), benar: KEJADIAN.hujan[1], salah: 'Cari satu-satunya aturan yang membuka payung.', ok: 'Benar. Hujan sudah turun dan belum reda.' },
  ], () => next(2600));
}

export default {
  id: 'sda-26-penjaga-sawah',
  title: 'Orang-orangan Sawah Otomatis',
  topic: 'Kejadian dan tindakan',
  jenjang: 'sd-awal',
  age: '7–9 tahun',
  icon: '🌾',
  source: null,
  rounds: 5,
  maxPlayers: 4,
  goal: 'Anak menyusun dan menjalankan aturan "ketika ada kejadian, maka lakukan tindakan", lalu menambahkan aturan yang masih kurang.',
  create: ronde('penjaga-sawah', [susunAturan, satuHari, aturanBaru, tekanKejadian, tebakKejadian]),
};
